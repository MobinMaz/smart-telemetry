
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/telemetry', {
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log('Connected to WebSocket Server!');
  console.log('Socket ID:', socket.id);
});

socket.on('indicator:update', (data) => {
  console.log('New Indicator Update Received:');
  console.log(data);
});

socket.on('connect_error', (error) => {
  console.error('WebSocket Connection Error:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
