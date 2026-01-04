import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

const FuturisticDashboard = () => {
  const [studentData, setStudentData] = useState({
    name: '',
    examsTaken: 0,
    averageScore: 0,
    rank: 0,
    streak: 0
  });
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [performanceData, setPerformanceData] = useState({ labels: [], datasets: [] });
  const [skillDistributionData, setSkillDistributionData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('default');

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const res = await api.get('/users/student-dashboard-data');
        const data = res.data;
        setStudentData(data.studentData);
        setUpcomingExams(data.upcomingExams);
        setRecentResults(data.recentResults);
        setPerformanceData(data.performanceData);
        setSkillDistributionData(data.skillDistributionData);
      } catch (error) {
        console.error('Error fetching student data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
    const interval = setInterval(fetchStudentData, 15000); // Refresh every 15 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, []);



  if (loading) {
    return (
      <div className="futuristic-loading">
        <div className="loading-container">
          <div className="neon-loader">
            <div className="loader-circle"></div>
            <div className="loader-text">Initializing Learning Portal...</div>
            <div className="loader-subtext">Preparing your futuristic dashboard</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="futuristic-dashboard">


      {/* Main Dashboard Content */}
      <div className="dashboard-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-card glassmorphic">
            <div className="welcome-content">
              <h1 className="welcome-title">
                Good luck, <span className="gradient-text">{studentData.name}</span>! ✨
              </h1>
              <p className="welcome-subtitle">Your next exam starts in <span className="neon-text">2 hours</span></p>
              <div className="streak-counter">
                <div className="streak-fire">🔥</div>
                <div className="streak-info">
                  <span className="streak-days">{studentData.streak} days</span>
                  <span className="streak-label">Learning Streak</span>
                </div>
              </div>
            </div>
            <div className="welcome-visual">
              <div className="floating-shapes">
                <div className="shape shape-1">📚</div>
                <div className="shape shape-2">🎯</div>
                <div className="shape shape-3">🏆</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access Tiles */}
        <div className="quick-access">
          <h2 className="section-title">Quick Access</h2>
          <div className="tiles-grid">
            <Link to="/student/exams" className="access-tile">
              <div className="tile-icon">📖</div>
              <div className="tile-content">
                <h3>My Exams</h3>
                <p>Available tests</p>
                <span className="tile-badge">{upcomingExams.length} upcoming</span>
              </div>
              <div className="tile-arrow">→</div>
            </Link>

            <Link to="/student/profile" className="access-tile">
              <div className="tile-icon">📊</div>
              <div className="tile-content">
                <h3>Results</h3>
                <p>Performance analysis</p>
                <span className="tile-badge">{studentData.examsTaken} completed</span>
              </div>
              <div className="tile-arrow">→</div>
            </Link>

            <div className="access-tile">
              <div className="tile-icon">📅</div>
              <div className="tile-content">
                <h3>Schedule</h3>
                <p>Exam calendar</p>
                <span className="tile-badge">2 scheduled</span>
              </div>
              <div className="tile-arrow">→</div>
            </div>

            <div className="access-tile">
              <div className="tile-icon">📜</div>
              <div className="tile-content">
                <h3>Instructions</h3>
                <p>Exam guidelines</p>
                <span className="tile-badge">Updated</span>
              </div>
              <div className="tile-arrow">→</div>
            </div>
          </div>
        </div>

        {/* Performance Analytics */}
        <div className="analytics-section">
          <div className="analytics-grid">
            <div className="analytics-card glassmorphic">
              <h3 className="card-title">Performance Trend</h3>
              <div className="chart-container">
                <Line 
                  data={performanceData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: 'rgba(255, 255, 255, 0.1)',
                        },
                        ticks: {
                          color: 'rgba(255, 255, 255, 0.7)',
                        },
                      },
                      x: {
                        grid: {
                          color: 'rgba(255, 255, 255, 0.1)',
                        },
                        ticks: {
                          color: 'rgba(255, 255, 255, 0.7)',
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>

            <div className="analytics-card glassmorphic">
              <h3 className="card-title">Skill Distribution</h3>
              <div className="chart-container">
                <Doughnut 
                  data={skillDistributionData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          color: 'rgba(255, 255, 255, 0.8)',
                          font: {
                            size: 11,
                          },
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Exams */}
        <div className="upcoming-section">
          <h2 className="section-title">Upcoming Exams</h2>
          <div className="exams-grid">
            {upcomingExams.map((exam, index) => (
              <div key={exam._id} className="exam-card glassmorphic" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="exam-header">
                  <h3 className="exam-title">{exam.name}</h3>
                </div>
                <div className="exam-meta">
                  <div className="meta-item">
                    <span className="meta-icon">⏱️</span>
                    <span>{exam.duration} minutes</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">📊</span>
                    <span>{exam.totalMarks} marks</span>
                  </div>
                </div>
                <div className="exam-time">
                  <span className="time-icon">🕒</span>
                  <span>{new Date(exam.createdAt).toLocaleDateString()}</span>
                </div>
                <button className="start-exam-btn">
                  Prepare Now 🚀
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Results */}
        <div className="results-section">
          <h2 className="section-title">Recent Results</h2>
          <div className="results-grid">
            {recentResults.map((result, index) => (
              <div key={result._id} className="result-card glassmorphic">
                <div className="result-header">
                  <h4 className="result-exam">{result.examId.name}</h4>
                </div>
                <div className="result-score">
                  <div className="score-gauge">
                    <div 
                      className="gauge-fill" 
                      style={{ width: `${(result.score / result.totalMarks) * 100}%` }}
                    ></div>
                  </div>
                  <div className="score-text">
                    <span className="score-value">{result.score}</span>
                    <span className="score-total">/{result.totalMarks}</span>
                  </div>
                </div>
                <div className="result-date">
                  {new Date(result.submittedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievement Badge */}
        <div className="achievement-section">
          <div className="achievement-card glassmorphic">
            <div className="achievement-icon">🏆</div>
            <div className="achievement-content">
              <h3>Top 10% Achiever</h3>
              <p>You're performing better than 90% of students globally!</p>
              <div className="achievement-stats">
                <div className="stat">
                  <span className="stat-value">#{studentData.rank}</span>
                  <span className="stat-label">Global Rank</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{studentData.averageScore}%</span>
                  <span className="stat-label">Average Score</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuturisticDashboard;