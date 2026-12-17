import { io, Socket } from 'socket.io-client';
import { LiveOccupancyPayload } from '../types';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || 'https://hiring-dev.internal.kloudspot.com';

export type RawAlertPayload = Record<string, unknown>;

class SocketService {
  private socket: Socket | null = null;

  connect(token: string | null): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      auth: token ? { token } : undefined,
      extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return this.socket;
  }

  onAlert(handler: (payload: RawAlertPayload) => void): () => void {
    const s = this.socket;
    if (!s) return () => {};
    s.on('alert', handler);
    return () => {
      s.off('alert', handler);
    };
  }

  onLiveOccupancy(handler: (payload: LiveOccupancyPayload) => void): () => void {
    const s = this.socket;
    if (!s) return () => {};
    s.on('live_occupancy', handler);
    return () => {
      s.off('live_occupancy', handler);
    };
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
