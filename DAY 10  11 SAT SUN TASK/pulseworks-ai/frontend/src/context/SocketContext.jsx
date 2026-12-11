import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { notificationApi } from '../services/api';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineMap, setOnlineMap] = useState({});
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await notificationApi.list({ limit: 1 });
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // Ignore background count fetch errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
      setOnlineMap({});
      setUnreadNotifications(0);
      return;
    }

    refreshUnreadCount();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const client = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    client.on('presence:update', ({ userId, isOnline }) => {
      setOnlineMap((prev) => ({ ...prev, [userId]: isOnline }));
    });

    client.on('notification:new', (notification) => {
      setUnreadNotifications((prev) => prev + 1);
      if (user?.preferences?.realtimeAlerts !== false) {
        toast(notification.title || 'New notification', {
          icon: '🔔',
        });
      }
    });

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, user?._id, user?.preferences?.realtimeAlerts, refreshUnreadCount]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineMap,
        unreadNotifications,
        setUnreadNotifications,
        refreshUnreadCount,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
