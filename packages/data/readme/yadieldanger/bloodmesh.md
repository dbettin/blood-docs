# BloodMesh 0.1.0

Motor de modelado 3D paramétrico escrito en **Blood**. Expone el mismo núcleo mediante una CLI para scripts y un servidor **MCP (Model Context Protocol)** sobre stdio para agentes de IA. Esta revisión usa **Blood 0.0.22** y añade modelado de alto nivel para que un agente describa piezas con una receta corta en vez de calcular vértices.

- Siete familias paramétricas: `box`, `sphere`, `cylinder`, `cone`, `torus`, `plane` y **`gear` nativo**.
- `gear` genera un engranaje recto de una sola malla cerrada con eje pasante real, cubo, llanta y radios en la misma superficie.
- **Recetas `.bmesh`**: variables, constructores, ensamblaje `join`/`part`, tuberías de transformación y patrones `radial`/`linear`. Se evalúan con `eval` o con la herramienta MCP `eval_script`.
- **Diagnóstico topológico** con `check` o `scene_check`: componentes conexas, bordes abiertos, aristas no manifold, volumen con signo y avisos por partes y caja envolvente.
- **Vista previa multívista PNG** generada por el rasterizador Blood: hoja de contacto con vistas `iso`, `front`, `back`, `left`, `right` y `top`.
- Escena editable, persistencia JSON atómica y exportación a **OBJ + MTL**, **STL ASCII** y **SVG**.
- **12 herramientas MCP** publicadas por `tools/list`. Se conservan las 10 anteriores y se agregan `eval_script` y `scene_check`.
- Binario compilado `bloodmesh.exe`. Pruebas nativas Blood: **30**. Suites externas sobre el binario: **13**.

## Inicio rápido

```powershell
cd C:\Users\Yadiel\bloodmesh
.\bloodmesh.exe --version

# Revisar el ejemplo incluido (solo lectura)
.\bloodmesh.exe --scene escenas\engranaje.json check --pretty

# Evaluar una receta, reemplazar la escena y generar una hoja PNG
.\bloodmesh.exe --scene escenas\engranaje.json eval escenas\engranaje.bmesh --preview escenas\engranaje_preview.png --pretty

# Ver el resultado en el visualizador 3D nativo
.\bloodmesh.exe --scene escenas\engranaje.json view

# Agregar un engranaje nativo directamente a otra escena
.\bloodmesh.exe --scene demo\escena.json add gear --name Engranaje --teeth 18 --module 0.2 --thickness 0.38 --bore 0.235 --spokes 6 --tooth-segments 8 --position 0 0.6 0

# Exportar la escena example a OBJ/MTL
.\bloodmesh.exe --scene escenas\engranaje.json export escenas\engranaje.obj
```

El ejemplo `escenas\engranaje.bmesh` produce dos objetos: un engranaje dorado de 18 dientes (`#d9a441`, 2592 vértices crudos, 5184 triángulos) sobre un pedestal cilíndrico pizarra (`#33475b`, 260 vértices crudos, 256 triángulos). La receta renderiza `iso` y `top`, cada vista de 480 × 320 px, en una hoja final de 960 × 320 px. El reporte de `check` da 2 objetos cerrados, 0 bordes de frontera, 0 aristas no manifold, 2 cáscaras y ningún aviso.

`escenas\engranaje.json` y `escenas\engranaje_preview.png` son artefactos regenerables de ese ejemplo. Si se omite `--scene`, la CLI usa `.bloodmesh\scene.json` bajo el directorio de trabajo actual.

## Requisitos y compilación

El binario compilado no necesita el compilador en tiempo de ejecución. Para recompilar desde fuentes:

- **Blood `0.0.22`**, disponible en `C:\Users\Yadiel\tools\blood-0.0.22\bin\blood.exe`. Las fuentes usan la propiedad de valores de esa versión (`move`, `.clone()`, parámetros leídos como préstamos).
- LLVM/clang en `C:\Program Files\LLVM\bin`.
- Windows y PowerShell. Las pruebas externas requieren Python 3.10+ (probadas con Python 3.14.2) y solo la biblioteca estándar.

```powershell
$env:PATH = "C:\Program Files\LLVM\bin;C:\Users\Yadiel\tools\blood-0.0.22\bin;$env:PATH"
Set-Location C:\Users\Yadiel\bloodmesh
blood check --all-errors
blood lint
$env:BLOOD_NO_VERDICT_CACHE = "1"
blood test --all-errors
blood build bloodmesh.main -o bloodmesh.exe
python tools\generate_mcp_schema.py --check
python tests\smoke.py
```

`blood check --all-errors` debe responder `ok: check`, `blood lint` debe informar `0 lint findings` y la compilación debe informar `built bloodmesh.main -> bloodmesh.exe`. `tests\smoke.py --exe RUTA` prueba otro binario; `tests\smoke.py mcp` o `tests\smoke.py recipe` filtran suites por nombre. Las pruebas externas crean directorios temporales aislados y no modifican las escenas del proyecto.

## CLI

```text
bloodmesh [--scene RUTA] [--pretty] <comando> [opciones]
```

| Comando | Función |
| --- | --- |
| `init` | Crea una escena vacía en `--scene`. Falla si el archivo ya existe; nunca lo sobrescribe. |
| `info` | Formato, versión, `next_id`, número de objetos, vértices y triángulos crudos, y bounds de toda la escena. |
| `list` | Objetos en orden de escena con `id`, `name`, `kind`, `position`, `color`. |
| `get ID_O_NOMBRE` | Objeto completo, incluidos `params`, rotación y escala. |
| `add TIPO [opciones]` | Agrega una primitiva o `gear` y devuelve el objeto creado. |
| `update ID_O_NOMBRE [opciones]` | Cambia solo los campos suministrados. El tipo no se puede cambiar. |
| `duplicate ID_O_NOMBRE [--offset X Y Z] [--name NOMBRE]` | Copia forma, rotación, escala y color; el desplazamiento solo afecta la posición. |
| `delete ID_O_NOMBRE` | Elimina el objeto y guarda la escena. |
| `bounds [ID_O_NOMBRE]` | Bounds del objeto indicado o de toda la escena. Sin geometría, `bounds` es `null`. |
| `check` | Diagnóstico topológico de solo lectura sobre la escena indicada; no crea archivos ausentes. |
| `eval RECETA.bmesh [opciones]` | Evalúa una receta completa, opcionalmente genera vista previa y reemplaza la escena de forma atómica. |
| `export ARCHIVO [opciones]` | Exporta según la extensión o `--format`. |
| `render ARCHIVO.png [opciones]` | Renderiza un cuadro único con el rasterizador software; admite cámara, rejilla y HUD. |
| `view [opciones]` | Abre el visualizador 3D nativo Win32 con recarga en vivo. |
| `mcp` | Inicia el servidor MCP JSON-RPC por stdin/stdout. No acepta posicionales. |
| `version`, `-V`, `--version` | Versión del motor en JSON. |
| `help`, `-h`, `--help`, sin argumentos | Ayuda en texto plano por stdout. |

