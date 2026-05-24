import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaSignInAlt, FaLock, FaEnvelope } from 'react-icons/fa';
import api from '../services/api';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setFormError("Both fields are required");
      return;
    }

    dispatch(loginStart());
    try {
      const { data } = await api.post('/api/auth.php?action=login', formData);
      if (data.success) {
        dispatch(loginSuccess(data.user));
        navigate('/dashboard');
      }
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed'));
    }
  };

  return (
    <div className="auth-wrapper row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <div className="glass-card">
          <div className="text-center mb-4">
            <div className="bg-primary text-white d-inline-flex p-3 rounded-circle mb-3 shadow">
              <FaSignInAlt size={32} />
            </div>
            <h3 className="fw-bold">Secure Login</h3>
            <p className="text-muted small">Access your highly confidential locker portal.</p>
          </div>

          {location.state?.message && <div className="alert alert-success">{location.state.message}</div>}
          {(error || formError) && <div className="alert alert-danger">{error || formError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label text-muted fw-bold small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaEnvelope /></span>
                <input 
                  type="email" name="email" className="form-control border-start-0"
                  value={formData.email} onChange={handleChange} 
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label text-muted fw-bold small">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaLock /></span>
                <input 
                  type="password" name="password" className="form-control border-start-0"
                  value={formData.password} onChange={handleChange} 
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 py-2 rounded-3 fw-bold shadow-sm" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
            
            <p className="text-center text-muted small mt-4">
              Don't have an account? <Link to="/register" className="text-secondary fw-bold text-decoration-none">Sign up</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
