import { emitToUsers } from "../socket/socketManager.js";

export default function permissionHandler(req, res, io) {
  const { receivers, permissions, message } = req.body;

  if (!receivers || receivers.length === 0) {
    return res.status(400).json({ error: "No receivers provided" });
  }

  receivers.forEach((userId) => {
    const deliveredUsers = emitToUsers(io, [userId], "permissions", {
      permissions: permissions,
      message: message || "",
    });

    if (deliveredUsers.length === 0) {
      return;
    }

  });

  res.sendStatus(200);
}
