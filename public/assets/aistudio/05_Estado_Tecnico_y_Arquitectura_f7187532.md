# ESTADO TÉCNICO Y ARQUITECTURA VALIDADA

## Repositorio
- GitHub privado: julianelen-del/britpop-mansion.
- commit estable: 664f998.
- rama: main.
- árbol limpio y sincronizado.

## Herramientas
- Godot 4.7.2 Standard.
- GDScript.
- GUT 9.7.1.
- Git.
- build Windows x86_64.

## Calidad
- 67/67 pruebas.
- 196 aserciones.
- editor y CLI.
- EXIT_CODE=0.

## Componentes
- GameStateData tipado;
- GameStateStore Autoload;
- JSON validado;
- SHA-256;
- transacciones atómicas;
- guardado temporal/principal/respaldo;
- InventoryManager;
- primer greybox visible.

## ADR
- ADR-0001 RefCounted para GameStateData.
- ADR-0002 residencia y acceso controlado.
- ADR-0003 seis protagonistas.
- ADR-0004 JSON.
- ADR-0005 payload canónico y SHA-256.
- ADR-0006 transacción de estado completo.
- ADR-0007 guardado transaccional.
- ADR-0008 autoridad de inventario.
- ADR-0009 primer greybox.

## Regla de migración
Build puede usar otra tecnología. El repositorio Godot funciona como especificación ejecutable, respaldo y fuente de criterios. No hay que imitar detalles internos si otra arquitectura conserva mejor las garantías y exportación.
