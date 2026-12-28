import express from "express";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";

import { config } from "./config.js";
import { handlerReadiness } from "./api/readiness.js";
import { handlerMetrics } from "./api/metrics.js";
import { handlerReset } from "./api/reset.js";
import { handlerUsersCreate, handlerUsersUpdate } from "./api/users.js";
import { handlerLogin } from "./api/login.js";
import { handlerWebhook } from "./api/webhooks.js";
import {
  handlerChirpsCreate,
  handlerChirpsDelete,
  handlerChirpsGet,
  handlerChirpsRetrieve,
} from "./api/chirps.js";

import {
  middlewareError,
  middlewareLogResponse,
  middlewareMetricsInc,
} from "./api/middleware.js";
import { handlerRefresh, handlerRevoke } from "./api/refresh.js";
const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();

app.use(middlewareLogResponse);
app.use(express.json());
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.get("/api/healthz", handlerReadiness);

app.post("/api/users", handlerUsersCreate);

app.post("/api/chirps", handlerChirpsCreate);
app.get("/api/chirps", handlerChirpsRetrieve);
app.get("/api/chirps/:chirpId", handlerChirpsGet);
app.delete("/api/chirps/:chirpId", handlerChirpsDelete);

app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerReset);
app.post("/api/users", handlerUsersCreate);
app.put("/api/users", handlerUsersUpdate);
app.post("/api/login", handlerLogin);

app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.post("/api/polka/webhooks", handlerWebhook);
app.use(middlewareError);

app.listen(config.api.port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server is running at http://localhost:${config.api.port}`);
});