import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';

const CreateExam = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 60,
    totalMarks: 100,
    passingMarks: 40,
    negativeMarking: false,
    negativeMarkingValue: 0.25,
    category: '',
    isActive: true
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});

  const steps = [
    { number: 1, title: 'Basic Info', icon: '📝' },
    { number: 2, title: 'Exam Settings', icon: '⚙️' },
    { number: 3, title: 'Review & Create', icon: '👁️' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const inputValue = type === 'checkbox' ? checked : value;
    setFormData(prev => ({
      ...prev,
      [name]: inputValue
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.title.trim()) {
        newErrors.title = 'Exam title is required';
      }
      if (!formData.category.trim()) {
        newErrors.category = 'Exam category is required';
      }
      if (!formData.duration || formData.duration < 1) {
        newErrors.duration = 'Duration must be at least 1 minute';
      }
      if (!formData.totalMarks || formData.totalMarks < 1) {
        newErrors.totalMarks = 'Total marks must be at least 1';
      }
    }

    if (step === 2) {
      if (formData.passingMarks > formData.totalMarks) {
        newErrors.passingMarks = 'Passing marks cannot exceed total marks';
      }
      if (formData.negativeMarking && (!formData.negativeMarkingValue || formData.negativeMarkingValue < 0)) {
        newErrors.negativeMarkingValue = 'Negative marking value must be positive';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // FIXED: Proper form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(3)) {
      alert('Please fix all errors before submitting.');
      return;
    }

    setLoading(true);
    try {
      const examData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        duration: parseInt(formData.duration),
        totalMarks: parseInt(formData.totalMarks),
        passingMarks: parseInt(formData.passingMarks),
        negativeMarking: formData.negativeMarking,
        negativeMarkingValue: formData.negativeMarking ? parseFloat(formData.negativeMarkingValue) : 0,
        category: formData.category.trim(),
        isActive: formData.isActive
      };

      console.log('Submitting exam data:', examData);

      const response = await api.post('/exams/create', examData);
      
      console.log('Exam created successfully:', response.data);
      
      alert('🎉 Exam created successfully! Redirecting to questions page...');
      
      // Redirect to add questions page
      navigate(`/admin/exam/${response.data._id}/questions`);
      
    } catch (error) {
      // The "Access denied. Insufficient permissions." error occurs when the logged-in user is not an admin.
      // To fix this, ensure you are logged in with an account that has the 'admin' role.
      console.error('Error creating exam:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create exam. Please try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const StepIndicator = () => (
    <div className="step-indicator">
      {steps.map((step, index) => (
        <div key={step.number} className="step-container">
          <div className={`step ${currentStep === step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}>
            <span className="step-icon">{step.icon}</span>
            <span className="step-number">{step.number}</span>
          </div>
          <span className="step-title">{step.title}</span>
          {index < steps.length - 1 && <div className="step-connector"></div>}
        </div>
      ))}
    </div>
  );

const Step1 = ({ formData, handleInputChange, errors }) => (
    <div className="step-content">
      <h3>Basic Exam Information</h3>
      <p className="step-description">Provide the fundamental details about your exam</p>
      
      <div className="form-grid">
        <div className="form-group">
          <label>Exam Title *</label>
          {/* FIXED: Added proper value binding and onChange */}
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter exam title (e.g., 'JavaScript Fundamentals Test')"
            className={errors.title ? 'error' : ''}
            autoComplete="off"
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label>Exam Category *</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            placeholder="Enter exam category (e.g., 'Programming')"
            className={errors.category ? 'error' : ''}
            autoComplete="off"
          />
          {errors.category && <span className="error-text">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label>Exam Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe what this exam covers, topics included, etc."
            rows="4"
            autoComplete="off"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Duration (minutes) *</label>
            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              min="1"
              max="300"
              className={errors.duration ? 'error' : ''}
            />
            {errors.duration && <span className="error-text">{errors.duration}</span>}
          </div>

          <div className="form-group">
            <label>Total Marks *</label>
            <input
              type="number"
              name="totalMarks"
              value={formData.totalMarks}
              onChange={handleInputChange}
              min="1"
              max="1000"
              className={errors.totalMarks ? 'error' : ''}
            />
            {errors.totalMarks && <span className="error-text">{errors.totalMarks}</span>}
          </div>
        </div>
      </div>
    </div>
  );

const Step2 = ({ formData, handleInputChange, errors }) => (
    <div className="step-content">
      <h3>Exam Settings & Rules</h3>
      <p className="step-description">Configure the rules and scoring system for your exam</p>
      
      <div className="form-grid">
        <div className="form-group">
          <label>Passing Marks *</label>
          <input
            type="number"
            name="passingMarks"
            value={formData.passingMarks}
            onChange={handleInputChange}
            min="0"
            max={formData.totalMarks}
            className={errors.passingMarks ? 'error' : ''}
          />
          <div className="hint">
            Minimum marks required to pass: {formData.passingMarks}/{formData.totalMarks} (
            {((formData.passingMarks / formData.totalMarks) * 100).toFixed(1)}%)
          </div>
          {errors.passingMarks && <span className="error-text">{errors.passingMarks}</span>}
        </div>

        <div className="setting-card">
          <div className="setting-header">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="negativeMarking"
                checked={formData.negativeMarking}
                onChange={handleInputChange}
              />
              <span className="checkmark"></span>
              Enable Negative Marking
            </label>
          </div>
          
          {formData.negativeMarking && (
            <div className="setting-details">
              <div className="form-group">
                <label>Negative Marking Value *</label>
                <input
                  type="number"
                  name="negativeMarkingValue"
                  value={formData.negativeMarkingValue}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  max="1"
                  className={errors.negativeMarkingValue ? 'error' : ''}
                />
                <div className="hint">
                  Marks deducted for each wrong answer (e.g., 0.25 means ¼ mark deduction)
                </div>
                {errors.negativeMarkingValue && <span className="error-text">{errors.negativeMarkingValue}</span>}
              </div>
            </div>
          )}
        </div>

        <div className="setting-card">
          <div className="setting-header">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleInputChange}
              />
              <span className="checkmark"></span>
              Activate Exam
            </label>
          </div>
          <div className="setting-details">
            <div className="hint">
              If activated, students will be able to see and take this exam immediately after creation.
            </div>
          </div>
        </div>

        <div className="preview-card">
          <h4>📊 Exam Preview</h4>
          <div className="preview-details">
            <div className="preview-item">
              <span>Duration:</span>
              <span>{formData.duration} minutes</span>
            </div>
            <div className="preview-item">
              <span>Total Marks:</span>
              <span>{formData.totalMarks}</span>
            </div>
            <div className="preview-item">
              <span>Passing Marks:</span>
              <span>{formData.passingMarks} ({(formData.passingMarks/formData.totalMarks*100).toFixed(1)}%)</span>
            </div>
            <div className="preview-item">
              <span>Negative Marking:</span>
              <span>{formData.negativeMarking ? `Yes (-${formData.negativeMarkingValue} per wrong answer)` : 'No'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

const Step3 = ({ formData }) => (
    <div className="step-content">
      <h3>Review & Create Exam</h3>
      <p className="step-description">Review all details before creating your exam</p>
      
      <div className="review-summary">
        <div className="summary-card">
          <h4>🎯 Exam Summary</h4>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="label">Title:</span>
              <span className="value">{formData.title}</span>
            </div>
            <div className="summary-item">
              <span className="label">Category:</span>
              <span className="value">{formData.category}</span>
            </div>
            <div className="summary-item">
              <span className="label">Description:</span>
              <span className="value">{formData.description || 'No description provided'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Duration:</span>
              <span className="value">{formData.duration} minutes</span>
            </div>
            <div className="summary-item">
              <span className="label">Total Marks:</span>
              <span className="value">{formData.totalMarks}</span>
            </div>
            <div className="summary-item">
              <span className="label">Passing Marks:</span>
              <span className="value">{formData.passingMarks} ({(formData.passingMarks/formData.totalMarks*100).toFixed(1)}%)</span>
            </div>
            <div className="summary-item">
              <span className="label">Negative Marking:</span>
              <span className="value">
                {formData.negativeMarking 
                  ? `Yes - ${formData.negativeMarkingValue} marks deducted per wrong answer`
                  : 'No'
                }
              </span>
            </div>
            <div className="summary-item">
              <span className="label">Status:</span>
              <span className="value">{formData.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        </div>

        <div className="creation-tips">
          <h5>💡 Next Steps After Creation:</h5>
          <ul>
            <li>Add questions to your exam</li>
            <li>Configure question marks and options</li>
            <li>Preview the exam before publishing</li>
            <li>Share exam link with students</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="create-exam-container">
      {/* Header */}
      <div className="create-exam-header">
        <div>
          <h1>Create New Exam 🚀</h1>
          <p>Design and configure your exam in simple steps</p>
        </div>
        <Link to="/admin/dashboard" className="btn btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>

      {/* Step Indicator */}
      <StepIndicator />

      {/* Form Content */}
      <div className="exam-form-container">
        <form onSubmit={handleSubmit}>
          {currentStep === 1 && <Step1 formData={formData} handleInputChange={handleInputChange} errors={errors} />}
          {currentStep === 2 && <Step2 formData={formData} handleInputChange={handleInputChange} errors={errors} />}
          {currentStep === 3 && <Step3 formData={formData} />}

          {/* Navigation Buttons */}
          <div className="form-navigation">
            <div>
              {currentStep > 1 && (
                <button type="button" onClick={handleBack} className="btn btn-secondary">
                  ← Previous Step
                </button>
              )}
            </div>
            
            <div className="navigation-right">
              {currentStep < steps.length ? (
                <button type="button" onClick={handleNext} className="btn btn-primary">
                  Next Step →
                </button>
              ) : (
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn btn-success"
                >
                  {loading ? (
                    <>
                      <div className="spinner-small"></div>
                      Creating Exam...
                    </>
                  ) : (
                    '🎉 Create Exam'
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Progress Info */}
      <div className="progress-info">
        <div className="progress-text">
          Step {currentStep} of {steps.length} • {((currentStep / steps.length) * 100).toFixed(0)}% Complete
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default CreateExam;