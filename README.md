# API REST autenticada — Catálogo de videojuegos

API REST para gestionar un catálogo de videojuegos y los estudios que los
desarrollan. La **consulta (GET) es pública**, pero **crear, modificar y
eliminar** requiere estar autenticado mediante **Bearer Token (JWT)**.

Construida con **Express**, **PostgreSQL** (driver `pg` con consultas
parametrizadas), validación de entrada con **Zod**, contraseñas hasheadas con
**bcrypt** y autenticación con **jsonwebtoken**.

---

## 1. Requisitos previos

- Node.js **v18 o superior**
- PostgreSQL en ejecución (local o en Docker)

---

## 2. Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Copiar el ejemplo de variables de entorno y rellenarlo
cp .env.example .env
```

Edita el archivo `.env` con los datos de tu base de datos y un secreto para
los JWT. Puedes generar un secreto seguro con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Variables de entorno (`.env`)

| Variable      | Descripción                          |
|---------------|--------------------------------------|
| `PORT`        | Puerto del servidor (por defecto 3000) |
| `DB_HOST`     | Host de PostgreSQL                   |
| `DB_PORT`     | Puerto de PostgreSQL (por defecto 5432) |
| `DB_USER`     | Usuario de la base de datos          |
| `DB_PASSWORD` | Contraseña del usuario               |
| `DB_NAME`     | Nombre de la base de datos           |
| `JWT_SECRET`  | Secreto para firmar los JWT          |

---

## 3. Preparar la base de datos

Crea la base de datos y ejecuta el script de creación de tablas
(`sql/init.sql`), que además inserta unos datos de ejemplo:

```bash
# Crear la base de datos (si no existe)
createdb -U postgres games_catalog

# Crear las tablas + datos de ejemplo
psql -U postgres -d games_catalog -f sql/init.sql
```

> Con Docker:
> ```bash
> docker run -d --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=games_catalog -p 5432:5432 postgres:16-alpine
> docker exec -i pg psql -U postgres -d games_catalog < sql/init.sql
> ```

---

## 4. Arrancar el servidor

```bash
npm start      # producción
npm run dev    # desarrollo (recarga automática con node --watch)
```

Al arrancar se comprueba la conexión a la base de datos; si falla, el proceso
termina con un mensaje de error en lugar de quedar a la escucha.

Servidor disponible en `http://localhost:3000`.

---

## 5. Endpoints

Todas las respuestas están en formato **JSON**. Los endpoints marcados con 🔒
requieren la cabecera `Authorization: Bearer <token>`.

### Autenticación

| Método | Ruta                 | Descripción                         | Auth |
|--------|----------------------|-------------------------------------|:----:|
| POST   | `/api/auth/register` | Registrar un nuevo usuario          |  —   |
| POST   | `/api/auth/login`    | Iniciar sesión y obtener un JWT     |  —   |

### Estudios

| Método | Ruta                      | Descripción                              | Auth |
|--------|---------------------------|------------------------------------------|:----:|
| GET    | `/api/studios`            | Listar todos los estudios                |  —   |
| GET    | `/api/studios/:id`        | Obtener un estudio por su ID             |  —   |
| GET    | `/api/studios/:id/games`  | Estudio + sus videojuegos (JOIN)         |  —   |
| POST   | `/api/studios`            | Crear un estudio                         |  🔒  |
| PUT    | `/api/studios/:id`        | Actualizar un estudio                    |  🔒  |
| DELETE | `/api/studios/:id`        | Eliminar un estudio                      |  🔒  |

### Videojuegos

| Método | Ruta              | Descripción                                   | Auth |
|--------|-------------------|-----------------------------------------------|:----:|
| GET    | `/api/games`      | Listar videojuegos (incluye `studio_name`)    |  —   |
| GET    | `/api/games/:id`  | Obtener un videojuego (incluye `studio_name`) |  —   |
| POST   | `/api/games`      | Crear un videojuego                           |  🔒  |
| PUT    | `/api/games/:id`  | Actualizar un videojuego                      |  🔒  |
| DELETE | `/api/games/:id`  | Eliminar un videojuego                        |  🔒  |

### Ejemplos de uso

**Registro** (`POST /api/auth/register`)
```json
{ "username": "dave", "email": "dave@test.com", "password": "Secret123" }
```
Respuesta `201` (sin `password_hash`):
```json
{ "id": 1, "username": "dave", "email": "dave@test.com", "created_at": "..." }
```

