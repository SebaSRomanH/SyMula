# SyMula: contexto para Claude Code

Colección de simuladores interactivos de física de Sebas, publicada con GitHub Pages
(`https://sebasromanh.github.io/SyMula/`). Viene de una conversación en claude.ai.

## Convenciones
- Cada simulador es un único archivo HTML autocontenido (CSS y JS dentro), sin build ni dependencias.
- Solo fuentes de Google Fonts y scripts de cdnjs si hacen falta; nada más externo.
- Textos en español, sin emojis, pensado primero para celular en vertical.
- Soluciones mínimas y funcionales: no sobre-ingeniería.
- Antes de cambiar física, verificar numéricamente (por ejemplo con Node, simulando sin DOM).

## Diseño común: sistema SyMula UX/UI v1.0
- Objetivo: aplicación científica, elegante, legible y responsiva, que invite a experimentar sin verse infantil.
- Todos los simuladores comparten el bloque CSS entre `SyMula: estilo común` y `fin del estilo común`; si se cambia,
  copiarlo idéntico en todos. `index.html` y `docs/ver.html` usan los mismos tokens (temas y alias).
- Tres temas (claro, oscuro, verde nocturno) con tokens background, surface, surface-2, text, text-muted, primary,
  primary-text, accent, border, control-border y una paleta de datos sem-1…sem-5. El tema se guarda en
  localStorage (`symula-tema`); sin elección se sigue `prefers-color-scheme`. Script de tema en el `<head>` y
  selector (`data-theme-set`) al final del `<body>`, idénticos en todas las páginas; `SyMulaColor("token")` da los
  colores del tema para dibujar en el lienzo y el evento `symula-tema` avisa del cambio.
- Fuente Inter para la interfaz; fórmulas con KaTeX en las fichas. Tarjetas con borde discreto y radio de 12 px,
  separación de 16 a 24 px; botones de al menos 44 px (los `.tile` 56 px) con hover, foco, deshabilitado y cargando
  (`aria-busy="true"`). Sin sombras intensas, neón ni degradados decorativos en la interfaz.
- WCAG AA: texto ≥ 4,5:1 y componentes ≥ 3:1; `node pruebas/contraste.js` lo verifica con los tokens reales.
- No comunicar resultados solo con color: etiquetas, leyendas o símbolos. Las escenas de espacio se dibujan oscuras
  en todos los temas; en el nocturno el lienzo pasa a verde suave (sin fluorescencia).
- Estructura: botón de inicio arriba a la izquierda y a su lado "Saber más" (`data-learn`), que abre el diálogo `#kids`
  con una explicación para niños de 5 a 10 años; arriba a la derecha el botón de pantalla completa (`data-full`), que
  oculta el menú (`body.nodock`) y pide pantalla completa al navegador. Ambos van en el bloque "SyMula: botones comunes"
  (script tras el selector de tema, idéntico en todas). La tarjeta `.card` de cada simulador está oculta (`hidden`) a
  pedido de Sebas; el código que la llena sigue. Controles abajo en `.dock`; lo avanzado y el tema en el panel "Más".
- El mismo bloque común agrega al comienzo de `.dock` una manija "Ocultar opciones" / "Mostrar opciones" (`body.dockmin`
  deja solo la manija; se recuerda en localStorage `symula-menu-chico`) y las ayudas: cada página lista en
  `<script type="application/json" id="tips">` pares [selector CSS, explicación simple]. Con el mouse encima (350 ms),
  el dedo apretado (450 ms, sin activar el botón) o el foco del teclado aparece la burbuja `.tip`. Al agregar un control
  con un concepto físico o matemático, sumar su ayuda a esa lista.
- Las páginas nuevas se arman copiando el `<head>`, el estilo común y los bloques del final desde una existente.
- Simulación ligada al tiempo real (pasos según dt, igual a 60 y 120 Hz) con un tope de ms por cuadro;
  los LBM ajustan solos la resolución de la malla según lo que el equipo alcanza.

## Simuladores
- `index.html`: página de inicio que enlaza todos los simuladores, agrupados por tema (Gravitación y movimiento, Acústica y
  ondas, Electromagnetismo, Fluidos y calor, Matemática; el README usa los mismos grupos). El logo (`img/symula-logo.png`, con texto de respaldo
  si falta); en temas oscuros va sobre una placa clara.
