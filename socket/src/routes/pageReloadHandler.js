import { emitToUsers } from "../socket/socketManager.js";

const DEFAULT_DELAY_MS = 3000;
const MAX_DELAY_MS = 300000;

function clampDelay(ms) {
  return Math.min(Math.max(0, ms), MAX_DELAY_MS);
}

function parseDelayMs(delayMs, delaySeconds) {
  if (
    delaySeconds !== undefined &&
    delaySeconds !== null &&
    delaySeconds !== ""
  ) {
    const s = Number(delaySeconds);
    if (!isNaN(s)) return clampDelay(s * 1000);
  }
  if (delayMs !== undefined && delayMs !== null && delayMs !== "") {
    const raw = String(delayMs).trim();
    if (raw.endsWith("m")) return clampDelay(parseFloat(raw) * 60000);
    if (raw.endsWith("s")) return clampDelay(parseFloat(raw) * 1000);
    const n = Number(raw);
    if (!isNaN(n)) return clampDelay(n);
  }
  return DEFAULT_DELAY_MS;
}

export default function pageReloadHandler(req, res, io) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { message, delayMs, delaySeconds, receivers } = req.body || {};
  const effectiveDelayMs = parseDelayMs(delayMs, delaySeconds);

  const payload = {
    message: message || "Hệ thống đang cập nhật. Trang sẽ tự tải lại.",
    delayMs: effectiveDelayMs,
  };

  if (receivers && Array.isArray(receivers) && receivers.length > 0) {
    const deliveredUsers = emitToUsers(io, receivers, "page-reload", payload);
    deliveredUsers.forEach((userId) => {
    });
    return res.status(200).json({
      success: true,
      scope: "targeted",
      effectiveDelayMs,
    });
  }

  io.emit("page-reload", payload);
  return res.status(200).json({
    success: true,
    scope: "all-users",
    deliveredCount: io.engine.clientsCount,
    effectiveDelayMs,
  });
}