Opciones globales: `--scene RUTA` (también `--scene=RUTA`), `--pretty` (JSON indentado, incluidos errores de la CLI) y `--help`/`--version`. Se extraen de cualquier posición de la línea de comandos. La ayuda en texto plano de `cli.blood` documenta también las opciones de recetas.

### Transformaciones y materiales

| Opción | Aplica a | Significado |
| --- | --- | --- |
| `--name TEXTO` | todas | Nombre único; recorta espacios exteriores; máximo 128 bytes UTF-8, sin controles. |
| `--position X Y Z` | todas | Traslación en espacio de mundo. Por defecto `0 0 0`. |
| `--rotation X Y Z` | todas | Grados Euler aplicados X, luego Y, luego Z. Por defecto `0 0 0`. |
| `--scale X Y Z` o `--scale S` | todas | Escala local positiva. El escalar se expande a `[S,S,S]`. Por defecto `1 1 1`. |
| `--color #RGB` o `#RRGGBB` | todas | Se normaliza a `#rrggbb` minúsculas. Por defecto `#c8ccd8`; para `gear`, `#d9a441`. |
| `--offset X Y Z` | `duplicate` | Traslación sumada a la posición de la copia. `[0,0,0]` permitido. |
| `--format obj\|stl\|svg` | `export` | Fuerza formato aunque la extensión sea distinta o no exista. |
| `--width N`, `--height N` | `export` SVG | Píxeles del viewport, `64..4096`; por defecto `960` y `720`. |
| `--preview RUTA.png`, `--views LISTA`, `--width N`, `--height N` | `eval` | Hoja PNG opcional, vistas y tamaño de cada celda; ver Recetas y vista previa. |

Vectores aceptados por la CLI: tokens separados (`--position 1 2 3`), comas (`--position 1,2,3`) o corchetes (`--position "[1, 2, 3]"`). `--scale` y `--size` aceptan además un escalar. Las opciones de un solo valor aceptan `--flag=valor`; para `torus` se aceptan guion y guion bajo (`--major-radius`/`--major_radius`, etc.) y para `gear`, `--tooth-segments`/`--tooth_segments`.

### Primitivas

Todas están centradas en el origen local. `Y` es el eje vertical.

| Tipo | Opciones específicas y valores por defecto | Límites |
| --- | --- | --- |
| `box` | `--size X Y Z` o `--size S`, por defecto `1 1 1` | Componentes positivos; caja alineada a ejes locales. |
| `sphere` | `--radius 1`, `--segments 24` | Radio positivo; `segments` entre `4` y `1024`. Polos en `-Y` y `+Y`. |
| `cylinder` | `--radius 1`, `--height 2`, `--segments 24` | Radio y altura positivos; `segments` entre `3` y `1024`. Eje `Y`, tapas incluidas. |
| `cone` | `--radius 1`, `--height 2`, `--segments 24` | Radio y altura positivos; `segments` entre `3` y `1024`. Base en `-Y`, ápice en `+Y`. |
| `torus` | `--major-radius 2`, `--tube-radius 0.5`, `--segments 32`, `--tube-segments 12` | Radios positivos, `tube_radius < major_radius` estricto; `segments` `3..1024`; `tube_segments` `3..512`. Anillo en `XZ` alrededor de `Y`. |
| `plane` | `--width 2`, `--depth 2` | Ancho y profundidad positivos. Cuadrilátero en `y=0`, normal `+Y`, dos triángulos; es una superficie abierta. |
| `gear` | `--teeth 18`, `--module 0.2`, `--thickness 0.38`, `--bore 0.235`, `--spokes 6`, `--tooth-segments 8` | Sólido nativo cerrado; restricciones detalladas abajo. |

Límites numéricos generales: tamaños, radios, alturas, ancho/profundidad y componentes de escala son finitos, positivos y `<= 1000000`. Posición y rotación son finitas y están entre `-1000000` y `1000000`. La CLI rechaza `NaN`, infinito y enteros negativos en contadores. La misma validación se aplica antes de modificar la escena, por lo que una operación fallida no consume IDs ni altera el archivo.

### `gear`: engranaje nativo de una sola cáscara

`gear` no ensambla cajas y cilindros: construye una única malla indexada y soldada, cerrada, orientable, de género 1. Nueve anillos concéntricos se loftan alrededor de `Y` desde el radio del eje pasante hasta la cresta de los dientes. El cubo, la llanta y los radios sobresalen topológicamente de la misma superficie; el alma entre radios está recessada (el espesor visible baja) sin huecos ni piezas interpenetradas. El fondo es plano en `y = -thickness/2`; la cara superior es `+thickness/2` en cubo, radios y dientes y se hunde suavemente en el alma entre radios.

Con `z = teeth`, `m = module`, `T = teeth * tooth_segments`:

| Cantidad | Fórmula o valor |
| --- | --- |
| Radio primitivo | `pitch = m * z / 2` |
| Radio exterior nominal | `pitch + m` |
| Radio de raíz | `pitch - 1.25 * m` |
| Radio del cubo | `max(bore * 1.3, pitch * 0.32)` |
| Radio interior de llanta | `pitch * 0.64` |
| Muestras angulares | `T = z * tooth_segments`, una vuelta completa |
| Vértices | `18 * T` |
| Triángulos | `36 * T` |
| Aristas únicas | `54 * T` (diagnóstico; derivado para `z >= 8`) |
| Color por defecto | `#d9a441` |

Valores por defecto y límites:

- `teeth`: entero `8..256`; por defecto `18`.
- `module`: real positivo, finito y `<= 1000000`; por defecto `0.2`. En JSON, CLI y recetas el argumento se llama `module`/`--module` (`module_width` en el enum interno `Shape.Gear`).
- `thickness`: real positivo, finito y `<= 1000000`; por defecto `0.38`. Es la altura total del fondo plano a la cresta.
- `bore`: real positivo, finito y `<= 1000000`; por defecto `0.235`. Es el radio de un orificio pasante real, no una mancha de color.
- `spokes`: entero `0..24`; por defecto `6`. Con `0` el alma no tiene radios realzados.
- `tooth_segments`: entero `4..12`; por defecto `8`. Más muestras suavizan el perfil dentado.
- Validación geométrica adicional: el radio exterior no puede exceder `1000000`; se rechaza `hub >= 0.85 * rim_inner` (eje demasiado grande para módulo/dientes); se rechaza `rim_inner >= 0.97 * root` (dientes no resolubles).

