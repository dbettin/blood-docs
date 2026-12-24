# Watchman: Shutdown When Agents Idle

在 WSL 中监控 OpenCode、agy CLI 与 Antigravity 桌面端三个来源的活动；当所有来源持续空闲达到设定时间后，调用 Windows `shutdown.exe` 安排倒计时关机，倒计时期间任一来源恢复活跃或状态不确定则取消关机。

> 预发布/实验性说明：项目使用 **Blood v0.0.21**（预发布语言工具链，`package.lock` 固定依赖 `refs/tags/v0.0.21`）。仅在隔离环境和已验证的机器上使用。

## 功能与行为

- **三源活动探测**
  - **OpenCode**：通过 `opencode2` CLI API 读取活跃会话快照与后台 shell 状态；按 `parentID` 把子会话归组到根会话，根会话忙碌即视为活跃；`--exclude-session` / 环境变量按根会话排除（常用于排除自身所在会话及其子代理）。
  - **agy CLI**：读取会话列表状态，并以 `pgrep -a -x agy` 进程探测兜底（跳过 `agy server` 等常驻/管理进程）。
  - **Antigravity 桌面端**：读取转录目录中最新转录记录的状态，并参考最近写入时间窗口判定是否活跃。
- **空闲关机**：所有来源连续 `Idle` 达 `--stable` 秒（默认 600）后执行 `shutdown.exe /s /t <countdown>`（默认 60 秒，最小 30 秒）。
- **倒计时取消**：倒计时期间任一来源出现 `Active` 或 `Unknown`，立即调用有界 `shutdown.exe /a` 取消；取消成功即清理状态并重新累计完整稳定期。
- **只读探针**：`--once` 输出三源与聚合状态后立即退出，不写状态、不发关机命令；退出码 `0`=Idle、`1`=Active、`2`=Unknown。
- **dry-run**：`--dry-run` 不执行任何 `shutdown.exe` 命令，不写/不删状态文件，仅打印将执行的命令与流程日志。

### 核心安全设计

- **fail-closed Unknown**：探测超时、启动失败、输出畸形/缺字段、父会话链缺失或循环、转录扫描失败等一律记为 `Unknown`；聚合优先级为 `Unknown > Active > Idle`。`Unknown` 会暂停空闲累计；倒计时内出现 `Unknown` 按“必须取消”处理，避免探测异常被误判为闲置关机。
- **父子会话归组**：OpenCode 子代理会话沿 `parentID` 追溯到根会话后按根判定忙闲；状态查询失败、缺链、循环、深度超限均 fail-closed 为 `Unknown`。
- **有界 `/a`**：取消命令通过 `timeout -k` 与进程层超时双重限界，单次尝试有硬上界（约 1.6s），失败最多重试 2 次；取消无法确认时保留状态文件，供下次启动恢复时继续尝试取消。
- **末段物理边界**：倒计时结束前预留 2.5s 取消窗口，并在最后阶段停止发起新探测（最小探测预算 1s，约 3.5s 物理边界），避免慢探测阻塞越过关机截止时间；倒计时轮询同步对齐截止时间（默认 5s，最后 10s 每秒一次）。
- **状态恢复与单实例**：状态文件采用原子写入；启动时若发现未完成关机状态，先执行 `/a` 确认取消；使用文件锁避免多实例并发；收到终止信号时若处于倒计时会先尝试取消。
- **排程失败分流**：`shutdown.exe` 返回“已有排程”（如 1190/166/1116/92 等）时不盲目 `/a`，避免误取消其他实例的排程；超时或异常退出则先尝试 `/a` 确认无残留。

## 前置依赖

- **Blood v0.0.21**（预发布实验性工具链）
- **clang**（构建/链接需要）
- **WSL**（Linux 侧运行，可访问 `/mnt/c` 与 Windows `shutdown.exe`）
- **Windows `shutdown.exe`**（默认路径 `/mnt/c/Windows/System32/shutdown.exe`，可通过环境变量覆盖）
- 运行时标准工具：GNU `timeout`、`pgrep`、以及对应被监控源的 CLI（`opencode2`、`agy`）和 Antigravity 桌面端转录目录

