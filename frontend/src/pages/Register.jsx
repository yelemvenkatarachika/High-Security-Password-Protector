import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserPlus, FaLock, FaEnvelope, FaUser } from 'react-icons/fa';
import api from '../services/api';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Module 3: JS Form Validation with Regex
  const validateForm = () => {
    let newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Strong Password Regex: Minimum 8 char, at least 1 uppercase, 1 lowercase, 1 number, and 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!formData.name.trim()) newErrors.name = "Name is required";
    
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email architecture";
    }

    if (!passwordRegex.test(formData.password)) {
      newErrors.password = "Password must be at least 8 chars, contain an uppercase, lowercase, number and special char (@$!%*?&)";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Live validation
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { data } = await api.post('/api/auth.php?action=register', {
        name: formData.name,
        email: formData.email,
        password: formData.password
      });

      if (data.success) {
        navigate('/login', { state: { message: 'Registration successful! Please login.' } });
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Server error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <div className="glass-card">
          <div className="text-center mb-4">
            <div className="bg-primary text-white d-inline-flex p-3 rounded-circle mb-3 shadow">
              <FaUserPlus size={32} />
            </div>
            <h3 className="fw-bold">Create an Account</h3>
            <p className="text-muted small">Join HCSS to secure your digital life.</p>
          </div>

          {submitError && <div className="alert alert-danger">{submitError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label text-muted fw-bold small">Full Name</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaUser /></span>
                <input 
                  type="text" name="name" className={`form-control border-start-0 ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name} onChange={handleChange} placeholder="John Doe" 
                />
              </div>
              {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label text-muted fw-bold small">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaEnvelope /></span>
                <input 
                  type="email" name="email" className={`form-control border-start-0 ${errors.email ? 'is-invalid' : ''}`}
                  value={formData.email} onChange={handleChange} placeholder="name@example.com" 
                />
              </div>
              {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label text-muted fw-bold small">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaLock /></span>
                <input 
                  type="password" name="password" className={`form-control border-start-0 ${errors.password ? 'is-invalid' : ''}`}
                  value={formData.password} onChange={handleChange} placeholder="Strong password" 
                />
              </div>
              {errors.password && <div className="text-danger small mt-1">{errors.password}</div>}
            </div>

            <div className="mb-4">
              <label className="form-label text-muted fw-bold small">Confirm Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light text-muted border-end-0"><FaLock /></span>
                <input 
                  type="password" name="confirmPassword" className={`form-control border-start-0 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                  value={formData.confirmPassword} onChange={handleChange} placeholder="Repeat password" 
                />
              </div>
              {errors.confirmPassword && <div className="text-danger small mt-1">{errors.confirmPassword}</div>}
            </div>

            <button type="submit" className="btn btn-secondary w-100 py-2 rounded-3 fw-bold shadow-sm" disabled={loading}>
              {loading ? 'Processing...' : 'Register as HCSS User'}
            </button>
            
            <p className="text-center text-muted small mt-4">
              Already have an account? <Link to="/login" className="text-primary fw-bold text-decoration-none">Login here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
