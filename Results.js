import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';

const ProgressBar = ({ percentage }) => {
  return (
    <div className="progress-bar-container">
      <div className="progress-bar" style={{ width: `${percentage}%` }}>
        {percentage}%
      </div>
    </div>
  );
};

const Results = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/results/${id}`);
      setResult(res.data.result);
      setQuestions(res.data.questions);

    } catch (err) {
      console.error('Error fetching result:', err);
    } finally {
      setLoading(false);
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

  if (!result) {
    return (
      <div className="dashboard">
        <div className="error-message">Result not found</div>
      </div>
    );
  }

  const percentage = ((result.score / result.totalMarks) * 100).toFixed(1);
  const isPassed = result.score >= result.examId.passingMarks;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Exam Results 📊</h1>
          <p>Detailed performance analysis</p>
        </div>
        <Link to="/student/dashboard" className="btn btn-primary">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="result-summary">
        <div className="summary-card">
          <h3>{result.examId.name}</h3>
          <div className="score-display">
            <ProgressBar percentage={percentage} />
            <div className="score-text">
              {result.score}/{result.totalMarks}
            </div>
          </div>
          <div className={`result-status ${isPassed ? 'passed' : 'failed'}`}>
            {isPassed ? '🎉 Congratulations! You passed!' : '💪 Keep practicing!'}
          </div>
          <div className="result-details-grid">
            <div className="detail-item">
              <span className="label">🕒 Time Taken:</span>
              <span className="value">
                {Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s
              </span>
            </div>
            <div className="detail-item">
              <span className="label">📅 Submitted:</span>
              <span className="value">
                {new Date(result.submittedAt).toLocaleString()}
              </span>
            </div>
            <div className="detail-item">
              <span className="label">🎯 Passing Marks:</span>
              <span className="value">{result.examId.passingMarks}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="detailed-results">
        <h2 className="review-heading">Question-wise Analysis</h2>
        <div className="questions-review">
          {result.responses.map((response, index) => {
            const question = questions.find(q => q._id === response.questionId);
            return (
              <QuestionReview
                key={index}
                response={response}
                question={question}
                questionNumber={index + 1}
              />
            )
          })}
        </div>
      </div>
    </div>
  );
};

const QuestionReview = ({ response, question, questionNumber }) => {

  if (!question) {
    return <div>Loading question...</div>;
  }

  return (
    <div className={`question-review ${response.isCorrect ? 'correct' : 'incorrect'}`}>
      <div className="question-header">
        <span>Q{questionNumber}: {question.questionText}</span>
        <span className={`status ${response.isCorrect ? 'correct' : 'incorrect'}`}>
          {response.isCorrect ? '✅ Correct' : '❌ Incorrect'}
        </span>
      </div>
      <div className="options-review">
        {question.options.map((option, index) => (
          <div
            key={index}
            className={`option ${index === response.selectedOption ? 'selected' : ''} ${index === question.correctAnswer ? 'correct-answer' : ''}`}>
            {option}
            {index === question.correctAnswer && <span className="correct-indicator"> ✓ Correct</span>}
            {index === response.selectedOption && !response.isCorrect && <span className="incorrect-indicator"> ✗ Your answer</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Results;