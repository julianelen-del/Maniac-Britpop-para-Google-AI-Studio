# Plan de la primera prueba ejecutable

## Objetivo

Demostrar que el entorno es reproducible antes de implementar GameState o cualquier manager.

## Alcance

1. Abrir el proyecto con Godot 4.7.2 Standard.
2. Ejecutar `bootstrap.tscn`.
3. Confirmar consola limpia.
4. Exportar una build de escritorio.
5. Ejecutar la build fuera del editor.
6. Cerrar y reabrir el proyecto.
7. Ejecutar la verificación estática.
8. Crear commit y restaurar una copia en otra carpeta.

## Aprobación

- Editor, escena y build funcionan.
- El repositorio puede clonarse o restaurarse.
- `verify_structure.py` aprueba.
- No hay gameplay ni plugins instalados todavía.

## Rechazo

- Conversión inesperada de versión.
- Dependencia de archivos no versionados.
- Build que sólo funciona dentro del editor.
- `.godot/` o builds incluidos en Git.
- Imposibilidad de restaurar el proyecto desde el remoto o ZIP.
