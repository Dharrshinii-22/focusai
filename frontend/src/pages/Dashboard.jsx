import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import useActivityTracker from '../hooks/useActivityTracker';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [timer, setTimer] = useState(0);
  const [message, setMessage] = useState('');
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    let interval;
    if (activeSession) {
      interval = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [activeSession]);

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const res = await API.get('/ml/predict');
        setPrediction(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPrediction();
  }, [sessions]);

  useActivityTracker(activeSession);

  const fetchSessions = async () => {
    try {
      const res = await API.get('/sessions/my');
      setSessions(res.data);
      const active = res.data.find(s => s.status === 'ACTIVE');
      if (active) setActiveSession(active);
    } catch (err) {
      console.error(err);
    }
  };

  const startSession = async () => {
    try {
      const res = await API.post('/sessions/start');
      setActiveSession(res.data);
      setTimer(0);
      setMessage('Session started!');
      fetchSessions();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to start session');
    }
  };

  const stopSession = async () => {
    try {
      const res = await API.put('/sessions/stop');
      setActiveSession(null);
      setTimer(0);
      setMessage(`Session completed! Focus Score: ${res.data.focusScore?.toFixed(1)}`);
      fetchSessions();
    } catch (err) {
      setMessage('Failed to stop session');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>FocusAI</h1>
        <div style={styles.nav}>
          <button onClick={() => navigate('/reports')} style={styles.navBtn}>Reports</button>
          <button onClick={() => navigate('/admin')} style={styles.navBtn}>Admin</button>
          <span style={{ color: '#fff' }}>Welcome, {user?.username}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.main}>

        <div style={styles.timerCard}>
          <h2>Focus Timer</h2>
          <div style={styles.timer}>{formatTime(timer)}</div>
          {message && <p style={styles.message}>{message}</p>}
          {!activeSession ? (
            <button onClick={startSession} style={styles.startBtn}>Start Session</button>
          ) : (
            <button onClick={stopSession} style={styles.stopBtn}>Stop Session</button>
          )}
        </div>

        <div style={styles.sessionsCard}>
          <h2>My Sessions</h2>
          {sessions.length === 0 ? (
            <p>No sessions yet. Start your first session!</p>
          ) : (
            sessions.map(s => (
              <div key={s.id} style={styles.sessionItem}>
                <span style={{ color: s.status === 'ACTIVE' ? 'green' : '#333' }}>
                  {s.status}
                </span>
                <span>{s.durationMinutes ? `${s.durationMinutes} mins` : 'In progress'}</span>
                <span>Score: {s.focusScore ? s.focusScore.toFixed(1) : '-'}</span>
              </div>
            ))
          )}
        </div>

        {prediction && (
          <div style={styles.predictionCard}>
            <h2>AI Recommendation</h2>
            <div style={styles.predictionItem}>
              <span>Predicted Focus Score</span>
              <strong>{prediction.predicted_focus_score}</strong>
            </div>
            <div style={styles.predictionItem}>
              <span>Recommended Session</span>
              <strong>{prediction.recommended_session_duration} mins</strong>
            </div>
            <div style={styles.predictionItem}>
              <span>Recommended Break</span>
              <strong>{prediction.recommended_break_duration} mins</strong>
            </div>
            <div style={styles.predictionItem}>
              <span>Best Study Time</span>
              <strong>{prediction.optimal_study_time}</strong>
            </div>
            <div style={styles.predictionItem}>
              <span>Productivity Score</span>
              <strong>{prediction.productivity_score}</strong>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f2f5', fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', backgroundColor: '#4f46e5', color: '#fff' },
  logo: { margin: 0 },
  nav: { display: 'flex', gap: '12px', alignItems: 'center' },
  navBtn: { padding: '8px 16px', backgroundColor: 'transparent', color: '#fff', border: '1px solid #fff', borderRadius: '8px', cursor: 'pointer' },
  logoutBtn: { padding: '8px 16px', backgroundColor: '#fff', color: '#4f46e5', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  main: { padding: '32px', display: 'flex', gap: '24px', flexWrap: 'wrap' },
  timerCard: { background: '#fff', borderRadius: '12px', padding: '32px', flex: '1', minWidth: '280px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  timer: { fontSize: '64px', fontWeight: 'bold', color: '#4f46e5', margin: '16px 0' },
  startBtn: { padding: '12px 32px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  stopBtn: { padding: '12px 32px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' },
  message: { color: '#4f46e5', marginBottom: '12px' },
  sessionsCard: { background: '#fff', borderRadius: '12px', padding: '32px', flex: '2', minWidth: '280px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  sessionItem: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #eee' },
  predictionCard: { background: '#fff', borderRadius: '12px', padding: '32px', flex: '1', minWidth: '280px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', borderTop: '4px solid #4f46e5' },
  predictionItem: { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee', fontSize: '14px' }
};