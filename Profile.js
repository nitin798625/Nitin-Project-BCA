import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', dateOfBirth: '' });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      setProfile(res.data);
      setFormData({ name: res.data.user.name, email: res.data.user.email, phone: res.data.user.phone || '', dateOfBirth: res.data.user.dateOfBirth ? new Date(res.data.user.dateOfBirth).toISOString().split('T')[0] : '' });
      setPreview(res.data.user.profilePicture);
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const updatedProfile = new FormData();
    updatedProfile.append('name', formData.name);
    updatedProfile.append('email', formData.email);
    updatedProfile.append('phone', formData.phone);
    updatedProfile.append('dateOfBirth', formData.dateOfBirth);
    if (profilePicture) {
      updatedProfile.append('profilePicture', profilePicture);
    }

    try {
      const res = await api.put('/users/profile', updatedProfile, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('API Response:', res.data);
      setProfile(res.data);
      // Update the preview with the new image path from the server
      setPreview(res.data.user.profilePicture);
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating profile:', err);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!profile || !profile.user) {
    return (
      <div className="dashboard">
        <div className="exam-card" style={{ textAlign: 'center', padding: '40px' }}>
          <h3>Could not load profile</h3>
          <p>Please try again later.</p>
        </div>
      </div>
    );
  }

  const { user, results } = profile;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>{user.name}'s Profile</h1>
          <p>{user.email}</p>
        </div>
        <button onClick={() => setIsEditing(!isEditing)} className="btn btn-primary">
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      import Card from './Card';
import './Card.css';
.
.
.
      {isEditing ? (
        <Card>
          <form onSubmit={handleProfileUpdate}>
            <div className="form-group">
              <label>Profile Picture</label>
              <input type="file" onChange={handleFileChange} />
              {preview && <img src={preview.startsWith('data:') ? preview : `http://localhost:5000/${preview.replace(/\\/g, "/")}`} alt="Preview" style={{ width: '100px', height: '100px', borderRadius: '50%', marginTop: '10px' }} />}
            </div>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-success">Save Changes</button>
          </form>
        </Card>
      ) : (
        <Card>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <img src={`http://localhost:5000/${user.profilePicture.replace(/\\/g, "/")}`} alt="Profile" style={{ width: '150px', height: '150px', borderRadius: '50%' }} />
          </div>
          <div className="profile-details">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Phone:</strong> {user.phone || 'N/A'}</p>
            <p><strong>Date of Birth:</strong> {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
          </div>
        </Card>
      )}

      <h2>Exam History</h2>
      {results.length === 0 ? (
        <div className="exam-card" style={{ textAlign: 'center', padding: '40px' }}>
          <h3>No exams taken yet</h3>
        </div>
      ) : (
        <div className="results-list">
          {results.map((result) => (
            <Link to={`/student/result/${result._id}`} key={result._id} className="result-card-link">
              <Card>
                <div className="result-header">
                  <h3>{result.examId.name}</h3>
                  <span className={`score-badge ${result.score >= result.examId.passingMarks ? 'pass' : 'fail'}`}>
                    {result.score} / {result.examId.totalMarks}
                  </span>
                </div>
                <div className="result-details">
                  <div className="detail-item"><strong>Status:</strong> {result.score >= result.examId.passingMarks ? 'Passed' : 'Failed'}</div>
                  <div className="detail-item"><strong>Time Taken:</strong> {Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s</div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;