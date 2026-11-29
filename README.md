# Desafío Mental — Parcial 2


**Parcial II — Plataformas de Desarrollo**

Desafío Mental es una aplicación web de preguntas y respuestas que permite a los usuarios poner a prueba sus conocimientos, competir mediante puntuaciones y consultar sus estadísticas de juego.

El proyecto está desarrollado con **React** para el frontend y **Node.js + Express** para el backend, utilizando una API REST para la comunicación y persistencia de datos.

## Integrantes

- Facundo Román
- Ignacio Paez
- Nicolas Armento

## Tecnologías utilizadas

### Frontend
- React 19
- JavaScript
- React Router
- Vite
- CSS

### Backend
- Node.js
- Express
- API REST
- JSON para persistencia de datos
- dotenv
- CORS

## Funcionalidades

### Usuarios
- Registro de nuevos usuarios.
- Inicio y cierre de sesión.
- Recuperación de sesión.
- Protección de rutas privadas.

### Juegos
- Selección de categorías.
- Preguntas con cuatro opciones de respuesta.
- Temporizador por pregunta.
- Validación de respuestas.
- Cálculo de puntuación.
- Seguimiento de rachas.
- Visualización de resultados.
- Posibilidad de abandonar una partida.
- Continuación de partidas pendientes, incluso después de recargar la página.

### Estadísticas e historial
- Estadísticas generales del usuario.
- Estadísticas por categoría.
- Historial de partidas.
- Consulta de resultados anteriores.
- Ranking de jugadores.

### Administración
- Roles de usuario y administrador.
- Acceso restringido al panel administrativo.
- Crear, editar y eliminar preguntas.
- Validación de permisos desde el backend.

## Categorías

- Fútbol argentino.
- Liga española.
- Premier League.
- Fútbol internacional.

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

parcial-2-juegomental/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── seeders/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── data/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md

parcial-dos-programacion-grupal/
├── backend/    # API REST con Express y persistencia local en JSON
└── frontend/   # Aplicación React con Vite

```

## Instalación y configuración


### Requisitos previos

- Node.js 20.19 o superior.
- npm.
- Git.

### 1. Clonar el repositorio

```bash
git clone https://github.com/facundoroman11/parcial-2-juegomental.git
```

Ingresar a la carpeta:

```bash
cd parcial-2-juegomental
```

### 2. Configurar el backend

Ingresar a la carpeta:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` a partir de `.env.example`.

Configurar las siguientes variables:

```env
PORT=3000
CLIENT_URL=http://localhost:5173

ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@desafiomental.local
ADMIN_PASSWORD=colocar-una-clave-segura
```

**Importante:** reemplazar la contraseña de ejemplo por una propia. No compartir ni subir el archivo `.env` al repositorio.

Iniciar el servidor:

```bash
npm run dev
```

El backend estará disponible en:

`http://localhost:3000`

### 3. Configurar el frontend

Abrir una segunda terminal y regresar a la carpeta principal del proyecto:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` con la siguiente variable:

```env
VITE_API_URL=http://localhost:3000/api
```

Iniciar el frontend:

```bash
npm run dev
```

La aplicación estará disponible en:

`http://localhost:5173`

**Importante:** mantener abiertas las dos terminales mientras se utiliza la aplicación.

## Roles del sistema

**Usuario**
- Registrarse e iniciar sesión.
- Jugar partidas.
- Consultar resultados.
- Revisar estadísticas.
- Consultar historial y ranking.

**Administrador**
- Acceder a todas las funcionalidades de usuario.
- Ingresar al panel administrativo.
- Administrar las preguntas del juego.

El registro público crea cuentas con rol de usuario. La cuenta administrativa se configura mediante las variables de entorno del backend.

## Arquitectura

El proyecto utiliza una arquitectura cliente-servidor:

- **Frontend:** presenta la interfaz y gestiona la navegación.
- **Backend:** procesa las solicitudes y aplica las reglas de negocio.
- **API REST:** permite la comunicación entre frontend y backend.
- **Persistencia:** almacena usuarios, preguntas, sesiones y partidas en archivos JSON.

## Compilación del frontend

Para generar la versión de producción:

```bash
npm run build
```

Los archivos compilados se generan en la carpeta `frontend/dist`.

## Repositorio

[GitHub — Parcial 2: Desafío Mental](https://github.com/facundoroman11/parcial-2-juegomental)


**Desafío Mental — Parcial II**

Plataformas de Desarrollo.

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

