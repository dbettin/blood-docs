# ferrocal-blood

**A complete, zero-dependency CALPHAD computational thermodynamics and kinetics ecosystem written 100% in pure [Blood](https://github.com/anomalyco/blood) (`0.0.26`).**

`ferrocal-blood` implements the full scientific stack across 5 workspace packages (~29,300 lines of pure Blood, zero FFI, zero C/C++/Python dependencies, compiling to a single 1.0 MB native LLVM binary):

- **`ferrocal`** (`caps: []`): SGTE `.tdb` parser/writer + ChemSage `.dat` parser, full thermodynamic model compiler with exact `Dual2`/`HyperDual` automatic differentiation, global convex-hull LP + Helmert tangent-space KKT Newton equilibrium solver, general multi-condition solver, and 1D/2D/ternary/isopleth phase diagram mappers.
- **`ferro_scheil`** (`caps: []`): Gulliver-Scheil, Equilibrium (Lever), Brody-Flemings, Clyne-Kurz, Ohnaka (Plate/Columnar), Dynamic Arrhenius `D(T)`, per-solute, and native TDB-mobility back-diffusion solidification engine, plus Kou (2015) and Clyne-Davies (1975) hot-cracking susceptibility and effective `Cp_eff` latent heat curves.
- **`ferro_espei`** (`caps: []`): Stage-1 SGTE/Redlich-Kister (`0..=6`) + Ternary Muggianu parameter generation with Ridge-SVD and AICc model selection, native `std.json` ESPEI dataset loader, SGTE `.tdb` emitter, Stage-2 joint Bayesian log-posterior (`HM`/`SM`/`CPM`, `ACR`/`LNA`, 2/3-phase `ZPF`), BFGS MAP optimizer, Goodman-Weare affine-invariant ensemble MCMC (`Stretch`, `DifferentialEvolution`, `Hybrid`), and Vehtari split-chain R-hat + Geyer IPS ESS diagnostics.
- **`ferro_kawin`** (`caps: []`): Multicomponent Classical Nucleation Theory (homogeneous matrix tangent plane, bulk/dislocation/grain-boundary/edge/corner sites, sphere/needle/plate/cuboidal shapes, coherency-loss strain energy, `gamma(T)`), coupled multi-precipitate Eulerian finite-volume KWN solver, and 1D multicomponent Andersson-Agren volume-fixed `SinglePhase` + `Homogenization` (`Wiener`, `Hashin-Shtrikman`, `Labyrinth`) diffusion solver.
- **`ferrocal_cli`** (`entry: "ferrocal_cli.main"`): Native command-line tool (`info`, `eq`, `liquidus`, `map`, `scheil`, `bench`, `selftest`) reading real `.tdb` and `.dat` files directly.

## Quick Start

Requires the [Blood `0.0.26` toolchain](https://github.com/anomalyco/blood).

```bash
git clone https://github.com/AzrielTheHellrazor/ferrocal-blood.git
cd ferrocal-blood

# Type-check, lint (0 findings), and run all 61 tests on native LLVM
blood check --all-errors
blood lint
blood test --engine native

# Build standalone 1.0 MB native CLI binary
blood build ferrocal_cli.main -o ferrocal-blood

# Run built-in 4-library end-to-end showcase
./ferrocal-blood selftest
```

### Example CLI Commands on Real TDB / ChemSage DAT Files

```bash
# Inspect database elements, species, phases, functions, and parameters
./ferrocal-blood info alzn_mey.tdb

# Compute multicomponent equilibrium (GM, HM, SM, CPM, VM, mu, active phases)
./ferrocal-blood eq saf2507.tdb FE,CR,NI 1200 0.68,0.25,0.07

# Compute liquidus temperature
./ferrocal-blood liquidus alzn_mey.tdb AL,ZN LIQUID 0.7,0.3 600 950

# Map a 21x21 binary phase diagram (441 points + tie-lines + ZPF boundaries)
./ferrocal-blood map alzn_mey.tdb AL,ZN 450 950 21 21

# Run Scheil solidification with Kou & Clyne-Davies hot-cracking metrics
./ferrocal-blood scheil alzn_mey.tdb AL,ZN LIQUID 0.7,0.3 600 2.0 --model scheil

# Benchmark parse, compile, cold eq, warm eq, and 21-point isotherm
./ferrocal-blood bench alzn_mey.tdb AL,ZN 550 0.6,0.4 --iters 50
```

## Real-World Parity and Speed Benchmarks vs `pycalphad 0.13.0`

Measured on Apple Silicon (macOS arm64), single-threaded, comparing the native LLVM binary built from `ferrocal-blood` against `pycalphad 0.13.0` on published SGTE `.tdb` databases:

| Database & Condition | `pycalphad` GM (J/mol) | `ferrocal-blood` GM (J/mol) | GM Delta | Active Phases Match | `pycalphad` Eq | `ferrocal-blood` Cold / Warm Eq | Speedup (Cold / Warm) |
|---|---:|---:|---:|---|---:|---:|---:|
| `alzn_mey.tdb` (Al-40Zn, 550 K) | -20964.8281 | -20964.8218 | 0.00003% | `FCC_A1(0.6923), HCP_A3(0.3077)` | 48.69 ms | 0.25 ms / 0.11 ms | **192x / 451x** |
| `crfe_bcc_magnetic.tdb` (Cr-50Fe, 800 K, IHJ mag) | -31417.1920 | -31417.1713 | 0.00007% | `BCC_A2(1.0000)` | 36.69 ms | 0.17 ms / 0.04 ms | **215x / 853x** |
| `alfe.tdb` (Al-50Fe, 1000 K, Order-Disorder B2) | -69254.6139 | -69254.6075 | 0.00001% | `B2_BCC(0.9978), AL2FE(0.0022)` | 160.45 ms | 1.24 ms / 0.49 ms | **130x / 324x** |
| `saf2507.tdb` (Fe-25Cr-7Ni duplex, 1200 K) | -60914.0423 | -60914.0068 | 0.00006% | `FCC_A1(0.6165), BCC_A2(0.3835)` | 333.39 ms | 7.03 ms / 4.12 ms | **47x / 81x** |
| `alzn_mey.tdb` 21x21 Binary Map (441 pts + ZPF) | - | 441/441 converged | - | 22 tie-lines, 38 ZPF segments | 197.28 ms | 59.23 ms | **3.3x** |

Additional industrial & extended-model verification:
- **`mc_al.tdb`** (284 KB MatCalc industrial database: 185 phases, 1,986 parameters): parses in **5.97 ms**, compiles 51 active Al-Mg-Zn phases in **6.30 ms**, solves 21-point isotherm at **4.49 ms/pt** (`21/21` converged, `kkt = 1.58e-10`).
- **`alfeo_ionic.tdb`** (Al-Fe-O 2-sublattice `:Y` ionic liquid + Spinel at 1900 K): converges 3-phase `IONIC_LIQ#1 + IONIC_LIQ#2 + SPINEL_B` (`kkt = 5.09e-8`) in **53.97 ms** vs 796.46 ms in `pycalphad` (**14.8x**).
- **`Be-F-Li.dat`** (ChemSage `.dat` MQMQA `SUBQ` FLiBe molten salt at 900 K): converges (`kkt = 1.22e-11`) in **3.93 ms**.
- **1D Andersson-Agren Diffusion (`ferro_kawin`)**: exact conservative finite-volume mass balance to **`1.67e-16`**.

## Using `ferrocal` as a Pure Zero-Capability Library

The root package (`ferrocal`) and all three ecosystem libraries (`ferro_scheil`, `ferro_espei`, `ferro_kawin`) declare `caps: []` and zero FFI. They can be consumed directly from any Blood `0.0.26` project via `.Git`:

```blood
Package {
    name: "my_alloy_app"
    version: "0.1.0"
    caps: []
    src: "src"
    deps: [
        Dep {
            name: "ferrocal"
            source: .Git { url: "https://github.com/AzrielTheHellrazor/ferrocal-blood.git", rev: "v0.1.0" }
            caps: []
        }
    ]
}
```

```blood
namespace my_alloy_app

pub fn run_calc(tdb_text: str) -> f64 fails { ferrocal.FerrocalError } {
    let db = ferrocal.tdb.parse_auto(tdb_text)?
    let sys = ferrocal.model.compile_system(db, ["AL", "ZN"], .None)?
    let opts = ferrocal.solver.SolverOptions.default()
    let eq = ferrocal.solver.solve_equilibrium(sys, 550.0, ferrocal.P_STD, [0.6, 0.4], opts)?
    eq.gm
}
```

## Workspace Architecture

```text
ferrocal-blood/
├── workspace.blood              # 5-member Blood 0.0.26 workspace
├── package.blood                # ferrocal (core CALPHAD engine, caps: [])
├── src/
│   ├── lib.blood                # Constants (R_GAS, P_STD) and FerrocalError
│   ├── math/                    # Dense linalg, Jacobi eigen, SVD, Helmert nullspace, Simplex LP, Dual/Dual2/HyperDual AD
│   ├── tdb/                     # Arena-indexed AST, SGTE .tdb parser/writer, ChemSage .dat parser
│   ├── model/                   # CEF, RK 0..6, Muggianu, IHJ/Xiong magnetic, Order-Disorder, :Y/:I/:G/:A, MQMQA, QKT, V0/VA/VK, GD, Einstein, DICTRA mobility, CustomEnergyExpr
│   └── solver/                  # Sampler, convex-hull LP, Helmert KKT Newton, spinodal split, general multi-condition solver, liquidus/T0, phase mappers
├── scheil/                      # ferro_scheil (solidification + Kou/Clyne-Davies hot cracking, caps: [])
├── espei/                       # ferro_espei (Stage-1 AICc + std.json loader + Stage-2 BFGS/MCMC + Vehtari R-hat/ESS, caps: [])
├── kawin/                       # ferro_kawin (shape/coherency, CNT, multi-precip KWN, 1D Andersson-Agren diffusion, caps: [])
└── cli/                         # ferrocal_cli (native CLI binary, caps: [.Fs, .Stdio, .Env, .Clock, .Random, .Scheduler])
```

## Supported Thermodynamic & Kinetic Models

- **Core CALPHAD (`ferrocal`):** Compound Energy Formalism (CEF), Redlich-Kister (`0..=6`) with exact `*` wildcard expansion, Ternary Muggianu, Reciprocal interactions, Inden-Hillert-Jarl & Xiong magnetic models, Order-Disorder (`DIS_PART` / `NEVER_DIS`), 2-sublattice `:Y` ionic liquids, `:I` ionic solids with electroneutrality constraints, `:G` ideal gas (`RTLNP` pressure scaling), `:A` Bradley-Pitzer aqueous electrolyte model, `MQMQA` (`SUBG`/`SUBQ`) molten salts, Kohler-Toop (`QKT`), molar volume (`V0`/`VA`/`VK`), two-state liquid (`GD`), multi-mode Einstein phonon (`THETA`/`LNTHETA`/`THETAF`), DICTRA atomic mobility (`MQ`/`MF`/`DQ`), and runtime `CustomEnergyExpr` AST terms.
- **Solvers (`ferrocal.solver`):** Global convex-hull LP, Helmert tangent-space Schur-complement KKT Newton, Jacobi-eigenvalue spinodal miscibility-gap splitting, simultaneous general multi-condition Newton (`T`, `P`, `X`, `MU`, `ACR`, compound/solution `ACR`, `HM`, `SM`, `NP`), liquidus/solidus/T0 root-finders, thermodynamic sensitivities, and binary/ternary/isopleth/step phase diagram mappers.
- **Solidification (`ferro_scheil`):** Gulliver-Scheil, Equilibrium (Lever), Brody-Flemings, Clyne-Kurz, Ohnaka (Plate & Columnar), Dynamic Arrhenius `D(T)`, `PerSolute`, `TdbMobility`, Kou (2015), Clyne-Davies (1975), effective heat capacity `Cp_eff`, and batch alloy screening.
- **Parameter Assessment (`ferro_espei`):** Stage-1 SGTE + RK `0..=6` + Ternary Muggianu Ridge-SVD & AICc selection, `std.json` ESPEI dataset loader, SGTE `.tdb` round-trip emitter, Stage-2 joint log-posterior, BFGS MAP optimization, Goodman-Weare `Stretch`/`DifferentialEvolution`/`Hybrid` MCMC, and Vehtari rank-normalized split-chain R-hat & Geyer IPS ESS.
- **Precipitation & Diffusion (`ferro_kawin`):** Sphere/Needle/Plate/Cuboidal shape factors, coherency-loss elastic strain energy, binary & multicomponent CNT on Bulk/Dislocations/Grain Boundaries/Edges/Corners, coupled multi-precipitate Eulerian finite-volume KWN, and 1D multicomponent Andersson-Agren volume-fixed `SinglePhase` & `Homogenization` (`Wiener`, `Hashin-Shtrikman`, `Labyrinth`) diffusion.

## License

[MIT](LICENSE)
