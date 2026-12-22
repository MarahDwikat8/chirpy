import express, { type Express, type Request, type Response } from "express";
import {handlerReadiness} from "./api/readiness.js"
import{middlewareError, middlewareLogResponse,middlewareMetricsInc} from"./api/middleware.js"
import{handlerMetrics} from "./api/metrics.js"
import { handlerReset } from "./api/reset.js";
import { handlerChirpsValidate } from "./api/validate_chirp.js";
const app :Express = express();
const PORT = 8080;

app.use(express.json());


app.use(middlewareLogResponse);

app.use("/app",middlewareMetricsInc,express.static("./src/app"));
app.get("/api/healthz", handlerReadiness);
// app.get("/api/metrics", handlerMetrics);
app.get("/admin/metrics", handlerMetrics);
// app.get("/api/reset", handlerReset);
// app.get("/admin/reset", handlerReset);
app.post("/admin/reset", handlerReset);
app.post("/api/validate_chirp",handlerChirpsValidate);

app.use(middlewareError);

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server is running at http://localhost:${PORT}`);
});