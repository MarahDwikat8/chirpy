import express, { type Express, type Request, type Response } from "express";
import {handlerReadiness} from "./api/readiness.js"
import{middlewareLogResponse,middlewareMetricsInc} from"./api/middleware.js"
import{handlerMetrics} from "./api/metrics.js"
import { handlerReset } from "./api/reset.js";
const app :Express = express();
const PORT = 8080;

app.use(middlewareLogResponse);

app.use("/app",middlewareMetricsInc,express.static("./src/app"));

app.get("/healthz", handlerReadiness);
app.get("/metrics", handlerMetrics);
app.get("/reset", handlerReset);


app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server is running at http://localhost:${PORT}`);
});