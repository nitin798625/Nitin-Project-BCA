import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import api from '../../services/api';

const StudentLayout = () => {
  const [user, setUser] = useState(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/users/profile');
        setUser(res.data.user);
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };
    fetchUser();
  }, []);

  const getLinkClass = (path) => {
    return location.pathname.startsWith(path) ? 'nav-item active' : 'nav-item';
  };

  return (
    <div className={`student-layout ${isSidebarExpanded ? 'sidebar-expanded' : ''}`}>
      <aside className="student-sidebar">
        <div className="sidebar-toggle" onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}>
          {user && <img src={`http://localhost:5000/${user.profilePicture.replace(/\\/g, '/')}`} alt="Profile" className="profile-avatar-small" />}
        </div>
        <div className="sidebar-content">
            <div className="sidebar-header">
                <div className="admin-brand">
                    <span className="brand-icon">🚀</span>
                    <span>Exam Portal</span>
                </div>
            </div>
            {user && (
            <div className="sidebar-user">
                <img src={`http://localhost:5000/${user.profilePicture.replace(/\\/g, '/')}`} alt="Profile" className="profile-avatar-large" />
                <h4 className="sidebar-user-name">{user.name}</h4>
                <p className="sidebar-user-email">{user.email}</p>
            </div>
            )}
            <nav className="sidebar-nav">
            <Link to="/student/dashboard" className={getLinkClass('/student/dashboard')}>
                <span className="nav-icon">🏠</span>
                <span className="nav-text">Dashboard</span>
            </Link>
            <Link to="/student/exams" className={getLinkClass('/student/exams')}>
                <span className="nav-icon">📝</span>
                <span className="nav-text">Exams</span>
            </Link>
            <Link to="/student/profile" className={getLinkClass('/student/profile')}>
                <span className="nav-icon">👤</span>
                <span className="nav-text">Profile & Results</span>
            </Link>
            <Link to="/student/performance" className={getLinkClass('/student/performance')}>
                <span className="nav-icon">📈</span>
                <span className="nav-text">Performance</span>
            </Link>
            <Link to="/student/help" className={getLinkClass('/student/help')}>
                <span className="nav-icon">❓</span>
                <span className="nav-text">Help & Feedback</span>
            </Link>
            </nav>
            <div className="sidebar-footer">
                <Link to="/login" className="nav-item">
                    <span className="nav-icon">🚪</span>
                    <span className="nav-text">Logout</span>
                </Link>
            </div>
        </div>
      </aside>
      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
};

export default StudentLayout;
