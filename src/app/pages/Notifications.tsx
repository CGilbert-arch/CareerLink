import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Bell, CheckCheck, Briefcase, Building2 } from "lucide-react";
import { notificationService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface Notification { id: number; title: string; message: string; type: string; is_read: boolean; created_at: string; }

export default function Notifications() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    notificationService.getNotifications().then((res) => {
      setNotifications(res.data.data?.data || []);
      setUnreadCount(res.data.unread_count || 0);
    }).catch(console.error).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const markAllRead = async () => {
    await notificationService.markAllAsRead();
    setNotifications((p) => p.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const markRead = async (id: number) => {
    await notificationService.markAsRead(String(id));
    setNotifications((p) => p.map((n) => n.id === id ? { ...n, is_read: true } : n));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const getIcon = (type: string) => {
    if (type.includes("job") || type.includes("application")) return <Briefcase className="w-5 h-5 text-green-600" />;
    if (type.includes("company")) return <Building2 className="w-5 h-5 text-emerald-600" />;
    return <Bell className="w-5 h-5 text-green-500" />;
  };

  const ago = (d: string) => {
    const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
    if (m < 1) return "Just now"; if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            {unreadCount > 0 && <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread</p>}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-600 hover:bg-green-50 rounded-xl transition-colors">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse h-20" />)}
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Bell className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <h3 className="font-semibold text-gray-900 mb-1">No notifications yet</h3>
            <p className="text-sm text-gray-500">Updates about your applications will appear here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${n.is_read ? "border-gray-100" : "border-green-200 bg-green-50/50"}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${n.is_read ? "bg-gray-100" : "bg-green-100"}`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${n.is_read ? "text-gray-700" : "text-gray-900"}`}>{n.title}</p>
                      <span className="text-xs text-gray-400 flex-shrink-0">{ago(n.created_at)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                  </div>
                  {!n.is_read && <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