Un engranaje de 18 dientes y 8 muestras por diente tiene `T = 144`, **2592 vértices** y **5184 triángulos**. Sus bounds locales son aproximadamente `X 3.965779`, `Y 0.38`, `Z 4.0`, centrados en el origen. El diagnóstico nativo reporta 7776 aristas únicas, 0 de frontera, 0 no manifold, 1 cáscara y volumen firmado aproximadamente `3.5141778046` (positivo, winding exterior). `add`, `update` y `duplicate` aceptan y conservan los parámetros de `gear`; `update` puede cambiar solo `--teeth`, `--module`, etc. y regenera la forma.

### Semántica geométrica

- Coordenadas de mano derecha, **Y arriba**. La transformación local a mundo es `mundo = posicion + Rz(rot.z) * Ry(rot.y) * Rx(rot.x) * (local * escala)`: primero escala local, luego rotaciones activas en orden X, Y, Z, luego traslación. Solo se admiten escalas positivas.
- Las caras de los sólidos tienen winding exterior; el volumen con signo es positivo. El plano es una cara simple abierta con normal `+Y`; su volumen de diagnóstico es `0` porque no encierra un sólido.
- La teselación evita triángulos degenerados en polos, tapas y costuras. La normal de cada triángulo es `normalize(cross(b-a, c-a))`. OBJ y STL redondean a 6 decimales; SVG a 2.
- `vertices` en respuestas de escena e `info` es la cantidad de vértices de malla generados, incluyendo duplicados por caras, costuras o tapas. `check` informa aparte los vértices únicos tras soldar para topología.
- `bounds` es la caja alineada a ejes de mundo calculada sobre los vértices transformados: `min`, `max`, `center = (min+max)/2`, `size = max-min`. En escena vacía o ausente es `null`.

### Identidad y edición

- IDs generados `obj_1`, `obj_2`, ... con `next_id` monotónico persistido; nunca se reutilizan.
- Si se omite nombre, se genera un nombre único como `box_1`, `sphere_2`, `crate_copy` o `crate_copy_8`. Los nombres distinguen mayúsculas; `update` no cambia `kind`.
- En la escena JSON `kind` es `"gear"` y `params` guarda `{"teeth": entero, "module": real, "thickness": real, "bore": real, "spokes": entero, "tooth_segments": entero}`. El formato de escena sigue siendo `bloodmesh` versión `1`.
- `init` es la única operación que exige que la escena no exista. Lecturas y ediciones sobre una ruta inexistente parten de una escena vacía; `add` crea archivo y directorios padre. Las lecturas (`info`, `list`, `get`, `bounds`, `check`) no crean archivos.

### Salida, errores y códigos de salida

La CLI escribe **solo JSON por stdout** en éxito; con `--pretty` lo indenta. En error no escribe stdout: imprime un único objeto JSON en stderr, indentado si se pidió `--pretty`, y termina con código `1`. Los errores de receta incluyen `recipe line L, column C: ...` cuando corresponden al analizador.

```json
{"ok":false,"error":{"code":"invalid_argument","message":"recipe: gear: gear teeth must be between 8 and 256"}}
```

| `error.code` | Cuándo |
| --- | --- |
| `invalid_argument` | Argumento desconocido o inaplicable, tipo incorrecto, valor fuera de rango, nombre duplicado, escena existente en `init`, formato no soportado, receta inválida, escena corrupta o incompatible, límite de exportación/render/preview excedido. |
| `not_found` | ID/nombre de objeto inexistente, o archivo de receta inexistente en `eval`. |
| `io_error` | No se pudo leer, inspeccionar, crear directorio, escribir o decodificar UTF-8 en el sistema de archivos. |

`add`, `update` y `duplicate` devuelven el objeto creado/modificado sin envoltorio. `delete` devuelve `{"ok":true,"deleted":"obj_1","name":"..."}`. `get` devuelve `{"ok":true,"object":{...}}`. `list`, `info`, `bounds`, `export`, `render`, `init`, `check`, `eval` y `version` incluyen `ok:true`. La ayuda es texto plano.

## Recetas `.bmesh`

Una receta es un programa pequeño y determinista que describe geometría de alto nivel. Se evalúa completo en memoria antes de reemplazar la escena. La misma sintaxis se usa en archivos con `eval` y en el texto de `script` de `eval_script`.

```text
# Engranaje recto nativo sobre pedestal (archivo escenas\engranaje.bmesh)
n = 18
mod = 0.2
t = 0.38

engranaje = gear(teeth=n, module=mod, thickness=t, bore=0.235, spokes=6)
  | mat("brass")
  | at(0, 0.6, 0)

pedestal = cylinder(r=2.5, h=0.24, segs=64)
  | mat("slate")
  | at(0, 0, 0)

part("conjunto", join(engranaje, pedestal))
preview(views=["iso", "top"], size=[480, 320])
```

### Léxico y evaluación

- Comentarios desde `#` hasta fin de línea. Una instrucción termina en salto de línea o `;`; las líneas en blanco se ignoran.
- Una tubería `|` puede ir en la misma línea o después de un salto: `expr | op(...)` o `expr\n  | op(...)`. Dentro de paréntesis se permiten saltos de línea y comas como separadores; no se admite coma final vacía.
- Cadenas con comillas dobles o simples; escapes reconocidos `\n`, `\t`, `\"`, `\\` y el carácter escapado simple. UTF-8 permitido en textos y comentarios. Números decimales con signo y exponente (`18`, `-0.235`, `1.5e-3`).
- Listas `[a, b, c]` y vectores `[x, y, z]`. Paréntesis agrupan expresiones.
- Asignación `nombre = expresion`; los nombres son `[A-Za-z_][A-Za-z0-9_]*` y distinguen mayúsculas. Una asignación posterior al mismo nombre actualiza su valor sin duplicar el binding. No hay `let`, tipos, funciones definidas por el usuario, condicionales, bucles, aritmética ni evaluación de cadenas. Los patrones `radial` y `linear` son la repetición incorporada.
- Llamada `funcion(arg1,arg2, nombre=valor, ...)` o constructor seguido de tuberías. Los argumentos con nombre se escriben `clave=valor` y pueden aparecer en cualquier orden. Los constructores no aceptan argumentos posicionales: todos sus parámetros son con nombre. El orden de operaciones de una tubería es significativo.
- Salida: toda expresión desnuda que produzca geometría se agrega a las salidas explícitas, en orden. `preview(...)` es una directiva y no produce geometría. Si no hubo salidas explícitas, se emiten todos los bindings de geometría según su orden de declaración. Si `part("conjunto", join(...))` es una expresión desnuda, solo se emite ese conjunto; las variables intermedias no se duplican. Una receta sin geometría falla.
- Se admite un máximo de **4096 partes** materializadas. `radial`/`linear` tienen `count` máximo **512** y rechazan si el producto de piezas entrantes por copias supera 4096. `join` y `part` trabajan con cualquier cantidad de partes resultante de patrones o uniones previas.

### Constructores

Todos los parámetros son con nombre. Además de sus campos de forma aceptan las opciones comunes `name`, `color`, `mat`, `position`, `rotation` y `scale`.

