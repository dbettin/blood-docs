# procnet

Process and TCP socket introspection for [Blood](https://blood-lang.org/) on macOS and Linux,
in the spirit of Go's gopsutil `net` and `process` packages. It reads the kernel
directly (libproc on macOS, `/proc` on Linux); no `lsof`, `ps` or `ss`.

## Use

```sh
blood pkg add github:ebastos/blood-procnet@v0.2.1 --name=procnet --caps=Fs --allow-ffi
```

```blood
let listeners = provide { std.sys.Host } {
    provide { procnet.Sys } {
        procnet.connections().filter { c => c.status == "LISTEN" }
    }
}
```

The same code builds and runs on both systems. Each function checks
`std.os.target()`, which the compiler resolves at build time, so a build only
contains the code and C symbols for its own OS.

## API

All functions need `procnet.Sys` (the package's C calls) and `std.sys.Fs`
(part of `std.sys.Host`); `exe` needs only `procnet.Sys`.

- `connections() -> Vec<Connection>`: TCP sockets with PID, fd, local IP/port and state
- `pids() -> Vec<i32>`
- `name(pid)`, `exe(pid)`, `username(pid)`, `uid(pid)`, `user_name(uid)`
- `format_ipv4`, `format_ipv6` (RFC 5952, matches Go's `net.IP.String`)

`Connection` has `pid`, `fd`, `ipv6`, `ip`, `port` and `status`, with gopsutil
status names such as `LISTEN` and `ESTABLISHED`. Without root, only the
caller's own processes are visible.

Pure decoders, useful for tests or offline data:

- macOS: `decode_socket` (a `socket_fdinfo` buffer)
- Linux: `parse_proc_net`, `parse_proc_net_line`, `decode_proc_addr`,
  `socket_inode`, `status_uid`, `passwd_name`, `strip_deleted`

## How it works

- macOS (`darwin.blood`): `proc_listallpids`, `proc_pidinfo` and
  `proc_pidfdinfo` from libproc. Struct offsets come from the SDK headers.
- Linux (`linux.blood`): sockets from `/proc/net/tcp` and `/proc/net/tcp6`,
  matched to processes through the `socket:[inode]` links in `/proc/<pid>/fd`.
  Names come from `/proc/<pid>/comm`, UIDs from `/proc/<pid>/status` and user
  names from `/etc/passwd`. Only `readlink` goes through C.
- `procnet.Sys` tags every C function with `@target(os = ...)`, so a Linux
  build never links a libproc symbol.

## Status

- macOS: arm64 and x86_64.
- Linux: tested on Debian arm64; x86_64 uses no struct offsets and should
  behave the same. Users that exist only in LDAP or other NSS sources show as
  their UID.

## Test

```sh
blood test && blood check && blood lint
```

Tests live next to the code they cover:

- `procnet_tests.blood`: IP formatting, a random round-trip check for IPv6,
  and live tests (tagged `live`) that open a real listening socket and find it
  with `connections()`.
- `darwin_tests.blood`: the macOS `socket_fdinfo` decoder, with hand-built buffers.
- `linux_tests.blood`: the `/proc` parsers, plus `pids`, names and users read
  from a fake `/proc` in memory.

Everything runs on both systems. Use `blood test --skip-tag live` to leave out
the tests that touch the real system.

## Changes

See [CHANGELOG.md](CHANGELOG.md).

## License

MIT
