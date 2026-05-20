import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { postItem } from '../services/api';

export default function PostPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [type,     setType]     = useState('lost');
  const [name,     setName]     = useState('');
  const [location, setLocation] = useState('');
  const [contact,  setContact]  = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  // redirect if not logged in
  if (!token) {
    return (
      <div className="container">
        <div className="card">
          <p>You need to <a href="/login">login</a> to post an item.</p>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await postItem({ type, name, location, contact });
    setLoading(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    alert('Item posted successfully!');
    navigate('/');
  }

  return (
    <div className="container" style={{ maxWidth: 500 }}>
      <div className="card" style={{ marginTop: 30 }}>
        <h2>Post a Lost or Found Item</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label style={{ fontSize: 14, marginBottom: 4, display: 'block' }}>Type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="lost">I lost something</option>
            <option value="found">I found something</option>
          </select>

          <input
            type="text"
            placeholder="What is the item? (e.g. blue backpack)"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Where? (e.g. Library 2nd floor)"
            value={location}
            onChange={e => setLocation(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="How to contact you (phone or email)"
            value={contact}
            onChange={e => setContact(e.target.value)}
            required
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Post Item'}
          </button>
        </form>
      </div>
    </div>
  );
}
