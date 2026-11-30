# Checklist de instalación y validación

## A. Herramientas

- [ ] Git está instalado y `git --version` responde.
- [ ] Godot 4.7.2 Standard abre correctamente.
- [ ] Los export templates de la misma versión están instalados.
- [ ] La carpeta del proyecto está fuera de `Program Files` y de carpetas temporales.

## B. Proyecto vacío

- [ ] `project.godot` se importa sin conversión de versión.
- [ ] `bootstrap.tscn` se ejecuta sin errores ni warnings críticos.
- [ ] La ventana aparece a 1280x720.
- [ ] El proyecto puede cerrarse y abrirse nuevamente.

## C. Exportación

- [ ] Se crea un preset de escritorio local.
- [ ] La build se exporta fuera del repositorio, en `builds/`.
- [ ] La build abre y cierra sin errores.

## D. Verificación estática

- [ ] `python scripts/verify_structure.py` termina con `[PASS]`.
- [ ] No existe una carpeta `.godot/` dentro del futuro commit.
- [ ] No existen binarios de build en el repositorio.

## E. Git

- [ ] `git init` fue ejecutado en la raíz correcta.
- [ ] `git status` muestra sólo archivos fuente previstos.
- [ ] Se creó el commit `chore(project): bootstrap Godot T0 workspace`.
- [ ] Se creó un repositorio privado en GitHub.
- [ ] Se configuró el remoto `origin`.
- [ ] `git push -u origin main` finalizó correctamente.
- [ ] Se descargó un ZIP del repositorio o se creó una copia de hito en OneDrive.

## Criterio binario

**APROBADO:** todas las casillas están completas y existe un commit remoto recuperable.

**RECHAZADO:** falla la apertura, ejecución, exportación, verificación o recuperación mediante Git.
