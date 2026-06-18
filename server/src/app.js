import cors from "cors";
import express from "express";
import analyticsRoutes from "./routes/analytics.js";
import campaignRoutes from "./routes/campaigns.js";
import eventRoutes from "./routes/events.js";
import landingPageRoutes from "./routes/landingPages.js";
import { createMemoryRouter } from "./routes/memory.js";
import templateRoutes from "./routes/templates.js";

export function createApp({ useDatabase = true } = {}) {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
        const localhostPattern = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
        if (!origin || origin === allowedOrigin || localhostPattern.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked origin: ${origin}`));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "campus-connect-cms",
      database: useDatabase ? "mongodb" : "memory"
    });
  });

  if (useDatabase) {
    app.use("/api/campaigns", campaignRoutes);
    app.use("/api/templates", templateRoutes);
    app.use("/api/landing-pages", landingPageRoutes);
    app.use("/api/events", eventRoutes);
    app.use("/api/analytics", analyticsRoutes);
  } else {
    app.use("/api", createMemoryRouter());
  }

  app.use((req, res) => {
    res.status(404).json({ message: `No route for ${req.method} ${req.path}` });
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(error.status || 500).json({
      message: error.message || "Something went wrong"
    });
  });

  return app;
}
