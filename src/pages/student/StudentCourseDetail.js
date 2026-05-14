import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const typeIcons = { article: '📄', problem: '🧩', video: '🎥', other: '🔗' };
const typeBadge = { article: 'badge-accent', problem: 'badge-warning', video: 'badge-success', other: 'badge-pink' };
const WHATSAPP = process.env.REACT_APP_TEACHER_WHATSAPP || '91XXXXXXXXXX';

export default function StudentCourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState({ percentage: 0, completedResourceIds: [], completedResources: 0, totalResources: 0 });
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);

  const fetchProgress = () =>
    axios.get(`/student/progress/${id}`).then(r => setProgress(r.data));

  useEffect(() => {
    Promise.all([
      axios.get(`/courses/${id}`),
      axios.get(`/student/progress/${id}`)
    ]).then(([c, p]) => {
      setCourse(c.data);
      setProgress(p.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleResourceClick = async (resource) => {
    // Open link in new tab
    window.open(resource.url, '_blank', 'noopener,noreferrer');

    // Mark as completed if not already
    if (!progress.completedResourceIds.includes(resource._id)) {
      setCompleting(resource._id);
      try {
        const { data } = await axios.post(`/student/progress/${id}/complete/${resource._id}`);
        setProgress(prev => ({
          ...prev,
          percentage: data.percentage,
          completedResourceIds: data.completedResourceIds,
          completedResources: data.completedResourceIds.length,
        }));
      } catch (e) {
        console.error('Progress update failed', e);
      } finally {
        setCompleting(null);
      }
    }
  };

  const openWhatsApp = () => {
    const msg = encodeURIComponent(`Hi Teacher, I have a doubt about the course: "${course?.title}"`);
    window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank');
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );
  if (!course) return <div>Course not found</div>;

  const completed = progress.completedResourceIds || [];

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <Link to="/student/learning" style={{ fontSize: 13, color: 'var(--text-muted)' }}>← Back to My Learning</Link>
      </div>

      {/* Course header */}
      <div className="card" style={{ marginBottom: 28, background: 'linear-gradient(135deg, rgba(124,111,255,0.08), rgba(255,111,168,0.05))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 22, marginBottom: 8 }}>{course.title}</h1>
            {course.description && <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6 }}>{course.description}</p>}
            {course.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {course.tags.map(t => <span key={t} className="badge badge-pink">{t}</span>)}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'center', padding: '8px 20px', background: 'var(--bg3)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'Space Mono, monospace', fontSize: 32, fontWeight: 700, color: progress.percentage === 100 ? 'var(--success)' : 'var(--accent)' }}>
              {progress.percentage}%
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Complete</div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div className="progress-bar" style={{ height: 8 }}>
            <div className="progress-bar-fill" style={{ width: `${progress.percentage}%` }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            {completed.length} of {course.resources?.length || 0} resources completed
            {progress.percentage === 100 && ' 🎉 Course Completed!'}
          </div>
        </div>
      </div>

      {/* Resources */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 16 }}>📋 Course Resources</h2>
        <button className="btn btn-sm"
          onClick={openWhatsApp}
          style={{ background: 'linear-gradient(135deg,#25D366,#128C7E)', color: '#fff', border: 'none' }}>
          💬 Ask Doubts
        </button>
      </div>

      {course.resources?.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>No resources yet</h3>
          <p>Your teacher hasn't added resources to this course yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {course.resources?.map((r, i) => {
            const isDone = completed.includes(r._id);
            const isCompleting = completing === r._id;
            return (
              <div key={r._id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 16,
                  padding: 18, borderRadius: 'var(--radius-lg)',
                  background: isDone ? 'rgba(0,212,170,0.06)' : 'var(--card)',
                  border: `1px solid ${isDone ? 'rgba(0,212,170,0.25)' : 'var(--border)'}`,
                  transition: 'all 0.2s ease',
                }}>
                {/* Completion indicator */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                  background: isDone ? 'rgba(0,212,170,0.2)' : 'var(--bg3)',
                  border: `2px solid ${isDone ? 'var(--success)' : 'var(--border)'}`,
                  color: isDone ? 'var(--success)' : 'var(--text-muted)',
                }}>
                  {isCompleting ? <div className="spinner" style={{ width: 14, height: 14 }} /> : isDone ? '✓' : i + 1}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 16 }}>{typeIcons[r.type]}</span>
                    <span style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>{r.title}</span>
                    <span className={`badge ${typeBadge[r.type]}`}>{r.type}</span>
                    {isDone && <span className="badge badge-success">✅ Done</span>}
                  </div>
                  {r.description && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 10 }}>{r.description}</p>
                  )}
                  <button
                    className="btn btn-sm"
                    onClick={() => handleResourceClick(r)}
                    style={{
                      background: isDone ? 'rgba(0,212,170,0.1)' : 'rgba(124,111,255,0.1)',
                      color: isDone ? 'var(--success)' : 'var(--accent)',
                      border: `1px solid ${isDone ? 'rgba(0,212,170,0.3)' : 'rgba(124,111,255,0.3)'}`,
                    }}>
                    {isDone ? '🔁 Revisit' : '🚀 Open & Complete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Completion banner */}
      {progress.percentage === 100 && (
        <div className="card" style={{ marginTop: 28, textAlign: 'center', background: 'linear-gradient(135deg, rgba(0,212,170,0.1), rgba(124,111,255,0.1))', border: '1px solid rgba(0,212,170,0.3)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Congratulations!</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>You've completed all resources in <strong>{course.title}</strong></p>
        </div>
      )}
    </div>
  );
}
