import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentProgress, setStudentProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get('/admin/students').then(r => setStudents(r.data)).finally(() => setLoading(false));
  }, []);

  const viewProgress = async (student) => {
    setSelectedStudent(student);
    setProgressLoading(true);
    try {
      const { data } = await axios.get(`/admin/students/${student._id}/progress`);
      setStudentProgress(data);
    } finally { setProgressLoading(false); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <p>All registered students on the platform</p>
      </div>

      <div style={{marginBottom:20}}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name or email..." style={{maxWidth:360}} />
      </div>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',paddingTop:60}}><div className="spinner" style={{width:36,height:36}} /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">👥</div><h3>No students found</h3></div>
      ) : (
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Enrolled Courses</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <div style={{width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13,flexShrink:0}}>
                          {s.name?.[0]?.toUpperCase()}
                        </div>
                        <span style={{fontWeight:500}}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{color:'var(--text-muted)',fontSize:13}}>{s.email}</td>
                    <td style={{color:'var(--text-muted)',fontSize:13}}>{s.phone || '—'}</td>
                    <td><span className="badge badge-accent">{s.enrolledCourses?.length || 0} courses</span></td>
                    <td style={{color:'var(--text-muted)',fontSize:13}}>{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => viewProgress(s)}>📊 Progress</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Progress Modal */}
      {selectedStudent && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelectedStudent(null)}>
          <div className="modal" style={{maxWidth:600}}>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
              <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:18}}>
                {selectedStudent.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h2 style={{marginBottom:2}}>{selectedStudent.name}'s Progress</h2>
                <div style={{fontSize:13,color:'var(--text-muted)'}}>{selectedStudent.email}</div>
              </div>
            </div>

            {progressLoading ? (
              <div style={{display:'flex',justifyContent:'center',padding:40}}><div className="spinner" style={{width:32,height:32}} /></div>
            ) : studentProgress?.progress?.length === 0 ? (
              <div className="empty-state" style={{padding:'30px 0'}}>
                <div className="empty-icon">📊</div>
                <h3>No course progress yet</h3>
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:16,maxHeight:400,overflowY:'auto'}}>
                {studentProgress?.progress?.map(p => (
                  <div key={p.course._id} style={{padding:16,background:'var(--bg3)',borderRadius:'var(--radius)',border:'1px solid var(--border)'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                      <span style={{fontWeight:600,fontSize:14}}>{p.course.title}</span>
                      <span style={{fontFamily:'Space Mono, monospace',fontSize:16,color: p.percentage === 100 ? 'var(--success)' : 'var(--accent)'}}>
                        {p.percentage}%
                      </span>
                    </div>
                    <div className="progress-bar" style={{marginBottom:8}}>
                      <div className="progress-bar-fill" style={{width:`${p.percentage}%`}} />
                    </div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text-muted)'}}>
                      <span>{p.completedResources}/{p.totalResources} resources completed</span>
                      <span>Last active: {new Date(p.lastAccessed).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
