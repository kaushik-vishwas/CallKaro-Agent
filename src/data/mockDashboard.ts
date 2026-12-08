import type {BadgeTone} from '../components/ui';

export type StatTone = 'blue' | 'amber' | 'green' | 'violet' | 'rose';

export type DashboardStat = {
  id: string;
  label: string;
  value: string;
  tone: StatTone;
  icon: 'users' | 'clock' | 'check' | 'zap' | 'dollar';
};

export type QuickAction = {
  id: string;
  title: string;
  description: string;
  variant: 'primary' | 'outline';
  icon: 'plus' | 'link' | 'eye';
  path: string;
};

export type ActivityItem = {
  id: string;
  name: string;
  action: string;
  level: number;
  timeAgo: string;
};

export type PendingApproval = {
  id: string;
  name: string;
  photos: number;
  kyc: 'Complete' | 'Pending';
  level: number;
  timeAgo: string;
};

export function levelTone(level: number): BadgeTone {
  if (level <= 1) return 'level1';
  if (level === 2) return 'level2';
  return 'level3';
}

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'create',
    title: 'Create Receiver',
    description: 'Add new receiver profile',
    variant: 'primary',
    icon: 'plus',
    path: '/add-receiver',
  },
  {
    id: 'link',
    title: 'Generate Link',
    description: 'Create onboarding link',
    variant: 'outline',
    icon: 'link',
    path: '/share-credentials',
  },
  {
    id: 'receivers',
    title: 'View Receivers',
    description: 'Manage your receiver list',
    variant: 'outline',
    icon: 'eye',
    path: '/receivers',
  },
];
