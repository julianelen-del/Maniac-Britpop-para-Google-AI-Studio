# Documentación Técnica — Britpop Mansion T0 (Web / TypeScript)

## 1. Estructura de `GameStateData` (`src/core/data/gameStateData.ts`)

`GameStateData` representa la totalidad del estado persistente de la partida y ofrece serialización plana (`toFlatDict()`), copias profundas aisladas (`deepCopy()`) y validación estricta de esquema (`fromFlatDict(data)`):

```ts
export interface FlatGameStateDict {
  save_format_version: number;               // Entero estricto (actual: 4)
  active_character_id: string;               // ID del protagonista activo
  selected_character_ids: string[];          // Protagonistas activos en la partida
  character_rooms: Record<string, string>;   // Habitación actual por personaje
  character_positions: Record<string, { x: number; y: number }>; // Coordenadas finitas
  flags: Record<string, boolean>;            // Banderas booleanas de progreso
  world_entities: Record<string, string>;    // Entidades persistentes del mundo
  inventories: Record<string, string[]>;     // Listas de ítems por propietario
  variables: Record<string, number>;         // Contadores y variables numéricas finitas
  visited_rooms: string[];                   // Habitaciones visitadas sin duplicados
}
```

### Reglas de validación (`_isValidFlatDict`)
- Rechaza `null`, arreglos, primitivas y objetos sin cualquiera de las 10 claves requeridas.
- Exige `Number.isInteger(save_format_version)` (rechaza floats no enteros como `1.5`, `2.5` o `3.5`).
- Exige `typeof x === 'number' && Number.isFinite(x)` (igual para `y`) en cada posición y en cada entrada de `variables`.
- Exige booleanos estrictos en `flags`, strings en `world_entities`, strings en `visited_rooms` y arreglos de strings en `inventories`.
- Rechaza esquemas de versiones viejas incompletas directamente en `GameStateData.fromFlatDict`; las migraciones firmadas `v3 -> v4` pasan primero por verificación SHA-256 en `TransactionalSaveManager` y `SaveMigrator`.

---

## 2. `GameStateStore` (`src/core/state/gameStateStore.ts`)

Fuente única de verdad en memoria (`gameState` singleton).

- `createNewState()`: reinicia a un `GameStateData` vacío.
- `getStateSnapshot()`: devuelve siempre un `deepCopy()` independiente; mutar el snapshot fuera del store nunca altera el estado interno.
- `replaceWithCandidate(candidate)`: valida el candidato convirtiéndolo a diccionario plano y ejecutando `GameStateData.fromFlatDict(...)`. Si es `null` o inválido, retorna `ReplaceResult.INVALID_STATE` y conserva intacto el estado anterior.

---

## 3. `StateTransaction` (`src/core/state/stateTransaction.ts`)

Motor de transacciones atómicas de estado completo:

1. Si `_isRunning` es `true`, rechaza inmediatamente con `TransactionResultCode.TRANSACTION_IN_PROGRESS` (previene mutaciones reentrantes o anidadas).
2. Toma una copia candidata aislada (`_store.getStateSnapshot()`) y calcula `before_hash`.
3. Ejecuta `action(candidate)`, esperando `{ success: boolean, changes: TransactionChange[] }`.
4. Si `action` falla, devuelve `success: false` o un formato inválido, descarta la copia candidata sin tocar `_store` ni emitir eventos (`ACTION_REJECTED`).
5. Revalida el candidato completo mediante `GameStateData.fromFlatDict(...)` y lo aplica atómicamente vía `_store.replaceWithCandidate(...)`.
6. Emite una copia profunda de `changes` a los suscriptores registrados y devuelve `{ success: true, before_hash, after_hash, changes }`.

`TestExchangeAction` (`src/core/state/testExchangeAction.ts`) permite inyectar fallos deterministas (`BEFORE_CHANGES`, `AFTER_INVENTORY`, `AFTER_FLAG`) para verificar que todo fallo intermedio realiza rollback sin alterar el hash SHA-256 del estado.

---

