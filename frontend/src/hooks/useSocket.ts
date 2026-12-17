import { useCallback, useEffect, useState } from 'react';
import { socketService, RawAlertPayload } from '../services/socketService';
import { AlertItem, LiveOccupancyPayload } from '../types';
import { useAuth } from '../context/AuthContext';

export type SocketConnectionStatus = 'connected' | 'connecting' | 'disconnected';

function normalizeAlert(raw: RawAlertPayload): AlertItem {
  const action = String(raw.action || raw.eventType || raw.type || 'Entered');
  const personName = raw.personName ? String(raw.personName) : undefined;
  const site = String(raw.siteName || raw.site || raw.siteId || 'Unknown Site');
  const zone = String(raw.zoneName || raw.zone || raw.zoneId || 'General Zone');
  const severity = String(raw.severity || raw.level || 'low').toLowerCase();

  let eventTime = '';
  let dateLabel = '';
  let timeLabel = '';
  const ts = raw.utc ?? raw.timestamp ?? raw.time;
  if (typeof ts === 'number') {
    const d = new Date(ts);
    dateLabel = d.toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
    timeLabel = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    eventTime = `${dateLabel} ${timeLabel}`;
  } else if (typeof raw.local === 'string') {
    eventTime = raw.local;
  } else if (typeof ts === 'string') {
    eventTime = ts;
  } else {
    const now = new Date();
    dateLabel = now.toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
    timeLabel = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    eventTime = `${dateLabel} ${timeLabel}`;
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    personName,
    site,
    zone,
    severity,
    eventTime,
    dateLabel,
    timeLabel,
    read: false,
  };
}

export function useSocket(
  onLiveOccupancyUpdate?: (payload: LiveOccupancyPayload) => void
) {
  const { token, isAuthenticated } = useAuth();
  const [status, setStatus] = useState<SocketConnectionStatus>('disconnected');
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      socketService.disconnect();
      setStatus('disconnected');
      return;
    }

    setStatus('connecting');
    const socket = socketService.connect(token);

    const handleConnect = () => setStatus('connected');
    const handleDisconnect = () => setStatus('disconnected');
    const handleConnectError = () => setStatus('disconnected');
    const handleReconnectAttempt = () => setStatus('connecting');

    if (socket.connected) {
      setStatus('connected');
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);

    const unsubAlert = socketService.onAlert((raw) => {
      const normalized = normalizeAlert(raw);
      setAlerts((prev) => [normalized, ...prev].slice(0, 30));
    });

    const unsubOccupancy = socketService.onLiveOccupancy((payload) => {
      if (onLiveOccupancyUpdate) {
        onLiveOccupancyUpdate(payload);
      }
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);
      unsubAlert();
      unsubOccupancy();
    };
  }, [isAuthenticated, token, onLiveOccupancyUpdate]);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return {
    status,
    alerts,
    unreadCount,
    markAllRead,
    clearAlerts,
  };
}
