import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExamsAndResults = async () => {
      try {
        const [examsRes, resultsRes] = await Promise.all([
          api.get('/exams'),
          api.get('/results'),
        ]);

        const allExams = examsRes.data;
        const completedExamIds = new Set(resultsRes.data.map(result => result.examId._id));

        const pendingExams = allExams.filter(exam => !completedExamIds.has(exam._id));
        
        setExams(pendingExams);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchExamsAndResults();
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Available Exams</h1>
          <p>Choose an exam to test your knowledge</p>
        </div>
      </div>

      {exams.length === 0 ? (
        <div className="exam-card" style={{ textAlign: 'center', padding: '40px' }}>
          <h3>No new exams available at the moment</h3>
          <p>You have completed all available exams. Please check back later.</p>
        </div>
      ) : (
        <div className="exam-cards">
          {exams.map((exam) => (
            <div key={exam._id} className="exam-card">
              <h3>{exam.name}</h3>
              <p>{exam.description || 'No description provided'}</p>
              <div className="exam-details">
                <span><strong>Category:</strong> {exam.category}</span>
                <span>⏱️ {exam.duration} minutes</span>
                <span>📊 {exam.totalMarks} marks</span>
                <span>{exam.negativeMarking ? '⚠️ Negative Marking' : '✅ No Negative Marking'}</span>
              </div>
              <div className="exam-actions">
                <Link to={`/student/exam/${exam._id}`} className="btn btn-primary">
                  Take Exam
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExamList;
