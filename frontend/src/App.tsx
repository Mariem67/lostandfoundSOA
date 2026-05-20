import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BoardPage    from './pages/BoardPage';
import PostPage     from './pages/PostPage';
import StatsPage    from './pages/StatsPage';

function Navbar() {
  const navigate = useNavigate();
  const name = localStorage.getItem('userName');

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/login');
  }

  return (
    <div className="navbar">
      <h1>📋 Campus Lost & Found</h1>
      <div>
        <Link to="/">Board</Link>
        <Link to="/stats">Stats</Link>
        {name ? (
          <>
            <Link to="/post">Post Item</Link>
            <span style={{ marginLeft: 16, fontSize: 14 }}>Hi, {name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"         element={<BoardPage />} />
        <Route path="/stats"    element={<StatsPage />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/post"     element={<PostPage />} />
      </Routes>
    </BrowserRouter>
  );
}
