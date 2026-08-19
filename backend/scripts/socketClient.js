import { io } from 'socket.io-client';

const SERVER = process.env.SERVER_URL || 'http://localhost:5001';

console.log(`Connecting to Socket.IO server at ${SERVER} ...`);

const socket = io(SERVER);

socket.on('connect', () => {
  console.log('Connected to server, socket id:', socket.id);
  // Join a room or register as a client (backend may expect a join payload)
  socket.emit('join', { userId: 'socket-test-client' });
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected from server:', reason);
});

socket.on('connect_error', (err) => {
  console.error('Connection error:', err && err.message ? err.message : err);
});

socket.on('reconnect_attempt', (attempt) => {
  console.log('Reconnection attempt', attempt);
});

// Common app events
socket.on('locationUpdate', (payload) => {
  console.log('[event] locationUpdate ->', JSON.stringify(payload));
});

socket.on('newRequest', (payload) => {
  console.log('[event] newRequest ->', JSON.stringify(payload));
});

socket.on('notification', (payload) => {
  console.log('[event] notification ->', JSON.stringify(payload));
});

// Generic catcher for other events
socket.onAny((event, ...args) => {
  if (['locationUpdate','newRequest','notification'].includes(event)) return;
  console.log(`[any] ${event}`, ...args);
});

// Keep process alive
process.on('SIGINT', () => {
  console.log('Shutting down socket client...');
  socket.close();
  process.exit(0);
});
