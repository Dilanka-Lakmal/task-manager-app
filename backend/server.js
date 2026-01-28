// 1. IMPORT PACKAGES
const express = require('express');
const cors = require('cors');
const fs = require('fs');  // Built-in Node.js module for file operations
const path = require('path');  // Built-in for handling file paths

// 2. CREATE EXPRESS APP
const app = express();
const PORT = 5000;

// Update the newTask object in POST endpoint:
const newTask = {
    id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
    title: req.body.title,
    description: req.body.description || '',
    completed: false,
    createdAt: new Date().toISOString(),
    
    // NEW FIELDS FOR TIME TRACKING
    estimatedDuration: req.body.estimatedDuration || 0, // in minutes
    actualDuration: 0, // total minutes spent
    priority: req.body.priority || 'medium', // low, medium, high
    category: req.body.category || 'general',
    dueDate: req.body.dueDate || null,
    
    // Time logs array
    timeLogs: []
};

// POST /api/tasks/:id/time-logs - Add time log to task
app.post('/api/tasks/:id/time-logs', (req, res) => {
    const taskId = parseInt(req.params.id);
    console.log(`POST /api/tasks/${taskId}/time-logs - Adding time log`);
    
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ message: 'Task not found' });
    }
    
    const newTimeLog = {
        id: tasks[taskIndex].timeLogs.length > 0 
            ? Math.max(...tasks[taskIndex].timeLogs.map(tl => tl.id)) + 1 
            : 1,
        startTime: req.body.startTime || new Date().toISOString(),
        endTime: req.body.endTime || null,
        duration: req.body.duration || 0, // in minutes
        notes: req.body.notes || '',
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD
    };
    
    tasks[taskIndex].timeLogs.push(newTimeLog);
    
    // Update total actual duration
    tasks[taskIndex].actualDuration = tasks[taskIndex].timeLogs
        .reduce((total, log) => total + (log.duration || 0), 0);
    
    writeTasks(tasks);
    res.status(201).json(newTimeLog);
});

// DELETE /api/tasks/:taskId/time-logs/:logId - Remove time log
app.delete('/api/tasks/:taskId/time-logs/:logId', (req, res) => {
    const taskId = parseInt(req.params.taskId);
    const logId = parseInt(req.params.logId);
    
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ message: 'Task not found' });
    }
    
    const logIndex = tasks[taskIndex].timeLogs.findIndex(tl => tl.id === logId);
    
    if (logIndex === -1) {
        return res.status(404).json({ message: 'Time log not found' });
    }
    
    // Remove the time log
    tasks[taskIndex].timeLogs.splice(logIndex, 1);
    
    // Recalculate total duration
    tasks[taskIndex].actualDuration = tasks[taskIndex].timeLogs
        .reduce((total, log) => total + (log.duration || 0), 0);
    
    writeTasks(tasks);
    res.json({ message: 'Time log deleted successfully' });
});

// GET /api/daily-stats - Get daily time tracking statistics
app.get('/api/daily-stats', (req, res) => {
    const { date } = req.query; // Optional: specific date YYYY-MM-DD
    const targetDate = date || new Date().toISOString().split('T')[0];
    
    const tasks = readTasks();
    
    const dailyStats = {
        date: targetDate,
        totalTasks: 0,
        completedTasks: 0,
        totalTimeSpent: 0,
        tasksByCategory: {},
        timeLogs: []
    };
    
    tasks.forEach(task => {
        // Filter time logs for the target date
        const dailyLogs = task.timeLogs.filter(log => log.date === targetDate);
        
        if (dailyLogs.length > 0) {
            dailyStats.totalTasks++;
            if (task.completed) dailyStats.completedTasks++;
            
            const taskTime = dailyLogs.reduce((sum, log) => sum + (log.duration || 0), 0);
            dailyStats.totalTimeSpent += taskTime;
            
            // Group by category
            if (!dailyStats.tasksByCategory[task.category]) {
                dailyStats.tasksByCategory[task.category] = {
                    count: 0,
                    time: 0
                };
            }
            dailyStats.tasksByCategory[task.category].count++;
            dailyStats.tasksByCategory[task.category].time += taskTime;
            
            // Add detailed logs
            dailyLogs.forEach(log => {
                dailyStats.timeLogs.push({
                    taskId: task.id,
                    taskTitle: task.title,
                    logId: log.id,
                    duration: log.duration,
                    notes: log.notes,
                    startTime: log.startTime,
                    endTime: log.endTime
                });
            });
        }
    });
    
    res.json(dailyStats);
});

