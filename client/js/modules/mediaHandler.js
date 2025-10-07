export class MediaHandler {
  constructor() {
    this.localStream = null;
  }

  async requestPermissions() {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      return this.localStream;
    } catch (error) {
      console.error('Media permission error:', error);
      throw new Error('Zugriff verweigert');
    }
  }

  getLocalStream() {
    return this.localStream;
  }

  stopTracks() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }
}