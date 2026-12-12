import {apiRequest} from './client';

export type AgentNotification = {
  id: string;
  type: 'compliance_assigned';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export function fetchAgentNotifications() {
  return apiRequest<{notifications: AgentNotification[]; unreadCount: number}>(
    '/agent/notifications',
  );
}

export function fetchAgentUnreadCount() {
  return apiRequest<{unreadCount: number}>('/agent/notifications/unread-count');
}

export function markAgentNotificationRead(id: string) {
  return apiRequest<Record<string, never>>(`/agent/notifications/${id}/read`, {
    method: 'POST',
  });
}

export function markAllAgentNotificationsRead() {
  return apiRequest<Record<string, never>>('/agent/notifications/read-all', {
    method: 'POST',
  });
}
