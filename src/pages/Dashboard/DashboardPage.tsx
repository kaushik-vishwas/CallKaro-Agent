import {useEffect, useState} from 'react';
import {PageHeader} from '../../components/layout/PageHeader/PageHeader';
import {StatCard} from '../../components/dashboard/StatCard/StatCard';
import {ActionCard} from '../../components/dashboard/ActionCard/ActionCard';
import {ActivityFeed} from '../../components/dashboard/ActivityFeed/ActivityFeed';
import {
  QUICK_ACTIONS,
  type ActivityItem,
  type DashboardStat,
  type StatTone,
} from '../../data/mockDashboard';
import {fetchReceiverStats, listReceivers} from '../../api/agent';
import styles from './DashboardPage.module.css';

/** Display only: colour and icon per stat. The numbers come from the backend. */
const STAT_STYLE: Record<string, {tone: StatTone; icon: DashboardStat['icon']}> = {
  total: {tone: 'blue', icon: 'users'},
  pending: {tone: 'amber', icon: 'clock'},
  approved: {tone: 'green', icon: 'check'},
  active: {tone: 'violet', icon: 'zap'},
  revenue: {tone: 'rose', icon: 'dollar'},
  commission: {tone: 'green', icon: 'dollar'},
  gift_commission: {tone: 'amber', icon: 'dollar'},
};

const STATUS_ACTION: Record<string, string> = {
  draft: 'Draft saved',
  pending_onboarding: 'Waiting for onboarding',
  pending_review: 'Profile submitted for approval',
  agent_approved: 'Approved by agent',
  active: 'Active',
  rejected: 'Rejected',
  inactive: 'Inactive',
};

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchReceiverStats(), listReceivers()])
      .then(([statsRes, receiversRes]) => {
        if (cancelled) return;
        setStats(
          statsRes.stats
            .filter(stat => STAT_STYLE[stat.id])
            .map(stat => ({...stat, ...STAT_STYLE[stat.id]})),
        );
        setActivity(
          receiversRes.receivers.slice(0, 5).map(receiver => ({
            id: receiver.id,
            name: receiver.name,
            action: STATUS_ACTION[receiver.status] || receiver.status,
            level: receiver.level,
            timeAgo: '',
          })),
        );
      })
      .catch(err => {
        if (!cancelled) setError(err?.message || 'Could not load dashboard.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.page}>
      <PageHeader
        title="Agent Dashboard"
        subtitle="Manage receiver onboarding and credentials"
      />

      {error && <p role="alert">{error}</p>}

      <section className={styles.stats} aria-label="Key metrics">
        {stats.map(stat => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </section>

      <section className={styles.actions} aria-label="Quick actions">
        {QUICK_ACTIONS.map(action => (
          <ActionCard key={action.id} action={action} />
        ))}
      </section>

      <section className={styles.split} aria-label="Recent activity">
        <ActivityFeed items={activity} />
      </section>
    </div>
  );
}
