# buscador

Demo en Blood: encuentra los 10 vectores binarios de 512 bits más parecidos a una consulta
por distancia Hamming. Sin FFI ni dependencias externas.

**Los vectores de las pruebas de velocidad son sintéticos**: 1,000,000 generados al azar con
semilla fija (20261223). La consulta es el vector 734210 con 20 bits cambiados. Miden corrección
y velocidad, no calidad. La prueba con fotos reales, pequeña, está en su propia sección.

## Uso

```sh
blood test
blood build --release --opt 3 -o buscador
./buscador             # predeterminado: SIMD, 4 tareas con bloques
./buscador fijo        # SIMD, 4 tareas con partes iguales
./buscador simd        # SIMD, un hilo
./buscador u64         # u64, un hilo
./buscador bench       # mide u64, SIMD y reparto fijo
./buscador bench 4     # mide solo SIMD con 4 tareas de reparto fijo
./buscador comparar    # 1 tarea, 4 fijas y 4 con bloques (`comparar csv`: cada ronda)
./buscador archivo CATALOGO CONSULTAS K   # busca vectores de archivos, 64 bytes cada uno
./buscador cores 4     # prueba si las tareas usan varios núcleos
```

## Entorno

- Blood: `blood 0.0.21 (#584b0f4c, store vintage #84dcf744)`, pre-alpha.
- Teléfono, según `getprop`: OnePlus, modelo CPH2709. Chip Qualcomm SM8635. Android 16.
- Ubuntu en proot dentro de Termux, aarch64, 8 núcleos.

Topes de frecuencia leídos al comparar los repartos, iguales antes y después de medir:

| Núcleos | Tope vigente | Máximo de fábrica |
|---|---|---|
| 0-2 | 1.71 GHz | 2.02 GHz |
| 3-6 | 2.07 GHz | 2.80 GHz |
| 7 | 1.77 GHz | 3.01 GHz |

## Resultados

El vector escondido sale primero con distancia 20; el segundo queda a 202. Todas las versiones
dan resultados idénticos. Tiempos en microsegundos, solo de la búsqueda: no incluyen generar
los datos ni convertirlos a bytes. Cada fila son 200 medidas.

### u64 y SIMD, un hilo

Alternados en cada medida. GB/s = 64,000,000 bytes / mediana.

| Corrida | Versión | Mínimo | Mediana | p95 | GB/s |
|---|---|---|---|---|---|
| Núcleo 7 fijo, 1 | u64 | 4846 | 5282 | 5828 | 12.11 |
| | SIMD | 4468 | 4662 | 5102 | 13.72 |
| Núcleo 7 fijo, 2 | u64 | 4655 | 5265 | 5772 | 12.15 |
| | SIMD | 4055 | 4645 | 5237 | 13.77 |
| Sin fijar, 1 | u64 | 4583 | 8470 | 9617 | 7.55 |
| | SIMD | 4335 | 8771 | 9289 | 7.29 |
| Sin fijar, 2 | u64 | 3828 | 4080 | 4389 | 15.68 |
| | SIMD | 3332 | 3557 | 3927 | 17.98 |
| Sin fijar, 3 | u64 | 4025 | 8400 | 8710 | 7.61 |
| | SIMD | 3545 | 8700 | 8955 | 7.35 |

Con el núcleo fijo (`taskset -c 7`), SIMD tarda un 12 % menos. Sin fijarlo, el resultado
cambia de una corrida a otra.

### Reparto en tareas

Orden rotado en cada ronda, 1 s de descanso cada 20 rondas:

| Corrida | Versión | Mínimo | Mediana | p95 |
|---|---|---|---|---|
| 1 | 1 tarea | 9852 | 17211 | 30397 |
| | 4, reparto fijo | 5509 | 18937 | 34427 |
| | 4, bloques | 3087 | 9354 | 18320 |
| 2 | 1 tarea | 4725 | 17773 | 30839 |
| | 4, reparto fijo | 5357 | 18430 | 36809 |
| | 4, bloques | 3813 | 9815 | 16710 |

Una tarea sola y sin pausas (`bench 1`), medida justo después, dio medianas de 5612 y 9846.
La fila «1 tarea» sale perjudicada por las pausas y la lectura de frecuencias entre rondas.

## Qué causó el p95 alto

- **Partes iguales en núcleos desiguales** (causa principal). La búsqueda espera a la tarea más
  lenta, que duraba 4.2 y 3.6 veces lo que la más corta (mediana por ronda). Con bloques de
  16,384 vectores (1 MiB) tomados de un `std.sync.Atomic<u64>`, la razón baja a 1.2 y el p95 a
  cerca de la mitad.
- **Arranque tardío.** La última tarea empieza unos 2 ms tarde en la mediana y 11-16 ms en el
  p95. Los bloques no lo corrigen; es buena parte del p95 que queda.

Las tareas sí usan varios núcleos: `cores 4` consumió 13.06 s de CPU en 3.89 s reales.

## Prueba con fotos reales

