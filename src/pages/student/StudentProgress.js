import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const typeIcons = { article: '📄', problem: '🧩', video: '🎥', other: '🔗' };

export default function StudentProgress() {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    axios.get('/student/progress').then(r => setProgress(r.data)).finally(() => setLoading(false));
  }, []);

  const overall = progress.length > 0
    ? Math.round(progress.reduce((sum, p) => sum + p.percentage, 0) / progress.length)
    : 0;

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>My Progress</h1>
        <p>Track your learning journey across all courses</p>
      </div>

      {progress.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No progress yet</h3>
          <p>Enroll in a course and start learning!</p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid-3" style={{ marginBottom: 28 }}>
            {[
              { label: 'Courses Enrolled', value: progress.length, icon: '📚', color: 'var(--accent)' },
              { label: 'Courses Completed', value: progress.filter(p => p.percentage === 100).length, icon: '🏆', color: 'var(--success)' },
              { label: 'Avg Completion', value: `${overall}%`, icon: '🎯', color: 'var(--accent2)' },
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

          {/* Per-course breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {progress.map(p => (
              <div key={p._id} className="card">
                <div
                  style={{ cursor: 'pointer' }}
                  onClick={() => setExpanded(expanded === p._id ? null : p._id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: 16, marginBottom: 4 }}>{p.course?.title}</h3>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        Started: {new Date(p.startedAt).toLocaleDateString()} · Last active: {new Date(p.lastAccessed).toLocaleDateString()}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {p.percentage === 100
                        ? <span className="badge badge-success">✅ Completed</span>
                        : p.percentage > 0
                          ? <span className="badge badge-accent">🔄 In Progress</span>
                          : <span className="badge badge-warning">⏳ Not Started</span>}
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: 20, color: p.percentage === 100 ? 'var(--success)' : 'var(--accent)' }}>
                        {p.percentage}%
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{expanded === p._id ? '▲' : '▼'}</span>
                    </div>
                  </div>
                  <div className="progress-bar" style={{ height: 8 }}>
                    <div className="progress-bar-fill" style={{ width: `${p.percentage}%` }} />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    {p.completedResources} of {p.totalResources} resources completed
                  </div>
                </div>

                {/* Expanded resource list */}
                {expanded === p._id && p.course?.resources?.length > 0 && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {p.course.resources.map((r, i) => {
                        const isDone = p.completedResourceIds?.includes(r._id);
                        return (
                          <div key={r._id} style={{
                            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                            background: isDone ? 'rgba(0,212,170,0.05)' : 'var(--bg3)',
                            borderRadius: 'var(--radius)',
                            border: `1px solid ${isDone ? 'rgba(0,212,170,0.2)' : 'transparent'}`,
                          }}>
                            <div style={{
                              width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                              background: isDone ? 'rgba(0,212,170,0.2)' : 'var(--bg2)',
                              border: `2px solid ${isDone ? 'var(--success)' : 'var(--border)'}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 11, color: isDone ? 'var(--success)' : 'var(--text-muted)',
                            }}>{isDone ? '✓' : i + 1}</div>
                            <span style={{ fontSize: 13 }}>{typeIcons[r.type]}</span>
                            <span style={{ fontSize: 13, flex: 1, color: isDone ? 'var(--text)' : 'var(--text-muted)' }}>{r.title}</span>
                            {isDone
                              ? <span className="badge badge-success" style={{ fontSize: 10 }}>Done</span>
                              : <span className="badge badge-warning" style={{ fontSize: 10 }}>Pending</span>}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <Link to={`/student/learning/${p.course._id}`} className="btn btn-primary btn-sm">
                        {p.percentage === 100 ? '🔁 Review Course' : '▶ Continue Learning'}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
