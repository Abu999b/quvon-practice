import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminProgress() {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');

  useEffect(() => {
    axios.get('/admin/progress').then(r => setProgress(r.data)).finally(() => setLoading(false));
  }, []);

  const courses = [...new Set(progress.map(p => p.course?.title))].filter(Boolean);

  const filtered = progress.filter(p => {
    const matchSearch = !search ||
      p.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.student?.email?.toLowerCase().includes(search.toLowerCase());
    const matchCourse = !filterCourse || p.course?.title === filterCourse;
    return matchSearch && matchCourse;
  });

  const avgCompletion = filtered.length > 0
    ? Math.round(filtered.reduce((sum, p) => sum + p.percentage, 0) / filtered.length)
    : 0;

  return (
    <div>
      <div className="page-header">
        <h1>Progress Overview</h1>
        <p>Track all student progress across courses</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Records', value: filtered.length, icon: '📊' },
          { label: 'Avg Completion', value: `${avgCompletion}%`, icon: '🎯' },
          { label: 'Fully Completed', value: filtered.filter(p => p.percentage === 100).length, icon: '🏆' },
        ].map((s, i) => (
          <div className="card stat-card" key={i}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search student..."
          style={{ maxWidth: 280 }}
        />
        <select
          value={filterCourse}
          onChange={e => setFilterCourse(e.target.value)}
          style={{ maxWidth: 240 }}
        >
          <option value="">All Courses</option>
          {courses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
          <div className="spinner" style={{ width: 36, height: 36 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No progress data found</h3>
          <p>Enroll students in courses to track progress</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Progress</th>
                  <th>Completed</th>
                  <th>Last Active</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                          {p.student?.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{p.student?.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.student?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, fontWeight: 500 }}>{p.course?.title}</td>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-bar-fill" style={{ width: `${p.percentage}%` }} />
                        </div>
                        <span style={{ fontSize: 13, fontFamily: 'Space Mono, monospace', color: p.percentage === 100 ? 'var(--success)' : 'var(--accent)', minWidth: 36 }}>
                          {p.percentage}%
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.completed}/{p.totalResources}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {new Date(p.lastAccessed).toLocaleDateString()}
                    </td>
                    <td>
                      {p.percentage === 100
                        ? <span className="badge badge-success">✅ Completed</span>
                        : p.percentage > 0
                          ? <span className="badge badge-accent">🔄 In Progress</span>
                          : <span className="badge badge-warning">⏳ Not Started</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
