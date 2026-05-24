import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FaKey, FaPlus, FaTrash } from 'react-icons/fa';
import api from '../services/api';
import { fetchStart, fetchSuccess, fetchFailure, addItem, removeItem } from '../redux/lockerSlice';

function PasswordLocker() {
  const [formData, setFormData] = useState({ website: '', username: '', password: '', notes: '' });
  const [showForm, setShowForm] = useState(false);
  
  const dispatch = useDispatch();
  const { passwords, loading } = useSelector(state => state.locker);

  useEffect(() => {
    fetchPasswords();
  }, []);

  const fetchPasswords = async () => {
    dispatch(fetchStart());
    try {
      const { data } = await api.get('/api/locker.php?type=passwords&action=get');
      dispatch(fetchSuccess({ type: 'passwords', data: data.data }));
    } catch (err) {
      dispatch(fetchFailure(err.message));
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.website || !formData.username || !formData.password) return alert("Required fields missing");

    try {
      await api.post('/api/locker.php?type=passwords&action=add', formData);
      setFormData({ website: '', username: '', password: '', notes: '' });
      setShowForm(false);
      fetchPasswords(); // Reload data via AJAX
    } catch (err) {
      alert("Failed to save password");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    try {
      await api.get(`/api/locker.php?type=passwords&action=delete&id=${id}`);
      dispatch(removeItem({ type: 'passwords', id }));
    } catch (err) {
      alert("Deletion failed");
    }
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
        <h2 className="fw-bold text-danger"><FaKey className="me-2"/> Password Locker</h2>
        <button className="btn btn-outline-danger shadow-sm rounded-pill px-4" onClick={() => setShowForm(!showForm)}>
          <FaPlus className="me-1"/> {showForm ? 'Cancel' : 'Add New'}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4 border-danger">
          <div className="card-body bg-light rounded">
            <h5 className="mb-3 text-danger fw-bold">Secure New Credential</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Website / App Name</label>
                  <input type="text" name="website" className="form-control" value={formData.website} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Username / Email</label>
                  <input type="text" name="username" className="form-control" value={formData.username} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Password</label>
                  <input type="text" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Notes (Optional)</label>
                  <input type="text" name="notes" className="form-control" value={formData.notes} onChange={handleChange} />
                </div>
              </div>
              <button type="submit" className="btn btn-danger mt-3 px-4 shadow-sm">Save Securely</button>
            </form>
          </div>
        </div>
      )}

      {loading ? <p className="text-center my-5">Decrypting secure locker...</p> : (
        <div className="table-responsive bg-white rounded-3 shadow-sm border">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Website</th>
                <th>Username</th>
                <th>Password</th>
                <th>Notes</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {passwords.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-muted">No passwords stored yet.</td></tr>
              ) : (
                passwords.map(p => (
                  <tr key={p.id}>
                    <td className="fw-bold">{p.website}</td>
                    <td>{p.username}</td>
                    <td>
                      <div className="input-group input-group-sm w-75">
                         <input type="password" value={p.password} readOnly className="form-control bg-white" />
                      </div>
                    </td>
                    <td><span className="text-muted small">{p.notes}</span></td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-light text-danger" onClick={() => handleDelete(p.id)}>
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PasswordLocker;
