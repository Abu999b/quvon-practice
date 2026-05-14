import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const resourceTypes = ['article', 'problem', 'video', 'other'];
const typeIcons = { article: '📄', problem: '🧩', video: '🎥', other: '🔗' };
const typeBadge = { article: 'badge-accent', problem: 'badge-warning', video: 'badge-success', other: 'badge-pink' };

export default function AdminCourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [editResource, setEditResource] = useState(null);
  const [resForm, setResForm] = useState({ title: '', url: '', type: 'article', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchCourse = () => axios.get(`/courses/${id}`).then(r => setCourse(r.data));
  const fetchStudents = () => axios.get('/admin/students').then(r => setAllStudents(r.data));

  useEffect(() => {
    Promise.all([fetchCourse(), fetchStudents()]).finally(() => setLoading(false));
  }, [id]);

  const openAddResource = () => {
    setEditResource(null);
    setResForm({ title: '', url: '', type: 'article', description: '' });
    setError('');
    setShowResourceModal(true);
  };

  const openEditResource = (r) => {
    setEditResource(r);
    setResForm({ title: r.title, url: r.url, type: r.type, description: r.description || '' });
    setError('');
    setShowResourceModal(true);
  };

  const handleSaveResource = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      if (editResource) {
        await axios.put(`/courses/${id}/resources/${editResource._id}`, resForm);
      } else {
        await axios.post(`/courses/${id}/resources`, resForm);
      }
      await fetchCourse();
      setShowResourceModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save resource');
    } finally { setSaving(false); }
  };

  const handleDeleteResource = async (rid) => {
    if (!window.confirm('Delete this resource?')) return;
    await axios.delete(`/courses/${id}/resources/${rid}`);
    fetchCourse();
  };

  const handleEnroll = async (studentId) => {
    await axios.post('/admin/enroll', { studentId, courseId: id });
    await fetchCourse();
  };

  const handleUnenroll = async (studentId) => {
    if (!window.confirm('Remove this student from the course?')) return;
    await axios.delete(`/admin/enroll/${studentId}/${id}`);
    fetchCourse();
  };

  const unenrolledStudents = allStudents.filter(
    s => !course?.enrolledStudents?.some(e => e._id === s._id)
  );

  if (loading) return <div style={{display:'flex',justifyContent:'center',paddingTop:80}}><div className="spinner" style={{width:36,height:36}} /></div>;
  if (!course) return <div>Course not found</div>;

  return (
    <div>
      <div style={{marginBottom:8}}>
        <Link to="/admin/courses" style={{fontSize:13,color:'var(--text-muted)'}}>← Back to Courses</Link>
      </div>
      <div className="page-header" style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div>
          <h1>{course.title}</h1>
          <p>{course.description || 'No description'}</p>
        </div>
        <div style={{display:'flex',gap:10}}>
          <button className="btn btn-success" onClick={() => setShowEnrollModal(true)}>➕ Enroll Student</button>
          <button className="btn btn-primary" onClick={openAddResource}>+ Add Resource</button>
        </div>
      </div>

      <div className="grid-2" style={{marginBottom:32}}>
        {/* Resources */}
        <div className="card">
          <h2 style={{fontSize:16,marginBottom:20}}>📋 Resources ({course.resources?.length || 0})</h2>
          {course.resources?.length === 0 && (
            <div className="empty-state" style={{padding:'30px 0'}}>
              <div className="empty-icon">📄</div>
              <h3>No resources yet</h3>
              <p>Add articles and problems for students</p>
            </div>
          )}
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {course.resources?.map((r, i) => (
              <div key={r._id} style={{display:'flex',alignItems:'flex-start',gap:12,padding:12,background:'var(--bg3)',borderRadius:'var(--radius)',border:'1px solid var(--border)'}}>
                <div style={{fontSize:20,flexShrink:0}}>{typeIcons[r.type]}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                    <span style={{fontSize:14,fontWeight:600,flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.title}</span>
                    <span className={`badge ${typeBadge[r.type]}`}>{r.type}</span>
                  </div>
                  {r.description && <p style={{fontSize:12,color:'var(--text-muted)',marginBottom:4,lineHeight:1.4}}>{r.description}</p>}
                  <a href={r.url} target="_blank" rel="noreferrer" style={{fontSize:12,color:'var(--accent)',display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.url}</a>
                </div>
                <div style={{display:'flex',gap:6,flexShrink:0}}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEditResource(r)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteResource(r._id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enrolled students */}
        <div className="card">
          <h2 style={{fontSize:16,marginBottom:20}}>👥 Enrolled Students ({course.enrolledStudents?.length || 0})</h2>
          {course.enrolledStudents?.length === 0 && (
            <div className="empty-state" style={{padding:'30px 0'}}>
              <div className="empty-icon">👤</div>
              <h3>No students enrolled</h3>
              <p>Enroll students to give them access</p>
            </div>
          )}
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {course.enrolledStudents?.map(s => (
              <div key={s._id} style={{display:'flex',alignItems:'center',gap:12,padding:10,background:'var(--bg3)',borderRadius:'var(--radius)',border:'1px solid var(--border)'}}>
                <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13,flexShrink:0}}>
                  {s.name?.[0]?.toUpperCase()}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:500}}>{s.name}</div>
                  <div style={{fontSize:12,color:'var(--text-muted)'}}>{s.email}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleUnenroll(s._id)}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resource Modal */}
      {showResourceModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowResourceModal(false)}>
          <div className="modal">
            <h2>{editResource ? 'Edit Resource' : 'Add Resource'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSaveResource}>
              <div className="form-group">
                <label>Title *</label>
                <input value={resForm.title} onChange={e => setResForm({...resForm, title: e.target.value})} placeholder="e.g. Introduction to Arrays" required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={resForm.type} onChange={e => setResForm({...resForm, type: e.target.value})}>
                  {resourceTypes.map(t => <option key={t} value={t}>{typeIcons[t]} {t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>URL *</label>
                <input value={resForm.url} onChange={e => setResForm({...resForm, url: e.target.value})} placeholder="https://..." required />
              </div>
              <div className="form-group">
                <label>Short Description</label>
                <textarea value={resForm.description} onChange={e => setResForm({...resForm, description: e.target.value})} placeholder="Brief description of this resource..." rows={2} style={{resize:'vertical'}} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowResourceModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner" />Saving...</> : editResource ? 'Update' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Modal */}
      {showEnrollModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowEnrollModal(false)}>
          <div className="modal">
            <h2>Enroll a Student</h2>
            {unenrolledStudents.length === 0 ? (
              <p style={{color:'var(--text-muted)',fontSize:14}}>All registered students are already enrolled in this course.</p>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:10,maxHeight:400,overflowY:'auto'}}>
                {unenrolledStudents.map(s => (
                  <div key={s._id} style={{display:'flex',alignItems:'center',gap:12,padding:12,background:'var(--bg3)',borderRadius:'var(--radius)',border:'1px solid var(--border)'}}>
                    <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13,flexShrink:0}}>
                      {s.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:500}}>{s.name}</div>
                      <div style={{fontSize:12,color:'var(--text-muted)'}}>{s.email}</div>
                    </div>
                    <button className="btn btn-success btn-sm" onClick={() => handleEnroll(s._id)}>Enroll</button>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowEnrollModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
