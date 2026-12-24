# Bloodshot

Un proyecto de [ARROZ TEK](https://github.com/Arroztek) · [Code signing policy](docs/code-signing.md)

Dibuja sobre tu propia cámara con una mano. Bloodshot combina vídeo y trazos localmente y entrega la imagen a clientes de videollamada mediante un filtro de captura DirectShow. No requiere OBS, extensiones ni compartir pantalla.

**Prototipo experimental para Windows 10 x64.** Se ha compilado para Windows y probado con Wine 10 en Linux. Quedan pendientes la captura con una webcam física en Windows 10 y la verificación en cada cliente de videollamadas. La salida inicial es RGB32 de 640 × 480 a 30 Hz nominales. La captura se recorta al centro con relación 4:3. Esta versión sigue una mano a la vez.

![Interfaz de escritorio de Bloodshot](docs/studio.png)

## Instalación y primera prueba

Necesitas Windows 10 x64 versión 2004 o posterior, Media Foundation, una CPU x86-64-v3 (AVX2) y las bibliotecas de [Microsoft Visual C++ x64](https://aka.ms/vs/17/release/vc_redist.x64.exe). Las compilaciones locales son experimentales y carecen de firma. Comprueba el estado de cada versión en sus notas. El instalador ofrece abrir la descarga oficial de Microsoft si faltan las bibliotecas.

1. Ejecuta `Bloodshot-Setup-<versión>-x64.exe` y sigue el asistente. Instala la aplicación para tu usuario, en `%LOCALAPPDATA%\Programs\Bloodshot`. Si usabas una copia portátil, pulsa primero **Quitar cámara virtual** en esa copia si está registrada y ciérrala.
2. Abre **Bloodshot** desde Inicio. La webcam empieza apagada. Haz clic en **Probar con ratón**, arrastra para dibujar y selecciona **Salir de prueba** para volver. Si has compilado la versión portátil, extrae el ZIP en una carpeta permanente y ejecuta **Bloodshot.exe**.
3. Para usar tu mano, pulsa **Encender cámara** y permite el acceso a la webcam en Windows. Prueba con el dorso o la palma hacia la cámara, a buena distancia y con toda la mano en el encuadre.
4. Mantén una **V** con índice y medio durante aproximadamente un segundo para activar o pausar. El alcance automático se ajusta con la mano completa a la vista. Al activar, deja solo el índice extendido para dibujar y dóblalo para terminar. La palma abierta durante 1,5 segundos borra el dibujo mientras esté activo.

## Cómo dibujar

Elige el gesto en el panel de **Dibujo** o pulsa **G**. El cambio se guarda para el siguiente inicio. La aplicación siempre arranca con la cámara apagada.

| Gesto | Trazar | Terminar |
| --- | --- | --- |
| Índice (inicial) | Extiende el índice con los otros tres dedos recogidos. El pulgar puede estar en cualquier posición. | Dobla el índice. |
| L clásica | Extiende el índice y abre el pulgar en L. | Recoge el pulgar y deja el índice extendido para apuntar. |
| Espacio | Apunta con el índice y mantén pulsada la barra espaciadora con la ventana activa. | Suelta la tecla o cambia de ventana. |

Para hablar con las manos libres, pausa con la V o pulsa **D**. En la pizarra el ratón controla el trazo independientemente del gesto seleccionado.

## Llegar a las esquinas

**Auto** empieza activo en cada cámara. Muestra la mano completa con el índice arriba o en V. Bloodshot usa ocho muestras estables de la distancia entre el índice y la muñeca y del ancho de la palma para calcular una zona de movimiento. La parte inferior queda libre para tu puño. El cursor se separa de la punta del dedo y una misma escala en ambos ejes mantiene las proporciones. Una vez calculada la zona, queda fija mientras el dibujo está activo. Si cambias la distancia a la cámara, pausa el dibujo y vuelve a mostrar la mano.

- **A** alterna entre automático y natural. En el alcance natural el punto coincide con tu dedo. Desde un área manual, **A** vuelve al automático.
- **K** inicia la calibración manual. Recorre un rectángulo cómodo con el índice, manteniendo la mano visible. La guía es local y se suspende la tinta. Cuando esté verde, pulsa **K** para aplicar. Se aprovecha un área 4:3 dentro del rectángulo. Prueba un movimiento pequeño hacia las cuatro esquinas antes de empezar.
- **Esc** cancela la medición y recupera el ajuste anterior. **Quitar** o **K** con un área manual aplicada vuelve al alcance natural.

El registro de Windows guarda el gesto y el área por número de cámara y orientación del espejo en `HKCU\Software\Bloodshot\Studio`. No se guardan imágenes. Si Windows reordena tus cámaras, comprueba el alcance. El desinstalador elimina estos ajustes.

## Figuras automáticas (Smart Shapes)

En **Reunión** y **Pitch** el ajuste empieza activado. Dibuja de una pasada y termina con el gesto elegido o suelta el botón del ratón en la pizarra. Verás la tinta libre durante el movimiento. Si Bloodshot reconoce la figura al terminar, la ajusta y muestra su nombre en el panel local. La cámara virtual recibe el dibujo sin los controles.

| Figura | Movimiento |
| --- | --- |
| Círculo | Traza unos dos tercios de una vuelta en cualquier sentido. Deja espacio para que el círculo completo quepa en pantalla. |
| Flecha | Haz una línea y vuelve un poco en diagonal desde la punta, sin levantar el lápiz. También puedes empezar por un lado de la punta y volver por el cuerpo. |
| Línea | Une dos puntos con un trazo aproximadamente recto. |
| Rectángulo | Dibuja cuatro lados y termina cerca del inicio. Puede estar inclinado. |
| Triángulo | Marca tres esquinas y vuelve cerca del punto inicial. |
| Check | Baja hacia la derecha y sube con una diagonal más larga. |

**S** alterna entre dibujo libre y figuras automáticas. **U** recupera el trazo original de la última figura antes de empezar otra. **Z** elimina el trazo entero. El láser sigue sin dejar tinta. En Pitch, una figura ajustada dura 3,5 segundos desde que se reconoce.

El ajuste usa geometría local y puede confundir una letra con una figura. Para escribir, desactiva el ajuste con **S**. Los trazos que no superan los umbrales de reconocimiento mantienen su forma. Perder la mano por sí solo no activa la corrección.

## Si desaparece el punto al bajar la mano

El punto sigue la punta del **índice**. Si la palma sale del encuadre, Bloodshot intenta seguir el índice visualmente durante un máximo de 600 ms. El punto con centro oscuro indica recuperación.

- Con **Índice** y **L clásica** se guarda el recorrido provisional en memoria. Solo se incorpora al dibujo si vuelve a detectarse el gesto de trazo cerca del punto a tiempo. Con **Espacio** la tecla confirma que quieres seguir dibujando mientras la coincidencia visual sea fiable. Una coincidencia visual por sí sola nunca empieza un trazo.
- Sin una referencia visual fiable, el punto espera quieto hasta 120 ms. Una lectura breve de palma abierta o V admite hasta 180 ms. Un salto grande inicia otro trazo.
- Si salen de la imagen la muñeca, los nudillos o la punta, el seguimiento aún puede fallar. Usa **Auto** o calibra con **K** para mantener la mano en el encuadre. Con **L clásica**, recoge el pulgar mientras todavía sea visible para separar trazos.

## Probar en una reunión

1. Cierra el navegador y los clientes de llamadas. En Bloodshot pulsa **Registrar cámara virtual** y confirma la operación. No se requieren permisos de administrador. Registra la DLL de 64 bits en las clases COM y la categoría de captura de vídeo de tu usuario. Si mueves la carpeta, repite el registro.
2. Selecciona **Probar con ratón**. Abre Google Meet y busca **Bloodshot Camera** en los ajustes de vídeo. Dibuja con el ratón y verifica la orientación con un segundo dispositivo sin audio. Pulsa **Usar cámara** en Bloodshot para sustituir la pizarra por la cámara física. Desactiva fondos y efectos del cliente si interfieren con los trazos.
3. Si el cliente no muestra la fuente, reinícialo por completo y comprueba que usa DirectShow de 64 bits. Hay clientes que solo leen cámaras de Media Foundation o limitan las cámaras virtuales. La lista de clientes compatibles aún está por medir. El botón **Quitar cámara virtual** indica que el registro del usuario coincide con esta carpeta. La compatibilidad final depende del cliente.
4. Usa **Apagar cámara** para detener la captura. En la edición portátil, cierra los clientes y pulsa **Quitar cámara virtual** antes de borrar la carpeta.

**Privacidad.** El vídeo se procesa localmente. Mientras el estudio está abierto, publica los fotogramas en memoria compartida de la sesión de Windows. Otros procesos con acceso a esa memoria pueden leerlos. Tanto la pizarra de prueba como el vídeo con trazos son visibles al elegir la cámara virtual. Pausar el lápiz conserva la imagen y la tinta. Silenciar el vídeo en Meet no detiene la captura de Bloodshot. El filtro devuelve negro al perder la señal durante medio segundo.

## Actualizaciones y desinstalación

Cierra Bloodshot y las aplicaciones que usan la cámara antes de actualizar o desinstalar. La versión aparece en el título de la ventana y en **Aplicaciones y características** de Windows. Al abrir el instalador, verás **Instalar** si es la primera vez, **Actualizar** si hay una versión anterior en la carpeta de destino o **Reinstalar** si ya tienes la misma. Al actualizar, el asistente muestra la versión actual y la nueva. Se conservan la ubicación, tus ajustes y el registro de la cámara. El instalador bloquea el cambio a versiones anteriores.

Para desinstalar, entra en **Configuración → Aplicaciones → Aplicaciones y características**, selecciona Bloodshot y pulsa **Desinstalar**. Se elimina el registro de la cámara si apunta a la DLL de esta instalación.

## Controles

La ventana permite elegir modo, color y grosor. El botón **Guía de gestos** está disponible al inicio. Puedes minimizar Bloodshot sin detener la captura. Haz clic en el icono del área de notificaciones para restaurar la ventana o clic derecho para activar o pausar el dibujo y salir. Al cerrar la ventana, se detiene la aplicación.

| Entrada | Acción |
| --- | --- |
| H / R | Mostrar la guía de gestos / gestionar la cámara virtual |
| G | Cambiar entre Índice, L clásica y Espacio |
| A / K | Alternar alcance automático y natural / calibrar manualmente |
| C / N | Encender o apagar la webcam / pasar a la siguiente disponible |
| S / U | Alternar figuras automáticas / recuperar el último trazo original |
| P | Entrar o salir de la pizarra de prueba con ratón |
| V sostenida / D | Activar o pausar los gestos |
| Palma sostenida / X | Borrar todo |
| Z / T / + y − | Deshacer / rotar entre cuatro colores / ajustar grosor |
| 1 · Reunión | Tinta persistente |
| 2 · Pitch | Cada segmento desaparece a los 3,5 segundos |
| 3 · Láser | Puntero sin tinta |
| M | Invertir la imagen que se envía, incluido el vídeo de la cámara |
| Esc | Cancelar la calibración o salir |

Los atajos funcionan con la ventana enfocada. Cambiar de fuente, perfil o espejo limpia los trazos. El modo espejo empieza activo. Las vistas previas de algunos clientes también se reflejan. Ajusta el modo con ayuda de quien recibe la imagen. El historial conserva hasta 12 000 segmentos.

## Licencia

ARROZ TEK desarrolla Bloodshot sin fines de lucro. El código y la documentación propios se distribuyen bajo la [licencia MIT](LICENSE). Se permite el uso comercial por terceros, así como modificar y redistribuir el software. Al copiarlo o distribuir una parte sustancial, conserva el aviso de copyright y la licencia.

Los modelos, las bibliotecas y los demás componentes de terceros conservan sus propias licencias. Los paquetes de Windows incluyen los avisos correspondientes en la carpeta `notices`.

## Desarrollo

La aplicación, la lógica de los gestos, el dibujo y el filtro COM están escritos en [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19). La inferencia usa la biblioteca nativa de [ONNX Runtime 1.22](https://github.com/microsoft/onnxruntime/releases/tag/v1.22.0) y los modelos [BlazePalm](https://github.com/opencv/opencv_zoo/tree/main/models/palm_detection_mediapipe) y [HandPose](https://github.com/opencv/opencv_zoo/tree/main/models/handpose_estimation_mediapipe) de OpenCV Zoo. La captura utiliza Media Foundation y la vista previa usa GDI. El registro de la cámara y la bandeja de Windows están escritos en Blood. El proceso de compilación usa Bash. Los avisos de terceros se incluyen en el instalador y en el ZIP.

Para compilar desde Linux x86-64 se usaron Debian 13, Blood 0.0.19 con su almacén estándar, Clang y LLD 19, las bibliotecas de MinGW-w64 x64 y libgcc posix. Se requieren curl, zip, unzip y x86_64-w64-mingw32-windres del paquete binutils-mingw-w64-x86-64. Pon blood, clang y ld.lld en PATH. BLOOD_ROOT apunta al directorio del archivo oficial extraído con sus licencias. Si las rutas de Debian difieren, define MINGW_LIB y GCC_LIB como en tools/link.sh.

```bash
export BLOOD_ROOT=/ruta/al/blood-extraido
export PATH="$BLOOD_ROOT:/usr/lib/llvm-19/bin:$PATH"
export BLOOD_STD_STORE="$BLOOD_ROOT/std-store"
bash tools/build.sh
bash tools/benchmark.sh
```

El primer script descarga y comprueba los modelos y ONNX Runtime mediante SHA-256, sincroniza las declaraciones compartidas de memoria, ejecuta las pruebas y genera **build/Bloodshot-win64.zip**. El segundo requiere FFmpeg y mide únicamente la detección local con una imagen fija de MediaPipe, cinco iteraciones de calentamiento y cien mediciones. Comprueba también una imagen negra y compara la búsqueda global de palma con el seguimiento en tres recorridos circulares. Para ello desplaza una foto de un índice extendido de MediaPipe y cuenta las localizaciones a menos de 20 píxeles de la referencia. Se informa por separado de las detecciones del modelo con confianza mínima de 0,76, las coincidencias visuales de la punta y la posición final del cursor. Se comprueba que el índice sin L no dibuje. Una segunda pizarra simula mantener la L para verificar la continuidad del trazo con esas coordenadas. Otra prueba mueve esa foto por cuatro círculos de 48 fotogramas en las esquinas con el modo Índice y el alcance automático. La señal de fin de trazo se simula. Esta prueba no reproduce todos los cambios de orientación, iluminación o gesto de una persona en directo.

Para modificar la interacción, empieza por `src/ink.blood`. El reconocimiento geométrico está en `src/shapes.blood` y sus pruebas en `src/shapes_test.blood`. Los umbrales de dedos se expresan en función del tamaño de la palma. `src/vision.blood` transforma las coordenadas y ejecuta los modelos. `src/tip.blood` busca la punta en la imagen cuando se pierde la palma. `src/studio.blood` controla la captura y la salida. `camera/src` implementa DirectShow y `tools/smoke` actúa como cliente de prueba.

## Preparar otra versión

1. Cambia `version` en `package.blood` siguiendo el formato numérico `mayor.menor.parche`. Añade las notas en `docs/releases/<versión>.md`. La aplicación y la DLL incorporan esa versión al compilar.
2. Ejecuta `bash tools/build.sh`. Para generar el instalador desde Linux, instala [Inno Setup 7.1.1 x64](https://github.com/jrsoftware/issrc/releases/tag/is-7_1_1) en Wine con la unidad Z predeterminada. Define `ISCC` si la ruta en Windows difiere de `C:\Inno\ISCC.exe`. Ejecuta `bash tools/installer.sh`. Comprueba el EXE y su archivo SHA-256 en `build/`.
3. Prueba una instalación nueva, abre la aplicación, registra la cámara y reinstala sobre la misma carpeta. Verifica que solo aparezca una entrada en Aplicaciones, que se conserve la cámara y que el desinstalador quite los accesos y el registro. Verifica también la captura con una webcam y un cliente real antes de publicar.
4. Tras subir los cambios a main, ejecuta `bash tools/draft.sh` con GitHub CLI autenticada. El script reserva un borrador vacío en GitHub Releases para la versión de ese commit. No adjunta ejecutables locales.

### Compilar en GitHub Actions

En **Actions → Validate or sign a Windows draft → Run workflow** elige main e indica la versión sin la v inicial. Por defecto el flujo compila y prueba sin cargar binarios. Para firmar, sigue la [Code signing policy](docs/code-signing.md). El borrador debe apuntar al SHA completo del mismo commit. El flujo de firma requiere configuración y aprobación de SignPath, comprueba el instalador y adjunta el EXE y el SHA-256 al borrador. No publica la versión ni reemplaza adjuntos.

Cada compilación puede tener un hash diferente. Comprueba siempre la descarga con el archivo SHA-256 de la misma compilación.

## Evidencia y límites

En Linux x86-64 con dos CPU virtuales, una ejecución de 100 detecciones dio una mediana de 8,9 ms y un percentil 95 de 45,0 ms. Esta medición excluye la captura, el dibujo, la entrega y la videollamada. No demuestra una ventaja sobre otros lenguajes. Para una comparación justa hay que repetir el mismo vídeo, modelos, número de hilos y resolución en el mismo equipo y registrar CPU, memoria, latencia y fotogramas perdidos.

En Wine se probó la aplicación de Windows con el ratón y un grafo DirectShow con Sample Grabber y Null Renderer. La prueba comprueba el orden vertical de los píxeles y la salida en negro cuando caduca el último fotograma. El panel de Bloodshot escribió, comprobó y retiró las claves por usuario en Wine. También se probó el menú de la bandeja. Durante la prueba, Wine no reflejó las claves del usuario en HKEY_CLASSES_ROOT. La prueba de desarrollo dist/Smoke.exe carga la DLL directamente desde dist y se ejecuta con el estudio cerrado. Se excluye del ZIP para usuarios. El descubrimiento del dispositivo en Google Meet y otros clientes de Windows sigue pendiente.
