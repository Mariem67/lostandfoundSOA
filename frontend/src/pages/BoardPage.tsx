import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getItems, claimItem, deleteItem } from '../services/api';

interface Item {
  id:         string;
  posted_by:  string;
  type:       string;
  name:       string;
  location:   string;
  contact:    string;
  status:     string;
  claimed_by: string;
  created_at: string;
}

export default function BoardPage() {
  const [items,   setItems]   = useState<Item[]>([]);
  const [filter,  setFilter]  = useState('');   // '' = all, 'lost', 'found'
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const userId = localStorage.getItem('userId');
  const token  = localStorage.getItem('token');

  async function loadItems() {
    setLoading(true);
    const res = await getItems(filter);
    if (res.ok) setItems(res.items || []);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, [filter]);

  async function handleClaim(itemId: string) {
    if (!token) {
      alert('you need to login to claim an item');
      return;
    }
    const res = await claimItem(itemId);
    if (res.ok) {
      setMessage('Item claimed! Check the contact info to reach the poster.');
      loadItems();
    } else {
      setMessage(res.message);
    }
  }

  async function handleDelete(itemId: string) {
    if (!confirm('are you sure you want to delete this post?')) return;
    const res = await deleteItem(itemId);
    if (res.ok) {
      loadItems();
    } else {
      setMessage(res.message);
    }
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22 }}>Lost & Found Board</h2>
        {token && (
          <Link to="/post">
            <button className="btn">+ Post Item</button>
          </Link>
        )}
      </div>

      {message && (
        <p className="success" style={{ marginBottom: 16 }}>{message}</p>
      )}

      {/* filter tabs */}
      <div className="tabs">
        <button className={filter === ''      ? 'active' : ''} onClick={() => setFilter('')}>All</button>
        <button className={filter === 'lost'  ? 'active' : ''} onClick={() => setFilter('lost')}>Lost</button>
        <button className={filter === 'found' ? 'active' : ''} onClick={() => setFilter('found')}>Found</button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <div className="card">
          <p style={{ color: '#666' }}>
            No items posted yet.{' '}
            {token
              ? <Link to="/post">Be the first to post one!</Link>
              : <><Link to="/login">Login</Link> to post an item.</>
            }
          </p>
        </div>
      ) : (
        items.map(item => (
          <div className="item-card" key={item.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3>{item.name}</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className={`badge badge-${item.type}`}>{item.type}</span>
                {item.status === 'claimed' && (
                  <span className="badge badge-claimed">claimed</span>
                )}
              </div>
            </div>
            <p>📍 {item.location}</p>
            <p>📞 Contact: {item.contact}</p>
            <p style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
              posted {new Date(item.created_at).toLocaleDateString()}
            </p>

            {/* actions */}
            <div className="actions">
              {/* claim button — show if logged in, not your own item, not already claimed */}
              {token && item.posted_by !== userId && item.status !== 'claimed' && (
                <button className="btn btn-green" onClick={() => handleClaim(item.id)}>
                  Claim This
                </button>
              )}

              {/* delete — only the poster can see this */}
              {userId && item.posted_by === userId && (
                <button className="btn btn-red" onClick={() => handleDelete(item.id)}>
                  Delete
                </button>
              )}

              {item.status === 'claimed' && item.posted_by === userId && (
                <span style={{ fontSize: 13, color: '#1565c0' }}>
                  ✓ Someone claimed this — check your contact info!
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
