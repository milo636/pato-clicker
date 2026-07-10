# Hoja de ruta de Pato Clicker

Actualizada el 2026-07-10. La primera ronda de mejoras esta implementada y verificada. Esta lista conserva el detalle de cada cambio y deja una nueva seccion para continuar ampliando el juego.

## Primera ronda completada

### Progreso y guardado

- [x] Evitar que el prestigio vuelva a otorgar logros ya cobrados. Los logros y sus multiplicadores ahora son permanentes entre prestigios.
- [x] Separar progreso de partida y estadisticas historicas con `runPoints`, `lifetimePoints` y estadisticas de la partida actual.
- [x] Agregar una migracion de guardado de version 1 a version 2 sin perder el progreso anterior.
- [x] Exportar e importar partidas mediante archivos JSON.
- [x] Confirmar el reinicio y conservar solamente los ajustes prometidos.

### Robustez y economia

- [x] Mejorar el formateo de numeros grandes y usar notacion cientifica a partir de `1e27`.
- [x] Aclarar la recompensa offline: los puntos se acreditan automaticamente y el boton ahora dice `Recibido`.
- [x] Contabilizar la produccion cuando una pestana permanece abierta en segundo plano.
- [x] Reanudar el audio en la primera interaccion y avisar si el navegador lo bloquea.
- [x] Revisar la curva completa con una simulacion de partida activa. La referencia obtenida fue nivel 5 en 29 s, nivel 10 en 1m 15s, nivel 20 en 2m 38s, nivel 50 en 5m 54s y primer prestigio en 6m 48s con 4 clicks por segundo y compras optimizadas. Se conserva esta curva rapida para la version actual.

### Experiencia de juego

- [x] Mostrar progreso de prestigio, bonus permanente y elementos que se reinician.
- [x] Agregar objetivos cortos que cambian con el progreso de la partida.
- [x] Dar identidad a las skins con descripcion y efecto cosmetico visible.
- [x] Incorporar un evento diario de 50 clicks, recompensa de puntos y bonus temporal.
- [x] Agregar rachas de clicks con un bonus de hasta +20%.
- [x] Mostrar el tiempo restante del bonus diario.

### Visual, accesibilidad y rendimiento

- [x] Separar la escala movil del rebote del pato para que las animaciones no se sobrescriban.
- [x] Mantener fija el area clickeable y animar solo la capa visual del pato.
- [x] Reducir el ruido visual del escenario en pantallas pequenas.
- [x] Evitar reconstruir la tienda y las skins cada segundo cuando no hay cambios relevantes.
- [x] Conservar el foco del teclado al actualizar botones dinamicos.
- [x] Mover el foco al modal, encerrarlo dentro, cerrar con `Escape` y devolverlo al control anterior.
- [x] Ajustar el panel lateral y la altura del escenario para notebooks de poca altura.

## Verificacion realizada

- [x] Partida nueva: click, primera mejora, logros y guardado.
- [x] Recarga: puntos, mejoras, ajustes y skin conservados.
- [x] Migracion: una partida de version 1 pasa a version 2 correctamente.
- [x] Offline: 120 segundos con produccion activa acreditan exactamente 120 puntos.
- [x] Prestigio: no duplica logros ni recompensas y conserva el historial.
- [x] Reset: elimina progreso y conserva sonido y animaciones.
- [x] Responsive: 1366x768, 1280x720, 390x844 y 360x800 sin desborde horizontal.
- [x] Accesibilidad: foco del modal, tecla `Escape`, retorno de foco y pato activable.
- [x] Consola: cero errores y cero advertencias al finalizar las pruebas.
- [x] JavaScript: sintaxis valida y los 43 elementos usados existen en el HTML.

## Proxima ronda recomendada

- [ ] Agregar un pato dorado aleatorio que aparezca durante pocos segundos.
- [ ] Crear tres eventos diarios alternativos para evitar repetir siempre el mismo objetivo.
- [ ] Incorporar musica ambiental opcional con control de volumen.
- [ ] Agregar mas mejoras despues del nivel 50 y una segunda capa de prestigio.
- [ ] Crear desafios semanales con recompensas cosmeticas.
- [ ] Sumar mas skins y una pantalla para previsualizar sus efectos.
- [ ] Agregar estadisticas por sesion y records personales.
- [ ] Preparar guardado en la nube y ranking cuando exista un backend.
- [ ] Convertir las pruebas de navegador en una suite automatica de integracion continua.
