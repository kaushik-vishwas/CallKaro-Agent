import {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Filter, MoreVertical, Plus, Search} from 'lucide-react';
import {Avatar, Badge, Button, Card, Table, type TableColumn} from '../../components/ui';
import {ReceiverStatusBadge} from '../../components/receivers/ReceiverStatusBadge/ReceiverStatusBadge';
import {listReceivers} from '../../api/agent';
import {ApiError} from '../../api/client';
import {
  formatHours,
  formatInr,
  levelTone,
  type ReceiverListItem,
} from '../../data/mockReceivers';
import styles from './ReceiversPage.module.css';

type StatusFilter = 'All' | 'Active' | 'Inactive';

function formatCount(value: number | undefined) {
  return Number(value || 0).toLocaleString('en-IN');
}

export function ReceiversPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [rows, setRows] = useState<ReceiverListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const listRes = await listReceivers({
          status: statusFilter === 'All' ? undefined : statusFilter,
        });
        if (cancelled) return;
        setRows(listRes.receivers);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : 'Failed to load receivers.',
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return rows;
    return rows.filter(
      row =>
        row.name.toLowerCase().includes(normalized) ||
        row.id.toLowerCase().includes(normalized) ||
        (row.code ?? '').toLowerCase().includes(normalized),
    );
  }, [query, rows]);

  const columns: TableColumn<ReceiverListItem>[] = [
    {
      key: 'rank',
      header: 'Rank',
      width: '72px',
      render: row => (
        <span className={styles.rank}>#{row.rank ?? '—'}</span>
      ),
    },
    {
      key: 'receiver',
      header: 'Receiver',
      render: row => (
        <button
          type="button"
          className={styles.receiverCell}
          onClick={() => navigate(`/receivers/${row.id}`)}
        >
          <Avatar name={row.name} size="sm" />
          <span className={styles.receiverName}>{row.name}</span>
        </button>
      ),
    },
    {
      key: 'receiverId',
      header: 'Receiver ID',
      render: row => <span className={styles.receiverId}>{row.code ?? row.id}</span>,
    },
    {
      key: 'agent',
      header: 'Assigned Agent',
      render: row => (
        <span className={styles.agentLink}>
          {row.agentName ?? '—'}
          {row.agentCode ? (
            <span className={styles.receiverId}>{row.agentCode}</span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'calls',
      header: 'Calls',
      render: row => <span className={styles.metric}>{formatCount(row.calls)}</span>,
    },
    {
      key: 'talkTime',
      header: 'Total Talk Time',
      render: row => <span className={styles.metric}>{row.talkTimeLabel ?? '0 sec'}</span>,
    },
    {
      key: 'coins',
      header: 'Total Earned Coins',
      render: row => <span className={styles.metric}>{formatCount(row.coinsEarned)}</span>,
    },
    {
      key: 'coinsCalls',
      header: '🪙 from Calls',
      render: row => <span className={styles.metric}>{formatCount(row.callCoinsEarned)}</span>,
    },
    {
      key: 'coinsGifts',
      header: '🪙 from Gifts',
      render: row => <span className={styles.metric}>{formatCount(row.giftCoinsEarned)}</span>,
    },
    {
      key: 'coinsChat',
      header: '🪙 from Chat',
      render: row => <span className={styles.metric}>{formatCount(row.chatCoinsEarned)}</span>,
    },
    {
      key: 'revenue',
      header: 'Revenue',
      render: row => <span className={styles.metric}>{formatInr(row.revenue ?? 0)}</span>,
    },
    {
      key: 'earnings',
      header: 'Earnings',
      render: row => (
        <span className={styles.metric}>{formatInr(row.earnings)}</span>
      ),
    },
    {
      key: 'level',
      header: 'Level',
      render: row => (
        <span className={styles.levelCell}>
          <Badge tone={levelTone(row.level)}>Level {row.level}</Badge>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: row => (
        <ReceiverStatusBadge status={row.status} stage={row.stage} />
      ),
    },
    {
      key: 'hours',
      header: 'Total Hours',
      render: row => (
        <span className={styles.metric}>{formatHours(row.totalHours)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '72px',
      render: row => (
        <div className={styles.actionsWrap}>
          <button
            type="button"
            className={styles.menuButton}
            aria-label={`Actions for ${row.name}`}
            onClick={event => {
              event.stopPropagation();
              setMenuOpenId(current => (current === row.id ? null : row.id));
            }}
          >
            <MoreVertical size={18} />
          </button>
          {menuOpenId === row.id ? (
            <div className={styles.menu} role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpenId(null);
                  navigate(`/receivers/${row.id}`);
                }}
              >
                View Profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpenId(null);
                  navigate(`/share-credentials/${row.id}`);
                }}
              >
                Share Credentials
              </button>
            </div>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page} onClick={() => setMenuOpenId(null)}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Receivers</h1>
          <p className={styles.subtitle}>Manage all receiver profiles</p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={18} />}
          onClick={() => navigate('/add-receiver')}
        >
          Create Receiver
        </Button>
      </div>

      <Card className={styles.tableCard} padding="none">
        <div className={styles.toolbar}>
          <label className={styles.search} htmlFor="receiver-search">
            <Search size={16} className={styles.searchIcon} />
            <input
              id="receiver-search"
              type="search"
              placeholder="Search receivers..."
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </label>
          <label className={styles.filter} htmlFor="status-filter">
            <Filter size={16} />
            <select
              id="status-filter"
              value={statusFilter}
              onChange={event =>
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

        {error ? (
          <p style={{padding: 24, color: '#dc2626', margin: 0}}>{error}</p>
        ) : null}

        <Table
          columns={columns}
          rows={filteredRows}
          rowKey={row => row.id}
          showEmptyIllustration={!loading}
          emptyMessage={
            loading ? 'Loading receivers…' : 'No receivers match your filters.'
          }
        />
      </Card>
    </div>
  );
}
