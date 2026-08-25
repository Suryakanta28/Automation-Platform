import { io } from 'socket.io-client';

let socket = null;

export const getSocket = () => {
  if (!socket && typeof window !== 'undefined') {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5001';
    socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('⚡ Socket.IO connected:', socket.id);
    });

    socket.on('connect_error', (err) => {
      console.warn('Socket.IO connection warning:', err.message);
    });
  }
  return socket;
};

export const joinExecutionRoom = (executionId) => {
  const s = getSocket();
  if (s && executionId) {
    s.emit('join-execution', executionId);
  }
};

export const subscribeToExecutionEvents = (callback) => {
  const s = getSocket();
  if (s) {
    s.on('execution:event', callback);
  }
  return () => {
    if (s) {
      s.off('execution:event', callback);
    }
  };
};

export default getSocket;
