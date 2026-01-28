import React, { useState, useEffect } from 'react';

const Timer = ({ taskId, onSaveTimeLog, isRunning, onStart, onStop }) => {
    const [time, setTime] = useState(0); // in seconds
    const [notes, setNotes] = useState('');
    const [startTime, setStartTime] = useState(null);

    useEffect(() => {
        let interval = null;
        
        if (isRunning) {
            interval = setInterval(() => {
                setTime(prevTime => prevTime + 1);
            }, 1000);
        } else if (!isRunning && time !== 0) {
            clearInterval(interval);
        }
        
        return () => clearInterval(interval);
    }, [isRunning, time]);

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleStart = () => {
        setStartTime(new Date().toISOString());
        onStart();
    };

    const handleStop = () => {
        const timeLog = {
            startTime,
            endTime: new Date().toISOString(),
            duration: Math.round(time / 60), // Convert to minutes
            notes: notes.trim(),
            date: new Date().toISOString().split('T')[0]
        };
        
        onSaveTimeLog(taskId, timeLog);
        setTime(0);
        setNotes('');
        setStartTime(null);
        onStop();
    };

    return (
        <div className="timer-container">
            <div className="timer-display">
                <h3>{formatTime(time)}</h3>
                <p>{isRunning ? 'Timer Running...' : 'Timer Stopped'}</p>
            </div>
            
            <div className="timer-controls">
                {!isRunning ? (
                    <button onClick={handleStart} className="btn btn-success">
                        ▶ Start Timer
                    </button>
                ) : (
                    <button onClick={handleStop} className="btn btn-danger">
                        ⏹ Stop Timer
                    </button>
                )}
            </div>
            
            <div className="timer-notes">
                <textarea
                    placeholder="What are you working on? (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="2"
                    disabled={isRunning}
                />
            </div>
            
            {time > 0 && !isRunning && (
                <div className="time-summary">
                    <p>Last session: {formatTime(time)}</p>
                    <p>{Math.round(time / 60)} minutes</p>
                </div>
            )}
        </div>
    );
};

export default Timer;