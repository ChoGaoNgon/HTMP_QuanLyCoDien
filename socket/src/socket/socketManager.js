export const userSockets = new Map();

export const getUserSocketIds = (userId) =>
  userSockets.get(String(userId)) || new Set();

export const emitToUsers = (io, receivers, eventName, payload) => {
  const deliveredUsers = [];

  receivers.forEach((userId) => {
    const socketIds = getUserSocketIds(userId);
    if (socketIds.size === 0) {
      return;
    }

    socketIds.forEach((socketId) => {
      io.to(socketId).emit(eventName, payload);
    });
    deliveredUsers.push(String(userId));
  });

  return deliveredUsers;
};

export const setupSocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("register", (userId) => {
      const normalizedUserId = String(userId);
      const socketIds = userSockets.get(normalizedUserId) || new Set();

      socketIds.add(socket.id);
      userSockets.set(normalizedUserId, socketIds);
      socket.data.userId = normalizedUserId;
    });

    socket.on("disconnect", () => {
      const registeredUserId = socket.data.userId;
      if (registeredUserId) {
        const socketIds = userSockets.get(registeredUserId);
        if (socketIds) {
          socketIds.delete(socket.id);
          if (socketIds.size === 0) {
            userSockets.delete(registeredUserId);
          }
        }
      }
    });
  });
};