- `gravitacion.html`: gravitación y leyes de Kepler. Leapfrog con paso adaptativo (√(rⁿ⁺¹/M)),
  ley de fuerza 1/rⁿ con n = 0,5 / 1 / 2 / 3, modo Sol fijo y modo N cuerpos (hasta 100) con fusión
  que conserva masa y momento. Vistas de 1.ª ley (elipse osculadora y focos), 2.ª (áreas por sectores
  de tiempo igual) y 3.ª (gráfico T² vs a³ medido por vuelta). Unidades: r = 1 UA, 1 año = 2π.
  Masas mostradas en unidades (100 unidades = 1 Sol = masa interna 1). Panel superior (oculto a pedido de Sebas; el código que lo llena sigue) con
  la energía (φ = −r^(1−n)/(n−1), ln r si n = 1) y la explicación detrás de "?". Vista fija: se mueve
  arrastrando con dos dedos, con el botón "Mover" o con el botón derecho del mouse; zoom con +/−, pellizco
  o rueda. Polvo galáctico sin masa ("en órbita" alrededor de la estrella dominante o "quieto"),
  dibujado con resplandor tipo Vía Láctea. Cada grano pesa 0,01 unidades: en N cuerpos atrae
  a las masas (no a otros granos) y la masa que lo atrapa se queda con su masa e impulso.
  Nubes de gas (en "Más" se elige qué suelta el botón): 0,002 unidades por trozo, misma gravedad,
  dibujadas como nebulosa. Cometas sin masa con cola de gas y de polvo que sueltan polvo
  cerca de la estrella. Una estrella que llega a 1500 unidades hace supernova (expulsa el 70 % como
  polvo) y deja una estrella de neutrones, que colapsa en agujero negro al llegar a 2500 unidades.
  Los cuerpos no llevan textos encima; las masas se leen en la línea de datos detrás de "?".
  Botón "Solo ver" (ojo): oculta todos los botones y las guías de Kepler; un ojo tenue abajo a la derecha
  los devuelve. Cielo infinito: 3 capas de estrellas en mosaico con paralaje. Las masas y cometas solo se
  olvidan a 2000 UA (el polvo, a 56 UA); los lanzamientos siguen acotados a 0,6 · 56 UA.
  La botonera flota sobre el espacio y los botones son semitransparentes (--dock-h corre los botones de
  las esquinas). "Modo noche" en "Más": filtro CSS verde sobre toda la página, recordado en localStorage.
  Láser (tercera opción del botón de polvo, en "Más"): rayo de luz con c = 6 que se curva con a = 2·g
  (relatividad general), hasta 3 fijos en el espacio. Con la ley "agujero negro" usa la trayectoria exacta de la luz
  (`photonGR`: a = (3/2)·rₛ·h²/r⁴, h = |r × v|): esfera de fotones en 1,5 rₛ y captura bajo b ≈ 2,6 rₛ (antes 4,8 rₛ).
  Al arrastrar para lanzar, `launchLabel` dice "vuelve", "cae al Sol" o "impulso máximo" según la energía E = v²/2 + φ(r). El polvo funciona aunque no haya masas (queda quieto).
  Ley "agujero negro" (quinto botón de la ley de fuerza): Paczyński–Wiita, a = M/(r − rₛ)², rₛ = 2M/c² con la
  misma c = 6 (Sol: rₛ = 0,056); funciones invPow(r, M), tdyn, vcirc, phi(r, M) y sunR() la aplican en todo. En el
  modo Sol el centro se dibuja como agujero negro con la última órbita estable (3 rₛ) punteada; en N cuerpos el par
  usa M = m_i + m_j y se fusiona a R_i + R_j + rₛ.
  En el modo Sol se pueden crear hasta 100 planetas (MAXP) y en N cuerpos hasta 100 masas (MAXN); cuenta `born`, los creados
  aunque caigan, se escapen o se fusionen; aviso a los 90. En N cuerpos el paso tiene tope de 14 ms por cuadro y la
  predicción de 6 ms. El radio de cada cuerpo se guarda (`rad(b)`: recalcula la raíz cúbica solo si cambió b.m) y los
  bucles de pares usan distancias al cuadrado o Math.sqrt en vez de Math.hypot: 4,4 veces más pasos por segundo con
  100 masas, mismo resultado. Prueba de N cuerpos en `pruebas/ncuerpos.js` (órbita de dos cuerpos, fusión, radio guardado). Al llegar a 100, `startCollapse()` hace caer todo al centro en 2,2 s, destella y abre `bigbang.html?desde=orbitas`
  (pedido de Rafita, el sobrino). Con más de 10 planetas las estelas se acortan (1500·10/n puntos, mínimo 150).
  `gravitacion.html?sistema=semilla&galaxia=n` (llega desde una galaxia del Big Bang): `loadSystem` arma con `randomSystem(semilla)`
  de 3 a 8 planetas con `keplerState(a, e, f, w)`: primero a 0,35-0,55 UA, último a 2,2-3,9 UA, el resto en escala logarítmica
  (pasos de 0,8 a 1,2 veces el promedio), e ≤ 0,08: las órbitas no se cruzan y con el Sol fijo son estables. Ajusta el zoom
  para que quepan. Prueba en `pruebas/gravitacion.js` (30 sistemas, 3 vueltas cada planeta).
  Punto de referencia (vista de Ptolomeo): tocar un planeta o masa llama a `setRef(b)`; `trackRef()` pone la cámara sobre
  él cada cuadro y guarda estelas relativas (`rtrail`, y `sunRel` para el Sol; hasta 600 puntos, menos con muchos cuerpos),
  que se dibujan en vez de las normales: el Sol gira alrededor del planeta y los otros hacen rulos. Se ocultan la elipse y
  los sectores de Kepler. Se suelta tocándolo de nuevo, tocando el Sol o con "Centrar"; si el cuerpo desaparece, se avisa.
