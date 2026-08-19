import { getDistance } from 'geolib';

let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('join', (payload) => {
      // payload: { userId }
      if (payload && payload.userId) {
        socket.join(payload.userId);
        console.log(`Socket ${socket.id} joined room ${payload.userId}`);
      }
    });

    socket.on('registerLocation', (payload) => {
      // payload: { userId, location }
      if (payload && payload.userId) {
        socket.join(payload.userId);
        // broadcast to all clients location update
        io.emit('locationUpdate', { userId: payload.userId, location: payload.location });
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};

export const broadcastEvent = (event, data) => {
  if (!ioInstance) return;
  ioInstance.emit(event, data);
};

export const emitToUser = (userId, event, data) => {
  if (!ioInstance) return;
  try {
    ioInstance.to(String(userId)).emit(event, data);
  } catch (err) {
    console.error('emitToUser error', err);
  }
};

export const notifyNearby = async (location, users, event, payload, radiusMeters = 5000) => {
  // users: array of { _id, location: { latitude, longitude } }
  if (!ioInstance) return;
  users.forEach((u) => {
    try {
      const d = getDistance(
        { latitude: location.latitude, longitude: location.longitude },
        { latitude: u.location.latitude, longitude: u.location.longitude }
      );
      if (d <= radiusMeters) {
        ioInstance.to(String(u._id)).emit(event, payload);
      }
    } catch (err) {
      // ignore
    }
  });
};

export default {
  initSocket,
  broadcastEvent,
  notifyNearby,
};
