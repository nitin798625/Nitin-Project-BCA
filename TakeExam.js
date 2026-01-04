import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Countdown from 'react-countdown';
import api from '../../services/api';

const TakeExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeStarted] = useState(Date.now());

  useEffect(() => {
    fetchExamData();
  }, [id]);

  const fetchExamData = async () => {
    try {
      const [examRes, questionsRes] = await Promise.all([
        api.get(`/exams/${id}`),
        api.get(`/exams/${id}/questions`)
      ]);
      
      setExam(examRes.data);
      setQuestions(questionsRes.data);
      
      // Initialize responses
      const initialResponses = {};
      questionsRes.data.forEach(question => {
        initialResponses[question._id] = null;
      });
      setResponses(initialResponses);
    } catch (err) {
      console.error('Error fetching exam data:', err);
      alert('Error loading exam. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, optionIndex) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return; // Prevent multiple submissions

    if (window.confirm('Are you sure you want to submit your exam? You cannot change your answers after submission.')) {
      setSubmitting(true);
      
      try {
        const timeTaken = Math.floor((Date.now() - timeStarted) / 1000);
        
        const submissionData = {
          responses: Object.entries(responses).map(([questionId, selectedOption]) => ({
            questionId: questionId,
            selectedOption: selectedOption !== null ? selectedOption : -1
          })),
          timeTaken: timeTaken
        };

        const response = await api.post(`/exams/${id}/submit`, submissionData);
        
        alert('✅ Exam submitted successfully! Redirecting to results...');
        
        navigate(`/student/result/${response.data._id}`);
        
      } catch (error) {
        console.error('Error submitting exam:', error);
        const errorMessage = error.response?.data?.message || 'Failed to submit exam. Please try again.';
        alert(`Submission Error: ${errorMessage}`);
        setSubmitting(false); // Also set submitting to false on error
      }
    }
  };

  // Auto-submit when time is up
  const handleTimeUp = () => {
    alert('Time is up! Submitting your exam automatically...');
    handleSubmit();
  };

  const countdownRenderer = ({ hours, minutes, seconds, completed }) => {
    if (completed) {
      return <span style={{ color: '#dc3545', fontWeight: 'bold' }}>Time's up! Submitting...</span>;
    } else {
      return (
        <span style={{ 
          color: minutes < 5 ? '#dc3545' : minutes < 10 ? '#ffc107' : '#28a745',
          fontWeight: 'bold',
          fontSize: '1.2rem'
        }}>
          ⏱️ {hours}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </span>
      );
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading exam...</p>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="dashboard">
        <div className="error-message">Exam not found or you don't have access to this exam.</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="dashboard">
        <div className="error-message">No questions available for this exam.</div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const answeredCount = Object.values(responses).filter(r => r !== null && r !== -1).length;

  return (
    <div className="take-exam-container">
      {/* Exam Header */}
      <div className="exam-header">
        <div className="exam-info">
          <h1>{exam.title}</h1>
          <p>Total Questions: {questions.length} | Duration: {exam.duration} minutes</p>
          <p>Answered: {answeredCount}/{questions.length}</p>
        </div>
        <div className="exam-timer">
          <Countdown 
            date={Date.now() + (exam.duration * 60 * 1000)} 
            renderer={countdownRenderer}
            onComplete={handleTimeUp}
          />
        </div>
      </div>

      <div className="exam-content">
        {/* Question Navigation */}
        <div className="question-navigation">
          <div className="progress-info">
            <span>Progress: {answeredCount}/{questions.length} answered</span>
            <span>Question {currentQuestion + 1} of {questions.length}</span>
          </div>
          
          <div className="question-dots">
            {questions.map((_, index) => (
              <button
                key={index}
                className={`dot ${index === currentQuestion ? 'active' : ''} ${
                  responses[questions[index]._id] !== null ? 'answered' : 'unanswered'
                }`}
                onClick={() => setCurrentQuestion(index)}
                title={`Question ${index + 1}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Current Question */}
        {currentQ && (
          <div className="question-area">
            <div className="question-card">
              <div className="question-header">
                <h3>Question {currentQuestion + 1}</h3>
                <span className="question-marks">Marks: {currentQ.marks}</span>
              </div>
              
              <p className="question-text">{currentQ.questionText}</p>
              
              <div className="options-area">
                {currentQ.options.map((option, optIndex) => (
                  <div 
                    key={optIndex} 
                    className={`option ${responses[currentQ._id] === optIndex ? 'selected' : ''}`}
                    onClick={() => handleOptionSelect(currentQ._id, optIndex)}
                  >
                    <div className="option-number">{String.fromCharCode(65 + optIndex)}</div>
                    <div className="option-text">{option}</div>
                    {responses[currentQ._id] === optIndex && (
                      <div className="option-check">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="question-navigation-buttons">
              <button 
                onClick={handlePrevQuestion} 
                disabled={currentQuestion === 0}
                className="btn btn-secondary"
              >
                ← Previous
              </button>
              
              <div className="navigation-center">
                <button 
                  onClick={() => setResponses(prev => ({ ...prev, [currentQ._id]: null }))}
                  className="btn btn-warning"
                  disabled={responses[currentQ._id] === null}
                >
                  Clear Answer
                </button>
                
                {currentQuestion === questions.length - 1 ? (
                  <button 
                    onClick={handleSubmit} 
                    disabled={submitting}
                    className="btn btn-danger"
                  >
                    {submitting ? (
                      <>
                        <div className="spinner-small"></div>
                        Submitting...
                      </>
                    ) : (
                      'Submit Exam'
                    )}
                  </button>
                ) : (
                  <button 
                    onClick={handleNextQuestion} 
                    className="btn btn-primary"
                  >
                    Next Question →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Exam Summary */}
        <div className="exam-summary">
          <h4>Exam Summary</h4>
          <div className="summary-stats">
            <div className="stat answered">
              <span className="stat-number">{answeredCount}</span>
              <span className="stat-label">Answered</span>
            </div>
            <div className="stat unanswered">
              <span className="stat-number">{questions.length - answeredCount}</span>
              <span className="stat-label">Remaining</span>
            </div>
            <div className="stat total">
              <span className="stat-number">{questions.length}</span>
              <span className="stat-label">Total</span>
            </div>
          </div>
          

        </div>
      </div>
    </div>
  );
};

export default TakeExam;