| Constructor | Argumentos y alias | Por defecto |
| --- | --- | --- |
| `gear(...)` | `teeth`, `module`, `thickness`, `bore`, `spokes`, `tooth_segments` (alias `tooth_segs`) | `18, 0.2, 0.38, 0.235, 6, 8`; color `#d9a441` |
| `box(...)` | `size` escalar o `[x,y,z]` | `[1,1,1]` |
| `sphere(...)` | `radius` o `r`, `segments` o `segs` | `1`, `24` |
| `cylinder(...)` | `radius`/`r`, `height`/`h`, `segments`/`segs` | `1`, `2`, `24` |
| `cone(...)` | `radius`/`r`, `height`/`h`, `segments`/`segs` | `1`, `2`, `24` |
| `torus(...)` | `major_radius`/`major`, `tube_radius`/`tube`, `segments`/`segs`, `tube_segments`/`tube_segs` | `2`, `0.5`, `32`, `12` |
| `plane(...)` | `width`, `depth` | `2`, `2` |

Valores comunes de constructor: `name="Pieza"` (texto no vacío, validado como nombre de escena); `mat="brass"` o `color="#ff8800"`; `position=[x,y,z]` por defecto `[0,0,0]`; `rotation=[x,y,z]` Euler en grados por defecto `[0,0,0]`; `scale=s` o `scale=[sx,sy,sz]` por defecto `[1,1,1]`. Si se pasan `mat` y `color`, `mat` tiene prioridad. Los valores se validan con las mismas reglas y límites que la CLI, por lo que un engranaje inválido o un argumento desconocido falla con `invalid_argument` antes de materializar la escena.

### Materiales

`mat(nombre)` o `material(nombre)` en tubería, o `mat=` en un constructor, acepta los siguientes nombres sin distinguir mayúsculas ni acentos internos (se muestran inglés/español):

| Preset | Hex | Preset | Hex |
| --- | --- | --- | --- |
| `brass` / `laton` | `#d9a441` | `gold` / `oro` | `#ffc247` |
| `copper` / `cobre` | `#c9774b` | `steel` / `acero` | `#9aa7b4` |
| `iron` / `hierro` | `#5d6670` | `chrome` / `cromo` | `#d7dde5` |
| `silver` / `plata` | `#c0c7d0` | `bronze` / `bronce` | `#cd7f32` |
| `slate` / `pizarra` | `#33475b` | `wood` / `madera` | `#9a6a3f` |
| `oak` / `roble` | `#b88758` | `rubber` / `goma` | `#252a31` |
| `red` / `rojo` | `#e2554d` | `blue` / `azul` | `#3d8bfd` |
| `green` / `verde` | `#5ddba0` | `yellow` / `amarillo` | `#ffc857` |
| `orange` / `naranja` | `#f08a3c` | `white` / `blanco` | `#f2f2f2` |
| `black` / `negro` | `#15171a` | `glass` / `cristal` | `#8ecbdc` |

`mat`/`material` acepta además cualquier hex `#RGB` o `#RRGGBB`. `color("#ff8800")` en tubería exige hex; en constructores `color="#abc"` normaliza el hex. Los materiales son **presets de color difuso**: no agregan rugosidad, metalicidad, transmisión ni texturas.

### Tuberías y ensamblaje

| Operación | Formas de uso | Efecto |
| --- | --- | --- |
| `mat`, `material` | `geo \| mat("brass")` o `mat(name="brass")` | Asigna el color del material a todas las partes entrantes. |
| `color` | `geo \| color("#ff8800")` | Asigna un color hex normalizado. |
| `move`, `translate` | `move(dx,dy,dz)`, `move([dx,dy,dz])`, `move(offset=[...])`, `move(x=,y=,z=)` | Suma traslación a la posición de cada parte. |
| `at` | `at(x,y,z)`, `at([x,y,z])`, `at(position=[...])` | Fija la posición absoluta; conserva rotación y escala. |
| `rotate` | `rotate(dx,dy,dz)`, `rotate([dx,dy,dz])`, `rotate(by=[...])`, `rotate(x=,y=,z=)` | Suma grados Euler a la rotación existente. |
| `scale` | `scale(s)`, `scale(sx,sy,sz)`, `scale([sx,sy,sz])`, `scale(x=,y=,z=)` | Multiplica la escala local por los factores. No mueve la posición. |
| `name`, `label` | `name("Etiqueta")`, `label("Etiqueta")` | Renombra una parte con la etiqueta; con varias partes usa `Etiqueta_nombre_origen`. |
| `join` | `join(a,b,...)` o `geo \| join(c)` | Concatena partes en una lista; sin argumentos con nombre; exige al menos una parte. |
| `part` | `part("grupo", geo)`, `geo \| part("grupo")`, `geo \| part(name="grupo")` | Etiqueta un conjunto. Una parte recibe `grupo`; varias reciben `grupo_nombre_origen`. |
| `radial` | `geo \| radial(count=8, axis="y", full=360)` | Patrón circular. Por defecto `count=2`, `axis="y"`, `full=360`. |
| `linear`, `row` | `geo \| linear(count=4, step=[dx,dy,dz])` o `x=,y=,z=` | Copias trasladadas `k * step` con `k=0..count-1`. Por defecto `count=2`, `step=[1,0,0]`. |

Detalles de patrones y nombres:

- `radial` gira la **posición** de cada parte alrededor del origen en el eje indicado (`x`, `y` o `z`) y suma el ángulo correspondiente a la componente homónima de la rotación Euler. Una parte con `position` sobre el eje no se desplaza. Para orbitar una pieza alrededor del eje Y, primero se coloca con `move(0,0,radio)` o `at(...)` y luego se aplica `radial`. Los ángulos son `full * k / count`; con `full=360` no se duplica la posición inicial.
- `radial` nombra cada copia `nombre_origen_1`, `_2`, ...; `linear`/`row` hace lo mismo. `count=1` produce una copia en `k=0`. Los patrones conservan escala y color de cada parte.
- `part("conjunto", join(a,b))` no crea jerarquía ni transformaciones de grupo: materializa objetos planos cuyos nombres llevan el prefijo. Al guardar la escena, los nombres se desduplican si chocan entre sí o con IDs `obj_N` generados.
- Una operación de tubería desconocida, un argumento desconocido, una referencia a variable no definida o un uso de operación de tubería sin geometría a la izquierda fallan con `invalid_argument` y línea/columna cuando aplica.

### Directiva `preview` y hojas PNG

```text
preview(views=["iso", "top"], size=[640, 420])
preview(views="iso,front,right,top", width=480, height=320)
preview()
```

