# LibroInteractivo

Plataforma gratuita de cursos para estudiar de forma autónoma. Elige un curso, avanza a tu ritmo y comprueba lo aprendido con actividades interactivas y retroalimentación.

[Visitar LibroInteractivo](https://nicojjl.github.io/python-book-es/)

## Cursos disponibles

- [Python 3](https://nicojjl.github.io/python-book-es/#m0-leccion-1) · Desde los fundamentos hasta proyectos y rutas de especialización, con código ejecutable en el navegador y ejercicios autocorregibles.
- [Inglés (Texto, Listening y Speaking, A1–C2)](https://nicojjl.github.io/python-book-es/#ingles-diagnostico) · Diagnóstico adaptativo, 218 páginas de lectura graduada, 61 lecciones de Listening y 61 lecciones de Speaking con reconocimiento de voz y modos alternativos.

- [Optimización](https://nicojjl.github.io/python-book-es/#optimizacion-bienvenida) · Preparación autónoma para INF30625 con clases, visualizaciones, controles y proyectos. Consulta la [ficha y el recorrido](docs/OPTIMIZACION_FICHA_PUBLICA.md).

## Plan de estudios de Python (26 módulos: 19 del núcleo + 4 rutas + cierre)

### Python — Básico
- **Introducción:** Bienvenida y Hoja de Ruta
- **Módulo 0:** Antes de empezar a programar
- **Módulo 1:** Fundamentos de Python
- **Módulo 2:** Listas
- **Módulo 3:** Bucles, Rangos y Tuplas
- **Módulo 4:** Sentencias `if`
- **Módulo 5:** Diccionarios y Anidamiento
- **Módulo 6:** `input()` y Bucles `while`
- **Módulo 7:** Funciones
- **Módulo 8:** Clases
- **Módulo 9:** Archivos y Excepciones
- **Módulo 10:** Probar tu código

### Python — Intermedio
- **Módulo 11:** Python Pythónico
- **Módulo 12:** Funciones Avanzadas
- **Módulo 13:** POO Avanzada
- **Módulo 14:** Errores, Recursos y Datos

### Python — Profesional y Experto
- **Módulo 15:** Herramientas del Desarrollador
- **Módulo 16:** Algoritmos y Estructuras
- **Módulo 17:** Regex y Procesamiento de Texto
- **Módulo 18:** Concurrencia y Rendimiento

### Rutas de especialización, proyecto final y evaluación
- **Rutas opcionales (4):** Bases de datos (`mdb`), Automatización (`mauto`), Web y APIs (`mweb`) y Datos (`mdatos`).
- **Cierre y evaluación (3):** Proyecto final (`mportafolio`), Evaluación diagnóstica (`mdiag`) y Exámenes acumulativos (`mexam`).

## Comprensión lectora en inglés

El segundo curso desarrolla la lectura de textos cotidianos y técnicos. Incluye un diagnóstico inicial, glosas de vocabulario, preguntas de comprensión con retroalimentación y repaso espaciado con el sistema Leitner.

El catálogo abarca **A1, A2, B1 completo (L1–L40 con evaluaciones A y B), B2 completo (L1–L40 con evaluaciones A y B), C1 completo (L1–L36 con evaluaciones A y B) y C2 completo (L1–L30 con evaluaciones A y B)**. El curso suma **212 lecciones numeradas**. Cada evaluación final cuenta como una lección con dos versiones, por lo que el catálogo contiene 218 páginas de lección, además del diagnóstico.

Además de lectura, el curso incluye dos pistas complementarias de **A1 a C2**:

- **Listening (`61` páginas):** 51 lecciones de unidad, 4 repasos y 6 evaluaciones finales (versiones A y B) con diálogos multipersonaje mediante síntesis de voz (`ingles/data/listening.json`).
- **Speaking (`61` páginas):** 51 lecciones de unidad, 4 repasos y 6 evaluaciones finales (versiones A y B) alineadas con Listening, léxico fonético de `2572` palabras, evaluación palabra por palabra con `SpeechRecognition` y modos alternativos sin reconocimiento o síntesis de voz (*Graba y compara* en memoria, autoevaluación manual y solo escucha) (`ingles/data/speaking.json`).

[Entrar al curso de inglés](https://nicojjl.github.io/python-book-es/#ingles-diagnostico) · [Catálogo Texto](ingles/data/lessons.json) · [Catálogo Listening](ingles/data/listening.json) · [Catálogo Speaking](ingles/data/speaking.json) · [Ver el plan pedagógico](ingles/PEDAGOGIA.md)

## Funcionalidades del libro de Python

- **Ejecución de Python 3 en el navegador (Pyodide v0.26.4):** Web Worker aislado con cancelación de bucles infinitos y soporte para `input()` interactivo en línea.
- **Juez local con análisis AST (`js/judge.js` + `js/pyodide.worker.js`):** evalúa casos de prueba visibles y ocultos (incluyendo `unittest` y proyectos multi-archivo) y verifica reglas estructurales sobre el árbol sintáctico (`ast` y `tokenize`) para evitar soluciones hardcodeadas.
- **Sistema de archivos virtual (VFS):** precarga archivos de práctica (`alicia.txt`, `constantes_pi.txt`, `gatos.txt`, `perros.txt`, `bitacora_python.txt`, `numeros.json`, `text_files/saludo.txt`) con persistencia en `localStorage` y botón de reinicio.
- **Widgets interactivos bajo demanda (`js/widgets/core.js` y `js/widgets/mod0..18.js`):** visualizadores de memoria y flujo, laboratorios de listas/diccionarios/slices, depurador paso a paso, simulador de Git, gráficos de complejidad Big-O, árboles BST, recorridos BFS/DFS, simulador de concurrencia y cuestionarios integrados.
- **4 temas visuales:** *Papel* (`paper`), *Claro* (`light`), *Oscuro* (`coal`) y *Noche* (`ayu`).
- **Temporizador Pomodoro integrado:** reloj en el topbar con anillo SVG, presets, duraciones configurables y alerta sonora mediante Web Audio API.
- **Progreso, Leitner y respaldo local:** autoguardado unificado en `localStorage` (`js/storage.js`), repaso espaciado Leitner de 3 cajas (`js/eval.js`) y exportación/importación JSON con avisos proactivos (`js/backup.js`).
- **Modo sin conexión (PWA / Service Worker):** caché automática de la interfaz y los contenidos al navegar, con aviso de nueva versión.
- **Accesibilidad WCAG 2.2 AA:** landmarks semánticos, salida de editores con `Escape` + `Tab` / `Ctrl+M`, anuncios `aria-live`, contraste verificado en los 4 temas y soporte `prefers-reduced-motion` / `forced-colors` (`docs/ACCESIBILIDAD.md`).

## Cómo ejecutar en local

El sitio es 100 % estático (sin paso de compilación). Requiere servirse por HTTP para que el Web Worker de Pyodide cargue correctamente:

```bash
git clone https://github.com/nicojjl/python-book-es.git
cd python-book-es
python3 -m http.server 8000
```

Luego abre `http://localhost:8000` en tu navegador.

## Validador automático e informe de métricas

Requiere **Node.js ≥ 18** (CI usa Node 20) y **Python 3** (CI usa Python 3.12), sin dependencias externas de `npm`:

```bash
# Ejecuta todas las comprobaciones (sintaxis, ejercicios, playgrounds, AST, HTML)
npm run validate

# Imprime el informe de palabras, secciones, callouts, playgrounds, widgets y ejercicios
npm run report
```

El [flujo de GitHub Actions](.github/workflows/validate.yml) ejecuta la suite completa con `npm test` al hacer push a `main` o `fase-*`, al abrir o actualizar un pull request y al iniciarlo manualmente. La suite incluye `npm run validate` para Python y `npm run test:ingles` para las comprobaciones de lectura, evaluación y progreso del curso de inglés.

### Prueba de humo en navegador

GitHub Actions ejecuta las pruebas de navegador en Chromium con Playwright. En Python comprueban la ejecución con Pyodide, el juez y la persistencia del progreso. En inglés recorren el nivel B1 completo y prueban el temporizador, la evidencia y el pase de 15/20 en las dos versiones de la evaluación final.

Para reproducirla desde un clon local:

```bash
npm ci
npx playwright install --only-shell chromium
npm run setup:offline
npm run test:browser
```

En Linux, añade `--with-deps` al comando de instalación de Chromium si faltan bibliotecas del sistema. Playwright inicia y detiene el servidor HTTP local durante la prueba.

## Dependencias externas

- **Pyodide (`v0.26.4`):** fijado en `js/pyodide.worker.js` (`https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js`). **Nota de seguridad:** los Web Workers cargados con `importScripts()` no admiten atributos SRI (`integrity`), por lo que la versión se fija explícitamente a `v0.26.4`.
- **Fuentes locales autoalojadas (`assets/fonts/`):** `STIX Two Text` y `JetBrains Mono` (14 archivos `.woff2` bajo licencia **SIL OFL-1.1**, precacheados por `sw.js` sin llamadas a Google Fonts ni a terceros).

## Estructura del repositorio

- `content/<mod>/<id>.html`: HTML fuente de las 165 lecciones.
- `css/*.css`: parciales de estilos compilados en `styles.css` (más `css/pomodoro.css` diferido).
- `js/`: núcleo de la app (`storage.js`, `loader.js`, `judge.js`, `pyodide.js`), `js/widgets/` (carga bajo demanda) y `js/pomodoro/` (carga diferida).
- `data/`: artefactos generados (`intro.js`, `mod*.js`, `manifest.js`, `exercises/*.js`, `search-index.json`).
- `lecciones/`: 165 páginas estáticas SEO (`sitemap.xml`, `robots.txt`, `404.html`).
- `docs/`: arquitectura (`ARQUITECTURA.md`), decisiones (`DECISIONES.md`), accesibilidad (`ACCESIBILIDAD.md`) y estado (`ESTADO_FINAL.md`).

## Flujo de trabajo al editar

El sitio publicado no requiere paso de *build* en el servidor, pero cuando edites capítulos, ejercicios, CSS o JavaScript antes de hacer *commit*, ejecuta:

```bash
# Compila content/*.html, css/*.css, manifiesto, búsqueda, SEO, hashes ?v=... y sw.js
npm run build

# Ejecuta la suite completa de Python e inglés
npm test
```

## Cómo contribuir

Consulta [`CONTRIBUTING.md`](CONTRIBUTING.md) para ver el flujo de ramas, `npm run build`, `npm test` y la aceptación de licencias.

## Licencias y avisos de terceros

- **Código fuente** (HTML, CSS, JavaScript y scripts en `tools/`): licencia **MIT** (ver [`LICENSE`](LICENSE)).
- **Contenido educativo** (textos de lecciones, enunciados, pistas y cuestionarios): licencia **CC BY 4.0** (ver [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md)).
- **Dependencias externas y recursos de práctica:** ver [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Transparencia sobre soluciones y pruebas ocultas

LibroInteractivo es un sitio estático sin servidor propio: todo código que se ejecuta o valida en el navegador puede inspeccionarse en DevTools. Para reducir la tentación accidental, las soluciones oficiales se cargan bajo demanda desde `data/solutions/<modulo>.js` solo al desbloquearlas, y las salidas esperadas de casos ocultos (`hidden: true`) se comparan mediante su hash SHA-256 sin exponer el texto esperado en claro. Esto no constituye seguridad criptográfica frente a inspección deliberada ni ofusca el código.
