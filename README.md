# PLASMOIDE

Juego de supervivencia estilo Super Nintendo (16-bit) para celular. El plasmoide
es un ser de otra dimension cuya unica mision es explorar otros mundos — pero
nadie debe tocarlo. Sobrevive en cada mundo para avanzar: de la pradera a la
noche, luego desciende por los nueve circulos del Infierno de Dante hasta el
hielo, y asciende al Cielo, donde termina el viaje.

## Como jugar

- **Celular:** toca la pantalla y desliza el dedo — aparece un joystick virtual.
- **PC:** flechas o WASD. Tecla **M** silencia la musica.
- Sobrevive el tiempo indicado en la barra para pasar al siguiente nivel
  (los niveles se hacen mas largos: de 30 a 55 segundos).
- Tienes **3 corazones**. Si te tocan, pierdes uno (con breve invulnerabilidad).
- El escenario es mas grande que la pantalla: la camara sigue al plasmoide.
- El record se guarda automaticamente en el dispositivo.

## Power-ups

- **Chispa dorada** — recupera un corazon (o +250 puntos si ya tienes 3).
- **Escudo** — bloquea el siguiente golpe y empuja a todos los enemigos cercanos.
- **Orbe de plasma** — 10 segundos lanzando mini-plasmoides automaticos hacia
  el enemigo mas cercano. No los hieren: solo los empujan.

## El viaje (16 niveles)

| Nivel | Mundo | Habitantes | Ambiente |
|-------|-------|------------|----------|
| 1 | Pradera | Conejo, perro | Arboles, rocas, flores |
| 2 | Bosque | Pajaro, serpiente | Bosque denso, hongos |
| 3 | Pueblo | Aldeano, nino | Casas, caminos |
| 4 | Desierto | Cazador, lobo | Cactus, huesos, craneos |
| 5 | Castillo | Caballero | Columnas, antorchas |
| 6 | Noche | Fantasma, murcielago | Tumbas, arboles muertos, luciernagas |
| 7 | Limbo | Almas perdidas | Tumbas, niebla |
| 8 | Lujuria | Sombras | Vientos eternos |
| 9 | Gula | Diablillos | Fango, charcos de baba |
| 10 | Avaricia | Esqueletos | Pilas de oro |
| 11 | Ira | Demonios | Pantano de la Estigia |
| 12 | Herejia | — | Tumbas ardientes |
| 13 | Violencia | — | Rio de sangre |
| 14 | Fraude | — | Fosas oscuras, ojos que miran |
| 15 | Traicion | Demonio de hielo | Hielo, almas congeladas, nieve |
| 16 | Cielo | (final del juego) | Nubes, rayos de luz |

Cada mundo acumula a los habitantes de los anteriores (los del infierno solo
aparecen en el infierno) y la dificultad crece: mas enemigos, mas rapidos, mas
seguido. En el infierno la musica se vuelve mas rapida y grave a cada circulo.

## Musica

Cada mundo tiene su propio tema chiptune generado con WebAudio: alegre en la
pradera, misterioso en el bosque, festivo en el pueblo, tetrico en la noche,
agresivo en el infierno, cristalino en el hielo y celestial al final.

## Como probarlo

### En la PC
```
python -m http.server 8123
```
Luego abre `http://localhost:8123`.

### En el celular (misma red WiFi)
1. Ejecuta el servidor como arriba.
2. Averigua la IP de tu PC con `ipconfig` (ej. `192.168.1.50`).
3. En el navegador del celular abre `http://192.168.1.50:8123`.
4. Para pantalla completa: menu del navegador > "Agregar a pantalla de inicio".

## Convertirlo en app (APK para Play Store)

El juego es HTML5 puro (sin dependencias), se puede empaquetar con
[Capacitor](https://capacitorjs.com/):

```
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init PLASMOIDE com.tuempresa.plasmoide --web-dir .
npx cap add android
npx cap open android   # abre Android Studio para generar el APK
```

## Archivos

- `index.html` — pagina contenedora (pantalla completa, sin zoom ni scroll).
- `game.js` — todo el juego: motor, sprites, escenarios, musica, niveles.

## Depuracion

En la consola del navegador: `__plasmoide.jump(11)` salta al nivel 11,
`__plasmoide.get()` muestra el estado interno.
