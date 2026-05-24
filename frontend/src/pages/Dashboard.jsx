import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaKey, FaUniversity, FaImage, FaVideo, FaMusic, FaFileAlt } from 'react-icons/fa';

function Dashboard() {
  const { user } = useSelector(state => state.auth);

  const lockers = [
    { title: 'Password Locker', icon: <FaKey />, link: '/locker/password', color: '#E74C3C' },
    { title: 'Bank Information', icon: <FaUniversity />, link: '/locker/bank', color: '#F39C12' },
    { title: 'Image Vault', icon: <FaImage />, link: '/locker/images', color: '#9B59B6' },
    { title: 'Video Locker', icon: <FaVideo />, link: '/locker/videos', color: '#2980B9' },
    { title: 'Music locker', icon: <FaMusic />, link: '/locker/music', color: '#16A085' },
    { title: 'Documents', icon: <FaFileAlt />, link: '/locker/documents', color: '#34495E' },
  ];

  return (
    <div className="dashboard-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-primary">Your Digital Lockers</h2>
        <span className="badge bg-light text-dark rounded-pill py-2 px-3 border shadow-sm">
          Welcome back, {user?.name}
        </span>
      </div>
      
      <p className="text-muted mb-4 lead">
        Select a secure locker below to manage your highly confidential information.
      </p>

      <div className="row g-4">
        {lockers.map((locker, index) => (
          <div className="col-md-6 col-lg-4" key={index}>
            <Link to={locker.link} className="locker-card text-center" style={{ borderTopColor: locker.color }}>
              <div className="locker-icon mb-3" style={{ color: locker.color }}>
                {locker.icon}
              </div>
              <h5 className="fw-bold mb-0">{locker.title}</h5>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