- `ondas-sonoras.html`: ondas de presión 2D por diferencias finitas en salas rectangular, circular,
  triangular, elíptica y romboide (paredes rígidas). Modos analíticos (rectángulo, Bessel en círculo,
  Lamé en triángulo) y medidos por FFT en elipse/romboide. Hasta 3 fuentes omni/cardioide/dipolo con
  fase, oyente móvil y tono real con Web Audio cuyo volumen sigue el nivel simulado. Dibujo con relieve (luz según la
  pendiente del campo), 10 curvas de nivel suaves y sombra interior junto a las paredes.
- `flujo-tubo.html`: flujo en un tubo con obstáculos, Lattice Boltzmann D2Q9 + Smagorinsky, colisión y
  transporte fusionados (push). En celular vertical el tubo se dibuja vertical. ν se escala con el ancho
  de la malla para que Reynolds no dependa de la resolución. Obstáculos dibujados como formas vectoriales con luz y
  sombra; partículas como estelas cortas a lo largo de la velocidad.
- `flujo-tactil.html`: piscina a pantalla completa, LBM, el dedo agita el agua y genera ondas. Cáusticas (mosaico de
  senos que se desplaza, mezcla "lighter"), centro más hondo y borde de azulejos.
- `lanzamiento.html`: lanzamiento vertical a escala real con cámara que se aleja y marcas cada 0,1 s. Escenario por
  lugar (SCENE: cielo, cerros, suelo y estrellas), sombra de la pelota y marcas como pelotas fantasma.
