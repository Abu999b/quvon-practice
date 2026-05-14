import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const WHATSAPP = process.env.REACT_APP_TEACHER_WHATSAPP || '91XXXXXXXXXX';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/student/dashboard').then(r => setSummary(r.data)).finally(() => setLoading(false));
  }, []);

  const openWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=Hi%20Teacher%2C%20I%20have%20a%20doubt!`, '_blank');
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p>Keep up the great work on your learning journey</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 32 }}>
        {[
          { label: 'Enrolled Courses', value: summary?.totalCourses ?? 0, icon: '📚', color: 'var(--accent)' },
          { label: 'Completed', value: summary?.completedCourses ?? 0, icon: '🏆', color: 'var(--success)' },
          { label: 'Resources Done', value: summary?.completedResources ?? 0, icon: '✅', color: 'var(--accent2)' },
          { label: 'Total Resources', value: summary?.totalResources ?? 0, icon: '🎯', color: 'var(--warning)' },
        ].map((s, i) => (
          <div className="card stat-card" key={i}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div className="stat-value" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}88)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {s.value}
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Overall progress bar */}
      {summary?.totalResources > 0 && (
        <div className="card" style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: 15 }}>📈 Overall Progress</h2>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: 18, color: 'var(--accent)' }}>
              {Math.round((summary.completedResources / summary.totalResources) * 100)}%
            </span>
          </div>
          <div className="progress-bar" style={{ height: 10 }}>
            <div className="progress-bar-fill" style={{ width: `${Math.round((summary.completedResources / summary.totalResources) * 100)}%` }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            {summary.completedResources} of {summary.totalResources} resources completed across all courses
          </div>
        </div>
      )}

      {/* Course cards */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 16 }}>📚 Your Courses</h2>
        <Link to="/student/learning" style={{ fontSize: 13, color: 'var(--accent)' }}>View all →</Link>
      </div>

      {summary?.courses?.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No courses yet</h3>
          <p>Your teacher will enroll you in courses soon</p>
        </div>
      ) : (
        <div className="grid-3" style={{ marginBottom: 28 }}>
          {summary?.courses?.slice(0, 3).map(c => (
            <Link to={`/student/learning/${c._id}`} key={c._id} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <h3 style={{ fontSize: 14, fontFamily: 'Space Mono, monospace', lineHeight: 1.4, flex: 1, marginRight: 8 }}>{c.title}</h3>
                  {c.percentage === 100 && <span className="badge badge-success">✅</span>}
                </div>
                <div className="progress-bar" style={{ marginBottom: 8 }}>
                  <div className="progress-bar-fill" style={{ width: `${c.percentage}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>{c.percentage}% complete</span>
                  <span>Last: {new Date(c.lastAccessed).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Ask doubts CTA */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(37,211,102,0.08), rgba(18,140,126,0.08))', border: '1px solid rgba(37,211,102,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, marginBottom: 4 }}>💬 Have a doubt?</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your teacher is just a message away on WhatsApp</p>
        </div>
        <button className="btn" onClick={openWhatsApp}
          style={{ background: 'linear-gradient(135deg,#25D366,#128C7E)', color: '#fff', border: 'none' }}>
          💬 Ask on WhatsApp
        </button>
      </div>
    </div>
  );
}
