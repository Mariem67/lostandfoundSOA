import { useEffect, useState } from 'react';
import { getActivity, getStats } from '../services/api';

interface Activity {
  id:         string;
  event_type: string;
  item_name:  string;
  item_type:  string;
  location:   string;
  created_at: string;
}

interface Stats {
  total_posted:  number;
  total_claimed: number;
  lost_count:    number;
  found_count:   number;
}

export default function StatsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats,      setStats]      = useState<Stats | null>(null);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([getActivity(15), getStats()]).then(([actRes, statsRes]) => {
      if (actRes.ok)   setActivities(actRes.activities || []);
      if (statsRes.ok) setStats(statsRes);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h2 style={{ fontSize: 22, marginBottom: 20 }}>Board Statistics</h2>

      {/* stats from activity-service (RxDB / NoSQL) */}
      {stats && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>
            Overview
            <span style={{ fontSize: 11, color: '#999', fontWeight: 'normal', marginLeft: 8 }}>
              (data from activity-service — RxDB/NoSQL via gRPC)
            </span>
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Total Posted',  value: stats.total_posted,  color: '#1a73e8' },
              { label: 'Total Claimed', value: stats.total_claimed, color: '#2e7d32' },
              { label: 'Lost Items',    value: stats.lost_count,    color: '#c62828' },
              { label: 'Found Items',   value: stats.found_count,   color: '#1b5e20' },
            ].map(s => (
              <div key={s.label} style={{
                background: '#f8f9fa',
                borderRadius: 8,
                padding: '16px 12px',
                textAlign: 'center',
                border: '1px solid #e0e0e0',
              }}>
                <div style={{ fontSize: 28, fontWeight: 'bold', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* recent activity feed */}
      <div className="card">
        <h3 style={{ marginBottom: 16, fontSize: 16 }}>
          Recent Activity
          <span style={{ fontSize: 11, color: '#999', fontWeight: 'normal', marginLeft: 8 }}>
            (activity-service consumes Kafka events and stores in RxDB)
          </span>
        </h3>

        {activities.length === 0 ? (
          <p style={{ color: '#999', fontSize: 14 }}>
            No activity yet. Post or claim an item to see events here.
          </p>
        ) : (
          activities.map(a => (
            <div key={a.id} style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '10px 0',
              borderBottom: '1px solid #f0f0f0',
            }}>
              <span style={{ fontSize: 20 }}>
                {a.event_type === 'item_posted' ? '📌' : '✅'}
              </span>
              <div>
                <div style={{ fontSize: 14 }}>
                  {a.event_type === 'item_posted' ? (
                    <>
                      <strong>{a.item_name}</strong> was posted as{' '}
                      <span className={`badge badge-${a.item_type}`}>{a.item_type}</span>
                      {a.location && ` at ${a.location}`}
                    </>
                  ) : (
                    <>
                      <strong>{a.item_name}</strong> was{' '}
                      <span className="badge badge-claimed">claimed</span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>
                  {new Date(a.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
