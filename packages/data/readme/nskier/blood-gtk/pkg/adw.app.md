# blood-gtk

GTK4 and Libadwaita bindings for [Blood](https://github.com/anomalyco/blood), along with a pure-Blood GIR/`.ui` code generator and an Elm-style declarative UI library (`adw.app`).

Libadwaita is optional: plain GTK4 applications only depend on `gobject` and `gtk` and do not link `libadwaita-1`. GTK C development headers are not required to compile the C23 shims, though distros that split unversioned `.so` linker symlinks into `-devel` / `-dev` packages still need those linker symlinks installed.

## Packages

- [`pkg/gobject`](pkg/gobject): `linear` `Owned<T>` GObject handles, scoped `Ref<T>`, `GError`, `GMenu`/`GSimpleAction`, pull-mode GLib event loop, and `idle_wake`.
- [`pkg/gtk`](pkg/gtk): Plain GTK4 bindings (no Libadwaita dependency), GIR-generated types, methods, signals, and properties, `GdkTexture`, `GtkPicture`, `GtkOverlay`, `GtkPopover`, `GtkDropDown`, gestures/DnD, `GtkBuilder`, `GtkFileDialog`, `BloodVListModel`, `gtk.VirtualView` (template-and-slot `GridView`/`ListView`), `gtk.Scene` (GPU GSK paintable), `gtk.Spring`, and `gtk.Canvas`.
- [`pkg/adw`](pkg/adw): Libadwaita 1.x bindings (`NavigationView`, `NavigationSplitView`, `BreakpointBin`, `Dialog`, `PreferencesDialog`, `ComboRow`, `SpinRow`, `ExpanderRow`, `PasswordEntryRow`, `WrapBox`, `Avatar`, `BottomSheet`, `ViewStack`, `ViewSwitcherBar`, `ToastOverlay`, `AlertDialog`).
- [`pkg/adw.app`](pkg/adw.app): Declarative Elm/TEA layer over GTK4 and Libadwaita with a headless `TestBackend` for running unit tests without X11 or Wayland.
- [`tools/blood-gir`](tools/blood-gir): Pure-Blood generator for GTK4/Libadwaita `.gir` bindings and typed GtkBuilder / Blueprint `.ui` templates.

## Example

A counter app using `adw.app`:

```blood
namespace counter

@derive(Copy, Eq)
pub enum Msg { Inc, Dec, Reset }

@derive(Copy)
pub struct State {
    pub count: i64 = 0i64
}

fn draw(s: State, mut v: adw.app.View<Msg>) {
    v.page("Counter", "GTK4 + Libadwaita") { mut v =>
        v.title1("${s.count}")
        v.center_row(10i32) { mut v =>
            v.pill("-1", .Dec)
            v.primary_pill("+1", .Inc)
            v.pill("Reset", .Reset)
        }
    }
}

fn on(mut s: State, move msg: Msg, mut cmds: adw.app.Cmds<Msg>) {
    match msg {
        .Inc => s.count += 1i64
        .Dec => s.count -= 1i64
        .Reset => {
            s.count = 0i64
            cmds.toast("Counter reset", 2u32)
        }
    }
}

pub fn main() -> u8 fails { gobject.GError } {
    provide { gobject.Sys, gtk.Sys, adw.Sys } {
        adw.app.launch("Counter", State {}, draw, on)?
    }
}
```

<p align="center">
  <img src="screenshots/counter-light.png" alt="Counter (Light)" width="360" />
  <img src="screenshots/counter-dark.png" alt="Counter (Dark)" width="360" />
</p>

More screenshots (`showcase`, adaptive mobile layout, 100K virtualized list, plain GTK4) are in [`screenshots/`](screenshots/).

## Requirements

- [Blood](https://github.com/anomalyco/blood) `0.0.26` and Clang 18+ (`-std=c23`)
- Linkable shared libraries: `libgtk-4`, `libcairo`, `libgobject-2.0`, `libgio-2.0`, `libglib-2.0`, and `libadwaita-1` (when using `adw` or `adw.app`; on Fedora/Debian install `gtk4-devel`/`libgtk-4-dev` and `libadwaita-devel`/`libadwaita-1-dev` for link-time `.so` symlinks)
- Tested against GTK 4.24+ and Libadwaita 1.10+ (older 4.x/1.x builds work when using APIs available in your installed library version)

For coding agents authoring `blood-gtk` apps, see [`skills/blood-gtk/SKILL.md`](skills/blood-gtk/SKILL.md).

## Usage

Add the packages you need to `package.blood`:

```blood
Package {
    name: "my_app"
    entry: "my_app.main"
    deps: [
        Dep { name: "gobject", source: .Git { url: "https://github.com/nskier/blood-gtk.git", tag: "v0.2.0", path: "pkg/gobject" }, allow_ffi: true },
        Dep { name: "gtk",     source: .Git { url: "https://github.com/nskier/blood-gtk.git", tag: "v0.2.0", path: "pkg/gtk" },     allow_ffi: true },
        Dep { name: "adw",     source: .Git { url: "https://github.com/nskier/blood-gtk.git", tag: "v0.2.0", path: "pkg/adw" },     allow_ffi: true },
        Dep { name: "adw.app", source: .Git { url: "https://github.com/nskier/blood-gtk.git", tag: "v0.2.0", path: "pkg/adw.app" }, allow_ffi: true },
    ]
}
```

For plain GTK4 without Libadwaita, depend only on `gobject` and `gtk`. Run `blood pkg lock` once after adding dependencies.

## Examples

Runnable apps live in [`examples/`](examples/) (`counter`, `showcase`, `plain-gtk`, and `gir-gallery`):

```sh
blood run --release counter.main
blood run --release showcase.main
blood run --release plain_gtk.main
blood run --release gir_gallery.main
blood test --release
```

## Benchmarks

Measured on **Blood `0.0.26`** against C23, C23 + `.ui` (`GtkBuilder`), Rust `gtk4-rs`, and Rust `Relm4` on Fedora 45 (Ryzen 7 5700X, Wayland, GTK 4.24.2, Libadwaita 1.10.0) with full LTO and native CPU tuning on all stacks. The 100K list and declarative rows compare each stack's idiomatic optimized approach (Blood uses `BloodVListModel` and direct reconciler steps; C/Rust use `GtkStringList` and `Relm4` uses `GMainContext` dispatch). Full methodology, workspace `blood check` timings (`4.10 s` cold / `0.010 s` warm across 14 packages), caveats, and raw data are in [`bench/RESULTS.md`](bench/RESULTS.md).

| Metric | C23 | C23 + `.ui` | Rust `gtk4-rs` | Rust `Relm4` | Blood `direct` | Blood `adw.app` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Stripped binary | **27.4 KB** | 43.4 KB | 365.5 KB | 469.7 KB | 190.6 KB | 318.6 KB |
| Clean build (offline, full LTO) | 1.20 s | **0.96 s** | 77.96 s | 79.80 s | 7.72 s | 5.60 s |
| 1-line incremental (med. of 3) | 1.10 s | **0.85 s** | 4.64 s | 6.63 s | 1.10 s | 1.45 s |
| Startup Cairo (20x interleaved) | 157.6 ms | 158.9 ms | 161.2 ms | 158.9 ms | 159.7 ms | **156.9 ms** |
| Startup Vulkan (20x interleaved) | 438.4 ms | 428.4 ms | 424.4 ms | 432.0 ms | 424.6 ms | **421.6 ms** |
| RAM 100K total (Cairo / Vulkan) | 92.5 / 192.0 MB | 92.7 / 191.4 MB | 93.2 / 191.9 MB | 92.9 / 190.6 MB | **71.7** / 170.4 MB | 72.0 / **169.9 MB** |
| Net 100K dirty delta (Cairo / Vulk) | +28.9 / +29.8 MB | +28.8 / +29.4 MB | +29.0 / +29.1 MB | +29.0 / +29.2 MB | +9.4 / +9.8 MB | **+9.4 / +9.4 MB** |
| `update-single` (1/50 labels) | 0.619 µs | 0.607 µs | 0.566 µs | 13.332 µs | **0.470 µs** | 0.736 µs (memo) / 1.663 µs |
| `update-batch50` (50/50 labels) | 32.93 µs | 28.47 µs | 30.36 µs | 42.48 µs | **24.62 µs** | 27.63 µs |
| 100K filter compute (`ERR` / `vulkan`) | 5.32 / 3.23 ms | 5.76 / 3.37 ms | 3.20 / 2.80 ms | 4.12 / 3.53 ms | 1.04 / 1.18 ms | **1.00 / 0.99 ms** |
| 100K filter + `GtkListView` refresh | 83.04 / 85.43 ms | 79.70 / 79.13 ms | 80.88 / 80.24 ms | 81.18 / 84.11 ms | 19.70 / **17.01 ms** | **8.13** / 20.68 ms |

## License

MIT. See [LICENSE](LICENSE).
