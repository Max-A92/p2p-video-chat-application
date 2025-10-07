import { MediaHandler } from './modules/mediaHandler.js';
import { RoomManager } from './modules/roomManager.js';
import { PeerConnection } from './modules/peerConnection.js';
import { SignalingClient } from './modules/signalingClient.js';
import { UIController } from './modules/uiController.js';

class App {
  constructor() {
    this.mediaHandler = new MediaHandler();
    this.roomManager = new RoomManager();
    this.signalingClient = new SignalingClient();
    this.peerConnection = null;
    this.ui = new UIController();
    
    this.init();
  }

  async init() {
    this.setupEventListeners();
    this.setupSignalingListeners();
  }

  setupEventListeners() {
    this.ui.onRequestPermission(async () => {
      try {
        await this.mediaHandler.requestPermissions();
        this.ui.showRoomDialog();
      } catch (error) {
        this.ui.showError('Kamera/Mikrofon-Zugriff verweigert. Diese sind erforderlich für die App.');
        this.ui.showPermissionDialog();
      }
    });

    this.ui.onJoinRoom(async (roomName) => {
      const validation = this.roomManager.validateRoomName(roomName);
      if (!validation.valid) {
        this.ui.showRoomError(validation.error);
        return;
      }
      this.roomManager.setCurrentRoom(roomName);
      this.signalingClient.joinRoom(roomName);
    });

    this.ui.onCancelRoom(() => {
      this.ui.showRoomDialog();
    });

    this.ui.onLeaveRoom(() => {
      this.cleanup();
      this.ui.showRoomDialog();
    });
  }

  setupSignalingListeners() {
    this.signalingClient.on('room-joined', ({ roomName, waiting }) => {
      this.ui.showWaitingDialog(roomName);
    });

    this.signalingClient.on('ready-to-connect', async ({ initiator }) => {
      await this.startConnection(initiator);
    });

    this.signalingClient.on('offer', async ({ offer }) => {
      if (!this.peerConnection) {
        await this.startConnection(false);
      }
      const answer = await this.peerConnection.handleOffer(offer);
      this.signalingClient.sendAnswer(answer);
    });

    this.signalingClient.on('answer', async ({ answer }) => {
      await this.peerConnection.handleAnswer(answer);
    });

    this.signalingClient.on('ice-candidate', async ({ candidate }) => {
      if (this.peerConnection) {
        await this.peerConnection.addIceCandidate(candidate);
      }
    });

    this.signalingClient.on('peer-disconnected', () => {
      this.ui.showError('Partner hat die Verbindung getrennt.');
      setTimeout(() => this.cleanup(), 2000);
    });

    this.signalingClient.on('room-full', () => {
      this.ui.showRoomFull();
    });

    this.signalingClient.on('error', ({ message }) => {
      this.ui.showError(message);
    });
  }

  async startConnection(initiator) {
    const localStream = this.mediaHandler.getLocalStream();
    this.ui.showVideoContainer(localStream);

    this.peerConnection = new PeerConnection(localStream, {
      onIceCandidate: (candidate) => {
        this.signalingClient.sendIceCandidate(candidate);
      },
      onTrack: (stream) => {
        this.ui.setRemoteStream(stream);
      }
    });

    if (initiator) {
      const offer = await this.peerConnection.createOffer();
      this.signalingClient.sendOffer(offer);
    }
  }

  cleanup() {
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.mediaHandler.stopTracks();
    this.signalingClient.disconnect();
    this.ui.reset();
  }
}

new App();