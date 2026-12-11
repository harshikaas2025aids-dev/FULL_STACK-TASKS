import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { getErrorMessage, notificationApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { UserAvatar } from '../components/Badges';
import { formatRelativeTime } from '../utils/formatters';

export default function NotificationsPage() {
  const { socket, setUnreadNotifications } = useSocket() || {};
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationApi.list({ limit: 50 });
      setNotifications(res.notifications || []);
      if (setUnreadNotifications) {
        setUnreadNotifications(res.unreadCount || 0);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load notifications'));
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNew = (item) => {
      setNotifications((prev) => [item, ...prev]);
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [socket]);

  const handleMarkRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      if (setUnreadNotifications) {
        setUnreadNotifications((c) => Math.max(0, c - 1));
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      if (setUnreadNotifications) setUnreadNotifications(0);
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Notifications</h1>
          <p className="text-sm text-slate-500">
            Real-time alerts for task assignments, updates, file uploads, and direct messages.
          </p>
        </div>
        <button type="button" onClick={handleMarkAllRead} className="pw-btn-secondary">
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </button>
      </div>

      <div className="pw-card divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Bell className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">You are all caught up!</p>
            <p className="mt-1 text-xs text-slate-400">
              New task assignments and team updates will appear here instantly.
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col gap-3 p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                item.isRead ? 'bg-white' : 'bg-[#EBF2FA]/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <UserAvatar user={item.actor || { name: 'PW' }} size="md" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#243447]">{item.title}</p>
                    {!item.isRead && (
                      <span className="h-2 w-2 rounded-full bg-[#315B88]" title="Unread" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{item.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.link && (
                  <Link to={item.link} className="pw-btn-secondary px-3 py-1.5 text-xs">
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item._id)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#315B88] hover:bg-slate-100"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
