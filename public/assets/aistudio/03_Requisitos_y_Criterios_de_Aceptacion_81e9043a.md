# REQUISITOS Y CRITERIOS DE ACEPTACIÓN

## Producto
- Aventura gráfica point-and-click profesional.
- 6 protagonistas disponibles, 3 elegidos por partida.
- Personajes separados o reunidos.
- Blackwood Summer y la construcción de un mito britpop como núcleo narrativo.
- Humor británico ocasional, claridad prioritaria.

## Primera prueba Build
- 2 habitaciones grises.
- 2 protagonistas técnicos.
- movimiento point-and-click;
- cambio de personaje sin teletransporte;
- objeto recogible;
- inventario por personaje;
- reunión y transferencia;
- cambio de habitación;
- panel de depuración;
- código descargable;
- ruta de exportación.

## Aprobación funcional
1. Cada protagonista conserva habitación e inventario.
2. Un objeto existe en una sola ubicación.
3. Repetir una recogida o transferencia no duplica el objeto.
4. La UI reconstruye desde el estado.
5. Cambiar de personaje no mueve al otro.
6. Recargar una habitación no reinicia el mundo.
7. No hay errores silenciosos.
8. La aplicación funciona fuera del editor/preview.

## Aprobación de plataforma
- Código fuente exportable.
- Sin dependencia oculta de una sesión específica.
- Repositorio versionable.
- Dependencias y costos declarados.
- Instalación reproducible.
- Mantenimiento plausible por IA + usuario.

## Rechazo
- maqueta sin lógica persistente;
- código no descargable;
- estado repartido entre componentes visuales;
- objetos duplicables;
- personajes teletransportados al cambiar control;
- reescrituras destructivas sin historial;
- necesidad de servicios pagos no autorizados;
- ausencia de exportación real.
