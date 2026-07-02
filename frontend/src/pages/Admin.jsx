import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>FocusAI Admin</h1>
        <div style={styles.nav}>
          <button onClick={() => navigate('/dashboard')} style={styles.navBtn}>Dashboard</button>
          <button onClick={() => navigate('/reports')} style={styles.navBtn}>Reports</button>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.main}>
        <h2>Admin Dashboard</h2>

        {!stats ? (
          <p>Loading stats...</p>
        ) : (
          <>
            <div style={styles.statsRow}>
              <div style={styles.statCard}>
                <h3>Total Users</h3>
                <div style={styles.statNumber}>{stats.totalUsers}</div>
              </div>
              <div style={styles.statCard}>
                <h3>Total Sessions</h3>
                <div style={styles.statNumber}>{stats.totalSessions}</div>
              </div>
              <div style={styles.statCard}>
                <h3>Avg Focus Score</h3>
                <div style={styles.statNumber}>{stats.avgFocusScore}</div>
              </div>
              <div style={styles.statCard}>
                <h3>Total Study Time</h3>
                <div style={styles.statNumber}>{stats.totalStudyMinutes} mins</div>
              </div>
            </div>

            <div style={styles.chartCard}>
              <h3>Sessions Per User</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.sessionsPerUser}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="username" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sessionCount" fill="#4f46e5" name="Sessions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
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
  main: { padding: '32px' },
  statsRow: { display: 'flex', gap: '24px', marginBottom: '24px', flexWrap: 'wrap' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '24px', flex: '1', minWidth: '160px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', borderTop: '4px solid #4f46e5' },
  statNumber: { fontSize: '36px', fontWeight: 'bold', color: '#4f46e5', marginTop: '8px' },
  chartCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }
};