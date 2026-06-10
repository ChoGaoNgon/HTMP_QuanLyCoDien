import dotenv from "dotenv";
dotenv.config();

import bodyParser from "body-parser";
import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import notificationHandler from "./routes/notificationHandler.js";
import pageReloadHandler from "./routes/pageReloadHandler.js";
import permissionHandler from "./routes/permissionHandler.js";
import { setupSocket } from "./socket/socketManager.js";

const corsOptions = {
  origin: (origin, callback) => callback(null, true),
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

const app = express();
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions,
});

setupSocket(io);

app.use("/ws/notification", (req, res) => notificationHandler(req, res, io));
app.use("/ws/permissions", (req, res) => permissionHandler(req, res, io));
app.use("/ws/page-reload", (req, res) => pageReloadHandler(req, res, io));

const PORT = process.env.PORT || 3002;
const HOST = process.env.HOST || "localhost";

server.listen(PORT, HOST, () =>
  console.log(`Realtime server running on http://${HOST}:${PORT}`),
);