- `views` acepta lista de textos o texto separado por comas. Nombres sin distinguir mayúsculas: `iso`, `front`, `back` (alias `rear`), `left`, `right`, `top`. Se permiten 1 a 6 vistas; una vista desconocida o lista vacía falla al evaluar, aun sin `--preview`. Sin `views`, se usa `["iso"]`.
- `size=[w,h]`, `width=w`, `height=h` fijan píxeles por celda. También se pueden omitir: `640 × 420` por defecto. Rango válido por dimensión: `160..4096`. La directiva se valida durante `eval_recipe`.
- `preview` es directiva de nivel superior: no puede ir después de `|` ni ser destino de asignación. Repetirla actualiza las opciones; la última gana. Devuelve `Unit`, no una pieza.
- La CLI `eval` solo renderiza si se pasa `--preview RUTA.png`; `--views`, `--width` y `--height` sobrescriben lo pedido por la directiva para esa ejecución. `--views` usa la misma lista de nombres (acepta `rear`, normalizado a `back`). Al renderizar la hoja, un tamaño fuera de rango, vistas inválidas o más de 6 se rechazan con `invalid_argument`.
- La hoja es un PNG RGB de 8 bits. Una vista ocupa 1 columna; dos o más usan 2 columnas y `ceil(n/2)` filas. Cada celda se renderiza con una cámara propia ajustada a los bounds de la escena y rejilla de suelo; las celdas se componen sobre fondo `#090e17`. Con 3 vistas la cuarta celda de la grilla 2×2 queda solo con fondo. La dimensión máxima de la hoja es `8192` px por lado; el máximo de triángulos para vista previa es `300000`.
- Cámaras de vista: `iso` yaw 35°, pitch 24°; `front`, `back`, `right`, `left` yaw 0°, 180°, 90°, 270° con pitch 12°; `top` yaw 0°, pitch 89°. Son orientaciones del renderizador software Blood, no un motor PBR.
- El reporte `preview` contiene `path`, `format:"png"`, `width` y `height` de la hoja completa, `tile_width`, `tile_height`, `bytes`, `views` normalizadas. Si no se solicitó, `preview` es `null`. Los directorios padre se crean; un archivo existente se sobrescribe. Para un solo cuadro con cámara personalizada, HUD o rejilla configurable use `render`.

### Comando `eval` y atomicidad

```powershell
.\bloodmesh.exe --scene ruta\escena.json eval ruta\receta.bmesh --preview ruta\vista.png --views iso,top --width 480 --height 320 --pretty
```

1. Lee la receta; si no existe devuelve `not_found`.
2. Analiza y evalúa todo en memoria; cualquier error de sintaxis, variable, argumento, material, rango o directiva devuelve `invalid_argument` y no modifica la escena.
3. Materializa las partes como objetos normales de escena.
4. Si se pidió `--preview`, renderiza todas las celdas y recién entonces escribe el PNG. Un fallo de renderizado no llega a guardar la escena.
5. Escribe la receta fuente como compañera de la escena, cambiando la extensión de `escena.json` a `escena.bmesh` (campo `recipe`), y guarda la escena con escritura atómica.
6. Devuelve el reporte con los diagnósticos topológicos ya calculados.

El reporte de éxito tiene esta forma (el ejemplo corresponde a `escenas\engranaje.bmesh`):

```json
{
  "ok": true,
  "format": "recipe",
  "scene": "C:\\Users\\Yadiel\\bloodmesh\\escenas\\engranaje.json",
  "recipe": "C:\\Users\\Yadiel\\bloodmesh\\escenas\\engranaje.bmesh",
  "source": "C:\\Users\\Yadiel\\bloodmesh\\escenas\\engranaje.bmesh",
  "statements": 7,
  "bindings": 5,
  "objects": 2,
  "vertices": 2852,
  "triangles": 5440,
  "bounds": {"min": [-2.5, -0.12, -2.5], "max": [2.5, 0.79, 2.5]},
  "checks": {
    "ok": true,
    "objects": 2,
    "closed": true,
    "closed_objects": 2,
    "boundary_edges": 0,
    "non_manifold_edges": 0,
    "shells": 2,
    "vertices": 2722,
    "triangles": 5440,
    "volume": 8.219000540421792,
    "overlapping_bounds": 0,
    "warnings": []
  },
  "preview": {
    "path": "C:\\Users\\Yadiel\\bloodmesh\\escenas\\engranaje_preview.png",
    "format": "png",
    "width": 960,
    "height": 320,
    "tile_width": 480,
    "tile_height": 320,
    "bytes": 922058,
    "views": ["iso", "top"]
  }
}
```

(Schema abreviado en `bounds` y `checks.parts`; el reporte real incluye `center`/`size`, `parts` completos y `warnings`.) `statements` cuenta sentencias de nivel superior y `bindings` variables distintas enlazadas. `vertices` del reporte y `triangles` son conteos crudos de malla; `checks.vertices` es el total soldado para topología (por eso el cilindro de 64 segmentos aporta 260 vértices crudos pero 130 soldados). `source` aparece en la CLI; `recipe` aparece siempre, incluso desde MCP.

La escena anterior se conserva byte a byte ante errores de léxico, parseo, evaluación, validación o vista previa. La escritura final es atómica. La receta compañera `.bmesh` se sobrescribe con la fuente evaluada; si la escritura de la escena fallara por E/S tras escribir la receta o el PNG, esos archivos auxiliares podrían quedar actualizados aunque la escena previa siga intacta. No hay bloqueo entre procesos.

## Diagnóstico topológico: `check`

```powershell
.\bloodmesh.exe --scene escenas\engranaje.json check --pretty
```

`check` es de solo lectura. Analiza cada objeto transformado a espacio de mundo y devuelve un reporte JSON. Una escena ausente equivale a una escena vacía para `check` y para `scene_check`; no se crea el archivo.

### Algoritmo

- **Soldadura para topología:** las primitivas de render duplican vértices en costuras y tapas. `compute_topology` agrupa posiciones en una grilla de `1e-7` (`round(coordenada * 10000000)`) y construye una Numeración única de vértices soldados. Las aristas se cuentan por índices soldados. El `gear` nativo ya comparte índices y no depende de esta soldadura.
- **Aristas:** para cada triángulo se registran sus tres aristas no dirigidas como clave ordenada; se ordenan y cuentan incidencias. `edges` es el número de aristas únicas; `boundary_edges` cuenta aristas con incidencia 1 (frontera abierta); `non_manifold_edges` cuenta aristas con incidencia mayor que 2.
- **Cáscaras:** unión-búsqueda sobre los vértices soldados de cada triángulo; `shells` es la cantidad de componentes conexas con al menos un triángulo.
- **Cerrado:** una parte es `closed` si tiene triángulos, `boundary_edges == 0` y `non_manifold_edges == 0`. Un plano es abierto (`closed:false`, 4 aristas de frontera, 1 cáscara). Una caja soldada es cerrada con 8 vértices, 12 triángulos, 18 aristas y volumen `24` si mide `2×3×4`.
- **Volumen:** suma de volúmenes tetraédricos firmados `dot(a, cross(b,c)) / 6` sobre los vértices de mundo. Solo se informa con signo para mallas cerradas y manifold; para superficies abiertas o no manifold se define `volume = 0.0`, porque el volumen firmado de una superficie abierta dependería de su distancia al origen. En el reporte se muestra el valor absoluto. Un volumen cerrado negativo produce el aviso `inverted winding: signed volume is negative`.
- **Bounds:** mínimos/máximos de mundo de los vértices. Los avisos de solapamiento comparan cajas envolventes de pares de objetos con holgura `1e-9` en los tres ejes; no prueban intersección real de superficies ni fusionan geometría.

