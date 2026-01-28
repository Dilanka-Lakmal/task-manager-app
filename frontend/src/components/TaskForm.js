import React, { useState, useEffect } from 'react';

const TaskForm = ({ onSubmit, editingTask, onCancel }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [estimatedDuration, setEstimatedDuration] = useState(30); // Default 30 minutes
    const [priority, setPriority] = useState('medium');
    const [category, setCategory] = useState('general');
    const [dueDate, setDueDate] = useState('');

    useEffect(() => {
        if (editingTask) {
            setTitle(editingTask.title);
            setDescription(editingTask.description || '');
            setEstimatedDuration(editingTask.estimatedDuration || 30);
            setPriority(editingTask.priority || 'medium');
            setCategory(editingTask.category || 'general');
            setDueDate(editingTask.dueDate || '');
        } else {
            setTitle('');
            setDescription('');
            setEstimatedDuration(30);
            setPriority('medium');
            setCategory('general');
            setDueDate('');
        }
    }, [editingTask]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            alert('Please enter a task title');
            return;
        }

        const taskData = {
            title: title.trim(),
            description: description.trim(),
            estimatedDuration: parseInt(estimatedDuration),
            priority,
            category,
            dueDate: dueDate || null
        };

        if (editingTask) {
            onSubmit(editingTask.id, taskData);
        } else {
            onSubmit(taskData);
        }

        // Reset form only if not editing
        if (!editingTask) {
            setTitle('');
            setDescription('');
            setEstimatedDuration(30);
            setPriority('medium');
            setCategory('general');
            setDueDate('');
        }
    };

    const categories = ['general', 'work', 'personal', 'study', 'health', 'finance', 'other'];
    const priorities = [
        { value: 'low', label: 'Low', color: '#48bb78' },
        { value: 'medium', label: 'Medium', color: '#ed8936' },
        { value: 'high', label: 'High', color: '#f56565' }
    ];

    return (
        <form onSubmit={handleSubmit} className="task-form">
            <h3>{editingTask ? '✏️ Edit Task' : '➕ Add New Task'}</h3>
            
            <div className="form-row">
                <div className="form-group">
                    <label>Task Title *</label>
                    <input
                        type="text"
                        placeholder="What needs to be done?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                    />
                </div>
                
                <div className="form-group">
                    <label>Category</label>
                    <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            
            <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                    placeholder="Add more details..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="3"
                    maxLength={500}
                />
            </div>
            
            <div className="form-row">
                <div className="form-group">
                    <label>Estimated Duration (minutes)</label>
                    <input
                        type="number"
                        min="1"
                        max="480"
                        value={estimatedDuration}
                        onChange={(e) => setEstimatedDuration(e.target.value)}
                    />
                    <small>{Math.floor(estimatedDuration / 60)}h {estimatedDuration % 60}m</small>
                </div>
                
                <div className="form-group">
                    <label>Priority</label>
                    <div className="priority-buttons">
                        {priorities.map(p => (
                            <button
                                key={p.value}
                                type="button"
                                className={`priority-btn ${priority === p.value ? 'active' : ''}`}
                                style={{ backgroundColor: p.color }}
                                onClick={() => setPriority(p.value)}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="form-group">
                    <label>Due Date (Optional)</label>
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                    />
                </div>
            </div>
            
            <div className="form-buttons">
                <button type="submit" className="btn btn-primary">
                    {editingTask ? 'Update Task' : 'Add Task'}
                </button>
                {editingTask && (
                    <button type="button" className="btn btn-secondary" onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
};

export default TaskForm;