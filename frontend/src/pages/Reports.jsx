import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

export default function Reports() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await API.get('/sessions/my');
      const completed = res.data.filter(s => s.status === 'COMPLETED' && s.focusScore);
      setSessions(completed);
      const data = completed.map((s, i) => ({
        session: `S${i + 1}`,
        focusScore: s.focusScore?.toFixed(1),
        duration: s.durationMinutes || 0
      }));
      setChartData(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const avgScore = sessions.length
    ? (sessions.reduce((sum, s) => sum + s.focusScore, 0) / sessions.length).toFixed(1)
    : 0;

  const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>FocusAI</h1>
        <div style={styles.nav}>
          <button onClick={() => navigate('/dashboard')} style={styles.navBtn}>Dashboard</button>
          <button onClick={() => navigate('/admin')} style={styles.navBtn}>Admin</button>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.main}>
        <h2>My Reports</h2>

        {/* Stats Row */}
        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <h3>Total Sessions</h3>
            <div style={styles.statNumber}>{sessions.length}</div>
          </div>
          <div style={styles.statCard}>
            <h3>Avg Focus Score</h3>
            <div style={styles.statNumber}>{avgScore}</div>
          </div>
          <div style={styles.statCard}>
            <h3>Total Study Time</h3>
            <div style={styles.statNumber}>{totalMinutes} mins</div>
          </div>
        </div>

        {/* Focus Score Chart */}
        <div style={styles.chartCard}>
          <h3>Focus Score Over Sessions</h3>
          {chartData.length === 0 ? (
            <p>No data yet. Complete some sessions first.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="focusScore"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Focus Score"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Duration Chart */}
        <div style={styles.chartCard}>
          <h3>Session Duration (minutes)</h3>
          {chartData.length === 0 ? (
            <p>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="duration" fill="#4f46e5" name="Duration (mins)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Sessions Table */}
        <div style={styles.tableCard}>
          <h3>Session History</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Start Time</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Focus Score</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s, i) => (
                <tr key={s.id} style={styles.tableRow}>
                  <td style={styles.td}>{i + 1}</td>
                  <td style={styles.td}>{new Date(s.startTime).toLocaleString()}</td>
                  <td style={styles.td}>{s.durationMinutes || '-'} mins</td>
                  <td style={styles.td}>{s.focusScore?.toFixed(1)}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: s.status === 'COMPLETED' ? '#d1fae5' : '#fee2e2',
                      color: s.status === 'COMPLETED' ? '#065f46' : '#991b1b'
                    }}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
  chartCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  tableCard: { background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e5e7eb' },
  tableRow: { borderBottom: '1px solid #e5e7eb' },
  td: { padding: '12px 16px', color: '#374151' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }
};