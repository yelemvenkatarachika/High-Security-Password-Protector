import { Link } from 'react-router-dom';
import { FaShieldAlt, FaGlobe, FaNetworkWired, FaServer } from 'react-icons/fa';

function Home() {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="jumbotron bg-white p-5 rounded-4 shadow-sm mb-5 text-center border-top border-4 border-primary">
        <FaShieldAlt size={64} className="text-secondary mb-3" />
        <h1 className="display-4 fw-bold">Welcome to HCSS</h1>
        <p className="lead text-muted">
          Highly Confidential Security System - Your secure digital locker.
        </p>
        <hr className="my-4" />
        <p>Safely store your passwords, bank details, and confidential media files.</p>
        <Link className="btn btn-primary btn-lg rounded-pill px-5 mt-3 shadow" to="/register">
          Get Started
        </Link>
      </div>

      {/* Module 1 Concept Section as requested in syllabus */}
      <div className="row g-4 mb-5">
        <h2 className="text-center w-100 fw-bold mb-4">Web Application Architecture</h2>
        
        <div className="col-md-4">
          <div className="info-section h-100 text-center">
            <FaGlobe size={40} className="text-primary mb-3" />
            <h4 className="fw-bold">WWW & Internet</h4>
            <p className="text-muted">
              The World Wide Web (WWW) is an information system built on top of the Internet. The Internet is a global network of interconnected computers, whereas WWW is the collection of web pages accessed via the internet using HTTP.
            </p>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="info-section h-100 text-center">
            <FaNetworkWired size={40} className="text-secondary mb-3" />
            <h4 className="fw-bold">Intranet</h4>
            <p className="text-muted">
              An Intranet is a private network contained within an enterprise or organization. Unlike the open internet, it securely shares company information and computing resources exclusively among employees.
            </p>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="info-section h-100 text-center">
            <FaServer size={40} className="text-success mb-3" />
            <h4 className="fw-bold">Client-Server Model</h4>
            <p className="text-muted">
              In a client-server architecture, clients (like your web browser) request resources, and servers (like our backend) process those requests and return data. This app uses dynamic pages powered by React and a PHP Server!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
