# Hoja de ruta de Pato Clicker

Revisado el 2026-07-10. Esta lista separa bugs que afectan el progreso de mejoras de contenido y pulido. Los cambios de gameplay deberian hacerse despues de resolver los dos primeros puntos, porque afectan la economia de una partida a largo plazo.

## Prioridad 0 - Corregir antes de ampliar contenido

- [ ] **Evitar que el prestigio vuelva a otorgar logros ya cobrados.** `doPrestige()` conserva `stats.totalClicks` y `stats.totalUpgrades`, pero reinicia `achievements`. En el siguiente ciclo, los logros basados en esas estadisticas vuelven a cumplirse y reparten de nuevo puntos o multiplicadores. Definir una de estas reglas y aplicarla de forma consistente: logros permanentes entre prestigios, o estadisticas de partida que tambien se reinician.
- [ ] **Separar progreso de partida y estadisticas historicas.** Tras un prestigio, la interfaz muestra `Puntos totales: 0` porque usa `gameState.totalPoints`, aunque las estadisticas de clicks y mejoras sobreviven. Agregar, por ejemplo, `lifetimePoints` y `runPoints`, y decidir cuales se usan para nivel, prestigio y panel de estadisticas.
- [ ] **Agregar una migracion de guardado.** Guardar una `version` real y migrar los datos antiguos al agregar campos como `lifetimePoints`. Hoy un cambio de estructura depende de la fusion generica de objetos y puede dejar partidas antiguas con datos inconsistentes.

## Prioridad 1 - Robustez y economia

- [ ] **Mejorar el formateo de numeros grandes.** El limite interno llega a `1e30`, pero la lista de sufijos termina en `Oc`; a partir de ahi se puede mostrar `1000Oc`. Extender sufijos o usar notacion cientifica a partir de un umbral.
- [ ] **Definir la recompensa offline.** El modal dice `Cobrar`, pero los puntos se acreditan antes de pulsar el boton. Elegir entre cobro manual real o un mensaje de confirmacion tipo `Recibido`.
- [ ] **Revisar la produccion con pestana en segundo plano.** El ciclo activo limita el delta a 10 segundos. Si la pestana queda abierta pero en segundo plano varios minutos, ese tiempo no se cuenta ni como juego activo ni como progreso offline.
- [ ] **Persistir y restaurar mejor el sonido.** Reanudar el `AudioContext` en la primera interaccion y mostrar un estado claro si el navegador bloquea audio.
- [ ] **Balancear la curva completa.** Simular el tiempo hasta nivel 5, 10, 20 y 50; ajustar precios, produccion y recompensas para que el inicio sea rapido y el prestigio no se sienta lejano.

## Prioridad 2 - Experiencia de juego

- [ ] **Hacer el prestigio mas legible.** Mostrar progreso hacia las plumas, multiplicador total permanente y que elementos de una partida se reinician.
- [ ] **Agregar metas cortas.** Objetivos visibles por sesion, por ejemplo: comprar la proxima mejora, desbloquear una skin o llegar al siguiente nivel.
- [ ] **Dar identidad a las skins.** Mantener el aspecto visual, pero sumar una descripcion corta y efectos puramente cosmeticos como estela, sonido o particulas.
- [ ] **Incorporar variedad de sesiones.** Eventos diarios simples, bonus temporal, pato dorado aleatorio o rachas de clicks.
- [ ] **Agregar exportar e importar partida.** Un archivo JSON evita perder progreso al limpiar el navegador o cambiar de equipo.

## Prioridad 3 - Visual, accesibilidad y rendimiento

- [ ] **Corregir la escala del pato en movil.** La regla movil usa `transform: scale(0.9)`, pero la animacion `duck-bob` tambien anima `transform`, por lo que puede sobrescribir esa escala. Separar el contenedor que escala del elemento que rebota.
- [ ] **Reducir ruido visual del escenario.** En pantallas pequenas, nubes y sol compiten un poco con las metricas. Bajar opacidad o reservar una zona limpia para el HUD.
- [ ] **Conservar el foco de teclado.** `updateUI()` vuelve a crear toda la tienda cada segundo, lo que puede sacar el foco de un boton mientras se navega con teclado. Actualizar solo los textos/costos que cambian o restaurar el foco.
- [ ] **Completar accesibilidad del modal.** Mover el foco al modal, permitir cerrar con `Escape` y devolver el foco al boton que lo abrio.
- [ ] **Revisar el panel lateral alto.** Confirmar que el scroll interno de tienda no esconda informacion importante en notebooks bajos.

## Pruebas manuales antes de cada publicacion

- [ ] Partida nueva: click, primera mejora, logro, skin y guardado.
- [ ] Recarga: comparar puntos, mejoras, ajustes y skin antes/despues.
- [ ] Offline: cerrar mas de un minuto con produccion activa y validar el calculo mostrado.
- [ ] Prestigio: comprobar que no se duplican logros ni multiplicadores y que las estadisticas historicas quedan coherentes.
- [ ] Reset: cancelar, confirmar y verificar que solo se conservan los ajustes prometidos.
- [ ] Responsive: 1366x768, 1280x720, 390x844 y 360x800; sin overflow horizontal ni controles fuera de pantalla.
- [ ] Accesibilidad: recorrer botones con `Tab`, activar el pato con teclado y cerrar modales sin mouse.
- [ ] Consola: sin errores ni advertencias al jugar, guardar, recargar y cambiar de pestana.

## Orden recomendado

1. Corregir prestigio, logros y estadisticas historicas.
2. Agregar pruebas del guardado y de los calculos de economia.
3. Ajustar balance hasta llegar a nivel 50 y primer prestigio.
4. Pulir el HUD movil, foco de teclado y modal.
5. Sumar exportacion de partida, eventos y contenido nuevo.
