# Chirpy

Chirpy is a small social network back-end, similar to Twitter. Users sign up, log in, and post short messages called "chirps".

I built it with TypeScript, Express and PostgreSQL while following the Boot.dev back-end course.

## Why it's interesting

It covers what most real back-end APIs need:

- **Authentication** with hashed passwords (argon2), short-lived JWT access tokens and long-lived refresh tokens that can be revoked
- **Authorization**: users can only edit their own account and delete their own chirps
- **PostgreSQL** with Drizzle ORM, and migrations that run automatically on start
- **Webhooks** from a payment provider, protected by an API key and safe to retry
- **Middleware** for logging, metrics and error handling
- **Unit tests** with Vitest

## Getting started

### Requirements

- Node.js 22
- PostgreSQL 15 or later

### 1. Clone and install

```bash
git clone https://github.com/MarahDwikat8/chirpy.git
cd chirpy
npm install
```

### 2. Create the database

```bash
sudo -u postgres psql -c "CREATE DATABASE chirpy;"
```

### 3. Add a `.env` file

```dotenv
DB_URL="postgres://postgres:postgres@localhost:5432/chirpy?sslmode=disable"
PORT=8080
PLATFORM="dev"
JWT_SECRET="your-long-random-secret"
POLKA_KEY="your-polka-api-key"
```

You can generate a secret with `openssl rand -base64 64`.

### 4. Run

```bash
npm run dev
```

The server starts at `http://localhost:8080`, and database migrations run automatically.

### Tests

```bash
npm test
```

## API

Endpoints that need a user send an access token:

```http
Authorization: Bearer <access_token>
```

### Users

| Method | Path           | Auth          | Description                                |
| ------ | -------------- | ------------- | ------------------------------------------ |
| `POST` | `/api/users`   | —             | Sign up with `{ "email", "password" }`     |
| `PUT`  | `/api/users`   | Access token  | Update your own email and password         |
| `POST` | `/api/login`   | —             | Log in, returns `token` and `refreshToken` |
| `POST` | `/api/refresh` | Refresh token | Get a new access token                     |
| `POST` | `/api/revoke`  | Refresh token | Revoke a refresh token (log out)           |

Access tokens last 1 hour. Refresh tokens last 60 days.

### Chirps

| Method   | Path                   | Auth         | Description                                          |
| -------- | ---------------------- | ------------ | ---------------------------------------------------- |
| `POST`   | `/api/chirps`          | Access token | Post a chirp with `{ "body" }`, up to 140 characters |
| `GET`    | `/api/chirps`          | —            | List chirps                                          |
| `GET`    | `/api/chirps/:chirpId` | —            | Get one chirp                                        |
| `DELETE` | `/api/chirps/:chirpId` | Access token | Delete your own chirp                                |

`GET /api/chirps` accepts optional query parameters:

| Parameter  | Values                           | Default     |
| ---------- | -------------------------------- | ----------- |
| `authorId` | a user ID                        | all authors |
| `sort`     | `asc` or `desc` by creation date | `asc`       |

Example: `GET /api/chirps?authorId=5a47789c-a617-444a-8a80-b50359247804&sort=desc`

### Other

| Method | Path                  | Description                                                        |
| ------ | --------------------- | ------------------------------------------------------------------ |
| `GET`  | `/api/healthz`        | Returns `OK` when the server is ready                              |
| `POST` | `/api/polka/webhooks` | Upgrades a user to Chirpy Red. Needs `Authorization: ApiKey <key>` |
| `GET`  | `/admin/metrics`      | Page with the number of visits to `/app`                           |
| `POST` | `/admin/reset`        | Deletes all users. Only works when `PLATFORM="dev"`                |
| `GET`  | `/app/`               | Static home page                                                   |

### Errors

Errors come back as JSON:

```json
{ "error": "incorrect email or password" }
```

| Status | Meaning                                                |
| ------ | ------------------------------------------------------ |
| `400`  | The request is invalid                                 |
| `401`  | Missing or invalid token                               |
| `403`  | Not allowed, for example deleting someone else's chirp |
| `404`  | Not found                                              |
| `500`  | Server error                                           |
