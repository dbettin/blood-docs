# FluxDL Blood

Reescrita do [FluxDL](https://github.com/Deivid-p-Apps/fluxdl) do zero na
linguagem **Blood**, via [Blood Native](https://github.com/erkamyaman/blood-native)
(Expo/React Native) para Android. O repositório original é **somente
leitura** — nada deste projeto altera ele.

**Licença:** GPL-3.0-only — Copyright (C) 2026 Deivid-p-Apps. Ver `LICENSE`
e `THIRD-PARTY-NOTICES.md`.

## Estado: Fase 0 — prova de viabilidade

Em andamento desde 2026-12-24. Antes de portar qualquer função, a Fase 0
precisa provar que o Blood Native gera um APK Android real e avaliar rede
HTTPS, gravação de arquivo, execução em segundo plano e SQLite.
Veredito e evidências em [`docs/VIABILIDADE.md`](docs/VIABILIDADE.md);
limitações conhecidas em [`docs/BLOQUEIOS.md`](docs/BLOQUEIOS.md);
fronteira Blood ↔ nativo em [`docs/PONTE-NATIVA.md`](docs/PONTE-NATIVA.md).

Não avance para a Fase 1 sem a aprovação explícita do mantenedor.

Decisões já registradas:

- Alvo Android oficial: **`arm64-v8a` apenas** (mantenedor, 2026-12-24).
- Blood fixado em **0.0.20** e Blood Native em **0.1.0** (npm) — o par
  testado pelo upstream. O desvio de minSdk (28 aqui × 24 no original)
  está em `docs/BLOQUEIOS.md` (B1), aguardando decisão.

## Como compilar / testar

Pré-requisitos (mesmos do CI, versões fixas): Node **22.13.0**, JDK **17**,
Android SDK 36 + build-tools 36.0.0, NDK **28.2.13676358**, clang/lld
(opcional se o NDK bastar) e o **Blood 0.0.20** no `PATH`
(`BLOOD_CC`/`BLOOD_WASM_LD` apontando para o clang/wasm-ld do NDK).

```bash
npm ci
npx blood-native doctor
npx blood-native sync     # gera workspace.blood e .blood-native/ (gitignored)
blood check
blood test
npx expo prebuild --platform android --no-install   # gera android/ (gitignored)
cd android && ./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a
```

APK em `android/app/build/outputs/apk/debug/` (um por ABI quando há
splits; aqui só `arm64-v8a`).

## CI

`.github/workflows/build-apk.yml` roda em `push`, `pull_request` e
`workflow_dispatch`: instala tudo em versões fixas, executa
`blood check` + `blood test`, monta o APK debug `arm64-v8a`, verifica
badging (pacote, minSdk, ABI, `.so` do Blood) e publica o artefato
`fluxdl-blood-apk-debug-arm64-v8a` com `SHA256SUMS.txt`.

A release **assinada** só é montada se os 4 secrets existirem
(`FLUXDL_BLOOD_KEYSTORE_BASE64`, `FLUXDL_BLOOD_KEYSTORE_PASSWORD`,
`FLUXDL_BLOOD_KEY_ALIAS`, `FLUXDL_BLOOD_KEY_PASSWORD`); com nenhum deles,
o job apenas publica o debug e continua verde. Parciais = erro.

## Estrutura

- `src/*.blood` — todo o código do app (UI, estado, motores). Agora: a tela
  "olá mundo" do template oficial (botão → função Blood `on`) e suas sondas
  da Fase 0.
- `app.json` — configuração Expo (pacote `com.deividpapps.fluxdlblood`,
  para poder conviver com o FluxDL original no mesmo aparelho).
- `docs/` — viabilidade, bloqueios e ponte nativa (acima).
