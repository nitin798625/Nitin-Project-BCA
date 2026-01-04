import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Performance = () => {
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPerformanceData = async () => {
      try {
        const res = await api.get('/results');
        const results = res.data;

        if (results.length === 0) {
          setPerformanceData(null);
          setLoading(false);
          return;
        }

        // Sort results by date
        results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

        const labels = results.map(r => new Date(r.createdAt).toLocaleDateString());
        const scores = results.map(r => (r.score / r.totalMarks) * 100);

        const totalExams = results.length;
        const averageScore = scores.reduce((acc, score) => acc + score, 0) / totalExams;

        setPerformanceData({
          chartData: {
            labels,
            datasets: [
              {
                label: 'Score (%)',
                data: scores,
                borderColor: '#00B4D8',
                backgroundColor: 'rgba(0, 180, 216, 0.2)',
                fill: true,
                tension: 0.4,
              },
            ],
          },
          stats: {
            totalExams,
            averageScore: averageScore.toFixed(2),
            highestScore: Math.max(...scores).toFixed(2),
            lowestScore: Math.min(...scores).toFixed(2),
          },
        });
      } catch (err) {
        setError('Failed to load performance data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformanceData();
  }, []);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#FFFFFF',
          font: {
            weight: 'bold',
          },
        },
      },
      title: {
        display: true,
        text: 'Your Exam Performance Over Time',
        color: '#FFFFFF',
        font: {
          size: 18,
          weight: 'bold',
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#CCCCCC',
          font: {
            weight: 'bold',
          },
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          color: '#CCCCCC',
          font: {
            weight: 'bold',
          },
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
  };

  if (loading) {
    return <div className="loading">Loading performance data...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="futuristic-dashboard">
      <div className="dashboard-content">
        <div className="welcome-section">
          <div className="welcome-card glassmorphic">
            <div className="welcome-text">
              <h1 className="welcome-title gradient-text">Performance Analysis</h1>
              <p className="welcome-subtitle">Track your progress and see how you're improving over time.</p>
            </div>
          </div>
        </div>

        {!performanceData ? (
          <div className="exam-card">
            <p>No performance data available yet. Take an exam to see your progress.</p>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-content">
                  <div className="stat-label">Total Exams Taken</div>
                  <div className="stat-value">{performanceData.stats.totalExams}</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content">
                  <div className="stat-label">Average Score</div>
                  <div className="stat-value">{performanceData.stats.averageScore}%</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content">
                  <div className="stat-label">Highest Score</div>
                  <div className="stat-value">{performanceData.stats.highestScore}%</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-content">
                  <div className="stat-label">Lowest Score</div>
                  <div className="stat-value">{performanceData.stats.lowestScore}%</div>
                </div>
              </div>
            </div>

            <div className="charts-section">
              <div className="chart-card large">
                <div className="chart-container">
                  <Line options={options} data={performanceData.chartData} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Performance;