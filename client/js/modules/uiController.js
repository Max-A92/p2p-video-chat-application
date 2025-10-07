export class UIController {
  constructor() {
    this.elements = {
      permissionDialog: document.getElementById('permission-dialog'),
      roomDialog: document.getElementById('room-dialog'),
      errorDialog: document.getElementById('error-dialog'),
      roomFullDialog: document.getElementById('room-full-dialog'),
      waitingDialog: document.getElementById('waiting-dialog'),
      videoContainer: document.getElementById('video-container'),
      roomNameInput: document.getElementById('room-name-input'),
      roomError: document.getElementById('room-error'),
      errorMessage: document.getElementById('error-message'),
      currentRoomName: document.getElementById('current-room-name'),
      localVideo: document.getElementById('local-video'),
      remoteVideo: document.getElementById('remote-video')
    };
  }

  onRequestPermission(callback) {
    document.getElementById('request-permission-btn').onclick = callback;
  }

  onJoinRoom(callback) {
    const btn = document.getElementById('join-room-btn');
    const input = this.elements.roomNameInput;
    
    btn.onclick = () => callback(input.value);
    input.onkeypress = (e) => {
      if (e.key === 'Enter') callback(input.value);
    };
  }

  onCancelRoom(callback) {
    document.getElementById('cancel-room-btn').onclick = () => {
      this.elements.roomNameInput.value = '';
      this.elements.roomError.textContent = '';
      callback();
    };
    document.getElementById('error-ok-btn').onclick = callback;
    document.getElementById('room-full-ok-btn').onclick = callback;
  }

  onLeaveRoom(callback) {
    document.getElementById('leave-btn').onclick = callback;
  }

  showPermissionDialog() {
    this.hideAll();
    this.elements.permissionDialog.classList.add('active');
  }

  showRoomDialog() {
    this.hideAll();
    this.elements.roomDialog.classList.add('active');
    this.elements.roomNameInput.focus();
  }

  showRoomError(message) {
    this.elements.roomError.textContent = message;
  }

  showError(message) {
    this.hideAll();
    this.elements.errorMessage.textContent = message;
    this.elements.errorDialog.classList.add('active');
  }

  showRoomFull() {
    this.hideAll();
    this.elements.roomFullDialog.classList.add('active');
  }

  showWaitingDialog(roomName) {
    this.hideAll();
    this.elements.currentRoomName.textContent = roomName;
    this.elements.waitingDialog.classList.add('active');
  }

  showVideoContainer(localStream) {
    this.hideAll();
    this.elements.videoContainer.classList.remove('hidden');
    this.elements.localVideo.srcObject = localStream;
  }

  setRemoteStream(stream) {
    this.elements.remoteVideo.srcObject = stream;
  }

  hideAll() {
    document.querySelectorAll('.dialog').forEach(d => d.classList.remove('active'));
    this.elements.roomError.textContent = '';
  }

  reset() {
    this.elements.localVideo.srcObject = null;
    this.elements.remoteVideo.srcObject = null;
    this.elements.roomNameInput.value = '';
    this.elements.videoContainer.classList.add('hidden');
  }
}