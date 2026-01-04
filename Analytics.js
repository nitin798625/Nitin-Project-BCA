import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Analytics = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [examRes, analyticsRes] = await Promise.all([
          api.get(`/exams/${examId}`),
          api.get(`/exams/${examId}/analytics`)
        ]);
        setExam(examRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch analytics data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [examId]);

  if (loading) {
    return <div className="container">Loading analytics...</div>;
  }

  if (error) {
    return <div className="container error-message">{error}</div>;
  }

  if (!analytics || !exam) {
    return <div className="container">No analytics data available for this exam.</div>;
  }

  const chartData = {
    labels: Object.keys(analytics.scoreDistribution),
    datasets: [
      {
        label: 'Number of Students',
        data: Object.values(analytics.scoreDistribution),
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Score Distribution',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Students',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Score Percentage Range',
        },
      },
    },
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Analytics for: {exam.title}</h1>
          <p>Exam ID: {examId}</p>
        </div>
        <button onClick={() => navigate('/admin/dashboard')} className="btn btn-primary">
          ← Back to Dashboard
        </button>
      </div>

      <div className="analytics-summary">
        <div className="stat-cards-grid">
          <div className="stat-card">
            <span className="stat-number">{analytics.totalParticipants}</span>
            <span className="stat-label">Total Participants</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{analytics.averageScore.toFixed(1)}</span>
            <span className="stat-label">Average Score</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{analytics.passCount}</span>
            <span className="stat-label">Students Passed</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{analytics.passPercentage.toFixed(1)}%</span>
            <span className="stat-label">Pass Percentage</span>
          </div>
        </div>
      </div>

      <div className="chart-container">
        <Bar data={chartData} options={chartOptions} />
      </div>
    </div>
  );
};

export default Analytics;