**Login** (`POST /api/auth/login`)
```json
{ "email": "dave@test.com", "password": "Secret123" }
```
Respuesta `200`:
```json
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

**Crear videojuego** (`POST /api/games`, con token)
```json
{ "title": "Elden Ring", "genre": "RPG", "release_year": 2022, "price": 59.99, "studio_id": 2 }
```

> El archivo [`api.rest`](./api.rest) contiene todas las peticiones listas para
> ejecutar con la extensión **REST Client** de VS Code.

---

## 6. Códigos de estado HTTP

| Código | Cuándo se devuelve                                               |
|--------|------------------------------------------------------------------|
| `200`  | Consulta/actualización/eliminación correcta                      |
| `201`  | Recurso creado (registro, POST de estudio o videojuego)          |
| `400`  | Datos de entrada no válidos (validación Zod) o estudio inexistente al crear un juego |
| `401`  | Falta el token, es inválido/expirado, o credenciales incorrectas |
| `404`  | El recurso solicitado no existe                                  |
| `409`  | Conflicto: email/username duplicado, o borrar un estudio con juegos |
| `500`  | Error interno del servidor                                       |

---

## 7. Estructura del proyecto

```
Entrega2/
├── sql/
│   └── init.sql              # Creación de las 3 tablas + datos de ejemplo
├── src/
│   ├── app.js                # Configuración de Express y montaje de rutas
│   ├── server.js             # Arranque: carga .env, comprueba BD y escucha
│   ├── db/
│   │   └── index.js          # Pool de conexiones a PostgreSQL + helper query
│   ├── controllers/          # Lógica de cada endpoint (acceso a datos)
│   │   ├── auth.controller.js
│   │   ├── studios.controller.js
│   │   └── games.controller.js
│   ├── routes/               # Definición de rutas por recurso
│   │   ├── auth.routes.js
│   │   ├── studios.routes.js
│   │   └── games.routes.js
│   ├── middleware/
│   │   ├── auth.js           # Verificación del JWT (Bearer Token)
│   │   ├── validate.js       # Validación genérica con Zod
│   │   ├── errorHandler.js   # Manejo centralizado de errores + AppError
│   │   └── asyncHandler.js   # Captura de errores en controladores async
│   └── schemas/              # Esquemas Zod (auth, studio, game)
│       ├── auth.schema.js
│       ├── studio.schema.js
│       └── game.schema.js
├── api.rest                  # Peticiones de prueba (REST Client)
├── .env.example
└── package.json
```

---

## 8. Decisiones técnicas

- **Arquitectura por capas.** Cada petición fluye por
  `router → middleware (auth/validación) → controller → base de datos`. Las
  rutas solo declaran qué middlewares aplican; la lógica vive en los
  controladores y las consultas SQL van siempre parametrizadas.

- **Seguridad de contraseñas.** Se hashean con **bcrypt** (10 salt rounds) y
  nunca se devuelven: los `INSERT`/`SELECT` usan `RETURNING`/columnas
  explícitas que excluyen `password_hash`.

- **JWT stateless.** El login firma un token con `expiresIn: '24h'` y payload
  `{ userId, username, email }`. El middleware `auth.js` lo verifica y expone
  `req.user`. Si falta o es inválido/expirado devuelve **401**.

- **Validación con Zod.** Un único middleware genérico `validate(schema)` se
  reutiliza en todos los POST/PUT. Ante un fallo devuelve **400** con la lista
  de errores `{ field, message }`.

- **Consultas parametrizadas.** Todas las queries usan placeholders
  (`$1, $2…`); `pg` escapa los valores, evitando inyección SQL.

- **Integridad referencial.** La FK `games.studio_id` usa
  `ON DELETE RESTRICT`. Además, antes de borrar un estudio se comprueba si
  tiene juegos y, en caso afirmativo, se responde **409 Conflict**. Al crear un
  juego se valida que el estudio exista para devolver un **400** claro en lugar
  de un error de FK.

- **Manejo de errores centralizado.** Los controladores lanzan `AppError` con
  su código HTTP; el `errorHandler` final formatea la respuesta JSON y evita
  que el servidor se caiga. El helper `asyncHandler` reenvía a este middleware
  cualquier error de las funciones async.

- **`app.js` / `server.js` separados.** `app.js` exporta la instancia de
  Express (facilita los tests) y `server.js` gestiona el arranque y la
  comprobación de la conexión a la base de datos.
