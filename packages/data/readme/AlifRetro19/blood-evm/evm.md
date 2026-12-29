# evm — read-only EVM JSON-RPC client for Blood

A small [Blood](https://github.com/anomalyco/blood) package for reading
EVM chain state over HTTP JSON-RPC. **Read-only by design**: no signing,
no keys, no transactions — only `eth_blockNumber`, `eth_getBalance`,
and `eth_call` (`balanceOf`).

> Blood is early pre-alpha; its TLS is unaudited. Do not use in production.

## API

```blood
evm.block_number(url)                  // -> decimal str
evm.native_balance(url, owner)         // -> wei, decimal str
evm.erc20_balance(url, token, owner)   // -> raw units, decimal str
evm.is_address(a)                      // -> bool
evm.balance_of_calldata(owner)         // -> "0x70a08231…"
evm.hex_to_decimal(hex)                // full U256 range
```

All client calls need the `http.Client` service and fail with
`evm.Error` (`.BadInput` / `.Http` / `.Rpc`). Balances are returned as
decimal strings so the full U256 range is exact.

## Run the example (live BSC)

```sh
blood test
blood run example.main
# BSC block: 141630541
# native wei of 0x870a…32CD: 0
# PXIO in mining pool (raw): 372392160838463888888912650
```

The example defaults to `https://bsc-dataseed.binance.org`; set
`EVM_RPC_URL` to use another endpoint. Behind an egress proxy (Blood's
http package has no proxy support yet), `tools/local-relay.mjs` forwards
a local port to a public RPC for testing:
`EVM_RPC_URL=http://127.0.0.1:18777 blood run example.main`.

## Install as a dependency

First add the transitive authority grants to your `package.blood`
(they are routed through `evm`, unlike this repo's own
`workspace.blood`):

```blood
grants: [
    Grant { via: ["evm", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    Grant { via: ["evm", "http", "schedule"], caps: [.Clock] }
    Grant { via: ["evm", "http", "tls"], caps: [.Fs] }
    Grant { via: ["evm", "http", "tls.io"], caps: [.Fs, .Net] }
]
```

Then add the package:

```sh
blood pkg add github:AlifRetro19/blood-evm@v0.1.0 --path evm \
  --caps Clock,Fs,Net,Process,Random,Scheduler
```

MIT licensed. Built with Blood 0.0.23.
