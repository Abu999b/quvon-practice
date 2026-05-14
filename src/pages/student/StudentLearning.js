import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function StudentLearning() {
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/courses'),
      axios.get('/student/progress')
    ]).then(([c, p]) => {
      setCourses(c.data);
      setProgress(p.data);
    }).finally(() => setLoading(false));
  }, []);

  const getProgress = (courseId) =>
    progress.find(p => p.course?._id === courseId) || { percentage: 0, completedResources: 0, totalResources: 0 };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>My Learning</h1>
        <p>All your enrolled courses</p>
      </div>

      {courses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No courses enrolled yet</h3>
          <p>Your teacher will add you to courses. Check back soon!</p>
        </div>
      ) : (
        <div className="grid-3">
          {courses.map(c => {
            const p = getProgress(c._id);
            return (
              <Link to={`/student/learning/${c._id}`} key={c._id} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {/* Course header */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <h3 style={{ fontSize: 15, fontFamily: 'Space Mono, monospace', lineHeight: 1.4, flex: 1, marginRight: 8 }}>{c.title}</h3>
                      {p.percentage === 100
                        ? <span className="badge badge-success">Done ✅</span>
                        : p.percentage > 0
                          ? <span className="badge badge-accent">Active</span>
                          : <span className="badge badge-warning">New</span>}
                    </div>
                    {c.description && (
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {c.description.length > 80 ? c.description.slice(0, 80) + '...' : c.description}
                      </p>
                    )}
                  </div>

                  {/* Tags */}
                  {c.tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {c.tags.map(t => <span key={t} className="badge badge-pink">{t}</span>)}
                    </div>
                  )}

                  {/* Progress */}
                  <div style={{ marginTop: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                      <span>{c.resources?.length || 0} resources</span>
                      <span>{p.percentage}% complete</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${p.percentage}%` }} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                      {p.completedResources}/{p.totalResources} completed
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