## 构建与测试

```sh
blood check
blood test
blood lint --json
blood build -o build/watchman
```

安装 Blood v0.0.21 示例（安装脚本内置 SHA-256 校验）：

```sh
curl -fsSL https://blood-lang.org/install.sh -o /tmp/blood-install.sh
sh /tmp/blood-install.sh --version 0.0.21 --repo anomalyco/blood --root "$HOME/.blood"
export PATH="$HOME/.blood/bin:$PATH"
```

## 运行

```sh
./build/watchman --help
./build/watchman --dry-run --once
./build/watchman --dry-run --stable 600 --countdown 60 --poll 30
./build/watchman --stable 600 --countdown 60 --poll 30
```

### CLI 参数

| 参数 | 说明 |
| --- | --- |
| `--dry-run` | 只打印将执行的 `shutdown.exe` 命令与流程日志，不执行命令、不改状态 |
| `--stable N` | 全部来源连续空闲多少秒后关机，正整数，默认 `600` |
| `--countdown N` | `shutdown.exe /t` 倒计时秒数，正整数，默认 `60`，最小 `30` |
| `--poll N` | 轮询间隔秒数，正整数，默认 `30` |
| `--exclude-session ID` | 排除一个 OpenCode 会话（按根会话生效，可重复；ID 仅允许字母、数字、`_`、`-`） |
| `--once` | 只读单次探测并输出报告后退出（退出码 0=Idle，1=Active，2=Unknown） |
| `-h`, `--help` | 显示帮助并退出 |

数值参数同时支持 `--opt N` 与 `--opt=N` 写法（正整数上限 999999999）。

### 环境变量

| 环境变量 | 说明 |
| --- | --- |
| `WATCHMAN_EXCLUDE_SESSIONS` | 初始排除会话列表，逗号分隔（与 `--exclude-session` 合并） |
| `WATCHMAN_OPENCODE2_BIN` | `opencode2` 可执行文件覆盖；未设置时依次尝试 `$HOME/.local/bin/opencode2`、`/usr/local/bin/opencode2`、PATH 中 `opencode2` |
| `WATCHMAN_AGY_BIN` | `agy` 可执行文件覆盖；未设置时依次尝试 `$HOME/.local/bin/agy`、`/usr/local/bin/agy`、PATH 中 `agy` |
| `WATCHMAN_ANTIGRAVITY_BRAIN` | Antigravity 转录目录，默认 `$HOME/.gemini/antigravity/brain` |
| `WATCHMAN_LOCK_FILE` | 单实例锁文件，默认 `/tmp/watchman.lock` |
| `WATCHMAN_STATE_FILE` | 关机状态文件，默认 `/tmp/watchman.state` |
| `WATCHMAN_SHUTDOWN_EXE` | `shutdown.exe` 路径覆盖；默认优先 `/mnt/c/Windows/System32/shutdown.exe`，否则 PATH 中 `shutdown.exe` |
| `WATCHMAN_PGREP_BIN` | `pgrep` 路径覆盖；默认 `/usr/bin/pgrep`、`/bin/pgrep` 或 PATH 中 `pgrep` |
| `WATCHMAN_TIMEOUT_BIN` | `timeout` 路径覆盖；默认 `/usr/bin/timeout`、`/bin/timeout` 或 PATH 中 `timeout` |

## dry-run 验证

先做只读探针确认三源探测结果，不触发关机：

```sh
./build/watchman --once
echo $?   # 0=Idle 1=Active 2=Unknown
./build/watchman --dry-run --once
./build/watchman --dry-run --stable 10 --countdown 30 --poll 5
```

`--dry-run` 仅记录 `DRY-RUN: would execute: ...` 日志，不会真正调用 `shutdown.exe /s` 或 `/a`，也不会修改状态文件。正式使用前建议保持 `--dry-run` 观察完整触发与取消链路。

## 许可

[MIT](./LICENSE) © 2026 0ver1aw

## 推送前检查

推送代码前建议运行 `gitleaks git --no-banner --redact` 检查提交历史中是否误带本机路径或敏感信息。
