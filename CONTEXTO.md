# De la Cantera a Leyenda — contexto del proyecto

Juego móvil de ruleta en el que vives una carrera de futbolista (delantero, personaje chico) desde los 16 años hasta la retirada. Es el "hermano" de **Ruleta de la Vida** y comparte con él el estilo, el motor de ruleta y el flujo de publicación.

## Dónde está

| Qué | Dónde |
|---|---|
| Web pública | https://de-la-cantera-a-leyenda.netlify.app |
| Repo | github.com/mrifi/e-la-cantera-a-leyenda (le falta la "d" del nombre; pendiente de renombrar a `de-la-cantera-a-leyenda` si se quiere) |
| Netlify | proyecto `de-la-cantera-a-leyenda` (id a6ebc39d-c8e8-4163-b7c4-9de2fd394860), deploy continuo desde `main`, sin build, publica `.` |
| Versión en Claude | artefacto 37596042-d37a-4319-b505-e3d05eee3f12 |

Cada push a `main` se publica solo en Netlify en menos de un minuto.

## Objetivo y ranking

El éxito es ganar **Mundial + Champions + Balón de Oro**. El rango final depende de cuántos de los tres consigues:

0. Se quedó en promesa · 1. Profesional · 2. Jugador de Primera · 3. Internacional · 4. Estrella mundial (1 de los 3) · 5. Leyenda (2 de los 3) · 6. Leyenda eterna (los 3)

## Cómo funciona

- **Giros:** cada giro es **media temporada**. Empiezas a los 16 en el CD Barrio. Te puedes retirar desde los 33; retirada obligatoria a los 38.
- **Selección:** se elige al empezar (10 países: España, Marruecos, Portugal, Francia, Argentina, Brasil, Inglaterra, Alemania, Países Bajos, Italia). Cada una tiene media de convocatoria (72–82) y fuerza para el Mundial. Mundiales en 2030, 2034, 2038, 2042 y 2046.
- **Stats:** `media = 0,45·Tiro + 0,30·Físico + 0,25·Mental`. Además Fama, Forma y Moral. La media crece mucho hasta los 22 si eres titular y baja desde los 30.
- **Categorías (TIERS):** Cantera (48) → Juvenil (57) → Primera Federación (63) → Segunda (69) → Primera (75) → Club grande (80) → Gigante de Europa (85). El número es la media necesaria; cada categoría tiene sueldo base y patrocinio.
- **Clubes reales** por categoría (Real Zaragoza, Huesca, Mirandés…; Sporting, Oviedo…; Getafe, Rayo…; Atlético, Athletic…; Real Madrid, Barça, City, Bayern, Liverpool, PSG, Arsenal; y Al-Nassr como opción saudí). Escudos y equipaciones son genéricos.
- **Mercado:** llegan 2–4 ofertas con sueldo, papel (titular/rotación/suplente), años de contrato y consejo del agente. Se puede negociar.
- **Penaltis y finales jugables:** eliges dirección y paras una barra de potencia. Las finales son momentos con decisiones y tanda de penaltis (decides el 5.º).
- **Staff (niveles 1–5, limitado por categoría):** preparador físico, entrenador de tiro, psicólogo, nutricionista, fisio, agente y community manager. Cobran cada temporada; si el neto se pone en rojo se van.
- **Vida e inversiones:** casa (5 niveles), coche (5 niveles), comprar casa a los padres (250.000 €), fondo, pisos (300.000 €) y restaurante (500.000 €). Afectan a la moral y al patrimonio.
- **Impuestos:** 35 % sobre los ingresos.
- **Palmarés siempre visible:** partidos con la selección, Liga, Copa, Champions, Mundial, Balón de Oro, Pichichi y Ascensos.
- **Logros:** Debut profesional, Llegar a Primera, Internacional, 100 y 300 goles, Sangre fría, Orgullo familiar, Millonario (10 M€), Galáctico, Noche europea, Campeón del mundo, El mejor del mundo, Leyenda eterna.
- **Onboarding:** guía de 9 pasos la primera vez, botón "?" para repetirla y consejos la primera vez que ves el mercado y una final.

## Archivos

```
index.html          web publicada (generada, no editar a mano)
img/                62 imágenes .webp
netlify.toml        publish = "." + caché de 7 días para /img/*
src/index.src.html  interfaz (HTML + CSS + JS de UI)
src/logic.js        motor del juego (sin DOM, también corre en Node)
src/base.css        estilos base compartidos con la v1
src/sim.js          simulador para equilibrar la dificultad
src/build.sh        genera index.html y la versión standalone
```

Guardado en `localStorage`: `fut2-save`, `fut2-best`, `fut2-tour`, `fut2-tip-market`, `fut2-tip-final`.

## Cómo modificarlo

1. Editar `src/index.src.html` o `src/logic.js`.
2. Compilar con `build.sh`: inyecta CSS y motor y genera `index.html` y `de-la-cantera-a-leyenda.html` (standalone, con las imágenes en base64 vía `window.__IMG` + `IMG(n)`).
3. Probar con Playwright y un servidor local (`python3 -m http.server`). Con `#fast` en la URL los giros van rápidos.
4. Equilibrar con `node src/sim.js`, que juega miles de carreras con bots.
5. Push a `main` → Netlify publica solo.

## Arte

Generado con Higgsfield (GPT Image 2.6): personaje y fondos en calidad media, iconos en calidad baja con fondo transparente. Para mantener el mismo personaje se usa la imagen de referencia por `job_id`. Se recortan con PIL y se convierten a WebP.
