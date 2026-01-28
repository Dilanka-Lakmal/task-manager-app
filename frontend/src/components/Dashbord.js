import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';

const Dashboard = () => {
    const [dailyStats, setDailyStats] = useState(null);
    const [weeklyStats, setWeeklyStats] = useState(null);
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split('T')[0]
    );
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [selectedDate]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [dailyRes, weeklyRes] = await Promise.all([
                taskAPI.getDailyStats(selectedDate),
                taskAPI.getWeeklyStats()
            ]);
            setDailyStats(dailyRes.data);
            setWeeklyStats(weeklyRes.data);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (minutes) => {
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    };

    const getDayName = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>⏰ Time Tracking Dashboard</h2>
                <div className="date-selector">
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <button 
                        onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                        className="btn btn-secondary"
                    >
                        Today
                    </button>
                </div>
            </div>

            {/* Daily Stats */}
            {dailyStats && (
                <div className="stats-grid">
                    <div className="stat-card large">
                        <h3>📊 Today's Summary</h3>
                        <div className="stat-row">
                            <div className="stat-item">
                                <h4>Total Time</h4>
                                <p className="stat-value">
                                    {formatTime(dailyStats.totalTimeSpent)}
                                </p>
                            </div>
                            <div className="stat-item">
                                <h4>Tasks Worked On</h4>
                                <p className="stat-value">{dailyStats.totalTasks}</p>
                            </div>
                            <div className="stat-item">
                                <h4>Completed</h4>
                                <p className="stat-value">{dailyStats.completedTasks}</p>
                            </div>
                        </div>
                        
                        {Object.keys(dailyStats.tasksByCategory).length > 0 && (
                            <div className="category-breakdown">
                                <h4>Time by Category</h4>
                                {Object.entries(dailyStats.tasksByCategory).map(([category, data]) => (
                                    <div key={category} className="category-item">
                                        <span className="category-name">{category}</span>
                                        <div className="category-bar">
                                            <div 
                                                className="bar-fill"
                                                style={{ 
                                                    width: `${(data.time / dailyStats.totalTimeSpent) * 100}%` 
                                                }}
                                            />
                                        </div>
                                        <span className="category-time">
                                            {formatTime(data.time)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Weekly Stats */}
                    {weeklyStats && (
                        <div className="stat-card">
                            <h3>📈 This Week</h3>
                            <div className="stat-item">
                                <h4>Total Time</h4>
                                <p className="stat-value">
                                    {formatTime(weeklyStats.totalTimeSpent)}
                                </p>
                            </div>
                            <div className="stat-item">
                                <h4>Tasks</h4>
                                <p className="stat-value">
                                    {weeklyStats.completedTasks}/{weeklyStats.totalTasks}
                                </p>
                                <small>Completed/Total</small>
                            </div>
                            
                            <div className="weekly-chart">
                                <h4>Daily Breakdown</h4>
                                <div className="chart-bars">
                                    {Object.entries(weeklyStats.dailyBreakdown).map(([date, data]) => (
                                        <div key={date} className="chart-bar">
                                            <div className="bar-label">{getDayName(date)}</div>
                                            <div className="bar-container">
                                                <div 
                                                    className="bar"
                                                    style={{ 
                                                        height: `${Math.min(100, (data.time / 480) * 100)}%` 
                                                    }}
                                                    title={`${data.time} minutes`}
                                                />
                                            </div>
                                            <div className="bar-value">{formatTime(data.time)}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Recent Time Logs */}
                    {dailyStats.timeLogs.length > 0 && (
                        <div className="stat-card">
                            <h3>🕒 Recent Sessions</h3>
                            <div className="time-logs-list">
                                {dailyStats.timeLogs.slice(0, 5).map(log => (
                                    <div key={log.logId} className="time-log-item">
                                        <div className="log-task">{log.taskTitle}</div>
                                        <div className="log-time">{formatTime(log.duration)}</div>
                                        {log.notes && (
                                            <div className="log-notes">{log.notes}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;