## 4. `InventoryManager` (`src/core/inventory/inventoryManager.ts`)

Autoridad única sobre registro y transferencia de objetos:

- `configure(knownItems, knownOwners)`: define el universo válido de ítems y propietarios (`character_test_a..f`, `world_scene_test_a`, `world_scene_test_b`, `npc_test`).
- `registerItem(ownerId, itemId)`: garantiza unicidad global (`ITEM_ALREADY_REGISTERED` si ya pertenece a cualquier propietario).
- `transferItem(itemId, fromOwner, toOwner)`: verifica existencia, pertenencia exacta y `fromOwner !== toOwner` (`SAME_OWNER`), operando sobre un snapshot y validando con `validateInventoryState` antes de confirmar en `GameStateStore`.

---

## 5. Formato del Save y Cálculo Canónico SHA-256

### Formato de archivo (`PayloadIntegrity` + `JsonSaveFormat`)
Cada archivo de guardado exportado o almacenado utiliza un sobre (*envelope*) JSON:

```json
{
  "algorithm": "sha256",
  "checksum": "<64 caracteres hexadecimales SHA-256>",
  "payload": {
    "active_character_id": "character_test_a",
    "character_positions": { ... },
    "character_rooms": { ... },
    "flags": { ... },
    "inventories": { ... },
    "save_format_version": 3,
    "selected_character_ids": ["character_test_a", "character_test_b"],
    "world_entities": { ... }
  }
}
```

### Cálculo canónico SHA-256 (`src/core/persistence/payloadIntegrity.ts`)
1. `sortDeep(payload)` ordena alfabéticamente todas las claves de objetos de manera recursiva (preservando el orden de elementos en arreglos).
2. `canonicalize(payload)` serializa el objeto ordenado de forma compacta (`JSON.stringify(sorted)` sin espacios ni saltos de línea).
3. Se codifica la cadena resultante en UTF-8 (`TextEncoder`) y se calcula **SHA-256** síncrono (implementación FIPS 180-4 pura en TypeScript, sin dependencias nativas ni APIs externas).
4. En `JsonSaveFormat.decode(text)`, si `save_format_version` viene serializado como flotante entero (`2.0`), se normaliza a entero (`2`); valores no enteros (`2.5`) o JSON truncado son rechazados.

---

## 6. Persistencia, Recuperación y Alcance Real

### Flujo de `TransactionalSaveManager` (`src/core/persistence/transactionalSaveManager.ts`)
- **`saveState(state, basePath)`**:
  1. Valida `state` con `GameStateData.fromFlatDict`.
  2. Genera envelope SHA-256 canónico.
  3. Escribe `<basePath>.tmp` y lo verifica (`_verifyFile`).
  4. Si existe `<basePath>`, lo mueve a `<basePath>.bak`.
  5. Promueve `<basePath>.tmp` a `<basePath>` y re-verifica; ante error, restaura desde `.bak`.
- **`loadState(basePath)`**:
  1. Intenta leer y verificar `<basePath>` (JSON válido + envelope válido + esquema `GameStateData` + SHA-256 coincidente).
  2. Si falla o está corrupto, intenta recuperar desde `<basePath>.bak` marcando `recovered_from_backup: true`.
  3. Si ambos faltan devuelve `SaveCode.NO_VALID_SAVE`; si están dañados devuelve `SaveCode.CORRUPTED_SAVE`.
- **`importEnvelopeText(text)`**:
  - Valida manualmente archivos `.json` importados por el usuario con exactamente las mismas reglas estrictas de esquema y SHA-256 antes de reemplazar `GameStateStore`.

### Distinción honesta de almacenamiento
- **Guardado transaccional lógico**: **IMPLEMENTADO**. En navegador utiliza `LocalStorageSaveAdapter` con claves `<slot>`, `<slot>.tmp` y `<slot>.bak` (y `MemorySaveAdapter` en pruebas unitarias).
- **Guardado transaccional físico de escritorio**: **NO IMPLEMENTADO TODAVÍA**. `localStorage` depende del origen web y no ejercita permisos de sistema operativo, bloqueos o cortes de escritura en disco real. Para archivos reales de usuario en Windows se requeriría un adaptador nativo (por ejemplo, vía **Tauri** o **Electron**).