20 productos de 10 tipos, elegidos al azar con semilla fija antes de ver resultados. Las fotos
son públicas, de [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html)
(CC BY 4.0), no propias: 4 por producto en el catálogo (80) y 2 de consulta (40). Los vectores,
de 512 números, salen de MobileCLIP-S0 (`Xenova/mobileclip_s0`, 45.5 MB) con ONNX Runtime en CPU.

**Primer lugar.** Los tres métodos fallan en las mismas 5 fotos: escenas completas o detalles muy
cercanos.

| Método | Aciertos |
|---|---|
| Vectores completos | 35 de 40 |
| 1 bit por número, búsqueda en Blood | 35 de 40 |
| 1 bit y reordenar los 20 mejores | 35 de 40 |

**Producto correcto entre los primeros**, vectores completos: 35 de 40 en el primero, 38 entre 3 y
39 entre 5. Al azar serían 2, 6 y 10. En las 5 fallas quedó en los lugares 2, 2, 3, 5 y 6.

**Umbral para «no sé»**, vectores completos. Ventaja = similitud del primero menos la del mejor
producto distinto. «Ausente» = su producto se quitó del catálogo.

| Consultas | Umbral | Bien | Mal | «No sé» | Ausentes mal | Otras 80 fotos ausentes, mal |
|---|---|---|---|---|---|---|
| Las 40 | similitud ≥ 0.744 y ventaja ≥ 0.173 | 22 | 0 | 18 | 0 de 40 | 3 de 80 |
| Sin las 5 fallidas | similitud ≥ 0.694 y ventaja ≥ 0.159 | 27 | 0 | 8 | 0 de 35 | 4 de 80 |

**Dos fotos por producto**, 20 pares, sin umbral:

| Regla | Aciertos | Errores | «No sé» | Errores si el producto está ausente |
|---|---|---|---|---|
| Suma de similitudes | 19 | 1 | 0 | 20 de 20 |
| Deben coincidir | 16 | 0 | 4 | 14 de 20 |

**Tiempo por foto** (mediana): preparar 3.34 ms, CLIP 75.05 ms, búsqueda completa en NumPy
0.019 ms, 1 bit en Blood con 4 tareas 2.004 ms, reordenar 0.017 ms. Desde entonces, `archivo` y `servir` usan
una sola tarea si el catálogo cabe en un bloque (16,384 vectores).

Límites:

- Son muy pocas fotos y productos: no permite conclusiones generales ni se traslada a un catálogo
  grande.
- El umbral es optimista: se ajustó con las mismas fotos con que se evalúa. Las otras 80 fotos no se
  usaron para ajustarlo, pero son las del catálogo de los mismos productos y sus resultados ya se
  vieron.
- «Sin las 5 fallidas» está sesgado: se quitaron justo porque fallaron.

Los scripts están en `fotos/`. Se ejecutan desde una carpeta de datos fuera del repositorio
(`/root/fotos-clip`), que tiene las fotos, el modelo y el entorno de Python.

## Catálogo persistente

```sh
./buscador catalogo agregar RUTA ID NOMBRE VECTORES   # VECTORES: archivo con 64 bytes por foto
./buscador catalogo borrar RUTA ID
./buscador catalogo listar RUTA
```

El archivo solo crece: agregar y borrar escriben un registro al final, sin rehacer lo anterior. Tiene
cabecera con versión de formato (1) y cada registro lleva crc32c. Una operación queda confirmada
cuando termina `sync`. Al abrir, un final a medias se recorta y se avisa. Si hay registros válidos
después de uno dañado, no fue un corte: el programa se niega y no toca el archivo.

La prueba usa el disco simulado de la std (`std.sim.SimDisk` y `std.sys.SimFs`), que corta la luz
antes o después de una operación y deja escrituras a medias. Con semilla fija y 1,000 apagones, 65 de
ellos durante la reparación:

| | Confirmadas | Perdidas | Corruptas | Finales a medias descartados |
|---|---|---|---|---|
| Con checksum | 2581 | 0 | 0 | 103 |
| Sin checksum, a propósito | 2567 | 0 | 6 | 95 |

Límites: los apagones son simulados, no reales; suponen que el disco cumple `sync`. Un daño posterior
en el último registro no se distingue de un corte y también se descarta, con aviso. Lo borrado sigue
ocupando espacio: no hay compactación. Cada comando lee el archivo completo. La página y las
búsquedas todavía no usan este catálogo.

## Página web local

```sh
/root/fotos-clip/venv/bin/python web/servidor.py   # abre http://127.0.0.1:8765 en el teléfono
/root/fotos-clip/venv/bin/python web/probar.py     # la prueba con las 40 consultas
/root/fotos-clip/venv/bin/python web/ausente.py    # avisos con el producto presente y ausente
```

Solo escucha en 127.0.0.1, carga CLIP una vez y procesa las fotos en memoria, sin guardarlas. Con
dos fotos ordena por el promedio de similitudes: mismo orden que la suma, pero con la ventaja en la
escala de una foto. Blood queda abierto con
`buscador servir`.

En modo Blood, la búsqueda de 1 bit elige las 20 fotos más parecidas y luego se reordenan con los
vectores completos. Así los dos motores calculan similitud y ventaja en la misma escala. Con dos
fotos, cada una se compara con toda la unión de los 20 de ambas (22 a 30 candidatos).

