function registerSocketServer(io) {
  io.on('connection', (socket) => {
    socket.on('join-contract-room', (contractId) => {
      if (contractId) socket.join(`contract:${contractId}`);
    });

    socket.on('contract-status-updated', ({ contractId, payload }) => {
      if (contractId) {
        io.to(`contract:${contractId}`).emit('contract-status', payload || { status: 'updated' });
      }
    });
  });
}

module.exports = {
  registerSocketServer
};