- `mareas.html` (Bola de agua, estilo dibujo animado; reemplazó al simulador de mareas): bola fija al centro con
  núcleo de roca (R = 0,45, densidad 3) y océano hasta R = 1. El dedo o el mouse es la masa (Luna/Planeta/Estrella,
  M/m = 0,35/0,8/1,6) que levanta la marea; sin puntero gira sola. Superficie (marea al 40 %, capa delgada: alturas suavizadas desde ±0,12) η = Σ a_lm·Y_lm hasta l = 12 en
  malla 200 × 100, modos de Kelvin forzados hacia η_l = h_l·s·(R/d)^(l+1)·P_l con l = 2…12 (Love h_l =
  (2l+1)/(2(l−1))). "Soltar": órbita circular y gravedad de dos cuerpos (leapfrog); al entrar al agua lanza 25 000
  gotas (arreglos numéricos, un trazo por color) y se frena; contra el núcleo choca con 25 000 gotas de agua y roca. Render en la tarjeta gráfica (WebGL2: η como textura R16F, rayos por píxel a
  resolución completa; color = fuerza de marea radial (a·p̂, con a = (P−p)/|P−p|³ − P/|P|³): rojo + (levanta el agua), amarillo 0,
  azul − (la hunde), en 18 franjas, con la luz en tres niveles y leyenda "Fuerza de marea sobre el agua: ↑ hacia afuera (el agua sube) / hacia adentro ↓ (el agua baja)"; fondo y roca visibles); si no hay WebGL2, el
  mismo dibujo en el procesador con resolución adaptativa. Contorno vectorial. Mouse: moverlo lleva la masa y
  arrastrar gira la vista; dedo: arrastrar lleva la masa ("Girar vista" para girar). Zoom con +/− y rueda.
  Sin el cuadro de información de arriba (oculto a pedido de Sebas).
  La masa queda fija en el espacio donde se deja (gira sola solo al comienzo) y se mueve paralela a la pantalla
  a su propia profundidad: girando la vista se la puede llevar a cualquier punto. Contorno = silueta real.
  Física entre `// @fisica` y `// @fin-fisica`; prueba en `pruebas/mareas.js` (14 comprobaciones).
- `fractales.html`: Mandelbrot y Julia (z^d + c, d = 2, 3, 4) con zoom hasta ~10^280 por perturbación: órbita de referencia
  del centro en BigInt (punto fijo, P ≈ −log2(píxel) + 48 bits) y δ por píxel en números normales; cambio de referencia
  (a la órbita que parte de 0) cuando |Z+δ| < |δ| o se acaba la referencia. Cálculo repartido en Web Workers (blob con
  `kernel`), primero a baja resolución adaptativa y al soltar a resolución completa; color suave log(1+ν−ν_mín) con
  4 paletas. "Zoom solo" se acerca al centro; Julia toma como c el centro que se miraba. Prueba en `pruebas/fractales.js`.
- `lissajous.html`: osciloscopio X-Y, izquierdo = x (f0), derecho = y (f0·b/a + Δ), razones 1:1…4:5, desfase y desafinado;
  la figura se repite cada 1/(a|Δ|) s. Sonido estéreo real con Web Audio. Prueba en `pruebas/lissajous.js`.
- `radio.html`: AM y FM a escala de audio (fs = 48 kHz, portadora 12 kHz, mensaje 3,5 kHz): mensaje de 2 s (melodía o
  micrófono), ruido gaussiano ("Ruido en el camino" → SNR = 40 − 0,45·r dB), receptor I/Q con FIR Blackman (envolvente
  en AM, discriminador de fase en FM). Muestra la calidad recibida en dB y en palabras. La franja 2 alinea el mensaje con la onda (AM: envolvente; FM: onda
  apretada o suelta) con etiquetas. Prueba en `pruebas/radio.js`.