// GET /api/weekly-stats - Get weekly summary
app.get('/api/weekly-stats', (req, res) => {
    const tasks = readTasks();
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    
    const weeklyStats = {
        weekStart: weekStart.toISOString().split('T')[0],
        totalTasks: 0,
        completedTasks: 0,
        totalTimeSpent: 0,
        dailyBreakdown: {},
        categoryBreakdown: {}
    };
    
    // Initialize daily breakdown
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        weeklyStats.dailyBreakdown[dateStr] = {
            tasks: 0,
            time: 0,
            completed: 0
        };
    }
    
    tasks.forEach(task => {
        weeklyStats.totalTasks++;
        if (task.completed) weeklyStats.completedTasks++;
        
        // Process all time logs for the week
        task.timeLogs.forEach(log => {
            const logDate = log.date;
            if (weeklyStats.dailyBreakdown[logDate]) {
                weeklyStats.dailyBreakdown[logDate].tasks++;
                weeklyStats.dailyBreakdown[logDate].time += (log.duration || 0);
                weeklyStats.totalTimeSpent += (log.duration || 0);
                
                if (task.completed && new Date(logDate) <= new Date()) {
                    weeklyStats.dailyBreakdown[logDate].completed++;
                }
            }
            
            // Category breakdown
            if (!weeklyStats.categoryBreakdown[task.category]) {
                weeklyStats.categoryBreakdown[task.category] = {
                    tasks: 0,
                    time: 0
                };
            }
            weeklyStats.categoryBreakdown[task.category].time += (log.duration || 0);
        });
        
        // Count tasks by category
        if (!weeklyStats.categoryBreakdown[task.category]) {
            weeklyStats.categoryBreakdown[task.category] = {
                tasks: 0,
                time: 0
            };
        }
        weeklyStats.categoryBreakdown[task.category].tasks++;
    });
    
    res.json(weeklyStats);
});

// 3. MIDDLEWARE (Functions that run on every request)
app.use(cors());  // Allow frontend-backend communication
app.use(express.json());  // Parse JSON request bodies

// 4. DATA STORAGE SETUP
const dataFile = path.join(__dirname, 'data', 'tasks.json');

// Create data directory if it doesn't exist
const dataDir = path.dirname(dataFile);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// 5. HELPER FUNCTIONS
// Read tasks from JSON file
const readTasks = () => {
    try {
        if (!fs.existsSync(dataFile)) {
            return [];
        }
        const data = fs.readFileSync(dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading tasks:', error);
        return [];
    }
};

// Write tasks to JSON file
const writeTasks = (tasks) => {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(tasks, null, 2));
    } catch (error) {
        console.error('Error writing tasks:', error);
    }
};

// 6. API ENDPOINTS (REST API)

// GET /api/tasks - Get all tasks
app.get('/api/tasks', (req, res) => {
    console.log('GET /api/tasks - Fetching all tasks');
    const tasks = readTasks();
    res.json(tasks);  // Send tasks as JSON
});

// GET /api/tasks/:id - Get single task by ID
app.get('/api/tasks/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    console.log(`GET /api/tasks/${taskId} - Fetching task`);
    
    const tasks = readTasks();
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
        return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
});

// POST /api/tasks - Create new task
app.post('/api/tasks', (req, res) => {
    console.log('POST /api/tasks - Creating new task', req.body);
    
    const tasks = readTasks();
    const newTask = {
        id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
        title: req.body.title,
        description: req.body.description || '',
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);  // 201 = Created
});

// PUT /api/tasks/:id - Update task
app.put('/api/tasks/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    console.log(`PUT /api/tasks/${taskId} - Updating task`, req.body);
    
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ message: 'Task not found' });
    }
    
    // Merge existing task with new data
    tasks[taskIndex] = {
        ...tasks[taskIndex],  // Keep existing properties
        ...req.body,          // Update with new properties
        id: taskId            // Ensure ID doesn't change
    };
    
    writeTasks(tasks);
    res.json(tasks[taskIndex]);
});

// DELETE /api/tasks/:id - Delete task
app.delete('/api/tasks/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    console.log(`DELETE /api/tasks/${taskId} - Deleting task`);
    
    let tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ message: 'Task not found' });
    }
    
    tasks = tasks.filter(t => t.id !== taskId);
    writeTasks(tasks);
    res.json({ message: 'Task deleted successfully' });
});

// 7. START SERVER
app.listen(PORT, () => {
    console.log(`✅ Backend server running at: http://localhost:${PORT}`);
    console.log(`📁 Data file: ${dataFile}`);
    console.log('📋 Available endpoints:');
    console.log('  GET    /api/tasks');
    console.log('  GET    /api/tasks/:id');
    console.log('  POST   /api/tasks');
    console.log('  PUT    /api/tasks/:id');
    console.log('  DELETE /api/tasks/:id');
});