# qbtc

Bitcoin from first principles in Blood, with post-quantum signatures and CNSA 2.0's algorithms where they fit. A learning project: unaudited, not real money.

This is version 3: the chain commits with **SHA-512** (64-byte hashes), the reusable address is **ML-DSA-87** (scheme `03`, CNSA 2.0's signature algorithm), the older **ML-DSA-44** stays as scheme `01`, and **WOTS+** one-time keys (scheme `02`) still sign every block reward, change output and `fresh` receive address. Addresses, transactions and the genesis tag changed again, so old wallets and chains do not carry over.

```sh
blood build qbtc.main -o ./qbtc
./qbtc node1 init              # one directory is one node; prints the reusable ML-DSA-87 address
./qbtc node1 address 44       # the older ML-DSA-44 address of the same wallet
./qbtc node1 mine 5            # each reward goes to a fresh WOTS+ key
./qbtc node1 fresh             # issue a new one-time WOTS+ address
./qbtc node1 send qb1... 1.5   # signs with the keys that own the coins; change to a fresh WOTS+ key
./qbtc node1 balance
./qbtc node1 serve 7001 --mine          # stay up, listen on 127.0.0.1:7001 and mine
./qbtc node2 serve 7002 7001            # another node; it finds further ones through the first
./qbtc node2 sync node1        # without a network: read another node's directory
./qbtc bench                   # timings for ML-DSA-87, WOTS+ and mining
sh demo.sh                     # a double spend through a reorg, start to finish
sh wallet_test.sh              # one-time key reuse is refused; concurrent sends serialize
./net_test.sh                  # real nodes over TCP: gossip, splits, a wiretap, discovery, limits per address
```

## Addresses and signature schemes

An address is 141 characters: `qb1` + one scheme byte + the 64-byte owner hash + four checksum bytes, all hex. The owner hash is `SHA512("qbtc/owner" || scheme || public key)`, so the same key bytes under another scheme give a different owner. Anything the chain commits to — txids, owners, the signed digest, Merkle nodes, block hashes, address checksums — is 64-byte SHA-512; SHA-256 is left only inside WOTS+ (fixed by FIPS 205) and for deriving fixed 32-byte seeds from the wallet seed.

| Byte | Scheme | Public key | Signature | Input in a tx | Safe to reuse? |
|---|---|---|---|---|---|
| `03` | ML-DSA-87 (FIPS 204, lattice; CNSA 2.0) | 2592 B | 4627 B | 7288 B | Yes, many messages |
| `01` | ML-DSA-44 (FIPS 204, lattice) | 1312 B | 2420 B | 3801 B | Yes, many messages |
| `02` | WOTS+ (FIPS 205 building block, hash only) | 64 B (PK.seed ‖ root) | 2144 B | 2277 B | **No: one message** |

Encoded input size = 68 (outpoint) + 1 (scheme) + public + signature. WOTS+ is about a third of ML-DSA-87's size and its keys are naturally single-use because each coin is spent once, so rewards and change default to it. `address` hands out ML-DSA-87; `address 44` hands out the legacy ML-DSA-44 identity, and the wallet can spend coins sent to either.

- `address [44]` shows the wallet's reusable identity.
- `fresh` derives a new WOTS+ key, records it in `wallet.dat`, and prints its address. Give each payer (or each payment) a fresh one.
- `mine` allocates one fresh WOTS+ key per block before mining and pays that block's reward to it.
- `send` may spend coins from either ML-DSA identity and from any unused WOTS+ key in one transaction. Every input is signed with the key that owns its coin; change goes to a newly allocated WOTS+ key.
- `balance` adds up coins across both ML-DSA identities and all WOTS+ keys that have never signed.

## WOTS+ here

`src/wots.blood` implements the WOTS+ functions exactly as FIPS 205 (SLH-DSA-SHA2-256s parameters) defines them: n = 32, w = 16, len = 67 chains (64 message nibbles + 3 checksum nibbles), SHA-256 for PRF and F, SHA-512 for T_len, compressed address fixed at layer 0, tree 0, key pair 0.

- Public key: `PK.seed || root`. The root is the hash of the 67 chain ends.
- WOTS+ signs 32 bytes, while a transaction digest is 64-byte SHA-512. `wots_digest(sighash)` folds the digest to the 32-byte value the one-time key signs (`SHA256("qbtc/wots-sign" || sighash)`).
- Signing reveals one node per chain, at the position named by that nibble; verification walks each chain the remaining steps, recomputes the root, and compares it in constant time.
- Security rests only on SHA-256/SHA-512, so neither Shor's algorithm nor lattice attacks apply.
- Measured on this machine: signing about 150 µs, verification about 45 µs.

**Why one-time:** two signatures under one key reveal the bottom of every chain between them, and from a lower node anyone can walk forward to any later one. The test `reusing a key for two messages lets anyone forge a third` does exactly that: it signs all-zero and all-0xff messages with one key, then forges a valid signature on "pay everything to Eve" without the secret seed.

## How the wallet enforces one-time use

- `wallet.key` is a 32-byte master seed (mode 0600). The ML-DSA-87 identity, the ML-DSA-44 identity and every WOTS+ key are derived from it with distinct hash tags. The seed alone never signs with WOTS+.
- `wallet.dat` lists every WOTS+ key ever allocated (index, owner, whether it has signed, and which 64-byte digest). Allocation is monotonic: an index is never handed out twice. Back up **both** `wallet.key` and `wallet.dat`.
- Before signing a WOTS+ input the wallet checks the key is still unused, then marks it signed with the transaction digest. A second message under the same key is refused with `one-time key already signed a message`, including a second coin paid to the same `fresh` address in the same transaction. The refusal happens before anything is saved, so the failed command leaves no trace.
- If someone pays the same `fresh` address twice, only one of those coins can ever be spent safely; the rest are effectively burned. The wallet excludes coins under used WOTS+ keys from `balance`.
- Each node directory has an advisory `flock` (`node.lock`): writers (`init`, `fresh`, `mine`, `send`, `sync`) take it exclusively, readers (`address`, `balance`, `chain`) shared. Two simultaneous sends therefore cannot both sign with the same key.
- `send` writes the signed transaction, the spent-key marks and the new change key to `wallet.dat` atomically **before** giving the transaction to the node. If the process dies before the node saves its mempool, the next `mine` or `send` retries the pending transaction; one the node now refuses is dropped, but its keys stay marked signed.
- The node itself does not reject a second valid spend of a WOTS+ owner. One-time use is a wallet and user rule; once a key has signed twice, its coins are unsafe no matter what the node does.

## The network

`serve [IP:]PORT [--mine] [--fixed] [PEER...]` runs a node. A bare port means `127.0.0.1`; to accept other machines, listen on `0.0.0.0:PORT`. IPv4 only. Peers given on the command line are redialled when they drop, waiting up to 60 s between tries; more are found through them unless `--fixed` is given.

- **Joining:** both sides agree on keys, say hello (protocol version, genesis hash, listening port), then send a *locator*: hashes from their tip back to genesis with growing gaps. The other side finds the last block in common and answers with the headers that follow, 500 at a time. Waiting transactions are fetched last, because judging them needs the coins.
- **Headers first:** a header is 148 bytes and carries its proof of work. Blocks are only requested, and only accepted, once a peer's headers add up to more work than our own chain. A pile of cheap blocks on an old, easy part of the chain therefore costs its maker hashing and us nothing. At most 50,000 headers per peer and 100,000 in total are held meanwhile.
- **Staying current:** a new tip is announced by its header, a transaction by its hash, and only those who lack it ask for it. Transactions from the network must pay at least 1 unit per byte.
- **Finding peers:** a node asks those it dialled for addresses, tries to keep 8 connections of its own, and remembers addresses that worked in `peers.dat`. Nobody can point it at a network closer to it than they are: a public address can't name a private one, and neither can name this machine. Its own connections go to different /16 networks, so a single owner of many addresses can't easily surround it.
- **Limits:** 4 incoming connections per address and 48 in all, out of 64; the rest is kept for connections it makes itself. An address that breaks the rules (garbage, invalid or unrequested blocks, forged signatures, oversized messages) is turned away for 10 minutes. Silence, stalling and not reading end the connection without a ban. `127.x` is exempt from both, so several nodes can run on one machine.
- **Encryption:** the dialler sends a one-off ML-KEM-1024 key, the other side a secret locked to it, and HKDF-SHA-384 turns that into an AES-256-GCM key per direction. Someone recording the line sees sizes and timing but no contents, and can't decrypt it later either. Nobody proves who they are, so someone who can *change* the traffic can still sit in the middle. Timing alone can also hint at where a payment started.
- **Other commands** keep working on the same directory. The node looks at the files once a second under the same lock, so a `send` in another terminal is on the network about a second later.

## Versus NSA's December 2026 advisory (CNSA 2.0)

The advisory *Immediate Actions to Push Toward Post-Quantum* (PP-26-4956) is written for US National Security Systems and lists CNSA 2.0 in its appendix: ML-KEM-1024, ML-DSA-87, AES-256, SHA-384/SHA-512, with LMS/XMSS only for firmware/software signing.

| Item | CNSA 2.0 | qbtc v3 |
|---|---|---|
| General signatures | ML-DSA-87 | ML-DSA-87 is the default reusable scheme (`03`) |
| Hash | SHA-384 / SHA-512 | SHA-512 everywhere the chain commits (64-byte output) |
| Hash-based signatures | LMS/XMSS, firmware/software only | WOTS+ (`02`) is hash-only but not a CNSA-listed scheme; kept for one-time rewards/change |
| Weak classical algorithms | no ECC besides P-384/P-521, no EdDSA, no DSA | none used |
| Key establishment | ML-KEM-1024 | ML-KEM-1024 for every connection, without authentication |
| Encryption | AES-256 | AES-256-GCM between nodes |
| Crypto agility | required by the press release | scheme byte in every address and input; adding a scheme needs no format break |

WOTS+ still uses SHA-256 internally because FIPS 205's SHA2-256s instance does; that is one more reason it is an experiment rather than the CNSA 2.0 profile.

## Files

| File | What it holds |
|---|---|
| `src/wots.blood` | WOTS+ (FIPS 205): key derivation, signing, verification |
| `src/mldsa.blood` | ML-DSA-44 and ML-DSA-87 (FIPS 204): parameterised key generation, signing, verification |
| `src/mlkem.blood` | ML-KEM-1024 (FIPS 203): keys, encapsulation, decapsulation |
| `src/tx.blood` | Transactions, scheme-versioned inputs, SHA-512 ids, what gets signed |
| `src/block.blood` | Headers, proof of work, Merkle root, reward schedule |
| `src/chain.blood` | Validation, coins (UTXO), difficulty, reorgs, mempool, payment building |
| `src/p2p.blood` | Peer-to-peer protocol without sockets: messages, headers-first sync, gossip, dropping bad peers |
| `src/peers.blood` | Address book, connection limits and bans |
| `src/secure.blood` | Encryption between nodes |
| `src/serve.blood` | The long-running node: sockets, mining in slices, sharing the directory |
| `src/main.blood` | Addresses, wallet state, locking, files, command line |
| `src/wots_tests.blood`, `src/wots_vectors_tests.blood` | WOTS+ unit tests and reference vectors |
| `src/chain_tests.blood` | Chain rules, ML-DSA-44/87 + WOTS+ payments, forgery and replay rejection |
| `src/p2p_tests.blood` | Two- and three-node conversations, splits, hostile and corrupted traffic |
| `src/peers_tests.blood`, `src/secure_tests.blood` | Limits, bans, address rules; tampered, repeated and reordered records |
| `src/mldsa_tests.blood`, `src/mldsa_vectors_tests.blood`, `src/mldsa87_vectors_tests.blood` | ML-DSA-44 and ML-DSA-87 tests and OpenSSL vectors |
| `src/mlkem_tests.blood`, `src/mlkem_vectors_tests.blood` | ML-KEM-1024 against OpenSSL, damaged ciphertexts included |

`tools/gen-vectors.sh` regenerates both ML-DSA vector files (24 ML-DSA-44 rows, 12 ML-DSA-87 rows) from OpenSSL 3.5+; `tools/gen-kem-vectors.sh` does the same for the 16 ML-KEM-1024 rows; `tools/gen-wots-vectors.sh` regenerates the 12 WOTS+ vectors from [pq-code-package/slhdsa-c](https://github.com/pq-code-package/slhdsa-c) (an independent FIPS 205 implementation, pinned commit). All outputs are checked byte for byte, and `blood test` runs 53 tests.

`package.blood` declares one foreign function, `getpeername`: the standard library has no other way to tell which address a caller comes from.

## Still missing

- A brand-new node has no work to compare against, so until it meets one honest peer it will store whatever chain it's offered. Bitcoin ships a minimum total work with each release for this.
- The first peer still has to be given by hand; there are no seed servers.
- Peers aren't authenticated, and traffic isn't padded or delayed.
- An attacker with a dozen addresses can still fill all 48 incoming slots.
- A better chain that only pulls ahead after more than 50,000 headers from the fork is ignored; such a node has to start over with an empty directory.
- A node keeps every block in memory and rewrites `blocks.dat` whole when something changes.
- Script: a coin can only be locked to one key.
- SLH-DSA around WOTS+ (Merkle trees) would make hash-only signatures reusable; not a CNSA 2.0 algorithm for payments.
- Wallet encryption, and side-channel hardening of both signers and ML-KEM.
- No audit or validation: this is a learning project, not a certified product.
