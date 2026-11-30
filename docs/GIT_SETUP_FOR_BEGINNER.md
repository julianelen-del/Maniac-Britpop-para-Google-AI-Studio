# Git y GitHub, instrucciones simples

## 1. Inicializar Git

Abrí una terminal dentro de la carpeta raíz y ejecutá:

```bash
git init
git branch -M main
git add .
git commit -m "chore(project): bootstrap Godot T0 workspace"
```

## 2. Crear repositorio remoto

En GitHub:

1. Elegí **New repository**.
2. Nombre sugerido: `britpop-mansion`.
3. Seleccioná **Private**.
4. No marques README, `.gitignore` ni licencia porque ya existen localmente.
5. Creá el repositorio.

## 3. Conectar y subir

GitHub mostrará una URL. Copiala y ejecutá:

```bash
git remote add origin URL_QUE_TE_DA_GITHUB
git push -u origin main
```

## 4. Regla diaria

```bash
git status
git add ARCHIVOS_REVISADOS
git commit -m "tipo(area): cambio concreto"
git push
```

No uses `git add .` de forma automática después del primer commit. Revisá primero qué archivos cambian.
