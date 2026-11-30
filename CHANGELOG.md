# Changelog
0.10.0-t0 - 2026-11-18
Añadida la primera habitación greybox visible.
Añadido un protagonista técnico con movimiento mediante clic.
Añadidos límites rectangulares que mantienen el cuerpo completo fuera de la interfaz.
Añadido un objeto visible con aproximación y recogida por proximidad.
La recogida utiliza InventoryManager y reconstruye la vista desde GameState.
Añadida representación mínima del inventario en pantalla.
Verificada la sustitución de destinos de movimiento.
Verificada la ausencia de duplicación ante intentos repetidos.
Verificada la reconstrucción de la habitación dentro de una misma sesión.
Establecido el greybox como escena principal.
Validada una build independiente de Windows.
Registrada y aceptada la decisión ADR-0009.
Validadas 67/67 pruebas en editor y CLI, con 196 aserciones y EXIT_CODE=0.

0.9.0-t0 - 2026-11-11
Añadido InventoryManager como autoridad única del inventario.
Añadido registro único de objetos.
Añadidas transferencias entre protagonistas y hacia el NPC técnico.
Rechazados objetos duplicados, propietarios desconocidos y transferencias al mismo propietario.
Las consultas devuelven copias independientes.
Añadida validación de unicidad entre propietarios.
Verificada la persistencia del inventario mediante guardado y carga.
Registrada y aceptada la decisión ADR-0008.
Validadas 57/57 pruebas en editor y CLI, con 164 aserciones y EXIT_CODE=0.

0.8.0-t0 - 2026-11-10
Añadido guardado transaccional con archivos temporal, principal y respaldo.
El archivo temporal se relee y verifica antes de su promoción.
El guardado principal anterior se conserva como respaldo.
Añadida recuperación automática cuando el principal está malformado o tiene un checksum inválido.
Rechazados principal y respaldo cuando ambos están corruptos.
Añadido manejo explícito de partidas inexistentes.
La carga devuelve un estado candidato sin reemplazar automáticamente GameState.
Registrada y aceptada la decisión ADR-0007.
Validadas 47/47 pruebas en editor y CLI, con 125 aserciones y EXIT_CODE=0

0.7.0-t0 - 2026-11-09
Añadida transacción atómica basada en una copia completa de GameStateData.
Añadida una acción técnica de intercambio entre inventario y flag.
Prohibidas las transacciones anidadas.
Añadidos fallos inyectados antes, durante y después de los cambios candidatos.
Verificada la conservación exacta del estado activo tras fallos.
Las notificaciones se emiten una sola vez y después del commit.
Verificada la compatibilidad posterior con JSON y SHA-256.
Registrada y aceptada la decisión ADR-0006.
Validadas 38/38 pruebas en editor y CLI, con 86 aserciones y EXIT_CODE=0.

0.6.0-t0 - 2026-11-07
Añadida representación canónica del payload con claves ordenadas.
Añadida integridad SHA-256 mediante HashingContext.
Añadido sobre de guardado con algorithm, checksum y payload.
Detectadas modificaciones del payload y del checksum.
Rechazados algoritmos desconocidos y sobres incompletos.
Registrada y aceptada la decisión ADR-0005.
Validadas 27/27 pruebas en editor y CLI, con 48 aserciones y EXIT_CODE=0.
0.5.0-t0 - 2026-11-07
Comparados JSON validado y Resource nativo como formatos físicos de guardado.
Seleccionado JSON validado con FileAccess para el MVP.
Añadida normalización controlada de enteros decodificados desde JSON.
Rechazados valores fraccionarios en campos enteros.
Añadidas escritura y lectura física mediante user://.
Registrada y aceptada la decisión ADR-0004.
Validadas 17/17 pruebas en editor y CLI, con 37 aserciones y EXIT_CODE=0.

0.4.0-t0 - 2026-11-05
Añadido GameStateStore como propietario controlado de GameStateData.
Los consumidores reciben snapshots independientes y no referencias mutables.
El reemplazo del estado valida y copia el candidato antes de aceptarlo.
Registrado GameState como Autoload persistente.
Registrada la decisión en ADR-0002.
Validadas 11/11 pruebas en editor y CLI con EXIT_CODE=0.
0.4.0-t0 - 2026-11-05
Añadido GameStateStore como propietario controlado de GameStateData.
Los consumidores reciben snapshots independientes y no referencias mutables.
El reemplazo del estado valida y copia el candidato antes de aceptarlo.
Registrado GameState como Autoload persistente.
Registrada y aceptada la decisión ADR-0002.
Validadas 11/11 pruebas en editor y CLI, con 25 aserciones y EXIT_CODE=0.

0.3.0-t0 - 2026-11-04
Comparadas implementaciones de GameStateData basadas en Resource y RefCounted.
Seleccionada la implementación tipada basada en RefCounted.
Añadida conversión explícita entre GameStateData y datos planos.
Añadida copia profunda controlada.
Añadida validación de campos obligatorios y tipos.
Registrada la decisión en ADR-0001.
Validadas 6/6 pruebas en editor y CLI con EXIT_CODE=0.
0.2.0-t0 - 2026-11-03
Instalado GUT 9.7.1 para Godot 4.7.x.
Activado el plugin en project.godot.
Añadida la primera prueba smoke en tests/unit.
Validada la prueba desde el editor: 1/1 aprobada.
Validada la prueba desde CLI: 1/1 aprobada y EXIT_CODE=0.
No se incorporó código de gameplay.
## 0.1.0-t0 - 2026-11-02

- Creado paquete de arranque reproducible.
- Fijada compatibilidad con Godot 4.7.x y GDScript.
- Añadida estructura mínima real, sin carpetas especulativas.
- Añadidos `.gitignore`, `.gitattributes`, checklist y manifiesto.
- Añadida prueba estática de estructura.
- No contiene gameplay ni arquitectura implementada.
