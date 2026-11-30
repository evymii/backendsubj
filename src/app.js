import "dotenv/config";
import fs from "node:fs";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import routes from "./routes/index.js";
import { logger } from "./middleware/logger.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
const PORT = process.env.PORT || 8100;

const openapi = YAML.parse(fs.readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8"));

app.use(logger);
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});
// Swagger's CSS/JS come from a CDN, because Vercel does not upload them from node_modules.
const SWAGGER_CDN = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0";
app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customCssUrl: `${SWAGGER_CDN}/swagger-ui.css`,
    customJs: [
      `${SWAGGER_CDN}/swagger-ui-bundle.js`,
      `${SWAGGER_CDN}/swagger-ui-standalone-preset.js`,
    ],
  }),
);
app.use(routes);

app.use(notFound);
app.use(errorHandler);

// On Vercel the platform runs the exported app itself; locally we start the server.
if (!process.env.VERCEL) {
  app.listen(PORT, (err) => {
    if (err) {
      console.error(`Server failed to start: ${err.message}`);
      process.exit(1);
    }
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Swagger: http://localhost:${PORT}/docs`);
  });
}

export default app;