### Campos del reporte

| Nivel | Campos |
| --- | --- |
| Raíz | `ok`, `objects`, `parts`, `closed`, `closed_objects`, `boundary_edges`, `non_manifold_edges`, `shells`, `vertices`, `triangles`, `volume`, `overlapping_bounds`, `bounds`, `warnings`. |
| Cada `parts[i]` | `id`, `name`, `kind`, `vertices` (soldados), `triangles`, `edges` (únicas), `closed`, `boundary_edges`, `non_manifold_edges`, `shells`, `volume`, `bounds`, `warnings`. |

`closed` en la raíz es `true` solo si hay al menos un objeto y todas las partes están cerradas. `closed_objects` cuenta las cerradas. Los totales de aristas, cáscaras, vértices, triángulos y volumen son sumas de las partes. Los avisos por parte incluyen `mesh has no triangles`, `open surface: N boundary edges`, `non-manifold: N edges shared by more than two triangles` e `inverted winding...`. Los avisos de escena son de la forma `objects 'obj_1' and 'obj_2' have overlapping bounds but are separate shells (not fused)`.

El informe es un diagnóstico geométrico: las etiquetas, colores y transforms no se corrigen automáticamente. `join`/`part` no fusionan volúmenes; para verificar un sólido nativo como `gear` use `closed:true`, cero aristas problema, `shells:1` y volumen positivo. La soldadura por grilla es una aproximación práctica; piezas con detalles menores que la tolerancia o coincidencias casi exactas en lados opuestos de una celda pueden requerir revisar el resultado.

## Persistencia

Formato de escena `bloodmesh`, versión `1`. Ejemplo abreviado con un engranaje:

```json
{
  "format": "bloodmesh",
  "version": 1,
  "next_id": 2,
  "objects": [
    {
      "id": "obj_1",
      "name": "Engranaje",
      "kind": "gear",
      "params": {"teeth": 18, "module": 0.2, "thickness": 0.38, "bore": 0.235, "spokes": 6, "tooth_segments": 8},
      "position": [0.0, 0.6, 0.0],
      "rotation": [0.0, 0.0, 0.0],
      "scale": [1.0, 1.0, 1.0],
      "color": "#d9a441"
    }
  ]
}
```

- Cada operación carga el archivo, valida, aplica el cambio en memoria y llama a `std.sys.Fs.write_atomic`; los directorios padre se crean automáticamente. Un error de validación no guarda nada.
- Al cargar se validan formato, versión, `next_id >= 1`, lista de objetos, IDs/nombres únicos, ausencia de colisión nombre-ID, parámetros de forma (incluidos los de `gear`), transformaciones, colores y geometría finita. Escena ajena, JSON inválido o versión distinta produce `invalid_argument`; archivo ilegible o UTF-8 inválido produce `io_error`.
- Los colores se normalizan a `#rrggbb` minúsculas. Los nombres admiten UTF-8 (probado con `Caja_Ñandú`). El formato `.bmesh` no es un formato de escena alternativo: es texto fuente que se evalúa y materializa a este JSON.
- **Sin bloqueo entre procesos.** La escritura atómica evita archivos truncados, pero no fusiona escrituras concurrentes. Use un solo escritor por escena.
- El servidor MCP no mantiene escena en memoria entre llamadas: cada `tools/call` relee el archivo. Un cambio CLI se observa en la siguiente llamada MCP y viceversa. No hay historial, undo/redo ni control de versiones de escena.

## Exportación y renderizado

El formato de exportación se deduce de la extensión sin distinguir mayúsculas; `format`/`--format` prevalece. Las rutas relativas se resuelven contra el cwd. Se crean directorios padre y se **sobrescriben** archivos existentes; una exportación rechazada por validación o densidad no escribe archivos.

| Formato | Contenido |
| --- | --- |
| `obj` | OBJ con `mtllib`, `o <id>`, `usemtl mat_<id>`, vértices con 6 decimales y caras trianguladas con índices globales 1-based. Escribe un MTL hermano sustituyendo la extensión por `.mtl`; cada `mat_<id>` define `Kd` = color/255 con 6 decimales y parámetros `Ka`, `Ks`, `Ns`, `d`, `illum`. Devuelve `material` con la ruta del MTL. |
| `stl` | STL ASCII: `solid bloodmesh`, bloque `solid <id> ... endsolid <id>` por objeto y `endsolid bloodmesh`. Cada triángulo lleva `facet normal` normal unitaria y tres `vertex x y z` con 6 decimales; las coordenadas se repiten por triángulo. |
| `svg` | Vista previa XML con fondo `#0c1118`, un `<polygon>` por triángulo y texto `Escena vacía` si no hay geometría. `--width`/`--height` solo aplican a SVG. |

| Exportación | Máximo de triángulos | Error si se excede |
| --- | --- | --- |
| OBJ / STL | `300000` | `invalid_argument`; no crea archivos. |
| SVG | `150000` | `invalid_argument`; no crea archivos. |

`export` no limita el tamaño por muestra para nada distinto de esos totales. Una escena puede seguir siendo editable aunque exceda el límite de exportación. `render` usa el rasterizador software con z-buffer y también limita a `300000` triángulos. La hoja `eval --preview` comparte ese límite. La exportación OBJ son dos escrituras atómicas separadas (MTL y OBJ), no una transacción conjunta.

## Servidor MCP

```powershell
.\bloodmesh.exe --scene C:\ruta\absoluta\escena.json mcp
```

Configuración típica de cliente (formato `mcpServers`):

```json
{
  "mcpServers": {
    "bloodmesh": {
      "command": "C:\\Users\\Yadiel\\bloodmesh\\bloodmesh.exe",
      "args": ["--scene", "C:\\ruta\\absoluta\\escena.json", "mcp"]
    }
  }
}
```

Use una ruta absoluta o fije el directorio de trabajo del cliente. `--scene` puede ir antes de `mcp` o como opción global; `mcp` no admite posicionales extra.

### Transporte y protocolo

