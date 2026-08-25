import { Server } from 'socket.io';

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        // Allow all frontend origins and socket handshakes
        callback(null, true);
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join-execution', (executionId) => {
      if (executionId) socket.join(executionId);
    });

    socket.on('disconnect', () => {
      // no-op: connection cleanup handled by Socket.IO
    });
  });

  return io;
};

export const emitExecutionEvent = (executionId, event) => {
  if (!io || !executionId) return;
  io.to(executionId).emit('execution:event', event);
};
