export class SignalingClient {
  constructor() {
    this.socket = io();
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
      this.socket.on(event, (...args) => {
        this.listeners.get(event).forEach(cb => cb(...args));
      });
    }
    this.listeners.get(event).push(callback);
  }

  joinRoom(roomName) {
    this.socket.emit('join-room', roomName);
  }

  sendOffer(offer) {
    this.socket.emit('offer', { offer });
  }

  sendAnswer(answer) {
    this.socket.emit('answer', { answer });
  }

  sendIceCandidate(candidate) {
    this.socket.emit('ice-candidate', { candidate });
  }

  disconnect() {
    this.socket.disconnect();
    this.socket.connect();
  }
}