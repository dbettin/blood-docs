# blood-serial

General-purpose serial (COM) port access for Blood on Windows. Pure Blood on top
of kernel32 and SetupAPI — no C shim, no `unsafe`. Nothing in the library is
specific to any display or device; a Turing Smart Screen is just one consumer.

- Enumerate every present serial port (`list_ports`), with USB `VID`/`PID`/
  serial when the port is a USB device (native/ACPI/Bluetooth/virtual ports
  simply have `None`).
- Find a USB device by identity instead of by COM number (`find_device`):
  Windows reassigns COM names when a device is replugged.
- Open and configure a port (baud, data bits, parity, stop bits, flow control),
  reconfigure it while open (`configure`).
- Blocking, partial-write-safe `write_all`; `read` returns buffered bytes
  immediately or waits up to `read_timeout_ms` for the first byte; `flush`;
  explicit `close`.
- Typed errors: `SerialError` with `message()` that includes the Win32 code.

Works for USB-serial adapters (CH340, CP210x, FTDI, ...), native COM ports,
Bluetooth SPP and virtual ports. Windows 10/11 x86-64. Requires
`allow_ffi: true` on the dependency.

## Install

```blood
// package.blood
Package {
    name: "app"
    deps: [
        Dep { name: "blood-serial", source: .Git { url: "https://github.com/you/blood-serial.git", tag: "v0.1.0" }, allow_ffi: true }
    ]
}
```

In a workspace, use a path dependency instead:

```blood
Dep { name: "blood-serial", source: .Path { path: "../blood-serial" }, allow_ffi: true }
```

## Usage

```blood
pub fn main() -> u8 needs { std.sys.Stdio } {
    provide { serial.WinSerialSys, serial.WinSetupSys } {
        let .Some(info) = serial.find_device(0x1A86u16, 0x5722u16, .Some("USB35INCHIPSV2")) else {
            std.sys.Stdio.eprintln("screen not found")
            return 1u8
        }
        let port = try { serial.open(info.port, serial.Config.default())? } catch {
            e => { std.sys.Stdio.eprintln(e.message()); return 1u8 }
        }
        let bytes = [102u8, 0u8, 0u8, 0u8, 0u8] // example payload
        let sent = try { port.write_all(bytes)? } catch {
            e => { std.sys.Stdio.eprintln(e.message()); port.close(); return 1u8 }
        }
        std.sys.Stdio.eprintln("wrote ${sent} bytes to ${port.name()}")
        port.close()
        0u8
    }
}
```

`serial.Config.default()` is 115200 baud, 8 data bits, no parity, one stop bit,
no flow control, 2 s read/write timeouts. Override fields with struct update
syntax, e.g. `serial.Config { baud: 9600 }` for a GPS module or
`serial.Config { flow: .RtsCts }` for hardware-flow-controlled devices.

## API

| Item | Description |
| --- | --- |
| `serial.Config` | `baud` (115200), `data_bits` (8), `parity` (`.None`), `stop_bits` (`.One`), `flow` (`.None`), `read_timeout_ms`, `write_timeout_ms` |
| `serial.Parity` | `.None`, `.Odd`, `.Even` |
| `serial.StopBits` | `.One`, `.OnePointFive`, `.Two` |
| `serial.FlowControl` | `.None`, `.RtsCts`, `.XonXoff` |
| `serial.PortInfo` | `port`, `vid: Option<u16>`, `pid: Option<u16>`, `serial: Option<str>`, `instance_id` |
| `serial.list_ports()` | all present serial ports (USB and non-USB) as `Vec<PortInfo>` |
| `serial.find_device(vid, pid, serial)` | first matching port as `Option<PortInfo>` |
| `serial.open(port, cfg)` | `Port fails { SerialError }` |
| `serial.open_device(vid, pid, serial, cfg)` | find + open |
| `serial.Port.configure(cfg)` | reconfigure an open port |
| `serial.Port.write_all(bytes)` | writes everything, returns bytes written |
| `serial.Port.read(buf)` | buffered bytes immediately, else wait up to `read_timeout_ms` for the first byte; 0 = timeout |
| `serial.Port.flush()` | waits for the driver to drain output |
| `serial.Port.name()` | COM name of the port |
| `serial.Port.close()` | closes the handle |
| `serial.SerialError` | `.DeviceNotFound`, `.OpenFailed(code)`, `.ConfigFailed(code)`, `.WriteFailed(code)`, `.ReadFailed(code)`, `.FlushFailed(code)`, `.PortClosed`; `.message()` |
| `serial.WinSerialSys` | kernel32 service (provide at the root) |
| `serial.WinSetupSys` | SetupAPI service (provide at the root) |

## Tests

```
blood test          # 9 pure tests: parsers, DCB flags, config, errors
blood check
```

The hardware smoke test lives in `../rts` (`blood build rts.main -o rts.exe`
from the workspace root, then `./rts.exe`).

## License

GPL-3.0-only - see [../LICENSE](../LICENSE).
