# blood-info

**System vitals for Blood.**

CPU, GPU and memory monitoring for [Blood](https://blood-lang.org) on Windows:
pure Blood + Win32 FFI, no helper processes, no PowerShell, no C/C++, and **no
vendor DLLs**. GPU data comes straight from Windows WDDM/PDH, CPU temperature
from the Gigabyte ACPI-WMI interface through pure-Blood COM.

```blood
let s = bloodinfo.Sampler.new()
let snap = s.read()
// cpu_percent, cpu_temp_c, gpu_percent, gpu_temp_c, gpu_vram_used_mb, ...
s.close()
```

## What works today

| Reading | Source | Status | Notes |
| --- | --- | --- | --- |
| CPU usage % | `GetSystemTimes` deltas | ✅ works everywhere | no admin needed |
| CPU name | registry `ProcessorNameString` | ✅ works everywhere | no admin needed |
| Memory % / total / used | `GlobalMemoryStatusEx` | ✅ works everywhere | no admin needed |
| GPU usage % | PDH `\GPU Engine(*luid_<hi>_<lo>*engtype_<type>*)\Utilization Percentage` | ✅ works on Windows 10 1709+ | per engine group sum, busiest group (Task Manager semantics), 0..100 |
| GPU name | WDDM adapter registry info (`KMTQAITYPE_ADAPTERREGISTRYINFO`) | ✅ works on WDDM 2.4+ | falls back to display class registry |
| GPU VRAM dedicated/shared usage | PDH `\GPU Adapter Memory(*luid_<hi>_<lo>*)\Dedicated/Shared Usage` | ✅ works on Windows 10 1709+ | filtered by selected adapter LUID |
| GPU VRAM total | registry `HardwareInformation.qwMemorySize` | ✅ works when adapter name matches | `None` when driver/registry entry is missing |
| GPU temp, fan RPM/duty, memory clock | WDDM `D3DKMTQueryAdapterInfo(KMTQAITYPE_ADAPTERPERFDATA[_CAPS])` via `gdi32.dll` | ✅ works when driver answers | same OS path Task Manager uses; driver-dependent, `None` otherwise |
| GPU power % | same WDDM perf data | 🟡 driver-dependent | often unsupported (e.g. RX 7800 XT returns `None`) |
| CPU temperature | Gigabyte GSA1 ACPI-WMI `GSA1_ACPIMethod.ZFCGetCurrentTemp(id=2)` by pure-Blood COM | 🟡 Gigabyte boards + admin | `None` on other boards / non-elevated; no ACPI fallback |
| ACPI thermal zone (optional, low-level) | `MSAcpi_ThermalZoneTemperature::CurrentTemperature` | 🟡 needs admin | on desktops it is a board sensor, **not** the CPU core |
| RAM temperature | no standard API | ❌ not available | always `None` |
| Multiple GPUs | `gpus()` + `Sampler.new_for(index)` | ✅ works | usage, VRAM and WDDM data are LUID-filtered per adapter |

Not available through WDDM (would need a vendor library or kernel driver):
GPU hotspot, VRAM temperature, core clock, voltage, power in watts.

## Tested on

This is where the community comes in. Every different CPU, motherboard and GPU
teaches us something new about drivers and firmware. **The more people test
`blood-info` on their own hardware, the broader and more reliable it becomes.**

| Hardware | OS | Result | Reported by |
| --- | --- | --- | --- |
| AMD Ryzen 5 7500F, Gigabyte B650 GAMING X AX, AMD Radeon RX 7800 XT, 32 GB RAM | Windows 11 26H2 (26300) | CPU %, CPU name, RAM, GPU %, GPU temp/fan/duty/mem clock, VRAM, GPU name, CPU temp (elevated) - all working | initial test machine |

Want your machine here? See [Help wanted](#help-wanted-bring-your-hardware).

## Help wanted: bring your hardware

There is no universal user-mode Windows API for CPU package temperature and
GPU drivers report different WDDM perf fields. That means **every machine
tested is valuable**:

- **Non-Gigabyte motherboards** (ASUS, MSI, ASRock, Lenovo, Dell, HP, laptops):
  run the demo and open a *Hardware report* issue with your board model. If you
  know your board's ACPI-WMI sensor method, a provider PR is very welcome.
- **NVIDIA / Intel GPUs**: check which WDDM fields are filled (temp, fan, mem
  clock, power) and add a row to the table above.
- **Hybrid GPUs** (iGPU + dGPU laptops): test `gpus()` and
  `Sampler.new_for(index)` for each adapter.
- **Other Windows versions**: Windows 10, Windows 11 24H2/25H2/26H2.
- **Other platforms**: Linux (`/proc`, `/sys`, hwmon, DRM) and macOS (IOKit,
  SMC) providers are open work - the public `Snapshot` API is platform-neutral.
- **New readings**: process list, disk/network throughput, battery, more vendor
  temperature providers.

How to help:

1. Build and run the demo (`rts/info.blood` in the workspace, or your own app).
2. Open an issue titled `Hardware report: <CPU / board / GPU / OS>` with:
   - `bloodinfo.gpus()` output,
   - the `Snapshot` fields (which ones are `Some` and which are `None`),
   - whether the process was elevated,
   - GPU load result (e.g. during a game or benchmark).
3. Send a PR:
   - new hardware row in this README,
   - a new vendor temperature provider (one small module, graceful `None`),
   - tests for parsing/edge cases,
   - docs or examples.

If a sensor is not supported, the library must return `None` or `0` - never
crash or touch unknown hardware/ports. Read [CONTRIBUTING.md](CONTRIBUTING.md)
before opening a PR.

## Usage

```blood
pub fn main() -> u8 needs { std.sys.Stdio, std.sys.Clock } {
    provide { std.Unsafe } {
        provide {
            bloodinfo.WinInfoSys, bloodinfo.WinWddmSys, bloodinfo.MemOps,
            bloodinfo.WinWmiSys, bloodinfo.WmiCall,
        } {
            let s = bloodinfo.Sampler.new()
            std.time.sleep(std.time.millis(500))
            let snap = s.read()
            std.sys.Stdio.eprintln("CPU ${snap.cpu_percent}%  ${snap.cpu_temp_c} C  ${snap.cpu_name}")
            std.sys.Stdio.eprintln("GPU ${snap.gpu_percent}%  ${snap.gpu_temp_c} C  ${snap.gpu_name}")
            std.sys.Stdio.eprintln("GPU fan ${snap.gpu_fan_rpm} RPM (${snap.gpu_fan_duty_percent}%)  mem ${snap.gpu_memory_clock_mhz} MHz")
            std.sys.Stdio.eprintln("VRAM ${snap.gpu_vram_used_mb}/${snap.gpu_vram_total_mb} MB  shared ${snap.gpu_shared_memory_mb} MB")
            s.close()
            0u8
        }
    }
}
```

Call `Sampler.read()` about once per second; print `Option` fields yourself
(`.None` = sensor unavailable).

### Multiple GPUs

`gpus()` enumerates every WDDM adapter with its index, driver name, LUID,
perf-data support and total VRAM. `Sampler.new()` picks the default GPU (first
non-"Microsoft Basic" adapter with WDDM perf data); `Sampler.new_for(index)`
binds usage, VRAM, temperature, fan and clocks to the adapter with that index:

```blood
let list = bloodinfo.gpus()
for i in 0..list.len() {
    std.sys.Stdio.eprintln("gpu[${list[i].index}] ${list[i].name} ${list[i].luid_low}:${list[i].luid_high}")
}
match bloodinfo.Sampler.new_for(1u32) {
    .Some(s) => { let snap = s.read(); s.close() }
    .None => { /* no such adapter */ }
}
```

Low-level samplers can be targeted too: `GpuSampler.new_for(luid_low,
luid_high)`, `GpuMemSampler.new_for(luid_low, luid_high)` and
`WddmGpuSampler.new_for(adapter_index)`; `luid_filter(low, high)` builds the
`luid_0x<hi>_0x<lo>` string used in PDH instance names.

### Snapshot fields

| Field | Type | Notes |
| --- | --- | --- |
| `cpu_percent` | `f64` | since previous `read()` |
| `cpu_temp_c` | `Option<f64>` | CPU package °C via Gigabyte GSA1 `ZFCGetCurrentTemp(id=2)`; refreshed every `CPU_TEMP_REFRESH_READS` (10) reads |
| `cpu_name` | `str` | |
| `gpu_percent` | `f64` | 0..100, busiest WDDM engine group |
| `gpu_temp_c` | `Option<f64>` | WDDM driver-reported edge temperature °C |
| `gpu_fan_rpm` | `Option<u32>` | WDDM fan RPM (0 = zero-RPM idle) |
| `gpu_fan_duty_percent` | `Option<u32>` | fan RPM / max fan RPM from WDDM caps |
| `gpu_memory_clock_mhz` | `Option<u32>` | WDDM memory clock |
| `gpu_power_percent` | `Option<f64>` | WDDM power draw as % of max (often unsupported by drivers → `None`) |
| `gpu_vram_used_mb` | `Option<u32>` | PDH dedicated usage |
| `gpu_shared_memory_mb` | `Option<u32>` | PDH shared usage |
| `gpu_vram_total_mb` | `Option<u32>` | registry `qwMemorySize` |
| `gpu_name` | `str` | |
| `mem_percent` | `f64` | used physical memory % |
| `mem_total_bytes` | `u64` | |
| `mem_used_bytes` | `u64` | |
| `mem_temp_c` | `Option<f64>` | always `None` (no standard API) |

### Lower-level API

All public and usable without `Sampler`:

- `CpuSampler` (`new`, `prime`, `sample`), `cpu_percent_from_delta(idle, total)`
- `gpus()`, `luid_filter(low, high)` - adapter enumeration and PDH LUID filter
- `GpuSampler` (`new`, `new_for`, `sample`, `close`) - PDH GPU usage
- `GpuMemSampler` (`new`, `new_for`, `sample`, `close`) - PDH GPU dedicated/shared memory
- `WddmGpuSampler` (`new`, `new_for`, `sample`, `close`, `max_fan_rpm`, `max_temp_c`,
  `adapter_index`, `luid_low`, `luid_high`) → `WddmGpuReading` (temperature,
  fan RPM/duty, memory clock, power %); `wddm_list_gpus()` returns raw adapters
- `memory()`, `cpu_name()`, `gpu_name()`, `pick_gpu_name(names)`
- `cpu_temp_c()`, `gsa1_sensor_temp_c(id)`, `wmi_gsa1_temp_c(id)` - Gigabyte GSA1 sensors (CPU = id 2)
- `thermal_zone_temp_c()`, `wmi_thermal_zone_temp_c()` - pure-Blood COM/WMI ACPI thermal zone
- `gpu_temp_c()` - one-shot WDDM GPU temperature
- `ram_temp_c()`

## Dependency

```blood
Dep { name: "blood-info", source: .Path { path: "../blood-info" }, allow_ffi: true }
```

The consuming package needs `ffi: Ffi { symbols: ["@indirect"] }` in its
`package.blood`. All services are FFI services and are provided once at the
program root:

```blood
provide { std.Unsafe } {
    provide {
        bloodinfo.WinInfoSys,   // kernel32 / advapi32 / pdh
        bloodinfo.WinWddmSys,   // gdi32 D3DKMT adapter perf data
        bloodinfo.MemOps,       // pointer read/write thunks (WMI + WDDM buffers)
        bloodinfo.WinWmiSys,    // COM / WMI
        bloodinfo.WmiCall,      // @indirect COM vtable calls
    } { ... }
}
```

No `std.sys.Process`/`std.sys.Env` needs are required; nothing is spawned and
no vendor DLL is loaded (the executable imports only Windows system libraries:
kernel32, advapi32, gdi32, pdh, ole32, oleaut32).

## Project layout

| File | Responsibility |
| --- | --- |
| `bloodinfo.blood` | public `Snapshot`, `Sampler`, `gpus()`, `GpuInfo`, high-level API |
| `win_wddm.blood` | WDDM adapter enumeration, registry names, perf data/caps (`gdi32`) |
| `win_info.blood` | CPU times, memory status, PDH GPU usage/VRAM, registry helpers |
| `win_mem.blood` | `MemOps` pointer read/write thunks shared by WDDM and WMI |
| `win_wmi.blood` | pure-Blood COM/WMI client, Gigabyte GSA1 temperature |
| `blood_info_tests.blood` | unit tests (`blood test`) |

## Notes

- GPU temperature/fan/clock come from WDDM `D3DKMTQueryAdapterInfo`
  (`KMTQAITYPE_ADAPTERPERFDATA`). This is the same OS path Task Manager uses,
  works for any WDDM 2.4+ display driver (AMD, NVIDIA, Intel) and needs no
  vendor library. When the driver does not answer the query the fields are
  `None`. Hotspot, VRAM temperature, core clock and voltage are not part of
  the WDDM perf data.
- CPU temperature: on Gigabyte boards the BIOS exposes `GSA1_ACPIMethod` in
  `ROOT\WMI`. `ZFCGetCurrentTemp(id=2)` is the CPU package sensor (verified on
  a B650 GAMING X AX / Ryzen 5 7500F: 51 °C idle, 62–65 °C under CPU load,
  while the ACPI thermal zone stayed at 16.85 °C and is not the CPU). The call
  is an instance `ExecMethod` on the singleton `ACPI\PNP0C14\GSADEV0_0`
  instance, resolved at runtime via `__PATH`. It needs an elevated process
  (ACPI-WMI instance access is denied to standard users). On non-Gigabyte
  boards the call fails cleanly and `cpu_temp_c()` is `None`.
- CPU temperature has no ACPI fallback: `cpu_temp_c()` returns the Gigabyte
  GSA1 CPU sensor when available (elevated, Gigabyte board) and `None`
  otherwise. The separate `thermal_zone_temp_c()` helper (ACPI thermal zone via
  `MSAcpi_ThermalZoneTemperature`) is still available for callers who want it,
  but is not used by `Sampler`.
- GSA1 also exposes write methods (PIO/MEM/PCI writes); this library calls
  **only** the read-only `ZFCGetCurrentTemp` method.
- Multi-GPU: PDH counters and WDDM perf data are filtered by the selected
  adapter's LUID; adapters whose driver does not answer the perf query are
  still listed by `gpus()` (with `perf_supported = false`) and can be selected
  safely (temperature/fan fields come back `None`).
- GPU usage comes from PDH (`GPU Engine` counters, Windows 10 1709+); if the
  counters are missing the reading is `0.0`.

## Contributing

Issues and PRs are welcome - hardware reports, new vendor temperature
providers, NVIDIA/Intel validation, Linux/macOS backends, tests and docs. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

**GPL-3.0-only** (strong copyleft, see [LICENSE](LICENSE)).

You can use, modify and distribute loodcount freely, including in commercial
projects, as long as any distributed program that links it (or a modified
version of it) is released under GPL-3.0 as well and its source code is made
available. If you need a permissive or commercial license, open an issue to
discuss it.