---

## 7. Selección de Equipo 3/6 (`ADR-0003`), Audio y Pilares del Motor (`ADR-0010`)
- **`PartyManager` (`src/core/party/partyManager.ts`)**: define los 6 perfiles técnicos (`character_test_a..f`) con matriz abstracta de rasgos (`trait_*`), valida equipos de exactamente 3 protagonistas sin duplicados y genera las $\binom{6}{3} = 20$ combinaciones posibles.
- **`RuleEngine` (`src/core/engine/ruleEngine.ts`)**: evaluador puro `ConditionExpr` y ejecutor atómico `EffectOp` dentro de `StateTransaction`.
- **`InteractionSystem` (`src/core/engine/interactionSystem.ts`)**: matriz de verbos (`WALK_TO`, `LOOK_AT`, `PICK_UP`, `USE`, `OPEN`, `CLOSE`, `PUSH_PULL`, `TALK_TO`, `GIVE`), interacciones de 2 argumentos y combinación conmutativa de ítems conservando contabilidad global.
- **`NavigationGraph` (`src/core/engine/navigationGraph.ts`)**: pathfinding intra-sala A* + suavizado con obstáculos rectangulares (`findPathInRoom`) y BFS de conectividad entre habitaciones (`findShortestRoomPath`).
- **`DialogueTree` (`src/core/engine/dialogueTree.ts`) & `CutsceneRunner` (`src/core/engine/cutsceneRunner.ts`)**: árboles de diálogo basados en datos con efectos transaccionales y secuenciador determinista de cutscenes con `skip()` atómico.
- **`PuzzleValidator` (`src/core/engine/puzzleValidator.ts`)**: auditoría automática de conservación de ítems, integridad de puertas y solvabilidad garantizada en las **20/20** combinaciones de equipo.
- **`SaveMigrator` & `SaveSlotRegistry` (`src/core/persistence/`)**: migración verificada `v3 -> v4` y gestión multi-slot (`slot_auto`, `slot_1`, `slot_2`, `slot_3`).
- **`ReversibleFateSystem` (`src/core/engine/fateEngine.ts`)**: incapacidad reversible por personaje con transferencia automática de control, reanimación entre compañeros en la misma sala y rebobinado a checkpoints pre-riesgo verificados con SHA-256 (sin muerte definitiva y sin reloj de tiempo real jugado).
- **`SoundEngine` (`src/core/audio/soundEngine.ts`)**: sintetizador discreto sobre Web Audio API con toggle `Audio: ON/OFF`, mixer de 4 buses y guarda segura fuera del navegador.
- **Auto-hidratación en arranque**: `App.tsx` carga el slot principal al iniciar, restaurando `.bak` ante corrupción parcial o activando `RecoveryScene` ante `CORRUPTED_SAVE`.

---

## 8. Dependencias con AI Studio y Ejecución Offline

- **Dependencias de Google AI Studio en el código**: **0**. No hay llamadas a Gemini API, Firebase, OAuth ni SDKs de AI Studio en `src/`.
- **Única configuración relacionada al entorno de preview**: `vite.config.ts` configura `host: '0.0.0.0'`, `port: 3000`, `allowedHosts: true` y `hmr: process.env.DISABLE_HMR !== 'true'`.
- **Ejecución de `dist/` fuera de AI Studio y sin conexión**:
  - **Sí**, `npm run build` genera una build estática autónoma en `dist/` con rutas relativas (`base: './'`) que funciona completamente offline y sin internet.
  - **Nota técnica de navegador**: Como Vite emite módulos ES (`<script type="module">`), los navegadores bloquean `file://.../dist/index.html` por política CORS si se abre con doble clic directo. Fuera de AI Studio debe servirse mediante un servidor HTTP local estático (`npx vite preview`, `python -m http.server`, Nginx) o empaquetarse dentro de Tauri/Electron.
