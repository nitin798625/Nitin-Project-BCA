import React from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';

const DashboardContent = ({ stats, performanceData, examTypeData, aiInsights }) => {
  return (
    <div className="dashboard-content">
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card glassmorphic">
          <div className="stat-icon">👨‍🎓</div>
          <div className="stat-content">
            <div className="stat-value">{stats.activeStudents.toLocaleString()}</div>
            <div className="stat-label">Active Students</div>
            <div className="stat-trend positive">↑ 12% this week</div>
          </div>
          <div className="stat-glow"></div>
        </div>

        <div className="stat-card glassmorphic">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <div className="stat-value">{stats.ongoingExams}</div>
            <div className="stat-label">Total Exams</div>
            <div className="stat-trend positive">↑ 3 active</div>
          </div>
          <div className="stat-glow"></div>
        </div>

        <div className="stat-card glassmorphic">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{stats.averageScore}%</div>
            <div className="stat-label">Average Score</div>
            <div className="stat-trend positive">↑ 2.1% improvement</div>
          </div>
          <div className="stat-glow"></div>
        </div>

        <div className="stat-card glassmorphic">
          <div className="stat-icon">⚡</div>
          <div className="stat-content">
            <div className="stat-value">{stats.serverStatus}</div>
            <div className="stat-label">Server Status</div>
            <div className="stat-trend stable">All systems operational</div>
          </div>
          <div className="stat-glow"></div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-row">
          <div className="chart-card glassmorphic large">
            <h3 className="chart-title">Performance Overview</h3>
            <div className="chart-container">
              <Line 
                data={performanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      labels: {
                        color: 'rgba(255, 255, 255, 0.8)',
                      },
                    },
                  },
                  scales: {
                    y: {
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

          <div className="chart-card glassmorphic">
            <h3 className="chart-title">Exam Types Distribution</h3>
            <div className="chart-container">
              <Doughnut 
                data={examTypeData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: 'rgba(255, 255, 255, 0.8)',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="insights-section">
        <h3 className="section-title">AI-Powered Insights</h3>
        <div className="insights-grid">
          {aiInsights.map(insight => (
            <div key={insight.id} className={`insight-card ${insight.type}`}>
              <div className="insight-header">
                <span className="insight-exam">{insight.exam}</span>
                <span className={`insight-severity ${insight.severity.toLowerCase()}`}>
                  {insight.severity}
                </span>
              </div>
              <p className="insight-message">{insight.message}</p>
              <div className="insight-actions">
                <button className="insight-btn primary">Review</button>
                <button className="insight-btn secondary">Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h3 className="section-title">Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/admin/create-exam" className="action-card create">
            <div className="action-icon">🆕</div>
            <div className="action-content">
              <h4>Create New Exam</h4>
              <p>Launch a new examination</p>
            </div>
            <div className="action-arrow">→</div>
          </Link>

          <Link to="/admin/students" className="action-card manage">
            <div className="action-icon">👥</div>
            <div className="action-content">
              <h4>Manage Students</h4>
              <p>View and edit student accounts</p>
            </div>
            <div className="action-arrow">→</div>
          </Link>

          <div className="action-card reports">
            <div className="action-icon">📋</div>
            <div className="action-content">
              <h4>Generate Reports</h4>
              <p>Export results and analytics</p>
            </div>
            <div className="action-arrow">→</div>
          </div>

          <div className="action-card settings">
            <div className="action-icon">⚙️</div>
            <div className="action-content">
              <h4>System Settings</h4>
              <p>Configure platform settings</p>
            </div>
            <div className="action-arrow">→</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
