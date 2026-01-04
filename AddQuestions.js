import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';

const AddQuestions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    fetchExamData();
  }, [examId]);

  const fetchExamData = async () => {
    try {
      const [examRes, questionsRes] = await Promise.all([
        api.get(`/exams/${examId}`),
        api.get(`/questions/${examId}`)
      ]);
      setExam(examRes.data);
      setQuestions(questionsRes.data);
    } catch (err) {
      console.error('Error fetching exam data:', err);
    } finally {
      setLoading(false);
    }
  };

  const QuestionForm = ({ question, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      questionText: question?.questionText || '',
      options: question?.options || ['', '', '', ''],
      correctAnswer: question?.correctAnswer || 0,
      marks: question?.marks || 1
    });

    const handleOptionChange = (index, value) => {
      const newOptions = [...formData.options];
      newOptions[index] = value;
      setFormData({ ...formData, options: newOptions });
    };

    const addOption = () => {
      setFormData({
        ...formData,
        options: [...formData.options, '']
      });
    };

    const removeOption = (index) => {
      const newOptions = formData.options.filter((_, i) => i !== index);
      const newCorrectAnswer = formData.correctAnswer >= index ? Math.max(0, formData.correctAnswer - 1) : formData.correctAnswer;
      setFormData({
        ...formData,
        options: newOptions,
        correctAnswer: newCorrectAnswer
      });
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      // Validate form
      if (!formData.questionText.trim()) {
        alert('Please enter question text');
        return;
      }
      
      if (formData.options.some(opt => !opt.trim())) {
        alert('Please fill all options');
        return;
      }
      
      if (formData.options.length < 2) {
        alert('Please add at least 2 options');
        return;
      }

      try {
        const questionData = {
          examId: examId,
          questionText: formData.questionText,
          options: formData.options,
          correctAnswer: parseInt(formData.correctAnswer),
          marks: parseInt(formData.marks)
        };

        if (question) {
          // Update existing question
          await api.put(`/questions/${question._id}`, questionData);
        } else {
          // Add new question
          await api.post('/questions', questionData);
        }

        onSave();
        setShowAddForm(false);
        setEditingQuestion(null);
        fetchExamData();
      } catch (err) {
        console.error('Error saving question:', err);
        alert('Error saving question. Please try again.');
      }
    };

    return (
      <div className="question-form-overlay">
        <div className="question-form">
          <h3>{question ? 'Edit Question' : 'Add New Question'}</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Question Text *</label>
              <textarea
                value={formData.questionText}
                onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
                placeholder="Enter your question here..."
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label>Options *</label>
              {formData.options.map((option, index) => (
                <div key={index} className="option-input-group">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    required
                  />
                  <div className="option-actions">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={formData.correctAnswer === index}
                      onChange={() => setFormData({ ...formData, correctAnswer: index })}
                    />
                    <span>Correct</span>
                    {formData.options.length > 2 && (
                      <button type="button" onClick={() => removeOption(index)} className="btn-danger">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
              
              <button type="button" onClick={addOption} className="btn-secondary">
                + Add Option
              </button>
            </div>

            <div className="form-group">
              <label>Marks *</label>
              <input
                type="number"
                value={formData.marks}
                onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
                min="1"
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {question ? 'Update Question' : 'Add Question'}
              </button>
              <button type="button" onClick={onCancel} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const deleteQuestion = async (questionId) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await api.delete(`/questions/${questionId}`);
        fetchExamData();
      } catch (err) {
        console.error('Error deleting question:', err);
        alert('Error deleting question. Please try again.');
      }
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

  if (!exam) {
    return (
      <div className="dashboard">
        <div className="error-message">Exam not found</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Manage Questions 📝</h1>
          <p>{exam.title} - Total Marks: {exam.totalMarks}</p>
          <p>Questions: {questions.length} | Total Marks Allocated: {questions.reduce((sum, q) => sum + q.marks, 0)}</p>
        </div>
        <div>
          <Link to="/admin/dashboard" className="btn btn-secondary">
            ← Back to Dashboard
          </Link>
          <button 
            onClick={() => setShowAddForm(true)} 
            className="btn btn-primary"
            style={{ marginLeft: '10px' }}
          >
            + Add Question
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="questions-management">
        {questions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❓</div>
            <h3>No questions added yet</h3>
            <p>Start by adding the first question to your exam.</p>
            <button onClick={() => setShowAddForm(true)} className="btn btn-primary">
              Add First Question
            </button>
          </div>
        ) : (
          <div className="questions-list">
            {questions.map((question, index) => (
              <div key={question._id} className="question-card">
                <div className="question-header">
                  <div>
                    <h4>Q{index + 1}: {question.questionText}</h4>
                    <div className="question-meta">
                      <span>Marks: {question.marks}</span>
                      <span>Correct Answer: Option {question.correctAnswer + 1}</span>
                    </div>
                  </div>
                  <div className="question-actions">
                    <button 
                      onClick={() => setEditingQuestion(question)}
                      className="btn btn-secondary"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => deleteQuestion(question._id)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="options-list">
                  {question.options.map((option, optIndex) => (
                    <div 
                      key={optIndex} 
                      className={`option ${optIndex === question.correctAnswer ? 'correct' : ''}`}
                    >
                      {optIndex + 1}. {option}
                      {optIndex === question.correctAnswer && <span className="correct-badge">Correct</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Question Form */}
      {(showAddForm || editingQuestion) && (
        <QuestionForm
          question={editingQuestion}
          onSave={fetchExamData}
          onCancel={() => {
            setShowAddForm(false);
            setEditingQuestion(null);
          }}
        />
      )}
    </div>
  );
};

export default AddQuestions;