- `bigbang.html` (Big Bang, grupo Gravitación y movimiento): 5 etapas con Atrás / Repetir / Siguiente: explosión (bola que
  se estira y se enfría), granitos cuánticos (mapa rojo/azul tipo fondo de microondas), la gravedad junta (telaraña),
  estrellas (celdas con más de 3,5 veces la densidad media) y galaxias (picos de más de 7 veces, hasta 14 espirales).
  Física: caja periódica comóvil, 64 × 64 partículas, partícula-malla con FFT (∇²φ = C·δ, C = 1), arrastre de Hubble
  dv/dt = a − H·v (H = 0,5), crecimiento lineal δ ∝ e^{s t} con s = (−H + √(H² + 4C))/2. Granitos de Zel'dovich con
  P(k) ∝ k^0·e^{−(k/16·2π)²} sin modos con k < 3·2π, corrimiento rms 0,15 celdas. "Granitos: no" deja la malla perfecta y no
  se forma nada (la lección). Tiempos de etapa 3,4 / 4,4 / 5,2 medidos con la simulación.
  Sonido con Web Audio (sin archivos, objeto `snd`): 1 estruendo (ruido con filtro que baja + grave de 72 a 28 Hz), 2 crepitar
  de granitos, 3 zumbido que sube con el tiempo del universo, 4 campanitas pentatónicas cada 25 estrellas nuevas, 5 acorde
  do mayor 7 que gira con paneo lento. Sin granitos: zumbido plano a la mitad y sin campanitas ni acorde. Parte con el primer
  toque, que no reinicia la animación (el estruendo suena si la explosión lleva menos de 1,5 s); botón "Sonido" en la botonera, recordado en localStorage `symula-sonido`.
  El dedo (pedido de Rafita): en la etapa 2 `paint()` pinta un granito (corrimiento de Zel'dovich que converge, A = 0,45 y
  σ = 2,5 celdas), guardado en `strokes` y repetido en cada `reset()`; `lumpy()` dice si hay granitos de los que vienen o
  pintados. En las etapas 3 a 5 el dedo es una masa, a = K·d/(|d|² + ε²) con K = 0,04 y ε = 1,5 celdas (`step(st, h, pull)`), y
  mientras está puesto el tiempo sigue. Pasada la meta de cada etapa (y sin dedo) la gravedad se detiene, porque si
  siguiera todo terminaría en una sola galaxia gigante, y `swirl()` hace girar el gas alrededor de cada grumo a velocidad
  normal: rotación diferencial ω = 2·min(1, 0,025/r) rad/s hasta r = 0,07 (antes 0,72 y 0,012: se veía en cámara lenta), centros = galaxias en la etapa 5 o picos de
  más de 4 veces la media (`findPeaks`) en las 3 y 4, recalculados cada 600 ms. La espiral dibujada gira con 0,7·ω₀
  por segundo (`frameDt`). Pedido de Sebas: antes el universo seguía 9 veces más lento y se veía en cámara lenta. `go()` solo vuelve a empezar al ir atrás o repetir. En la etapa 5 un toque corto sobre
  una galaxia (`galaxyAt`) hace zoom y abre `gravitacion.html?sistema=…&galaxia=n` con semilla propia de esa galaxia. Ficha en
  `docs/bigbang.pdf` (3 hojas).
  Rendimiento del dibujo (medido con la CPU 6 veces más lenta, etapa 5: de 4,5 a 13 cuadros/s; sin freno, 60): el gas va en
  un solo relleno; las estrellas en 12 grupos (2 colores × 6 brillos, `STAR_BINS`) con un relleno cada uno; cada galaxia se
  dibuja una vez en una imagen (`galaxySprite`, se rehace si el radio cambia más de un 12 %) y en cada cuadro solo se gira e
  inclina; resolución con tope 2. Regla: nunca cambiar fillStyle por partícula dentro de un bucle.
  Física entre `// @fisica` y `// @fin-fisica`; prueba en `pruebas/bigbang.js` (9 comprobaciones).
- `imanes.html` (Imanes y electrones): imanes 2D (infinitos en z) como corrientes de borde K_z = M_x n_y − M_y n_x en trozos de 0,06; A_z = −Σ I ln r,
  B = Σ I(−Δy, Δx)/(r² + 0,004). Líneas = curvas de nivel de A_z (marching squares, ΔA por percentiles), brújulas y color
  log|B|. 9 configuraciones (barra, atraen, repelen, herradura, bobina, cable, Tierra, campo uniforme Bz y "Al azar":
  `randomField()` pone 3 a 5 barras giradas sin tocarse y 0 a 2 cables; también el botón "Campo al azar"). La bobina se dibuja de
  costado (`drawCoil`): vueltas adelante brillantes y atrás tenues, pila, flechas de corriente animadas y N/S en los extremos. Solo se sueltan
  electrones (a pedido de Sebas; la física aún acepta p⁺ y fotón para las pruebas), en 3D con Boris relativista (c = 3, m = 1); se conserva p_z + qA_z (siguen las líneas: Van Allen
  y auroras). Arrastrar un imán lo mueve; arrastrar en el espacio suelta. Fuerza ×1…×1000. Prueba en `pruebas/imanes.js`.
