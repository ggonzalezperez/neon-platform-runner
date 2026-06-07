# 🎮 Neon Platform Runner

Un juego de plataformas con estética *neon* construido con [Phaser 3](https://phaser.io/). Recoge todas las estrellas, esquiva a los enemigos y avanza por niveles generados de forma procedural que se vuelven más difíciles a medida que progresas.

![Phaser](https://img.shields.io/badge/Phaser-3-blueviolet)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Características

- **Niveles procedurales** — plataformas, estrellas y enemigos se generan aleatoriamente en cada nivel.
- **Dificultad progresiva** — más plataformas, más estrellas y enemigos más rápidos conforme subes de nivel.
- **Animaciones de personaje** — idle, correr, saltar, caer y golpe basadas en spritesheets.
- **Física arcade** — saltos, colisiones y gravedad gestionados por el motor de Phaser.
- **Interfaz neon** — fondo animado, HUD con puntuación, contador de estrellas y nivel actual.
- **Sin build ni dependencias locales** — Phaser se carga vía CDN; solo necesitas un navegador.

## 🕹️ Controles

| Tecla            | Acción          |
| ---------------- | --------------- |
| `←` / `→`        | Moverse         |
| `↑` / `Espacio`  | Saltar          |
| `R`              | Reiniciar nivel |

## 🎯 Objetivo

Recoge **todas las estrellas** de cada nivel para avanzar al siguiente. Cada estrella suma 10 puntos y completar un nivel otorga un bonus. Si tocas a un enemigo, pierdes y puedes reintentar el nivel con `R`.

## 🚀 Cómo jugar

Al ser un proyecto estático no necesita instalación. Tienes varias opciones:

### Opción 1 — Servidor local (recomendado)

Las animaciones cargan archivos de imagen, por lo que conviene servir los ficheros mediante un servidor HTTP en lugar de abrir el `index.html` directamente.

```bash
# Con Python 3
python -m http.server 8000

# o con Node.js
npx serve .
```

Luego abre `http://localhost:8000` en tu navegador.

### Opción 2 — Abrir el archivo

También puedes abrir `index.html` directamente en el navegador (algunos navegadores pueden bloquear la carga de assets locales por CORS).

## 🗂️ Estructura del proyecto

```
.
├── index.html          # Página principal, estilos y carga de Phaser (CDN)
├── main.js             # Lógica del juego: escenas, física, niveles, animaciones
└── assets/
    └── images/
        ├── Mask Dude/  # Spritesheets del jugador (idle, run, jump, fall, hit...)
        └── enemy(32x32).png
```

## 🛠️ Tecnologías

- **Phaser 3** — motor de juego 2D (cargado desde CDN jsDelivr).
- **JavaScript (ES6)** — lógica del juego.
- **HTML5 / CSS3** — estructura e interfaz neon.

## 📄 Licencia

Distribuido bajo licencia MIT. Consulta el archivo [`LICENSE`](LICENSE) para más detalles.

Los sprites del personaje y enemigos provienen de packs de assets de terceros; revisa la licencia original de cada pack si los reutilizas en otro proyecto.

---

Proyecto desarrollado como parte del **Módulo 06 — Ética, Regulación y Privacidad en el uso de IA** (LIDR), creando un videojuego con asistencia de IA.