- **JSON-RPC 2.0 delimitado por líneas nuevas**: un objeto JSON por línea en stdin; una respuesta JSON compacta por línea en stdout, con flush inmediato. UTF-8. El límite por mensaje es `8388608` bytes (8 MiB) sin contar el delimitador. Una línea sobredimensionada se rechaza y se drena hasta el siguiente salto; el servidor sigue atendiendo peticiones posteriores.
- `initialize` negocia `protocolVersion`: acepta `2024-11-05`, `2025-03-26`, `2025-06-18` y `2025-11-25`; otra o ausente recibe `2025-11-25`. `serverInfo` es `{"name":"bloodmesh","title":"BloodMesh","version":"0.1.0"}` y `capabilities` solo anuncia `tools.listChanged=false`. `instructions` describe el modelado con recetas, `eval_script` y `scene_check`.
- Métodos: `initialize`, `ping`, `tools/list`, `tools/call`. Notificaciones sin `id` se contestan con silencio (una notificación `tools/call` válida se ejecuta si se envía). No hay recursos, prompts, sampling, roots ni logging MCP.
- Líneas vacías se ignoran. Un mensaje final sin salto se procesa al recibir EOF. Al cerrar stdin o romperse stdout el proceso termina limpiamente con código `0`. El stderr permanece vacío en sesiones normales. Los lotes JSON en una sola línea no se aceptan (`-32600`); varios mensajes en una escritura separados por saltos de línea sí se procesan en orden.
- JSON inválido o UTF-8 inválido: `-32700`, `id:null`, el servidor continúa. Solicitud JSON-RPC inválida: `-32600`. Método desconocido: `-32601`. `tools/call` con `params` no objeto, nombre ausente/no textual, herramienta desconocida o `arguments` no objeto: `-32602`.
- Error de ejecución de una herramienta conocida: resultado normal con `result.isError:true`; el payload `{"ok":false,"error":{"code":"...","message":"..."}}` está en `content[0].text` y en `structuredContent`. Esos errores de argumentos son resultados de herramienta, no errores JSON-RPC. En éxito no se agrega `isError` y `content[0].text` serializa el mismo objeto que `structuredContent`. No se publica `outputSchema`.

### Herramientas publicadas

| Herramienta | Campos | Efecto y resultado |
| --- | --- | --- |
| `scene_init` | ninguno | Crea escena vacía en la ruta configurada. Falla si existe; nunca sobrescribe. Devuelve `initialized`, `path`, `next_id`, `objects`. No idempotente y no destructiva. |
| `scene_info` | ninguno | Solo lectura. Resumen, `next_id`, conteos crudos y bounds; archivo ausente equivale a vacío sin crearlo. |
| `object_add` | requiere `kind`: `box`, `sphere`, `cylinder`, `cone`, `torus`, `plane` o `gear`; opcionales `name`, `color`, `position`, `rotation`, `scale` y campos de forma | Valida, genera ID/nombre y guarda atómicamente. Para `gear`: `teeth`, `module`, `thickness`, `bore`, `spokes`, `tooth_segments`. Devuelve el objeto creado. |
| `object_update` | requiere `id` (ID o nombre actual); opcionales transformación, `name`, `color` y campos de forma del tipo existente | Cambio parcial; no cambia `kind`. Los objetos `gear` aceptan sus seis parámetros y regeneran la malla. Devuelve el objeto actualizado. |
| `object_duplicate` | requiere `id`; opcionales `offset`, `name` | Copia a un ID nuevo; nombre automático `_copy` o explícito único. Devuelve la copia. |
| `object_delete` | requiere `id` | Elimina y guarda. Devuelve `ok`, `deleted` y `name`. |
| `object_get` | requiere `id` | Solo lectura. Devuelve `{"ok":true,"object":{...}}`. |
| `object_list` | ninguno | Solo lectura. Devuelve `ok`, `count`, `objects` en orden. |
| `scene_bounds` | opcional `id` | Solo lectura. Con `id`: `ok`, `object`, `vertices`, `triangles`, `bounds`. Sin `id`: totales de escena. `bounds:null` sin geometría. |
| `export_model` | requiere `path`; opcionales `format`, `width`, `height` | Exporta OBJ/MTL, STL ASCII o SVG; crea directorios padre y sobrescribe la salida. No modifica la escena. |
| **`eval_script`** | requiere `script` (texto de receta); opcionales `preview` (ruta PNG), `views` (texto `iso,top,...`), `width`, `height` (enteros `160..4096` por celda) | Evalúa la receta completa y reemplaza atómicamente la escena configurada, previa escritura de la receta compañera `.bmesh`. Devuelve el reporte de receta con `checks` y `preview`. Un fallo de sintaxis, validación o render no modifica la escena. |
| **`scene_check`** | ninguno | Solo lectura. Devuelve el reporte topológico completo. Escena ausente: conteos en cero, `closed:false`, `bounds:null`, sin crear directorios. |

Anotaciones MCP: `eval_script` tiene `readOnlyHint:false`, `destructiveHint:true` (reemplaza la escena) e `idempotentHint:true` (misma receta produce misma escena). `scene_check` tiene `readOnlyHint:true`, `destructiveHint:false`, `idempotentHint:true`, igual que `scene_info`, `object_get`, `object_list` y `scene_bounds`. `export_model` sigue siendo destructivo porque sobrescribe salida. Los esquemas son objetos JSON cerrados (`additionalProperties:false`); `eval_script.views` usa el patrón de nombres permitidos. Las descripciones completas están en `mcp_tools.json`, en `mcp_schema.blood` generado y en la respuesta real de `tools/list`.

Ejemplo mínimo de `tools/call` para crear un engranaje con receta:

```json
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"eval_script","arguments":{"script":"n = 18\nrueda = gear(teeth=n, spokes=6) | mat('brass') | at(0, 0.5, 0)\nbase = cylinder(r=2.5, h=0.24) | mat('slate')\npart('conjunto', join(rueda, base))","preview":"C:\\temp\\vista.png","views":"iso,top,front,right","width":400,"height":280}}}
```

Devuelve `structuredContent` con `ok:true`, `format:"recipe"`, `scene`, `recipe`, `statements`, `bindings`, `objects`, `vertices:2692`, `triangles:5280`, `bounds`, `checks` y `preview` (hoja 2×2 de 800 × 560 px con 4 celdas distintas). `eval_script` no recibe `scene` como argumento: siempre usa la ruta configurada al iniciar el servidor. `object_add` y `object_update` también exponen `gear` para editar objetos individuales.

Si cambia `mcp_tools.json`, regenere la constante embebida y recompile:

```powershell
python tools\generate_mcp_schema.py
blood check --all-errors
blood build bloodmesh.main -o bloodmesh.exe
```

## Pruebas y evidencia

Ejecutado sobre el binario final compilado con Blood 0.0.22:

