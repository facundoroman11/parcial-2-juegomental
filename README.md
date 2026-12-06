# Desafío Mental

Aplicación web de trivias de fútbol desarrollada como proyecto de **Plataformas de Desarrollo**. Permite registrarse, jugar partidas por categoría, consultar resultados, estadísticas e historial, ver el ranking y administrar preguntas.

## Integrantes

- Facundo Roman
- Ignacio Paez
- Armento Nicolás

## Tecnologías

- **Frontend:** React, React Router y Vite.
- **Backend:** Node.js, Express y API REST.
- **Base de datos:** MySQL con Prisma ORM.
- **Autenticación:** JWT y sesiones persistidas en MySQL.

## Estructura

```text
parcial-dos-programacion-grupal/
├── backend/
│   ├── prisma/                 # Esquema, migraciones, semilla e importador legado
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── lib/                 # Cliente Prisma
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── repositories/        # Persistencia JSON anterior, no usada por la API actual
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/          # Componentes agrupados por módulo
    │   ├── context/
    │   ├── hooks/
    │   ├── pages/
    │   └── services/
    └── package.json
```

## Requisitos previos

- Node.js 20.19 o superior (o una versión compatible con Vite y Prisma).
- npm.
- Un servidor MySQL local, por ejemplo MySQL Server o el servicio MySQL de XAMPP.
- MySQL Workbench es opcional: sirve para administrar la base, pero no reemplaza al servidor MySQL.

## Instalación y configuración

### 1. Crear la base de datos

Iniciá el servicio MySQL y creá una base vacía llamada `desafio_mental`. Desde Workbench podés ejecutar:

```sql
CREATE DATABASE desafio_mental
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Usá el usuario, contraseña, host y puerto con los que ese servidor MySQL acepta conexiones.

### 2. Configurar e instalar el backend

Desde la carpeta raíz del proyecto, abrí una terminal:

```powershell
cd .\backend
Copy-Item .env.example .env
npm install
```

Editá `backend/.env` y configurá tus datos locales. Ejemplo:

```env
PORT=3000
CLIENT_URL=http://localhost:5173
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@desafiomental.local
ADMIN_PASSWORD=una-clave-segura
DATABASE_URL="mysql://root:TU_CONTRASEÑA@localhost:3306/desafio_mental"
DB_CONNECTION_LIMIT=5
JWT_SECRET=un-secreto-aleatorio-de-al-menos-32-caracteres
```

Reemplazá los valores de ejemplo. `DATABASE_URL` debe coincidir con tus credenciales de MySQL. Si la contraseña contiene caracteres especiales como `@`, `#`, `/` o `:`, codificalos para usarlos dentro de la URL. No compartas ni subas `backend/.env` al repositorio.

Generá el cliente de Prisma, aplicá las migraciones y cargá los datos iniciales:

```powershell
npm run db:generate
npm run db:deploy
npm run db:seed
```

La semilla carga el administrador configurado y 60 preguntas en cuatro categorías. Es idempotente: se puede volver a ejecutar sin duplicar las preguntas iniciales. Si ya existe un administrador, la semilla no cambia su contraseña; para usar otra clave, gestioná esa cuenta en la base o crea un administrador nuevo según corresponda.

### 3. Instalar el frontend

Abrí una **segunda terminal** en la carpeta raíz del proyecto:

```powershell
cd .\frontend
npm install
```

El frontend usa por defecto `http://localhost:3000/api`. Si necesitás cambiar la dirección, creá `frontend/.env` con:

```env
VITE_API_URL=http://localhost:3000/api
```

## Ejecutar en local

En la primera terminal, desde `backend/`, iniciá la API:

```powershell
npm run dev
```

Dejá esa terminal abierta. En la segunda, desde `frontend/`, iniciá Vite:

```powershell
npm run dev
```

Abrí en el navegador la URL que informa Vite, normalmente <http://localhost:5173>.

- API: <http://localhost:3000/api>
- Estado de la API: <http://localhost:3000/api/health>

Para detener los servidores, usá `Ctrl + C` en cada terminal.

## Comandos útiles del backend

Ejecutalos desde `backend/`:

| Comando | Uso |
| --- | --- |
| `npm run dev` | Iniciar Express en modo desarrollo. |
| `npm run db:generate` | Generar el cliente de Prisma. |
| `npm run db:validate` | Validar `prisma/schema.prisma`. |
| `npm run db:deploy` | Aplicar migraciones pendientes sin reiniciar la base. |
| `npm run db:seed` | Cargar o completar administrador, categorías y preguntas iniciales. |
| `npm run db:studio` | Abrir Prisma Studio para inspeccionar los datos. |
| `npm run db:migrate` | Crear una migración durante el desarrollo del esquema. |

## Funcionalidades principales

- Registro, inicio y cierre de sesión.
- Rutas protegidas y permisos por rol.
- Partidas cronometradas por categoría, con posibilidad de continuar o abandonar.
- Historial, resultados, estadísticas y ranking.
- Administración de preguntas con cuatro opciones y una respuesta correcta.
- Validación de datos y manejo centralizado de errores en la API.
- Persistencia relacional en MySQL mediante Prisma.

## Compilar el frontend

Desde `frontend/`:

```powershell
npm run build
```

Los archivos de producción se generan en `frontend/dist/`.

## Datos y seguridad

La API actual lee y escribe en MySQL. `backend/data/db.json`, si existe de versiones anteriores, no es la base de datos activa de la aplicación. El backend incluye un importador opcional para esos datos heredados; debe revisarse antes de usarlo, especialmente si MySQL ya contiene registros.

Los archivos `.env` contienen contraseñas y secretos locales: no deben subirse a Git ni compartirse. Para configurar otro equipo, cada integrante debe crear su propio `.env` a partir de `.env.example`.
