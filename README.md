# Britpop Mansion - T0 (Build Web · React + TypeScript)

Vertical técnica migrada desde Godot Engine 4.7.2 (`commit 664f998`) a **React 19 + TypeScript + Vite**, enfocada en reproducibilidad, verificación automatizada y portabilidad fuera de Google AI Studio.

## Comandos reproducibles

Requiere **Node.js 22+** y **npm**.

```bash
# 1. Instalación limpia reproducible desde package-lock.json
npm ci

# 2. Suite automatizada no interactiva (Vitest: exit code 0 si pasan todas, != 0 si falla alguna)
npm test

# 3. Verificación estricta de tipos TypeScript (tsc --noEmit)
npm run lint

# 4. Build de producción estática en dist/
npm run build

# 5. Servidor local de desarrollo (puerto 3000)
npm run dev
```

Para previsualizar la build estática `dist/` localmente fuera de AI Studio y sin conexión:

```bash
npm run build
npm run preview
```

## Estructura principal del proyecto

- `package.json` y `package-lock.json`: dependencias y scripts reproducibles (`vitest`, `react`, `vite`, `typescript`).
- `vite.config.ts`: configuración de Vite con `base: './'`.
- `src/core/data/gameStateData.ts`: esquema tipado `GameStateData`, copias profundas y validación estricta.
- `src/core/state/gameStateStore.ts`: fuente única de verdad (`GameStateStore`) con aislamiento de snapshots.
- `src/core/state/stateTransaction.ts`: transacciones atómicas todo-o-nada y bloqueo de reentrancia.
- `src/core/state/testExchangeAction.ts`: acción de intercambio con `npc_test` e inyección de fallos.
- `src/core/inventory/inventoryManager.ts`: autoridad única de inventario y prevención de duplicados.
- `src/core/persistence/payloadIntegrity.ts`: canonicalización JSON recursiva y cálculo síncrono SHA-256.
- `src/core/persistence/jsonSaveFormat.ts`: códec JSON con validación de versión entera.
- `src/core/persistence/transactionalSaveManager.ts`: flujo `.tmp → .bak → primary`, recuperación ante corrupción e importación manual verificada.
- `src/core/persistence/saveMigrator.ts`: migración determinista verificada `v3 → v4`.
- `src/core/persistence/saveSlotRegistry.ts`: registro multi-slot (`slot_auto`, `slot_1`..`slot_3`) con metadatos.
- `src/core/engine/ruleEngine.ts`: DSL puro `ConditionExpr` + `EffectOp` ejecutados atómicamente en `StateTransaction`.
- `src/core/engine/interactionSystem.ts`: matriz de verbos (`WALK_TO`, `LOOK_AT`, `PICK_UP`, `USE`, `OPEN`, `CLOSE`, `PUSH_PULL`, `TALK_TO`, `GIVE`) y combinación de objetos sin duplicación.
- `src/core/engine/navigationGraph.ts`: pathfinding intra-sala A* con evasión de obstáculos y grafo BFS de habitaciones.
- `src/core/engine/dialogueTree.ts` & `src/core/dialogue/dialogueEngine.ts`: árboles de diálogo condicional basados en datos para cualquiera de los 6 protagonistas.
- `src/core/engine/cutsceneRunner.ts`: secuenciador determinista de cutscenes con `skip()` atómico.
- `src/core/engine/puzzleValidator.ts`: auditoría automática de conservación de ítems, puertas y solvabilidad **20/20** entre equipos 3/6.
- `src/core/engine/fateEngine.ts`: sistema de muerte reversible (`ReversibleFateSystem`) con reanimación en sala y rebobinado a checkpoints SHA-256 pre-riesgo (sin reloj de tiempo real).
- `src/core/greybox/greyboxLogic.ts`: definición de `room_grey_a`, `room_grey_b` (con obstáculo), `room_grey_c`, `character_test_a..f`, `item_test_1`, `item_test_2`, flags, variables y estado inicial v4.
- `src/core/party/partyManager.ts`: roster de 6 protagonistas (`ADR-0003`), matriz abstracta de `traits`, selección 3/6 y 20 combinaciones.
- `src/core/audio/soundEngine.ts`: sintetizador Web Audio API sin dependencias externas con toggle de silencio.
- `src/components/GreyboxRoomView.tsx`: escenas greybox SVG 1280×720, barra de verbos, trayectoria con evasión de obstáculos, diálogo y overlay de cutscene.
- `src/components/PartySelectorModal.tsx`: selector interactivo de equipo 3 de 6 (o modo MVP de 2 protagonistas).
- `src/components/RecoveryScene.tsx`: escena técnica explícita de recuperación ante `CORRUPTED_SAVE` (.bak, importación JSON o reinicio limpio).
- `src/App.tsx`: auto-hidratación al inicio, multi-slot, selector de protagonista/verbos, cutscene técnica, muerte reversible, auditoría 20/20, audio toggle y depuración completa.
- `src/core/__tests__/*.test.ts`: suite Vitest (20 archivos, 62 pruebas) cubriendo núcleo, motor abstracto, muerte reversible, solvabilidad 20/20 y paridad con `runCoreSuite`.
- `docs/ARCHITECTURE_WEB.md` y `docs/decisions/ADR-0010-abstract-adventure-engine-pillars.md`: especificación técnica de los pilares abstractos y portabilidad.

> **Nota sobre `public/assets/aistudio/`**: contiene únicamente los documentos de contexto originales adjuntados durante la sesión de chat; el código fuente de la aplicación no depende de ellos.