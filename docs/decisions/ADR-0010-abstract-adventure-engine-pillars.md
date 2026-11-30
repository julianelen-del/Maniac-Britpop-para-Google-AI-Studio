# ADR-0010: Pilares Lógicos y Abstractos del Motor Completo antes de la Fase Creativa

- **Estado**: Aceptado e Implementado
- **Fecha**: 2026-11-22

## Contexto
Antes de definir personajes, historia, diálogos literarios, locaciones, estética o música, el motor de **Britpop Mansion** necesita consolidar toda la infraestructura lógica, abstracta y determinista de una aventura gráfica multi-protagonista completa, garantizando cero deuda estructural al escalar de 3 habitaciones greybox al juego completo.

## Decisión
Se definen e implementan ocho pilares técnicos abstractos e independientes de contenido narrativo:

1. **Esquema de Estado v4 + Migración Determinista (`GameStateData`, `SaveMigrator`)**:
   - Se agregan `variables: Record<string, number>` (contadores/estados numéricos finitos) y `visited_rooms: string[]` a `GameStateData` (`save_format_version = 4`).
   - `SaveMigrator` valida la firma SHA-256 del payload v3 original antes de migrar `v3 -> v4`, rechazando esquemas incompletos o versiones anteriores (`v1`, `v2`).
2. **Motor de Reglas Declarativo (`RuleEngine`)**:
   - `ConditionExpr` puro y componible (`and`, `or`, `not`, flags, variables, entidades, inventario, rasgos, reunión, habitaciones visitadas).
   - `EffectOp` ejecutados en bloque dentro de `StateTransaction` con verificación de invariantes globales (conservación de ítems sin duplicados y límites de UI) y rollback total ante fallo.
3. **Matriz de Verbos e Interacción (`InteractionSystem`)**:
   - Verbos estándar (`WALK_TO`, `LOOK_AT`, `PICK_UP`, `USE`, `OPEN`, `CLOSE`, `PUSH_PULL`, `TALK_TO`, `GIVE`), soporte de dos argumentos (`USE/GIVE <objeto> <objetivo>`) y combinación conmutativa de objetos (`CombineRecipe`) conservando la contabilidad global de ítems vía `world_consumed`.
4. **Navegación Intra-Sala y Grafo de Mundo (`NavigationGraph`)**:
   - A* + suavizado por línea de visión sobre áreas caminables con obstáculos rectangulares (`findPathInRoom`) y BFS sobre puertas condicionadas (`findShortestRoomPath`, `getReachableRooms`).
5. **Árboles de Diálogo Basados en Datos (`DialogueTree`)**:
   - Grafo declarativo de nodos y opciones condicionales (`onceFlag`, `condition`, `effects`) donde la mutación de estado se confirma atómicamente antes de avanzar de nodo.
6. **Secuenciador Determinista de Cutscenes (`CutsceneRunner`)**:
   - Pasos temporales/eventos (`wait`, `dialogue_line`, `play_cue`, `camera_focus`, `move_character`, `apply_effects`) con `skip()` atómico que garantiza que ningún flag ni objeto crítico se pierda al saltar una secuencia.
7. **Matriz de Rasgos y Auditoría de Solvabilidad 20/20 (`PartyManager` + `PuzzleValidator`)**:
   - Rasgos técnicos abstractos (`trait_technical`, `trait_social`, `trait_lockpick`, `trait_athletic`, `trait_research`, `trait_stealth`) en los 6 perfiles (`character_test_a..f`).
   - Simulador/auditor automático (`auditWorldSolvability`) que comprueba conservación de ítems, integridad del grafo de puertas y alcanzabilidad del objetivo final en las $\binom{6}{3} = 20$ combinaciones posibles de equipo.
8. **Registro Multi-Slot (`SaveSlotRegistry`)**:
   - Administración independiente de múltiples slots (`slot_auto`, `slot_1`, `slot_2`, `slot_3`) con resumen de metadatos sobre `TransactionalSaveManager` (`.tmp -> .bak -> primary` + SHA-256).
9. **Cámara 2.5D y Profundidad (`ViewportCamera`) + Cola Walk-Then-Interact**:
   - Escala por profundidad `Y`, ordenamiento de renderizado back-to-front (`sortRenderablesByDepth`), cálculo de desplazamiento horizontal para salas anchas (`computeCameraOffsetX`), resaltado de hotspots (`Tab`) y cola de acción tras caminata al interactuar a distancia.
10. **Preferencias Globales y Mixer de Audio Multi-Bus (`SettingsManager`, `SoundEngine`) + `TextCatalog`**:
    - Preferencias persistentes (idioma `es`/`en`, silencio, volúmenes `master`/`music`/`sfx`/`voice`) desacopladas de `GameStateData` para no alterar el SHA-256 de partidas guardadas.
    - Diccionario desacoplado de claves textuales (`TextCatalog`) con interpolación de parámetros y auditoría automática de claves faltantes por idioma.
11. **Triggers Reactivos y Evaluador de Múltiples Finales (`TriggerEngine`, `EndingEngine`)**:
    - Triggers deterministas con `onceFlag` evaluados atómicamente sobre cambios de estado y evaluador de finales por prioridad con resumen de partida (`RunSummary`).
12. **Traza de Replay Determinista (`ReplayLog`)**:
    - Reproducción exacta de comandos desde un estado inicial comprobando coincidencia bit-a-bit del hash SHA-256 final.
13. **Muerte Reversible y Sin Reloj de Tiempo Real (`ReversibleFateSystem`)**:
    - Ningún protagonista queda muerto definitivamente ni provoca un Game Over irreversible: la incapacidad (`char_status:<id> = 'incapacitated'`) captura automáticamente un checkpoint pre-riesgo firmado con SHA-256, transfiere el control a otro integrante activo del equipo y permite rescate en la misma habitación (`reviveCharacter`) o rebobinado limpio (`rewindToLatestCheckpoint`) si todo el equipo cae.
    - **Restricción explícita de diseño**: el motor y el `RunSummary` operan exclusivamente por acciones y turnos; queda descartado cualquier reloj o contador de tiempo real transcurrido visible para el jugador.

## Consecuencias
- Todo contenido futuro (escenas, personajes, diálogos, puzles, música, animación) podrá declararse como datos sobre este motor validado por pruebas automatizadas, evitando lógica ad-hoc en componentes de UI y detectando softlocks de diseño entre los 20 equipos desde CI (`npm test`).
