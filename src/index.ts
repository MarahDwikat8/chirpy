import express, { type Express, type Request, type Response } from "express";
import {handlerReadiness} from "./api/readiness.js"
import{middlewareError, middlewareLogResponse,middlewareMetricsInc} from"./api/middleware.js"
import{handlerMetrics} from "./api/metrics.js"
import { handlerReset } from "./api/reset.js";
// import { handlerChirpsValidate } from "./api/validate_chirp.js";
import { handlerChirpsCreate, handlerChirpsRetrieve } from "./api/chirps.js";import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { handlerUsersCreate } from "./api/users.js";
import { config } from "./config.js";
const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();

app.use(express.json());


app.use(middlewareLogResponse);

app.use("/app",middlewareMetricsInc,express.static("./src/app"));
app.get("/api/healthz", handlerReadiness);
// app.get("/api/metrics", handlerMetrics);
app.get("/admin/metrics", handlerMetrics);
// app.get("/api/reset", handlerReset);
// app.get("/admin/reset", handlerReset);
app.get("/api/chirps",handlerChirpsRetrieve);
app.post("/admin/reset", handlerReset);
// app.post("/api/validate_chirp",handlerChirpsValidate);
app.post("/api/chirps", handlerChirpsCreate);
app.post("/api/users", handlerUsersCreate);

app.use(middlewareError);
app.listen(config.api.port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server is running at http://localhost:${config.api.port}`);
});