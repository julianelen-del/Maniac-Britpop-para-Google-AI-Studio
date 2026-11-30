# Manifiesto de entorno

## Herramientas fijadas

- Godot Engine: 4.7.2 Standard, x86_64, canal stable.
- Lenguaje del proyecto: GDScript.
- Control de versiones: Git.
- Remoto previsto: GitHub Free, repositorio privado.
- Pruebas previstas: GUT 9.7.1 para Godot 4.7.x, pendiente de instalación validada.

## Política de versiones

- No actualizar Godot durante una iteración activa.
- Evaluar actualizaciones únicamente sobre una copia y con todas las pruebas verdes.
- No instalar GUT hasta verificar que el proyecto vacío abre, ejecuta y exporta.

## Renderizador inicial

Se usa `GL Compatibility` para maximizar compatibilidad durante el bootstrap. La elección de renderizador final no se congela con este paquete y deberá reevaluarse antes de producción visual.
