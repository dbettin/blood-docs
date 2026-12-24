# Pulse 0.5.0

Bloodで実装したJS・TS・JSX・TSX用の開発ツールです。実行、テスト、バンドル、ローカルHTTPサーバー、公開npmレジストリからの取得を1つのCLIにまとめています。0.5.0では、HTMLとCSSの描画、Reactの並行レンダリング、Node.js互換のストリームとワーカーを追加しました。いずれも対応範囲を絞った独自実装です。

**Apple Silicon Macでは `bin/pulse` だけで通常の操作ができます。** Node.js、npm CLI、Bun、esbuild、JavaScriptCore、外部ブラウザ、外部の `curl` や `tar` は不要です。Bloodの標準ライブラリと公式のHTTP・TLS・semver・imageパッケージを組み込んでいます。文字の描画にMacのフォントファイルを使います。

> 開発・検証用です。レジストリ通信に用いるBloodの暗号機能とTLSはプレアルファ段階で、監査を受けていません。公式も本番利用を避けるよう案内しています。[Blood公式の注意事項](https://blood-lang.org/)

## まず試す

ZIPを展開し、`pulse` ディレクトリで実行します。次の例はオフラインで動きます。

```sh
./bin/pulse render examples/dashboard.tsx --height 600 -o week.png
./bin/pulse render examples/dashboard.tsx --width 420 --height 630 --click '#toggle' -o previous.png
```

[注文集計のサンプル](examples/dashboard.tsx) では、2週間の注文数を `Readable` から1日ずつ読み、2つの `Worker` で合計・平均・最大値を計算します。Reactの `createRoot` で棒グラフを作り、Bloodの描画エンジンでPNGに変換します。

最初のコマンドで[今週の688杯](examples/dashboard.png)が表示されます。次のコマンドで「前の週へ」を押すと、`useTransition` で[前週の620杯](examples/previous.png)に切り替わり、狭い画面に合わせてグラフが縦に並びます。データは動作確認用の架空の数字です。

![Pulseで生成した注文集計の画面](examples/dashboard.png)

### 機能ごとの例

```sh
./bin/pulse --version
./bin/pulse examples/concurrent.tsx
./bin/pulse examples/streams.ts
./bin/pulse examples/workers.ts
./bin/pulse examples/counter.tsx
./bin/pulse examples/node.ts
./bin/pulse examples/async.tsx
./bin/pulse examples/card.tsx 'さくら & 花子'
./bin/pulse test examples
```

[counter.tsx](examples/counter.tsx) ではReactの関数コンポーネントをHTMLに変換したあと、メモリ上のボタンを2回クリックします。`useState` の更新、`useEffect` によるタイトル変更、アンマウントを順に確認できます。

```text
サーバー <button class="counter">クリック数 2</button>
更新後 <button class="counter">クリック数 4</button>
合計 4
終了後の要素数 0
```

[node.ts](examples/node.ts) は `node:fs/promises` で一時フォルダを作り、`Buffer` の内容を読み書きします。イベントの通知を受け取って `こんにちは、Pulse！ 26 bytes` と表示し、自分で作成したフォルダを後片付けします。

[site.tsx](examples/site.tsx) は `node:http` と `react-dom/server` を組み合わせたフォームのサンプルです。`./bin/pulse examples/site.tsx` を実行して [ローカルのページ](http://127.0.0.1:3000/) を開いてください。フォームを送信すると、サーバー側のBloodコードが入力に応じてHTMLを生成します。`Ctrl+C` で終了します。ポートが使用中なら `PORT=0 ./bin/pulse examples/site.tsx` で表示されたURLを開いてください。

`async.tsx` は2つのタイマーを開始し、`Promise.race` で先に完了した項目を見つけ、`Promise.all` の結果を元の順序でHTMLにします。

```html
<ol><li>JSX &amp; TSX</li><li>Promise<strong> 一番に完了</strong></li></ol>
```

### npmと組み合わせる

同梱の [examples/registry/app.tsx](examples/registry/app.tsx) は、数値を判定する `is-odd` と `is-number`、桁をそろえる `left-pad` を読み込みます。以下の例ではプロジェクトを空の一時フォルダへコピーします。最初の `ci` で公開npmに接続します。

```sh
export PATH="$PWD/bin:$PATH"
demo="$(mktemp -d)"
cp examples/registry/{package.json,pulse.lock,app.tsx} "$demo/"
cd "$demo"
pulse ci
pulse run start
pulse run build
pulse dist/app.js
pulse ci --offline
```

```html
<ul><li>005 は奇数</li><li>008 は偶数</li><li>021 は奇数</li></ul>
```

### 新しいプロジェクトを作る

配布フォルダで `export PATH="$PWD/bin:$PATH"` を実行しておくと、別のフォルダでも `pulse` を利用できます。以下は新規プロジェクトを作りたい場所で実行します。

```sh
pulse init hello
cd hello
pulse run start 花子
pulse test
pulse run build
pulse dist/index.js 花子
```

`init` は `package.json`、`index.ts`、`greet.ts`、`greet.test.ts` と `.gitignore` を準備します。生成先のファイルが衝突した場合は中断し、既存の `.gitignore` はそのままにします。プロジェクトは依存のインストールなしで動きます。

## コマンド

| 操作 | 例 |
| --- | --- |
| スクリプト一覧 | `pulse run` |
| JS・TS・JSX・TSXを実行 | `pulse index.ts` または `pulse run index.ts` |
| コードを直接実行 | `pulse -e 'console.log(6 * 7)'` |
| HTML・CSSを描画 | `pulse render page.html --width 720 --height 480 -o page.png` |
| Reactを操作して描画 | `pulse render app.tsx --click "#next" -o result.png` |
| 標準入力を実行 | `pulse - < index.ts` |
| 引数を渡す | `pulse run start -- "山田 太郎"` |
| 変更を監視 | `pulse --watch index.ts` |
| テストを実行 | `pulse test` / `pulse test src -t 'sum'` / `pulse test --watch` |
| JSバンドルを生成 | `pulse build index.ts --outdir dist` |
| 空白を省いたバンドルを生成 | `pulse build index.ts --minify -o dist/app.js` |
| 変更時に再ビルド | `pulse build index.ts --watch` |
| 単体実行ファイルを生成 | `pulse build index.ts --compile -o dist/hello` |

同名のファイルとスクリプトがあればファイルを優先します。旧版の `pulse native` は `pulse run` と同じBlood製インタープリターを使います。`--watch` は実行やテストの終了後に、読み込んだファイルの変化を約150ミリ秒間隔で確認します。常駐中のHTTPサーバーの再起動、新規ファイルや未解決の依存の追加検出には対応していません。

### 単体実行ファイル

`--compile` を使うときだけ、生成するMacにBlood 0.0.19のビルド環境と同梱の `.blood` ソース一式が必要です。`bin/pulse` とソースの配置は配布時のままにしてください。

```sh
pulse build index.ts --compile --minify -o dist/hello
./dist/hello 花子
```

生成物にはプログラムとBlood製インタープリターが含まれます。配布先にはそのファイルをコピーできます。ファイルパスで指定したワーカーや、実行時に読むデータは別に配置してください。既存の実行ファイルは上書きしません。通常の `pulse build` はJavaScriptを出力し、再ビルド時に既存の生成物を更新します。

## JSXとPromise

```tsx
const title = await Promise.resolve('京都 & 東京')
const Label = ({ children }) => <strong>{children}</strong>
const view = <section className="card"><Label>{title}</Label></section>
console.log(Pulse.render(view))
```

- JSXは `Pulse.jsx` に変換し、`Pulse.render` でHTML文字列を取り出せます。`console.log(view)` でもHTMLを表示します。テキストと属性値はエスケープします。`className`、`htmlFor`、真偽値の属性、フラグメント、リスト、条件式、関数コンポーネントと単純なオブジェクト引数の分割代入に対応します。
- 関数コンポーネントは同期関数で記述します。非同期データは `await` で取得して渡すか、`use(promise)` と `Suspense` で扱えます。JSXのスプレッド属性、オブジェクトと配列のスプレッド、単純な分割代入、残余引数も使えます。JSXを含むバンドルはPulseで実行してください。
- `new Promise`、`resolve`、`reject`、`then`、`catch`、`finally`、`all`、`allSettled`、`race`、`any`、`withResolvers`、`async/await`、トップレベルの `await`、`try/catch/finally` に対応します。`Pulse.sleep(ms)` はPromiseを返します。
- `queueMicrotask`、`setTimeout`、`clearTimeout` は単一スレッドで処理します。各タイマーの前にマイクロタスクを処理し、キュー消化後の未処理の拒否や、続行できないトップレベルの `await` はエラーにします。非同期のファイル操作はキューで順に処理し、各OS呼び出しは同期的に実行します。ブラウザやNodeの全イベントループAPIは再現していません。

## ローカルページをPNGに描画する

```sh
./bin/pulse render examples/page.html --width 680 --height 320 -o before.png
./bin/pulse render examples/page.html --width 680 --height 320 --scripts --click 'main > button' -o after.png
./bin/pulse render examples/dashboard.tsx --height 600 --click 903,119 -o previous-week.png
```

[読書会のHTML](examples/page.html) は[同じフォルダのCSS](examples/page.css)を読み込みます。最初の例ではボタンに「開催場所を確認」と表示します。次の例ではクリック後に「森の図書室　2階」と表示します。

- 入力はローカルのHTML・HTM、標準入力のHTML（`-`）、またはJS・TS・JSX・TSXです。プログラムから描画する場合は `createRoot(document.body).render(...)` などでDOMを組み立ててください。画面サイズは既定で1024×720、幅と高さはそれぞれ1〜4096pxです。入力の上限は4 MiB、出力の既定値は `page.png` です。同名のPNGは更新します。
- HTML内のスクリプトは既定で無効です。`--scripts` を付けると、DOMを作成した後にインラインスクリプトを順に実行します。`src` のあるスクリプトは読み込みません。JS・TS・JSX・TSXを直接渡す場合は常に実行します。**スクリプトはファイルや環境変数にアクセスできるため、信頼できるコードだけを実行してください。**
- `--css file.css` でスタイルを追加できます。HTMLの `link rel="stylesheet"` と `img` は、ページと同じフォルダ以下の相対パスを使います。遠隔のリソースは取得しません。`--click` はセレクターまたは左上を原点とする `x,y` を指定します。複数回指定すると、クリックごとにイベントと保留中の処理を実行します。停止しないタイマーを持つページでは出力まで進みません。
- DOMからCSSの優先順位を解決し、ボックスの配置と文字の折り返しを計算します。要素・クラス・ID・属性・子と子孫・`:first-child`・`:last-child`・単純な `:nth-child`、`!important`、変数、幅のメディアクエリ、余白、枠線、角丸、Flexboxの基本配置、等幅グリッド、`relative`・`absolute`・`fixed` と矩形のクリッピングに対応します。
- 背景、画像、文字をCPUで描きます。MacのArial、Arial Bold、Arial UnicodeのTrueType輪郭をBloodで読み取り、PNGの符号化にはBloodの `image` を使います。フォントは再配布していません。フォントの有無やバージョンで字形や改行が変わります。複雑な文字組みや絵文字には制約があります。
- `getBoundingClientRect()`、`getComputedStyle()`、`document.elementFromPoint()` は描画と同じレイアウト計算を使います。`requestAnimationFrame` と `cancelAnimationFrame` は約16msのタイマーで処理し、最後の画面を1枚出力します。

ローカルの静止画と操作後の状態を確認するためのヘッドレスエンジンです。ブラウザウィンドウ、URL間の移動、動画、Canvas・WebGL、HTMLのエラー回復や完全なCSS仕様には対応していません。閉じタグと入れ子が正しいHTMLを使ってください。

## ReactとReact DOM

`react`、`react-dom`、`react-dom/client`、`react-dom/server`、`react/jsx-runtime` はPulseが提供します。npmからReactを取得する必要はありません。プロジェクト側にも同名のパッケージがある場合は、Pulseの組み込み実装を優先します。

```tsx
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'

function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(n => n + 1)}>{count}</button>
}

const host = document.createElement('main')
host.innerHTML = renderToString(<Counter />)
const button = host.querySelector('button')
const root = hydrateRoot(host, <Counter />)
button.click()
console.log(button === host.firstChild, host.innerHTML)
root.unmount()
```

実行結果は `true <button>1</button>` です。サーバーで描画した要素を再利用し、メモリ内でイベント処理を追加します。[動作確認用のテスト](examples/react.test.tsx) も同梱しています。

| 領域 | Pulseで利用できる主な機能 |
| --- | --- |
| 要素 | `createElement`、`cloneElement`、`isValidElement`、`Fragment`、`Children` の基本操作、関数コンポーネント |
| Hooks | `useState`、`useReducer`、`useRef`、`useEffect`、`useLayoutEffect`、`useMemo`、`useCallback`、`useContext`、`useId` |
| 並行レンダリング | `startTransition`、`useTransition`、`useDeferredValue`、`Suspense`、`use(promise)`、`act` |
| 参照とコンテキスト | `createRef`、コールバックref、`forwardRef`、`createContext`、ProviderとConsumer |
| サーバー描画 | `renderToString` と `renderToStaticMarkup`。前者は連続するテキストの境界にコメントを入れます。どちらもEffectは実行しません |
| クライアント描画 | `createRoot`、`hydrateRoot`、`render`、`unmount`、`createPortal`、`flushSync`。同じ位置やキーの要素を再利用します |
| DOM | `document`、`window`、要素とテキストの作成、挿入・削除、属性、`classList`、`style`、`textContent`、`innerHTML`、`getElementById`、簡単なセレクター |
| イベント | `click`、`addEventListener`、`removeEventListener`、`dispatchEvent`、バブリング、`target`、`currentTarget`、キャンセル、イベント属性 |

### 並行レンダリングの仕組み

[concurrent.tsx](examples/concurrent.tsx) は最初に `Suspense` のフォールバックを表示し、Promiseが解決すると「東京」を表示します。次の結果を待つ間は「東京」を残し、更新が確定したときだけ「京都」に切り替えます。

```text
更新読み込み中…
更新東京
更新中…東京
更新京都
```

通常の更新は同期的です。遷移中は描画用のツリーとHooksを別に保持し、要素などを16ステップ処理するか約3ms経つと、次の処理単位の境界でイベントループに制御を戻します。優先度の高い更新が届くと途中の描画を破棄し、最新の状態から再計算します。DOMの変更とEffectは確定した描画にだけ反映されます。

この処理は1つのJS実行環境内で協調的に進みます。長い関数の途中での強制中断には対応しません。`memo` は描画を省略せず、`StrictMode` は子を1回描画します。ハイドレーションは順序と種類が合うノードを再利用します。サーバー描画時、未解決の `Suspense` にはフォールバックを出力します。ストリーミングSSR、Server Components、クラスコンポーネント、`dangerouslySetInnerHTML` は対象外です。

## Node.js互換API

たとえば `import {readFile} from 'node:fs/promises'`、`const {join} = require('path')` の両方を扱えます。通常実行、バンドル、`--compile` のいずれもBloodで実装したAPIを呼びます。

| モジュール | 対応する操作の例 |
| --- | --- |
| `fs`、`fs/promises` | `readFile`、`writeFile`、`appendFile`、`stat`、`lstat`、`readdir`、`mkdir`、`mkdtemp`、`copyFile`、`rename`、`link`、`symlink`、`readlink`、`realpath`、`unlink`、`rm`、`truncate`。同期版、コールバック版、Promise版 |
| `path`、`path/posix` | `join`、`resolve`、`relative`、`normalize`、`basename`、`dirname`、`extname`、`parse`、`format`、`isAbsolute` |
| `buffer`、`string_decoder` | `Buffer.from`、`alloc`、`concat`、`byteLength`、バイトの読み書き、共有スライス、整数、UTF-8、UTF-16LE、hex、base64、分割された文字の復号 |
| `stream`、`stream/promises` | `Readable.from`、`Readable`、`Writable`、`Transform`、`Duplex`、`PassThrough`、`pipe`、`unpipe`、`pipeline`、`finished`、`toArray`、`for await...of` |
| `fs` のストリーム | `createReadStream`、`createWriteStream`、`start`、`end`、`highWaterMark`、UTF-8の分割読み込み |
| `worker_threads` | `Worker`、`isMainThread`、`parentPort`、`threadId`、`workerData`、`postMessage`、`terminate`、`online`・`message`・`error`・`exit` イベント |
| `events` | `EventEmitter`、`on`、`once`、`emit`、`off`、リスナー管理、Promiseを返す `events.once` |
| `process`、`console` | `env`、`argv`、`cwd`、`pid`、`platform`、`arch`、`execPath`、`exit`、`exitCode`、`stdout.write`、`stderr.write`、`nextTick`、`hrtime`、`uptime` |
| `timers`、`timers/promises`、`perf_hooks` | タイマーとキャンセル、`setImmediate`、`setInterval`、Promise版の `setTimeout` と `setImmediate`、`performance.now` |
| `url`、`querystring` | `URL`、`URLSearchParams`、相対URL解決、ファイルURL変換、クエリの解析・エンコード |
| `http` | `createServer`、`listen`、`address`、`close`、リクエストのヘッダーと本文イベント、`setHeader`、`writeHead`、`write`、`end` |
| `os`、`util`、`module` | `tmpdir`、`homedir`、`hostname`、`platform`、`arch`、`format`、`inspect`、`promisify`、`isDeepStrictEqual`、`isBuiltin` |
| `assert`、`assert/strict`、`node:test` | 等値・深い比較・例外の検証、`test`、`describe` など |

モジュール名は基本的に `node:` の有無をどちらも受け付けます。`node:test` は接頭辞付きで使います。グローバルの `Buffer`、`process`、`__filename`、`__dirname` も使用できます。バンドル中の `__dirname` と `__filename` はビルド時のソースパスを参照します。

### ストリーム

[streams.ts](examples/streams.ts) はHTMLを17バイトずつ読み、`Transform` を通して標準出力に書きます。`highWaterMark` に達すると `write` は `false` を返し、`pipe` は `drain` まで入力を止めます。`for await...of` は1チャンクずつ待ち、途中で抜けるとストリームを閉じます。

ファイルはチャンクごとに位置を指定して開き直します。VMの確保済みオブジェクトはスクリプト終了まで保持されるため、大容量ファイルの処理でメモリ使用量が一定になる保証はありません。Web Streams、非同期ジェネレーター、クラス継承でのカスタマイズは対象外です。

### ワーカー

[workers.ts](examples/workers.ts) は同じファイルを3つのワーカーで読み込み、親から送った14に各ワーカーの初期値を掛けて14・28・42を返します。`new Worker(path)` は実行時の作業ディレクトリを基準とします。`new Worker(code, { eval: true, workerData })` の使用例は [dashboard.tsx](examples/dashboard.tsx) にあります。

Bloodのスレッドプールで、別々のヒープを持つインタープリターを並列に実行します。メッセージは配列、通常のオブジェクト、循環参照、Bufferなどをコピーします。親側のタイマーで特定のワーカーを停止できます。子からのメッセージは同時に走ったグループがその回の処理を終えてから親に届きます。OSのI/O実行中に強制停止はできません。

起動は最大128個です。入れ子のワーカー、転送リスト、共有メモリには対応していません。`ref` と `unref` はプロセスの寿命を変更しません。待機中のポートだけが残った場合、Pulseはイベントループを終了できます。

### 実装上の制限

パスはPOSIX形式で、ファイル読み込みとBuffer確保には各64 MiBの上限があります。`Buffer.allocUnsafe` もゼロで初期化します。タイマーハンドルは数値です。各種オプションやエラーの詳細、非同期処理の実行順序はNode.jsと異なる場合があります。HTTPサーバーは `127.0.0.1` で1プロセス1リスナー、順次処理です。UTF-8のリクエスト本文をまとめて受け取り、ヘッダーと本文をまとめて返します。HTTPクライアント、子プロセス、ネイティブアドオンは含みません。実行するコードはファイルシステムにアクセスできるため、信頼できるものに限ってください。

## 実行できるコード

- `const`、`let`、関数、アロー関数、クロージャ、引数の既定値、条件式、`if`、`for`、`for...of`、`while`、テンプレート文字列、配列、オブジェクトを扱えます。
- TypeScriptの基本的な型注釈や型宣言は解析時に取り除きます。型チェックは行いません。
- 静的な `import`、名前付き・デフォルトの `export`、文字列リテラルの `require('pkg')`、`module.exports`、`exports.name`、JSON読み込みに対応します。相対パスや `node_modules` からファイルを探し、CommonJSモジュールの初回実行結果をキャッシュします。ESモジュールは初期化時の値を渡します。
- `console`、`Math`、`JSON`、`Object.keys/values`、`process.argv`、`process.env`、`process.exitCode`、`process.exit()` などの一部を実装しています。ファイル実行時の追加引数は `process.argv[2]` から始まります。
- `Pulse.argv`、`Pulse.env`、`Pulse.file`、`Pulse.write`、`Pulse.sleep`、`Pulse.serve` を用意しています。`Bun` はこのAPIの別名です。カレントディレクトリの `.env` については、単純な `KEY=VALUE` の行を読み、既存の環境変数を優先します。

```ts
const note = Pulse.file("note.json")
const size = Pulse.write(note, JSON.stringify({ name: "花子" }))
console.log(size, note.exists(), note.json().name)
```

**互換性の範囲**  
JS・TS、React DOM、Node.js、Bunの各機能は部分対応です。クラス、入れ子の分割代入、正規表現リテラル、循環import、再エクスポート、動的な `require`、ネイティブアドオンには対応していません。取得できるnpmパッケージでも、コードの実行にこれらが必要な場合があります。文字列長と添字はUnicodeコードポイント単位で、大小文字変換はASCIIの範囲です。オブジェクトを実行単位で保持するため、短いスクリプトや小規模プロジェクト向けです。

## テスト

`pulse test` は `*.test.*`、`*.spec.*`、`*_test.*`、`*_spec.*`、`test.*`、`spec.*` を再帰的に探します。`node_modules`、`.git`、`dist`、`build`、`coverage`、`.pulse-cache`、`.blood` と探索中のシンボリックリンクは除外します。`-t` はテスト名の部分一致です。

```ts
import { test, expect } from "pulse:test"

test("合計", async () => {
  const total = [1, 2, 3].reduce((a, b) => a + b, 0)
  await expect(Promise.resolve(total)).resolves.toBe(6)
  await expect(Promise.reject(new Error("停止"))).rejects.toThrow("停止")
})
```

`test`、`it`、`describe`、`expect` と `toBe`、`toEqual`、`toContain`、`toThrow` などの基本的な検証が使えます。旧版のサンプル向けに `bun:test`、`node:test`、`node:assert/strict` の一部の名前も内部実装に割り当てます。外部ランタイムは起動しません。

## パッケージ管理

```sh
pulse add 'is-odd@^3.0.0' left-pad@1.3.0
pulse -e 'import odd from "is-odd"; console.log(odd(7))'
pulse install
pulse ci --offline
pulse remove left-pad
```

| 操作 | 動作 |
| --- | --- |
| `pulse add name` / `pulse i name` | 公開npmの `latest` を登録。`name@1.2.3`、範囲、タグ、`@scope/name` も指定可能 |
| `pulse add -D ./tools/my-tool` | ローカルパッケージを `file:` 形式で `devDependencies` に登録 |
| `pulse install` / `pulse i` | `package.json` の通常依存と開発依存を復元し、`pulse.lock` を更新 |
| `pulse ci` / `pulse install --frozen-lockfile` | ロックとの不一致を拒否。展開済みの各収録ファイルと依存リンクも照合 |
| `pulse ci --offline` | 通信せず、ロックとキャッシュから検証・復元 |
| `pulse x my-tool` | インストールした直接依存の `bin` が指す対応JS・TSファイルを実行 |
| `pulse remove name` | 依存の登録と管理対象のリンクを解除 |

### 取得と検証の流れ

1. `https://registry.npmjs.org/` からメタデータを受け取ります。完全なバージョンやタグ、`^`、`~`、`1.x`、比較指定、ハイフン範囲、`||` などの一般的な範囲を解釈し、必須の推移依存をたどります。指定を変更しない限り、`latest` を含めてロック済みの版を維持します。
2. 配布ファイルの `dist.integrity` を照合し、検証済みアーカイブを `.pulse-cache/` に保存します。SHA-512・384・256のうち提示された最強の方式を使います。SHA-1のみの配布物や、別の配布元・リダイレクトは受け付けません。
3. Bloodでgzipを解凍し、tarのパスとヘッダーを検査します。アーカイブ内のリンクや特殊ファイルは拒否します。パッケージ名とバージョンを確認し、`node_modules/.pulse/` 内にバージョンごとの依存関係を構築します。`preinstall`、`install`、`postinstall` などのフックは実行しません。
4. `pulse.lock` には解決したバージョン、取得先、整合性情報と依存関係を記録します。プロジェクトではこのファイルを共有し、`node_modules/` と `.pulse-cache/` はバージョン管理から外してください。古いアーカイブと展開先は自動削除しません。ローカル依存のファイル内容は固定しません。

公開レジストリ専用です。プライベート認証、peer・optional依存の自動導入、npmエイリアス、Git依存、任意URL、ワークスペース、完全なnpm互換性は対象外です。上限は256パッケージ、メタデータ32 MiB、アーカイブ1件64 MiB、展開時1件128 MiB、圧縮合計256 MiB、展開合計1 GiB・10万エントリです。

`package.json` の `scripts` には `pulse run index.ts` のように `pulse` で始まるコマンドを1個指定します。引数の引用符に対応し、シェル構文や外部コマンドは受け付けません。スクリプトや取り込んだライブラリは、実行時にユーザー権限でファイルや環境変数にアクセスできます。信頼できるコードだけを実行してください。

## ローカルHTTPサーバー

配布ディレクトリで `./bin/pulse examples/server.ts` を実行し、別のターミナルから試します。

```sh
curl 'http://127.0.0.1:3000/?name=Kai'
curl -X POST --data 'hello' http://127.0.0.1:3000/echo
```

`async fetch` の戻り値も待機します。`return new Response(<h1>こんにちは</h1>)` は `text/html; charset=utf-8` で応答します。`Ctrl+C` で終了します。ポートは `PORT=8080 ./bin/pulse examples/server.ts` のように変更できます。`PORT=0` なら自動で選んだポートを標準出力に表示します。

Blood標準のTCP機能を使って `127.0.0.1` でリクエストを順に処理します。GET、HEAD、Content-Length付きのUTF-8 POSTに対応し、ヘッダーは16 KiB、本文は1 MiBまでです。`Pulse.serve` では各リクエストが起動直後の実行状態から始まります。ハンドラー内の変数の変更は次のリクエストに引き継がれません。`node:http` ではリクエスト間で変数を保持し、短い開発セッションでの利用を想定しています。TLS、WebSocket、チャンク転送、接続の再利用には未対応です。

## 開発者向け

Blood 0.0.19でビルド・検証しました。Apple Silicon Mac上で、Bloodのネイティブビルドに必要なClangが使える環境を想定しています。

```sh
blood pkg fetch
blood test
blood check
blood lint pulse
blood build -o bin/pulse
./bin/pulse test examples
```

再ビルド時は `package.lock` に固定したBlood公式パッケージを `blood pkg fetch` で準備します。オフラインでの再取得にはBloodのキャッシュが必要です。`blood test` のレジストリ試験では外部への通信を行わず、メモリ内に作った応答を使います。`blood lint pulse` は本体が対象で、全体の `blood lint` では依存先の `http`、`image`、`tls` に助言が出ます。

独立動作は `env -i PATH=/nonexistent ./bin/pulse test examples` で確認できます。配布バイナリの `otool -L bin/pulse` の結果は `libSystem.B.dylib` のみです。パッケージ導入で生成するシンボリックリンクがBloodのソース探索に入らないよう、利用するプロジェクトは本体ソースの外に置いてください。

| ソース | 役割 |
| --- | --- |
| `lexer.blood`、`parser.blood`、`ast.blood` | 字句・構文解析と型注釈の除去 |
| `eval.blood`、`values.blood`、`builtins.blood`、`collections.blood` | 式、関数、値、組み込みAPIの実行 |
| `modules.blood`、`emitter.blood`、`bundle.blood`、`compile.blood` | モジュール解決、JS出力、実行ファイル生成 |
| `jsx.blood`、`jsx_render.blood` | JSX解析とHTML出力 |
| `react.blood`、`react_tree.blood`、`react_hooks.blood`、`dom.blood` | 要素、Hooks、サーバー描画、DOMとイベント |
| `react_concurrent.blood` | 遷移、描画の中断・再開、確定処理 |
| `browser_*.blood` | HTMLの読み込み、CSS、配置、フォント、画像化、ヒットテスト |
| `node_stream.blood`、`node_workers.blood` | チャンクの受け渡し、ワーカーとメッセージ |
| `compat.blood`、`node_*.blood` | 組み込みモジュールとNode.js APIの実装 |
| `promises.blood` | Promise、非同期処理の中断・再開、タイマー |
| `registry.blood`、`registry_store.blood`、`unpack.blood` | npmの依存解決、キャッシュ、検証、展開 |
| `runtime.blood`、`web.blood`、`transport.blood` | 実行管理とローカルHTTP |
| `runner.blood`、`discovery.blood`、`assertions.blood` | ファイル・テストの実行 |
| `project.blood`、`packages.blood`、`helpers.blood` | 初期化、ローカル依存、スクリプト解析、ファイル監視 |

Bloodのライセンスと通知は `notices/blood/` に同梱しています。
