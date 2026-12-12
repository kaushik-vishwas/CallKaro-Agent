import {useCallback, useEffect, useRef, useState} from 'react';
import {Bell} from 'lucide-react';
import {
  fetchAgentNotifications,
  fetchAgentUnreadCount,
  markAgentNotificationRead,
  markAllAgentNotificationsRead,
  type AgentNotification,
} from '../../../api/agentNotifications';
import styles from './NotificationBell.module.css';

/** How often the bell re-checks for new case assignments. */
const POLL_MS = 30_000;

function timeAgo(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<AgentNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const refreshCount = useCallback(async () => {
    try {
      const res = await fetchAgentUnreadCount();
      setUnread(Number(res.unreadCount) || 0);
    } catch {
      /* keep the last known count */
    }
  }, []);

  useEffect(() => {
    void refreshCount();
    const timer = window.setInterval(() => void refreshCount(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [refreshCount]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (!next) return;
    setLoading(true);
    try {
      const res = await fetchAgentNotifications();
      setItems(res.notifications);
      setUnread(Number(res.unreadCount) || 0);
    } catch {
      /* list stays as it was */
    } finally {
      setLoading(false);
    }
  };

  const openItem = async (item: AgentNotification) => {
    if (!item.read) {
      setItems(prev => prev.map(n => (n.id === item.id ? {...n, read: true} : n)));
      setUnread(prev => Math.max(0, prev - 1));
      try {
        await markAgentNotificationRead(item.id);
      } catch {
        void refreshCount();
      }
    }
  };

  const markAllRead = async () => {
    setItems(prev => prev.map(n => ({...n, read: true})));
    setUnread(0);
    try {
      await markAllAgentNotificationsRead();
    } catch {
      void refreshCount();
    }
  };

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.bell}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => void toggle()}
      >
        <Bell size={18} strokeWidth={2} />
        {unread > 0 ? (
          <span className={styles.badge}>{unread > 99 ? '99+' : unread}</span>
        ) : null}
      </button>

      {open ? (
        <div className={styles.panel} role="dialog" aria-label="Notifications">
          <div className={styles.head}>
            <strong>Notifications</strong>
            {unread > 0 ? (
              <button type="button" className={styles.linkBtn} onClick={() => void markAllRead()}>
                Mark all read
              </button>
            ) : null}
          </div>
          <div className={styles.list}>
            {loading && items.length === 0 ? <p className={styles.empty}>Loading…</p> : null}
            {!loading && items.length === 0 ? (
              <p className={styles.empty}>No notifications yet.</p>
            ) : null}
            {items.map(item => (
              <button
                key={item.id}
                type="button"
                className={`${styles.item} ${item.read ? '' : styles.itemUnread}`}
                onClick={() => void openItem(item)}
              >
                <span className={styles.itemTitle}>{item.title}</span>
                <span className={styles.itemBody}>{item.body}</span>
                <span className={styles.itemTime}>{timeAgo(item.createdAt)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
