# Pato Clicker

Juego web 2D tipo clicker/idle construido con HTML, CSS y JavaScript vanilla. El objetivo es hacer click o tocar el pato, ganar puntos, comprar mejoras, desbloquear logros y conseguir skins nuevas.

## Como abrirlo

Opcion directa:

1. Abrir `index.html` en el navegador.

Opcion con servidor local:

```bash
python -m http.server 5173
```

Despues abrir `http://localhost:5173`.

## Funciones principales

- Pato central clickeable con animacion, texto flotante y sonido opcional.
- Puntos actuales, puntos por click, puntos por segundo y nivel.
- Tienda con precios escalables y botones deshabilitados cuando no alcanza el dinero.
- Mejoras: pan, pato ayudante, estanque, guantes, patitos mini, corona y pato dorado.
- Logros desbloqueables con recompensas de puntos o multiplicadores.
- Skins desbloqueables: normal, lentes, chef, rey, dorado y espacial.
- Skins con descripcion y efectos cosmeticos propios.
- Objetivos cortos, rachas de clicks y evento diario con bonus temporal.
- Guardado automatico con migracion de partidas antiguas y boton de guardado manual.
- Exportacion e importacion de partidas en formato JSON.
- Progreso offline al volver a abrir la pagina.
- Panel de ajustes con sonido, animaciones, reinicio y prestigio detallado.
- Estadisticas separadas de la partida actual y del historial completo.
- Logros, skins, estadisticas y multiplicadores permanentes conservados tras el prestigio.
- Diseno responsive para PC y celular.
- Navegacion por teclado y modales accesibles con cierre mediante `Escape`.

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript vanilla
- `localStorage`
- Web Audio API para el efecto de click

## Hoja de ruta

La lista priorizada de bugs, mejoras y pruebas manuales esta en [MEJORAS.md](MEJORAS.md).

## Ideas futuras

- Ranking online.
- Mas skins.
- Mas mapas.
- Musica.
- Guardado en la nube.
- Sistema de prestigio mas profundo.
- Version mobile app.
