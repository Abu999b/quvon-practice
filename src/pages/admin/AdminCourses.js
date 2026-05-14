import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', tags: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetch = () => axios.get('/courses').then(r => setCourses(r.data)).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await axios.post('/courses', { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) });
      setShowModal(false);
      setForm({ title: '', description: '', tags: '' });
      fetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    await axios.delete(`/courses/${id}`);
    fetch();
  };

  return (
    <div>
      <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div>
          <h1>Courses</h1>
          <p>Create and manage your courses</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Course</button>
      </div>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',paddingTop:60}}><div className="spinner" style={{width:36,height:36}} /></div>
      ) : courses.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📚</div><h3>No courses yet</h3><p>Create your first course to get started</p></div>
      ) : (
        <div className="grid-3">
          {courses.map(c => (
            <div className="card" key={c._id} style={{display:'flex',flexDirection:'column',gap:12}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <h3 style={{fontSize:16,fontFamily:'Space Mono, monospace'}}>{c.title}</h3>
                <span className="badge badge-accent">{c.resources?.length || 0} resources</span>
              </div>
              {c.description && <p style={{fontSize:13,color:'var(--text-muted)',lineHeight:1.5}}>{c.description}</p>}
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {c.tags?.map(t => <span key={t} className="badge badge-pink">{t}</span>)}
              </div>
              <div style={{fontSize:12,color:'var(--text-muted)'}}>
                👥 {c.enrolledStudents?.length || 0} students enrolled
              </div>
              <div style={{display:'flex',gap:8,marginTop:'auto'}}>
                <Link to={`/admin/courses/${c._id}`} className="btn btn-secondary btn-sm" style={{flex:1,justifyContent:'center'}}>✏️ Manage</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h2>Create New Course</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Course Title *</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. DSA Fundamentals" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="What will students learn?" rows={3} style={{resize:'vertical'}} />
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="DSA, Arrays, Sorting" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner" />Creating...</> : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
