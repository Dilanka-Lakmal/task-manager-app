import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api'
});

export const taskAPI = {
    getAll: () => API.get('/tasks'),
    getById: (id) => API.get(`/tasks/${id}`),
    create: (taskData) => API.post('/tasks', taskData),
    update: (id, taskData) => API.put(`/tasks/${id}`, taskData),
    delete: (id) => API.delete(`/tasks/${id}`),
    
    // Time tracking endpoints
    addTimeLog: (taskId, timeLogData) => 
        API.post(`/tasks/${taskId}/time-logs`, timeLogData),
    
    removeTimeLog: (taskId, logId) => 
        API.delete(`/tasks/${taskId}/time-logs/${logId}`),
    
    getDailyStats: (date) => 
        API.get('/daily-stats', { params: { date } }),
    
    getWeeklyStats: () => 
        API.get('/weekly-stats')
};