- `lago.html` (Lago que se congela): corte de un lago en malla 72 × 48 (6 m de hondo) con entalpía por celda (L = 80 °C,
  hielo con c = 0,5), densidad de Tanaka (máxima a 3,98 °C), flujo de Boussinesq (cada celda contra el promedio de su fila,
  tope ±2), advección semilagrangiana, presión por SOR (10 vueltas, ω = 1,7) y conducción con media armónica. El aire actúa
  arriba con manchas al azar y, en agua abierta, repartido en las 6 filas de arriba (viento). El hielo sube una celda cada
  4 pasos (en "Si fuera como otros líquidos", ρ lineal y sólido de 1010 kg/m³, se hunde). Escenas "Llega el invierno" y
  "Cubo en agua tibia" (más lenta); tocar el agua suelta un cubo de 8 × 8 a −10 °C. Gráfico de densidad, sondas arriba y
  fondo, puntitos de corriente y peces. Física entre `// @fisica` y `// @fin-fisica`; prueba en `pruebas/lago.js`.
- `jabon.html` (Película de jabón, grupo Matemática): superficie mínima (H = 0) sobre un alambre cerrado
  r(t) = 1 + ε cos kt + δr(t), y(t) = A sin nt + B cos(mt + φ) + δy(t); δr, δy salen de 8 puntos de control dorados (Catmull-Rom
  periódico) que se arrastran con mouse o dedo ("Moldear"; el arrastre se pasa al plano de la pantalla y se guarda su parte
  radial y vertical). Película: disco de 28 anillos con más puntos hacia afuera (anillo k ≈ 160·k/28, mínimo 6; borde de 160) unidos por ángulo, partiendo de un cono; relajación de Pinkall–Polthier
  (pesos cotangentes de la malla actual, Gauss–Seidel, pesos negativos cortados en 1e-4), vueltas según el tiempo real con
  tope de 10 ms. Dibujo con three.js r128 (cdnjs): pasada previa solo de profundidad con el mismo sombreador de vértices (VS) para que se vea la capa más cercana sin cortes; color de interferencia de película delgada en un sombreador (n = 1,33,
  espesor 180–900 nm que crece hacia abajo) o modo Curvatura (log10|H|). Escena oscura en todos los temas. La cámara
  ajusta la distancia para que el alambre quepa (zoom = factor). Física entre `// @fisica` y `// @fin-fisica`; prueba en
  `pruebas/jabon.js` (disco plano, solución A·r³·sin 3θ, área del ejemplo frente a Python).

## Fichas de fórmulas (PDF)
- `docs/<simulador>.pdf`: máximo 3 hojas por simulador: una portada para niños curiosos (qué pasa, un poco de
  matemática, un desafío con la respuesta al revés), las fórmulas que usa y "Cómo está hecho el archivo HTML"
  (funciones principales y un trozo de código real); se enlazan desde `index.html`
  a través de `docs/ver.html?f=<simulador>`, que los dibuja con PDF.js (muchos celulares no abren PDF directo).
- La fuente es `docs/fuentes/<simulador>.html` (KaTeX desde cdnjs). Para regenerar, servir el repo en local
  y imprimir con Edge sin ventana: `msedge --headless=new --no-pdf-header-footer --virtual-time-budget=15000
  --print-to-pdf=docs\<simulador>.pdf http://127.0.0.1:8765/docs/fuentes/<simulador>.html`.
- Pruebas contra la teoría en `pruebas/` (`node pruebas/todas.js`; `--rapido` omite los fluidos, que tardan ~15 min).
- Si cambia la física de un simulador, actualizar su ficha. Imprimirla con Edge en Windows: Chrome en Linux deja la de
  gravitación en 4 hojas (la del Big Bang sí cabe en 3 con Chrome).
- Commits y pull requests: sin "Generated with Claude Code" ni link de sesión; los PR terminan con "Potenciado por Claude Code".
- Merges: los cambios pequeños los hace Claude solo, tras pasar `node pruebas/todas.js --rapido` y `node pruebas/contraste.js`
  (textos, ajustes visuales o de tamaño, correcciones puntuales, documentación). Los grandes los aprueba Sebas: física nueva o
  cambiada, simuladores o funciones nuevas, cambios en el estilo común o en varios simuladores a la vez. Ante la duda, grande. En fórmulas, escribir `<` como `\lt` o `&lt;`.