- `blood check --all-errors`: `ok: check`.
- `blood lint`: `ok: 0 lint findings`.
- `blood test --all-errors` (`BLOOD_NO_VERDICT_CACHE=1`): **30 pruebas**, 30 aprobadas, 0 fallidas. Cubren vectores/Euler, winding y volúmenes, topología de primitivas, polos de esfera, codec JSON, CLI/API y atomicidad, exportadores, `gear` nativo, diagnóstico de mallas abiertas y recetas (variables, tuberías, patrones, errores).
- `python tools\generate_mcp_schema.py --check`: `ok: mcp_schema.blood matches mcp_tools.json`.
- `python tests\smoke.py`: **13 suites**, 13 aprobadas, 0 fallidas sobre `bloodmesh.exe` real:
  - 8 suites CLI/exportación ya existentes: ayuda/versión, escena por defecto e `init`, ciclo de edición, argumentos y E/S, formatos OBJ/MTL/STL/SVG, SVG vacío, contratos geométricos, límites de densidad;
  - `test_native_gear_cli_update_and_topology`: `add`/`update` de `gear`, rechazo atómico de parámetros inválidos, conteos y volumen, `check` de engranaje, caja y plano;
  - `test_eval_recipe_cli_preview_and_atomicity`: receta con variables, `join`/`part`, materiales, hoja PNG de 2 vistas y sobrescritura de vistas/tamaño, comprobación de píxeles y colores, receta simple sin preview, errores de sintaxis/gear/views/size/CLI y conservación byte a byte de la escena previa sin PNG espurio;
  - `test_mcp_eval_script_scene_check_and_gear`: esquemas y anotaciones de las nuevas herramientas, escena ausente sin crear archivos, `eval_script` con PNG 2×2, actualización posterior de `gear` por `object_update`, rechazo de argumentos inválidos sin tocar la escena, `object_add` de `gear` y diagnóstico de plano abierto;
  - 2 suites MCP existentes: protocolo/transporte/negociación y ciclo de herramientas/persistencia, actualizadas a **12 herramientas** y a los nuevos campos de `gear`.
- Verificación visual nativa: `bloodmesh.exe --scene escenas\engranaje.json view` abrió el visualizador Win32 y mostró el engranaje dorado con radios y eje sobre el pedestal pizarra; el HUD reportó `OBJECTS 2`, `VERTICES 2852`, `TRIANGLES 5440`, con filas `CONJUNTO_GEAR` y `CONJUNTO_CYLINDER`. Escape cerró la ventana limpiamente.

Los conteos exactos de una ejecución están en los reportes; los textos de mensajes de error incluyen contexto adicional en español/inglés técnico.

## Estructura del proyecto

```text
bloodmesh/
├─ package.blood, main.blood      manifiesto, entrada y FFI Win32
├─ cli.blood, api.blood           parser/runner CLI y operaciones de edición
├─ math3d.blood, shapes.blood     vectores, Euler, primitivas, bounds, winding
├─ gear.blood                     engranaje nativo y validación geométrica
├─ check.blood                    soldadura topológica y reporte de diagnóstico
├─ recipe.blood                   lexer, parser, evaluador .bmesh y materialización
├─ eval.blood, preview.blood      comando eval atómico y hojas PNG multívista
├─ render.blood, raster.blood, hud.blood, png.blood
│                                 render software, HUD y codificador PNG
├─ viewer.blood, win32.blood      visualizador nativo Win32/GDI y enlaces FFI
├─ scene_json.blood, io.blood     codec/validación JSON y persistencia atómica
├─ export.blood, svg.blood        OBJ/MTL, STL ASCII y preview SVG
├─ errors.blood                   EngineError: Invalid, NotFound, Io
├─ mcp.blood                      transporte stdio, despacho JSON-RPC/MCP
├─ mcp_tools.json                 fuente legible de esquemas y descripciones (12)
├─ mcp_schema.blood               constante generada embebida en el binario
├─ tools/generate_mcp_schema.py   regenera y verifica mcp_schema.blood
├─ tests/bm_helpers.py            procesos, parsers, geometría de referencia y cliente MCP
├─ tests/cli_checks.py            suites black-box CLI y exportación
├─ tests/recipe_checks.py         suites black-box de gear, check, eval, preview y MCP nuevo
├─ tests/mcp_checks.py            suites black-box de protocolo y herramientas MCP
├─ tests/smoke.py                 ejecutor de todas las suites externas
├─ escenas/engranaje.bmesh        receta de ejemplo
├─ escenas/engranaje.json         escena materializada de ejemplo
├─ escenas/engranaje_preview.png  hoja iso/top regenerable de ejemplo
├─ escenas/demo.json              escena de demostración previa de cinco primitivas
├─ abrir_visor.cmd                lanzador local del visor sobre .bloodmesh\scene.json
├─ bloodmesh.exe                  binario compilado (ignorado por .gitignore)
└─ README.md
```

## Alcance y limitaciones de esta versión

- Versión de aplicación `0.1.0` compilada con Blood `0.0.22`; el formato de escena y los esquemas son propios. No hay paquete publicado ni instalador: se usa el directorio local y `bloodmesh.exe`.
- Catálogo cerrado de siete familias paramétricas. `gear` es un engranaje recto paramétrico aproximado para modelado y vistas; no es un generador de perfiles de involuta certificados ni un sustituto de ingeniería mecánica. No hay mallas arbitrarias importadas, operaciones booleanas, extrusión, revolución, biselado, subdivisión, modificadores, esqueletos, animación, UV ni texturas. El único material es color difuso por objeto.
- Las recetas `.bmesh` son un lenguaje deliberadamente pequeño: sin aritmética, condiciones, bucles definidos por el usuario, funciones personalizadas ni expresiones trigonométricas. Los patrones `radial`/`linear` son las repeticiones provistas. `join`/`part` no realizan CSG: solo agrupan partes planas con nombres prefijados; no existe campo de jerarquía ni transformación de grupo en la escena JSON. `radial` suma la rotación Euler en el eje elegido y rota posiciones alrededor del origen; no resuelve orientación arbitraria compuesta para órbitas inclinadas.
- `check` es un diagnóstico de malla de triángulos, no una garantía de fabricabilidad: la soldadura por grilla `1e-7` puede fusionar posiciones extremadamente cercanas, el volumen cero para abiertos es una convención y los avisos de solapamiento son solo de cajas envolventes. No corrige winding invertido ni rellena huecos automáticamente.
- La vista previa PNG y `render` son rasterización software con z-buffer, rejilla y sombreado aproximados; no son un render fotorrealista. Las hojas multívista son estáticas; el visor Win32 es interactivo pero local a Windows.
- Sin bloqueo de archivos ni transacciones entre procesos; un escritor por escena. La exportación OBJ escribe MTL y OBJ como dos archivos separados. Las ventanas de pérdida posible de escrituras auxiliares de `eval` ante E/S se describen arriba.
- OBJ/STL/SVG son exportadores unidireccionales; no hay importación de OBJ/STL. STL es ASCII, no binario. OBJ está triangulado y usa índices positivos sin normales ni UV por vértice.
- El servidor MCP es local por stdio, sin autenticación ni red. Solo implementa los métodos listados. El límite de línea es de 8 MiB. `eval_script` y `export_model` sobrescriben archivos por diseño y los clientes deben tratar sus rutas como escrituras.
