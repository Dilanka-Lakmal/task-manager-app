import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';
import TaskForm from './TaskForm';
import TaskItem from './TaskItem';
import Dashboard from './Dashboard';
import './TaskList.css'; // Optional: for additional styles

const TaskList = () => {
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Time tracking states
    const [showDashboard, setShowDashboard] = useState(false);
    const [activeTimer, setActiveTimer] = useState(null);
    const [timerNotes, setTimerNotes] = useState('');
    const [timerStartTime, setTimerStartTime] = useState(null);

    // Fetch tasks on component mount
    useEffect(() => {
        fetchTasks();
    }, []);

    // Fetch all tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            const response = await taskAPI.getAll();
            setTasks(response.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching tasks:', err);
            setError('Failed to load tasks. Please check if backend is running.');
        } finally {
            setLoading(false);
        }
    };

    // Create new task
    const createTask = async (taskData) => {
        try {
            await taskAPI.create(taskData);
            fetchTasks(); // Refresh list
        } catch (err) {
            console.error('Error creating task:', err);
            alert('Failed to create task');
        }
    };

    // Update existing task
    const updateTask = async (id, taskData) => {
        try {
            await taskAPI.update(id, taskData);
            setEditingTask(null);
            fetchTasks(); // Refresh list
        } catch (err) {
            console.error('Error updating task:', err);
            alert('Failed to update task');
        }
    };

    // Delete task
    const deleteTask = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await taskAPI.delete(id);
                fetchTasks(); // Refresh list
            } catch (err) {
                console.error('Error deleting task:', err);
                alert('Failed to delete task');
            }
        }
    };

    // Toggle task completion
    const toggleComplete = async (task) => {
        try {
            await taskAPI.update(task.id, { 
                ...task, 
                completed: !task.completed 
            });
            fetchTasks(); // Refresh list
        } catch (err) {
            console.error('Error updating task:', err);
        }
    };

    // Add time log to a task
    const addTimeLog = async (taskId, timeLogData) => {
        try {
            await taskAPI.addTimeLog(taskId, timeLogData);
            fetchTasks(); // Refresh tasks to update durations
            setActiveTimer(null);
            setTimerNotes('');
            setTimerStartTime(null);
        } catch (err) {
            console.error('Error adding time log:', err);
            alert('Failed to save time log');
        }
    };

    // Start timer for a task
    const startTimer = (taskId) => {
        setActiveTimer(taskId);
        setTimerStartTime(new Date().toISOString());
    };

    // Stop timer and save time log
    const stopTimer = (taskId) => {
        if (!activeTimer || activeTimer !== taskId) return;
        
        const endTime = new Date().toISOString();
        const start = new Date(timerStartTime);
        const end = new Date(endTime);
        const duration = Math.round((end - start) / 60000); // Convert to minutes
        
        if (duration > 0) {
            const timeLogData = {
                startTime: timerStartTime,
                endTime: endTime,
                duration: duration,
                notes: timerNotes,
                date: new Date().toISOString().split('T')[0]
            };
            
            addTimeLog(taskId, timeLogData);
        } else {
            setActiveTimer(null);
            setTimerNotes('');
            setTimerStartTime(null);
        }
    };

    // Calculate statistics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const totalTimeSpent = tasks.reduce((sum, task) => sum + (task.actualDuration || 0), 0);

    if (loading) {
        return <div className="loading">Loading tasks...</div>;
    }

    return (
        <div className="task-manager">
            <header className="app-header">
                <h1>✅ Task Manager with Time Tracking</h1>
                <p>Track your time and boost productivity</p>
                
                {/* Dashboard Toggle Button */}
                <div className="app-controls">
                    <button 
                        onClick={() => setShowDashboard(!showDashboard)}
                        className="btn btn-primary"
                    >
                        {showDashboard ? '📋 Show Task List' : '📊 Show Time Dashboard'}
                    </button>
                </div>
            </header>

            {error && <div className="error-alert">{error}</div>}

            {/* Show Dashboard OR Task List */}
            {showDashboard ? (
                <Dashboard />
            ) : (
                <>
                    {/* Statistics Cards */}
                    <div className="stats">
                        <div className="stat-card">
                            <div className="stat-icon">📋</div>
                            <h3>Total Tasks</h3>
                            <p className="stat-number">{totalTasks}</p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">✅</div>
                            <h3>Completed</h3>
                            <p className="stat-number">{completedTasks}</p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">⏱️</div>
                            <h3>Time Spent</h3>
                            <p className="stat-number">
                                {Math.floor(totalTimeSpent / 60)}h {totalTimeSpent % 60}m
                            </p>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📅</div>
                            <h3>Pending</h3>
                            <p className="stat-number">{pendingTasks}</p>
                        </div>
                    </div>

                    {/* Active Timer Notice */}
                    {activeTimer && (
                        <div className="active-timer-notice">
                            <div className="timer-info">
                                <span className="timer-icon">⏱️</span>
                                <span className="timer-text">
                                    Timer is running for Task #{activeTimer}
                                </span>
                            </div>
                            <div className="timer-notes-input">
                                <input
                                    type="text"
                                    placeholder="What are you working on? (optional)"
                                    value={timerNotes}
                                    onChange={(e) => setTimerNotes(e.target.value)}
                                    className="timer-input"
                                />
                            </div>
                        </div>
                    )}

                    {/* Task Form */}
                    <TaskForm 
                        onSubmit={editingTask ? updateTask : createTask}
                        editingTask={editingTask}
                        onCancel={() => setEditingTask(null)}
                    />

                    {/* Tasks List */}
                    <div className="tasks-container">
                        <div className="tasks-header">
                            <h3>Your Tasks ({totalTasks})</h3>
                            <div className="tasks-summary">
                                <span className="summary-item">
                                    <span className="dot completed"></span>
                                    Completed: {completedTasks}
                                </span>
                                <span className="summary-item">
                                    <span className="dot pending"></span>
                                    Pending: {pendingTasks}
                                </span>
                            </div>
                        </div>
                        
                        {tasks.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">📝</div>
                                <h4>No tasks yet</h4>
                                <p>Add your first task using the form above!</p>
                            </div>
                        ) : (
                            <div className="task-list">
                                {tasks.map(task => (
                                    <TaskItem 
                                        key={task.id}
                                        task={task}
                                        onEdit={() => setEditingTask(task)}
                                        onDelete={deleteTask}
                                        onToggleComplete={toggleComplete}
                                        onAddTimeLog={addTimeLog}
                                        isTimerActive={activeTimer === task.id}
                                        onTimerStart={() => startTimer(task.id)}
                                        onTimerStop={() => stopTimer(task.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default TaskList;