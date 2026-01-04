import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleDelete = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This will delete all their results.')) {
      try {
        await api.delete(`/users/${studentId}`);
        setStudents(students.filter(student => student._id !== studentId));
      } catch (error) {
        console.error('Error deleting student:', error);
        alert('Failed to delete student. Please try again.');
      }
    }
  };

  const handleViewProfile = (studentId) => {
    alert(`Viewing profile for student ${studentId}`);
    // Implement navigation to student profile page
  };

  const handleEditStudent = (studentId) => {
    alert(`Editing student ${studentId}`);
    // Implement navigation to edit student page
  };

  const handleAddStudent = () => {
    alert('Adding a new student');
    // Implement navigation to add student page
  };

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/users');
        setStudents(response.data.filter(user => user.role === 'student'));
        setLoading(false);
      } catch (error) {
        console.error('Error fetching students:', error);
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="futuristic-admin-panel">
      <div className="student-management-container">
        <div className="student-management-header">
          <h2 className="page-title">Student Management</h2>
          <button className="btn btn-primary" onClick={handleAddStudent}>
            <span className="icon">➕</span>
            Add Student
          </button>
        </div>
        <div className="student-list">
          <table className="student-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td className="action-buttons">
                    <button className="btn btn-secondary" onClick={() => handleViewProfile(student._id)}>
                      <span className="icon">✏️</span>
                      View Profile
                    </button>
                    <button className="btn btn-primary" onClick={() => handleEditStudent(student._id)}>
                      <span className="icon">✏️</span>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(student._id)}>
                      <span className="icon">🗑️</span>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentManagement;
