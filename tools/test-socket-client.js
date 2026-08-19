const io = require('socket.io-client');

const SERVER = process.env.SERVER || 'http://localhost:5001';
console.log('Connecting to', SERVER);

const socket = io(SERVER, { transports: ['websocket', 'polling'] });

socket.on('connect', () => {
  console.log('Connected with id', socket.id);
  socket.emit('join', { userId: 'test-client' });
  // optionally register a location
  socket.emit('registerLocation', { userId: 'test-client', location: { latitude: 12.97, longitude: 77.59 } });
});

socket.on('locationUpdate', (data) => {
  console.log('locationUpdate:', data);
});

socket.on('newRequest', (data) => {
  console.log('newRequest:', data);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});

socket.on('connect_error', (err) => {
  console.error('Connect error:', err && err.message);
  process.exit(1);
});
