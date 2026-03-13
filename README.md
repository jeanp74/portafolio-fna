# Sistema Web de Gestión de Consignaciones

Aplicación full-stack para registrar, consultar y controlar consignaciones bancarias con autenticación JWT, dashboard operativo, alertas no bloqueantes y soporte PDF almacenado en Neon como base64.

## Stack tecnológico

- Frontend: React 19, Vite, React Router, CSS custom
- Backend: Node.js, Express 5, pg, JWT, bcryptjs, multer
- Base de datos: Neon PostgreSQL serverless
- Deploy sugerido:
  - Frontend en Vercel
  - Backend en Render

## Estructura del proyecto

```text
fna/
├─ back/
│  ├─ database/
│  │  └─ schema.sql
│  ├─ scripts/
│  │  └─ bootstrap-admin.js
│  └─ src/
│     ├─ config/
│     ├─ db/
│     ├─ middlewares/
│     ├─ modules/
│     └─ utils/
├─ front/
│  └─ src/
│     ├─ app/
│     ├─ components/
│     ├─ context/
│     ├─ hooks/
│     ├─ pages/
│     ├─ services/
│     └─ utils/
└─ README.md
```

## Variables de entorno

### Backend `back/.env`

```env
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
JWT_SECRET=super-secreto
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ADMIN_EMAIL=admin@empresa.com
ADMIN_PASSWORD=Admin1234
ADMIN_NAME=Administrador Principal
```

### Frontend `front/.env`

```env
VITE_API_URL=http://localhost:4000
```

## Ejecución local

### 1. Instalar dependencias

```bash
cd back
npm install

cd ../front
npm install
```

### 2. Configurar Neon

1. Crea un proyecto en Neon.
2. Copia la cadena de conexión a `DATABASE_URL`.
3. Ejecuta el SQL de [back/database/schema.sql](/d:/Documentos/Proyectos/fna/back/database/schema.sql).

### 3. Crear el usuario inicial

```bash
cd back
npm run bootstrap-admin
```

Esto creará o actualizará el usuario definido por `ADMIN_EMAIL`.

### 4. Levantar backend y frontend

```bash
cd back
npm run dev
```

```bash
cd front
npm run dev
```

## Despliegue

### Frontend en Vercel

1. Importa el proyecto `front` en Vercel.
2. Configura `VITE_API_URL` apuntando al backend de Render.
3. Build command: `npm run build`
4. Output directory: `dist`

### Backend en Render

1. Crea un Web Service apuntando a `back`.
2. Start command: `npm start`
3. Configura variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `CLIENT_URL`
   - `NODE_ENV=production`
4. Ejecuta `schema.sql` en Neon antes del primer arranque.
5. Ejecuta una vez `npm run bootstrap-admin` desde un entorno conectado a la misma base.

## Endpoints del API

### Auth

- `POST /api/auth/login`
- `GET /api/auth/me`

### Perfil

- `GET /api/users/profile`
- `PATCH /api/users/profile`

### Dashboard

- `GET /api/dashboard/summary`

### Consignaciones

- `POST /api/consignaciones`
  - `multipart/form-data`
  - campos: `valor`, `banco`, `numeroComprobante`, `pdfSaliente`, `pdfReceptor`
- `GET /api/consignaciones`
  - filtros: `page`, `pageSize`, `banco`, `fechaDesde`, `fechaHasta`, `estado`
- `GET /api/consignaciones/:id`
- `GET /api/consignaciones/:id/pdf/saliente`
- `GET /api/consignaciones/:id/pdf/receptor`

## Contratos principales

- Login responde con `token` y `user`.
- Dashboard responde con:
  - `totalConsignaciones`
  - `valorTotalAcumulado`
  - `ultimasConsignaciones`
  - `alertasActivas`
- Listado de consignaciones responde con:
  - `items`
  - `pagination`
  - `filtersApplied`

## Esquema de base de datos

### Tabla `users`

- `id uuid primary key`
- `email varchar unique not null`
- `password_hash text not null`
- `nombre varchar not null`
- `frecuencia_consignacion varchar not null`
- `valor_minimo_periodo numeric(12,2) not null`
- `created_at timestamptz`
- `updated_at timestamptz`

### Tabla `consignaciones`

- `id uuid primary key`
- `numero_consignacion varchar unique not null`
- `valor numeric(12,2) not null`
- `banco varchar not null`
- `numero_comprobante varchar not null`
- `pdf_saliente_nombre varchar not null`
- `pdf_saliente_mime varchar not null`
- `pdf_saliente_base64 text not null`
- `pdf_receptor_nombre varchar not null`
- `pdf_receptor_mime varchar not null`
- `pdf_receptor_base64 text not null`
- `usuario_id uuid not null`
- `created_at timestamptz`
- `updated_at timestamptz`

## Decisiones importantes

- El registro público no está habilitado.
- El sistema usa un usuario inicial privado.
- Los PDFs se guardan en Neon en base64 con límite máximo de 5 MB por archivo.
- El número de consignación se genera en backend con formato `CONS-YYYY-####`.
- Las alertas son informativas y no bloquean el uso de la aplicación.
