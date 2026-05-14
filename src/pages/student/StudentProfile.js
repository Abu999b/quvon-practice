import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [pwMsg, setPwMsg] = useState('');
  const [pwMsgType, setPwMsgType] = useState('success');

  const showMsg = (m, type = 'success') => { setMsg(m); setMsgType(type); setTimeout(() => setMsg(''), 3000); };
  const showPwMsg = (m, type = 'success') => { setPwMsg(m); setPwMsgType(type); setTimeout(() => setPwMsg(''), 3000); };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.put('/auth/profile', form);
      updateUser(data);
      showMsg('Profile updated successfully!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Update failed', 'error');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showPwMsg('New passwords do not match', 'error'); return;
    }
    if (pwForm.newPassword.length < 6) {
      showPwMsg('Password must be at least 6 characters', 'error'); return;
    }
    setSavingPw(true);
    try {
      await axios.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      showPwMsg('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showPwMsg(err.response?.data?.message || 'Password change failed', 'error');
    } finally { setSavingPw(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your account details</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Profile Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Avatar card */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent3), var(--accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 32, margin: '0 auto 16px',
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 style={{ fontSize: 18, marginBottom: 4 }}>{user?.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{user?.email}</p>
            <div style={{ marginTop: 10 }}>
              <span className="badge badge-success">Student</span>
            </div>
            {user?.bio && (
              <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{user.bio}</p>
            )}
          </div>

          {/* Edit profile form */}
          <div className="card">
            <h2 style={{ fontSize: 16, marginBottom: 20 }}>✏️ Edit Profile</h2>
            {msg && <div className={`alert alert-${msgType}`}>{msg}</div>}
            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label>Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input value={user?.email} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 XXXXXXXXXX" />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  placeholder="Tell us a bit about yourself..."
                  rows={3} style={{ resize: 'vertical' }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? <><span className="spinner" />Saving...</> : '💾 Save Changes'}
              </button>
            </form>
          </div>
        </div>

        {/* Password + Account Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Account info */}
          <div className="card">
            <h2 style={{ fontSize: 16, marginBottom: 16 }}>ℹ️ Account Info</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Member Since', value: new Date(user?.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) },
                { label: 'Account Type', value: 'Student' },
                { label: 'Enrolled Courses', value: user?.enrolledCourses?.length || 0 },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Change password */}
          <div className="card">
            <h2 style={{ fontSize: 16, marginBottom: 20 }}>🔐 Change Password</h2>
            {pwMsg && <div className={`alert alert-${pwMsgType}`}>{pwMsg}</div>}
            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" value={pwForm.currentPassword}
                  onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  placeholder="••••••••" required />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" value={pwForm.newPassword}
                  onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  placeholder="Min 6 characters" required minLength={6} />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input type="password" value={pwForm.confirmPassword}
                  onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password" required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={savingPw}>
                {savingPw ? <><span className="spinner" />Changing...</> : '🔐 Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
