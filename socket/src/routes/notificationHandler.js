import { emitToUsers } from "../socket/socketManager.js";

export default function notificationHandler(req, res, io) {
  const { unreadCounts, receivers, ...notification } = req.body;

  if (!receivers || receivers.length === 0) {
    return res.status(400).json({ error: "No receivers provided" });
  }

  receivers.forEach((userId) => {
    emitToUsers(io, [userId], "notification", {
      notification,
      unreadCount: unreadCounts?.[userId] ?? 0,
    });
  });

  res.sendStatus(200);
}
