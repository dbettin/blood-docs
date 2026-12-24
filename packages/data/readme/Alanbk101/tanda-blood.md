# Tanda en Blood

Simulador de una **tanda** (ahorro rotativo entre 10 personas) escrito en [Blood](https://github.com/anomalyco/blood), el lenguaje de sistemas de Anomaly. Es un proyecto de práctica para mostrar las ideas centrales de Blood con un ejemplo cotidiano: **efectos con `service` / `layer` / `provide`** y **refinement types**.

![Blood](https://img.shields.io/badge/Blood-0.0.20-8b0000)
![Estado](https://img.shields.io/badge/estado-pr%C3%A1ctica-blue)
![Pruebas](https://img.shields.io/badge/pruebas-2%20pasando-brightgreen)

## Qué hace

Diez personas aportan $1,000 cada semana. Cada semana un número distinto cobra la bolsa completa ($10,000). Al final de las 10 semanas, la caja debe quedar en $0.

El programa corre la misma lógica dos veces, con dos implementaciones distintas de la caja:

| Implementación | Qué hace |
|---|---|
| `CajaConsola` | Lleva el saldo e imprime quién cobra cada semana |
| `CajaAuditor` | No imprime nada; revisa que todo lo que entró haya salido |

```text
=== Tanda de 10 numeros, $1000 por semana ===
Semana 1: cobra el numero 1 -> $10000
Semana 2: cobra el numero 2 -> $10000
...
Semana 10: cobra el numero 10 -> $10000
Saldo final de la caja: $0
Auditoria OK: todo lo que entro, salio.
```

## Cómo funciona

### 1. La lógica solo pide una `Caja`

`Caja` es un **service**: dice qué operaciones existen, pero no cómo se hacen. La lógica de la tanda declara que la usa con `needs { Caja }` y no sabe nada de consolas ni auditorías.

```rust
service Caja {
    fn aportar(semana: u64, persona: u64, monto: Aportacion)
    fn pagar(semana: u64, persona: u64, monto: u64)
    fn resultado() -> u64
}

fn correr_semana(semana: u64, personas: u64, aportacion: Aportacion) needs { Caja } {
    for persona in 1..=personas {
        Caja.aportar(semana, persona, aportacion)
    }
    let bolsa: u64 = personas * aportacion
    Caja.pagar(semana, semana, bolsa)
}
```

### 2. Cada `layer` implementa la caja a su manera

```rust
layer CajaAuditor: Caja {
    let entro: std.sync.Shared<std.sync.Mutex<u64>> = std.sync.Shared.new_mutex<u64>(0)
    let salio: std.sync.Shared<std.sync.Mutex<u64>> = std.sync.Shared.new_mutex<u64>(0)

    fn aportar(semana: u64, persona: u64, monto: Aportacion) {
        entro.with_mutex(|mut e: u64| { e = e + monto })
    }
    fn pagar(semana: u64, persona: u64, monto: u64) {
        salio.with_mutex(|mut s: u64| { s = s + monto })
    }
    // ...
}
```

### 3. `main` elige cuál usar con `provide`

```rust
let saldo_final: u64 = provide { CajaConsola } {
    correr_tanda(personas, aportacion)
    Caja.resultado()
}

let diferencia: u64 = provide { CajaAuditor } {
    correr_tanda(personas, aportacion)
    Caja.resultado()
}
```

Mismo código de negocio, dos comportamientos, sin mocks ni herencia.

### 4. Un refinement type impide aportaciones de $0

```rust
type Aportacion = u64 where self > 0
```

Si alguien escribe `let aportacion: Aportacion = 0`, el programa **no compila** (`contract_violation_static`).

## Requisitos

| Sistema | Necesita |
|---|---|
| Linux x86-64 / WSL2 | glibc 2.27+, Clang 16+, CPU con AVX2 (Intel Haswell / AMD Zen o más nueva) |
| macOS 15+ Apple Silicon | Xcode Command Line Tools |
| Windows nativo | Experimental; se recomienda WSL2 con Ubuntu 24.04 |

## Instalación

En Ubuntu (o WSL2 con Ubuntu 24.04):

```sh
sudo apt update && sudo apt install -y clang curl git
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
sh install.sh
```

Agrega Blood al `PATH`:

```sh
# fish
fish_add_path ~/.blood/bin

# bash
echo 'export PATH="$HOME/.blood/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
```

Comprueba con `blood --version`.

## Uso

```sh
git clone https://github.com/Alanbk101/tanda-blood.git
cd tanda-blood
blood run     # corre la tanda
blood test    # corre las pruebas
blood lint    # revisa el estilo
```

La primera compilación tarda unos segundos; las siguientes reutilizan la caché en `.blood/`.

## Pruebas

| Prueba | Qué comprueba |
|---|---|
| `la caja cuadra` | Con `CajaAuditor`, lo que entra es igual a lo que sale |
| `la aportacion debe ser mayor a 0` | `Aportacion.check(0)` es `.None` y `Aportacion.check(1000)` es `.Some` |

## Estructura

```text
tanda-blood/
├── package.blood   # nombre del paquete y función de entrada (tanda.main)
├── tanda.blood     # service, layers, lógica, main y pruebas
├── TUTORIAL.md     # tutorial completo del lenguaje Blood
└── .gitignore      # ignora la caché de compilación .blood/
```

## Ejercicios

1. Agrega una layer `CajaComision` que cobre 2% de cada pago y regrese cuánto se juntó.
2. Usa `type Personas = u64 where self >= 2 && self <= 20` en `correr_tanda` y prueba con 1 y con 25.
3. Cambia el orden de cobro (la semana 1 cobra el número 10) y escribe un `test` que lo confirme.

## Aviso

Blood está en **pre-alpha**: la sintaxis puede cambiar entre versiones y no hay compatibilidad hacia atrás antes de la 1.0. Este proyecto se probó con Blood 0.0.19 y 0.0.20.

## Recursos

- [Tutorial completo de Blood en español](TUTORIAL.md): de cero a tu primer programa
- [Repositorio de Blood](https://github.com/anomalyco/blood)
- [Guía del lenguaje](https://github.com/anomalyco/blood/blob/main/docs/guide/language.md)
- [Guía de efectos](https://github.com/anomalyco/blood/blob/main/docs/guide/effects.md)
- Documentación offline: `blood guide`

## Autor

**Alan Enríquez**, desarrollador fullstack en Ensenada, B.C.

[GitHub @Alanbk101](https://github.com/Alanbk101) · [X @ACrypt0b](https://x.com/acrypt0b)
