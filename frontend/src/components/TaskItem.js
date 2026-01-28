import React, { useState } from 'react';
import Timer from './Timer';

const TaskItem = ({ task, onEdit, onDelete, onToggleComplete, onAddTimeLog }) => {
    const [showTimer, setShowTimer] = useState(false);
    const [timerRunning, setTimerRunning] = useState(false);

    const formatDate = (dateString) => {
        if (!dateString) return 'No due date';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    const formatDuration = (minutes) => {
        if (!minutes) return '0m';
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return '#f56565';
            case 'medium': return '#ed8936';
            case 'low': return '#48bb78';
            default: return '#a0aec0';
        }
    };

    const handleSaveTimeLog = async (taskId, timeLog) => {
        await onAddTimeLog(taskId, timeLog);
        setShowTimer(false);
    };

    const progress = task.estimatedDuration > 0 
        ? Math.min(100, (task.actualDuration / task.estimatedDuration) * 100)
        : 0;

    return (
        <div className={`task-item ${task.completed ? 'completed' : ''}`}>
            <div className="task-status" onClick={() => onToggleComplete(task)}>
                {task.completed ? '✅' : '⚪'}
            </div>
            
            <div className="task-content">
                <div className="task-header">
                    <h4 className={task.completed ? 'completed-text' : ''}>
                        {task.title}
                        <span 
                            className="priority-dot"
                            style={{ backgroundColor: getPriorityColor(task.priority) }}
                            title={task.priority}
                        />
                    </h4>
                    <div className="task-meta">
                        <span className="task-category">{task.category}</span>
                        {task.dueDate && (
                            <span className="task-due-date">
                                📅 {formatDate(task.dueDate)}
                            </span>
                        )}
                    </div>
                </div>
                
                {task.description && (
                    <p className="task-description">{task.description}</p>
                )}
                
                <div className="task-time-info">
                    <div className="time-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <div className="time-labels">
                            <span>Spent: {formatDuration(task.actualDuration)}</span>
                            <span>Estimate: {formatDuration(task.estimatedDuration)}</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                    </div>
                    
                    {task.timeLogs && task.timeLogs.length > 0 && (
                        <div className="time-logs-summary">
                            <small>
                                {task.timeLogs.length} time log{task.timeLogs.length !== 1 ? 's' : ''}
                                {' '}• Last: {formatDuration(task.timeLogs[task.timeLogs.length - 1].duration)}
                            </small>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="task-actions">
                <button 
                    onClick={() => setShowTimer(!showTimer)}
                    className={`btn ${timerRunning ? 'btn-danger' : 'btn-success'}`}
                >
                    {timerRunning ? '⏹ Stop' : '⏱️ Timer'}
                </button>
                <button onClick={() => onEdit(task)} className="btn btn-info">
                    Edit
                </button>
                <button onClick={() => onDelete(task.id)} className="btn btn-danger">
                    Delete
                </button>
            </div>
            
            {showTimer && (
                <div className="timer-section">
                    <Timer
                        taskId={task.id}
                        onSaveTimeLog={handleSaveTimeLog}
                        isRunning={timerRunning}
                        onStart={() => setTimerRunning(true)}
                        onStop={() => setTimerRunning(false)}
                    />
                </div>
            )}
        </div>
    );
};

export default TaskItem;