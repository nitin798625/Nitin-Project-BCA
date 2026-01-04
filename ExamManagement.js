import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleDelete = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam? This will delete all associated questions and results.')) {
      try {
        await api.delete(`/exams/${examId}`);
        setExams(exams.filter(exam => exam._id !== examId));
      } catch (error) {
        console.error('Error deleting exam:', error);
        alert('Failed to delete exam. Please try again.');
      }
    }
  };

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await api.get('/exams');
        setExams(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching exams:', error);
        setLoading(false);
      }
    };

    fetchExams();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="futuristic-admin-panel">
      <div className="exam-management-container">
        <div className="exam-management-header">
          <h2 className="page-title">Exam Management</h2>
          <Link to="/admin/create-exam" className="btn btn-primary">
            <span className="icon">📄</span>
            Create New Exam
          </Link>
        </div>
        <div className="exam-list">
          {exams.length === 0 ? (
            <p>No exams found.</p>
          ) : (
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Exam Name</th>
                  <th>Category</th>
                  <th>Duration (Mins)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam._id}>
                    <td>{exam.name}</td>
                    <td>{exam.category}</td>
                    <td>{exam.duration}</td>
                    <td className="action-buttons">
                      <Link to={`/admin/exam/${exam._id}/edit`} className="btn btn-secondary">
                        <span className="icon">✏️</span>
                        Edit
                      </Link>
                      <button className="btn btn-danger" onClick={() => handleDelete(exam._id)}>
                        <span className="icon">🗑️</span>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamManagement;
