# Desafío Mental — Parcial 2

Aplicación web de trivias desarrollada con React en el frontend y Node.js + Express en el backend. El frontend se comunica con la API mediante peticiones HTTP.

## Integrantes

- Facundo Roman
- Ignacio Paez
- Armento Nicolás

## Requisitos

- Node.js y npm instalados.
- Visual Studio Code (opcional, recomendado para editar el proyecto).

## Estructura del proyecto

```text
parcial-dos-programacion-grupal/
├── backend/    # API REST con Express y persistencia local en JSON
└── frontend/   # Aplicación React con Vite
```

## Instalación y configuración

Abre una terminal en la carpeta del proyecto. En Windows PowerShell, instala y configura el backend:

```powershell
cd .\backend
Copy-Item .env.example .env
npm install
```

Abre `backend/.env` y configura el usuario y la contraseña del administrador. Cambia el valor de ejemplo `ADMIN_PASSWORD` por una clave propia antes de iniciar el servidor. El backend crea ese administrador al arrancar si todavía no existe uno.

En otra terminal, instala el frontend:

```powershell
cd .\frontend
npm install
```

No hace falta crear un archivo `.env` para el frontend: la URL de la API está configurada en `frontend/src/services/api.js` y apunta a `http://localhost:3000/api`.

## Ejecutar en local

Inicia primero el backend desde la carpeta `backend`:

```powershell
npm run dev
```

Deja esa terminal abierta. En una segunda terminal, inicia el frontend desde la carpeta `frontend`:

```powershell
npm run dev
```

Abre en el navegador la dirección que muestra Vite, normalmente:

- Frontend: <http://localhost:5173>
- API: <http://localhost:3000/api>
- Estado del backend: <http://localhost:3000/api/health>

Para detener cada servidor, usa `Ctrl + C` en su terminal.

## Compilar el frontend

Para generar la versión de producción del frontend:

```powershell
cd .\frontend
npm run build
```

## Datos locales

El backend guarda los datos de la aplicación en `backend/data/db.json`. Las preguntas iniciales están en `backend/src/seeders/`. La carpeta `backend/src/models/` define las estructuras de las entidades utilizadas por los servicios.

No compartas `backend/.env`: contiene credenciales locales. Si necesitas comenzar con una base limpia, haz una copia de seguridad de `backend/data/db.json` antes de modificarlo.