Con las 40 consultas por HTTP, los dos motores aciertan 35, con las mismas fallas, y con los 20
pares aciertan 19. El primer lugar y el aviso coinciden en las 40 consultas y en los 20 pares. Los tiempos de la
página son la mediana de 5 repeticiones; aquí, la mediana de esos valores entre consultas, en ms:

| Prueba | Motor | CLIP | Búsqueda completa | Solo dentro de Blood |
|---|---|---|---|---|
| 1 foto | NumPy | 85.4 | 0.554 | |
| 1 foto | Blood y reordenar | 81.7 | 0.703 | 0.004 |
| 2 fotos | NumPy | 160.6 | 0.616 | |
| 2 fotos | Blood y reordenar | 147.6 | 1.752 | 0.035 |

El aviso «No estoy seguro» sale con ventaja menor que 0.173, el valor ya ajustado para una foto con
vectores completos, sin reajustar. Ambos motores dan los mismos conteos:

| Prueba | Avisa en aciertos | Avisa en errores | Producto ausente: avisa | Ausente: se escapan |
|---|---|---|---|---|
| 1 foto | 9 de 35 | 5 de 5 | 32 de 40 | 8 de 40 |
| 2 fotos | 6 de 19 | 1 de 1 | 14 de 20 | 6 de 20 |

Es optimista: el umbral salió de estas mismas consultas de una foto. Con dos fotos no está
calibrado y no redujo la proporción de ausentes que se escapan. Con el producto ausente, los motores
difirieron en un primer lugar de 40 (cuaderno 1), donde los dos avisan.

Reordenar solo 20 fotos puede dejar fuera la mejor foto de un rival. Aquí la ventaja cambió en una
consulta (0.326 a 0.331) y los 5 productos mostrados, en 17 de 40; el primero fue siempre el mismo.

### Modo en vivo

La página envía unos 10 cuadros por segundo de la cámara trasera, solo del recuadro central.
`buscador filtro` queda abierto y mide cada cuadro en grises de 160x160 con `std.simd.u8x32`: cambio
contra el anterior y nitidez. CLIP analiza un cuadro a la vez; si llegan otros, espera solo el más
reciente. Se promedian los últimos 5 análisis por producto y se reinicia al cambiar la escena. Ningún
cuadro se guarda en disco.

- Cambio de escena: 30 niveles de gris de media. Con las fotos del catálogo, un temblor de 3 píxeles
  llega a 31 (p95) y otra foto empieza en 36 (p5).
- Nitidez mínima: 1.2. Solo descarta lo muy borroso o liso: una foto lisa nítida y una borrosa dan
  valores parecidos.
- Estable: 3 análisis seguidos de la misma escena con el mismo primer lugar.
- El aviso «No estoy seguro» usa el mismo 0.173, sin calibrar para el promedio de 5.

Tres minutos seguidos con una **cámara simulada** (`web/probar_vivo.py 8766 180`): fotos de consulta
con ruido y temblor, y un objeto nuevo cada 8 segundos.

| Medida | Resultado |
|---|---|
| Análisis por segundo, primeros 30 s | 7.74 |
| Análisis por segundo, últimos 30 s | 5.51 |
| Cuadros recibidos / analizados | 1776 / 1286 |
| Descartados: borrosos / reemplazados | 0 / 489 |
| Analizados pero de otra escena | 86 |
| Hasta resultado estable: mínimo / mediana / máximo | 0.42 / 0.94 / 1.60 s |
| Primer resultado estable correcto | 19 de 22 objetos |

No incluye la cámara, el enfoque ni el trabajo del navegador, así que en el teléfono será distinto.
Para medirlo ahí, la página tiene el botón «Medir 3 minutos».

## Qué falta por comprobar

- Si 4 tareas con bloques ganan a un solo hilo sin pausas. Es la versión predeterminada porque
  ganó al reparto fijo en 182 y 185 de 200 rondas, no porque gane siempre a un hilo.
- En qué núcleo corre cada tarea y a qué frecuencia durante la búsqueda: solo se leyó al final
  de cada ronda.
- Por qué algunas tareas arrancan tarde.
- Otros tamaños de bloque y otra cantidad de tareas.
- Fotos propias, y productos nuevos para fijar el umbral y evaluarlo por separado.
- Velocidad con un catálogo real grande.

## Limitaciones

- SIMD usa una copia de los datos en bytes (64 MB más): no encontramos en la std una vista de
  `Vec<u64>` como `[u8]` sin copiar.
- Los tests usan hasta 100,000 vectores; `bench` y `comparar` comprueban con 1,000,000.
- Búsqueda exhaustiva, sin índice. Cantidad, semilla y consulta están fijas en el código.
- `blood run` rechazó `hello.buscador.main` con `[solve] unsupported generics` mientras
  `package.blood` tenía `entry: "hello.main"`. Se evitó apuntando `entry` al buscador.
- `blood lint` da avisos por funciones que solo usan los tests y por ignorar la cancelación
  de una pausa.
