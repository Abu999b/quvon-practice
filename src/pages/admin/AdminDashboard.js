import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/admin/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{display:'flex',justifyContent:'center',paddingTop:80}}><div className="spinner" style={{width:40,height:40}} /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your EdTech platform</p>
      </div>

      <div className="grid-4" style={{marginBottom:32}}>
        {[
          { label: 'Total Students', value: stats?.totalStudents ?? 0, icon: '👥', color: 'var(--accent)' },
          { label: 'Total Courses', value: stats?.totalCourses ?? 0, icon: '📚', color: 'var(--accent2)' },
          { label: 'Active Enrollments', value: stats?.totalProgress ?? 0, icon: '🎯', color: 'var(--accent3)' },
          { label: 'Completion Rate', value: stats?.totalStudents > 0 ? `${Math.round((stats.totalProgress / (stats.totalStudents * (stats.totalCourses || 1))) * 100)}%` : '0%', icon: '🏆', color: 'var(--warning)' },
        ].map((s, i) => (
          <div className="card stat-card" key={i}>
            <div style={{fontSize:32,marginBottom:12}}>{s.icon}</div>
            <div className="stat-value" style={{background:`linear-gradient(135deg, ${s.color}, ${s.color}88)`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{fontSize:16,marginBottom:20}}>⚡ Quick Actions</h2>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <Link to="/admin/courses" className="btn btn-primary">📚 Manage Courses</Link>
            <Link to="/admin/students" className="btn btn-secondary">👥 Manage Students</Link>
            <Link to="/admin/progress" className="btn btn-secondary">📊 View All Progress</Link>
          </div>
        </div>

        <div className="card">
          <h2 style={{fontSize:16,marginBottom:20}}>🆕 Recent Students</h2>
          {stats?.recentStudents?.length === 0 && <p style={{color:'var(--text-muted)',fontSize:14}}>No students yet</p>}
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {stats?.recentStudents?.map(s => (
              <div key={s._id} style={{display:'flex',alignItems:'center',gap:12}}>
                <div className="user-avatar" style={{width:32,height:32,fontSize:12,background:'linear-gradient(135deg,var(--accent),var(--accent2))',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flexShrink:0}}>
                  {s.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{fontSize:14,fontWeight:500}}>{s.name}</div>
                  <div style={{fontSize:12,color:'var(--text-muted)'}}>{s.email}</div>
                </div>
                <div style={{marginLeft:'auto',fontSize:11,color:'var(--text-muted)'}}>
                  {new Date(s.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
