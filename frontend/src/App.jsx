import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PasswordLocker from './pages/PasswordLocker';
import BankLocker from './pages/BankLocker';
import MediaLocker from './pages/MediaLocker';
import AdminPanel from './pages/AdminPanel';
import api from './services/api';
import { loginSuccess, logout } from './redux/authSlice';

// A simple PrivateRoute component
const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (requireAdmin && user?.role !== 'admin') return <Navigate to="/dashboard" />;
  
  return children;
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    // Check if user session is still alive on backend
    const checkSession = async () => {
      try {
        const { data } = await api.get('/api/auth.php?action=me');
        if (data.success) {
          dispatch(loginSuccess(data.user));
        }
      } catch (err) {
        dispatch(logout());
      }
    };
    
    // Only verify if we think we are logged in (via localStorage)
    if (localStorage.getItem('user_id')) {
      checkSession();
    }
  }, [dispatch]);

  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="container my-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/locker/password" element={<PrivateRoute><PasswordLocker /></PrivateRoute>} />
            <Route path="/locker/bank" element={<PrivateRoute><BankLocker /></PrivateRoute>} />
            
            {/* Media Locker Routes */}
            <Route path="/locker/images" element={<PrivateRoute><MediaLocker category="images" title="Image Locker" /></PrivateRoute>} />
            <Route path="/locker/videos" element={<PrivateRoute><MediaLocker category="videos" title="Video Locker" /></PrivateRoute>} />
            <Route path="/locker/music" element={<PrivateRoute><MediaLocker category="music" title="Music Locker" /></PrivateRoute>} />
            <Route path="/locker/documents" element={<PrivateRoute><MediaLocker category="documents" title="Document Locker" /></PrivateRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<PrivateRoute requireAdmin={true}><AdminPanel /></PrivateRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
