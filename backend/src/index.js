import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { clerkMiddleware } from "@clerk/express";
import { app , server } from "./lib/socket.js";

import connectDB from "./lib/db.js";
import job from "./lib/cron.js";
import authRoutes from "./routes/auth.route.js";
import clerkWebhook from "./webhooks/clerk.webhook.js";
import messagesRoutes from "./routes/message.route.js";


const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL;
const publicDir = path.join(process.cwd(), "public");

// Webhook must come before express.json():
// the raw body is needed to verify the signature
app.use(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook
);

// Middleware
app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

// Routes
app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/messages",messagesRoutes);

// Serve the frontend build, if present
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));

  app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

server.listen(PORT, () => {
  connectDB();
  console.log(`Server is running at port ${PORT}`);

  if (process.env.NODE_ENV === "production") job.start();
});