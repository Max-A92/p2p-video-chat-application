export class RoomManager {
  constructor() {
    this.currentRoom = null;
  }

  validateRoomName(name) {
    if (!name || !name.trim()) {
      return { valid: false, error: 'Bitte geben Sie einen Raumnamen ein' };
    }
    if (name.trim().length < 3) {
      return { valid: false, error: 'Raumname muss mindestens 3 Zeichen haben' };
    }
    return { valid: true };
  }

  setCurrentRoom(name) {
    this.currentRoom = name.trim();
  }

  getCurrentRoom() {
    return this.currentRoom;
  }

  leaveRoom() {
    this.currentRoom = null;
  }
}