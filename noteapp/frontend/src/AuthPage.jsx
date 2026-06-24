import React, { useState } from 'react'
import { authAPI } from './api'
import { useToast } from './ToastContext'
import { Eye, EyeOff, Lock, Mail, User, FileText } from 'lucide-react'

export default function AuthPage({ onAuth }) {
  const toast = useToast()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [lockInfo, setLockInfo] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (mode === 'register' && form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address.'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    setLockInfo(null)
    try {
      let res
      if (mode === 'register') {
        res = await authAPI.register({ name: form.name, email: form.email, password: form.password })
        toast('Account created successfully. Welcome!', 'success')
      } else {
        res = await authAPI.login({ email: form.email, password: form.password })
        toast(`Welcome back, ${res.data.user.name}!`, 'success')
      }
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      onAuth(res.data.user)
    } catch (err) {
      const detail = err.response?.data?.detail || 'Something went wrong.'
      const status = err.response?.status
      if (status === 423) {
        setLockInfo(detail)
      } else if (status === 409) {
        setErrors({ email: detail })
      } else if (detail.toLowerCase().includes('email')) {
        setErrors({ email: detail })
      } else if (detail.toLowerCase().includes('password')) {
        setErrors({ password: detail })
      } else {
        toast(detail, 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit() }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(145deg, #F5F5F7 0%, #EAEAEF 100%)',
      padding: '1.5rem'
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: 56, height: 56,
            background: 'var(--accent)', borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem', boxShadow: '0 8px 24px rgba(0,113,227,0.25)'
          }}>
            <FileText size={28} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>NoteApp</h1>
          <p style={{ fontSize: '0.875rem' }}>
            {mode === 'login' ? 'Sign in to access your notes.' : 'Create your account to get started.'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)', borderRadius: 'var(--radius-xl)',
          padding: '2rem', boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border-light)'
        }}>
          {/* Tab toggle */}
          <div style={{
            display: 'flex', background: 'var(--surface-secondary)',
            borderRadius: 'var(--radius-sm)', padding: 4, marginBottom: '1.75rem',
            border: '1px solid var(--border-light)'
          }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setErrors({}); setLockInfo(null) }}
                style={{
                  flex: 1, padding: '0.5rem', borderRadius: 6, fontSize: '0.875rem', fontWeight: 500,
                  background: mode === m ? 'var(--surface)' : 'transparent',
                  color: mode === m ? 'var(--text-primary)' : 'var(--text-tertiary)',
                  boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.2s'
                }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Lock alert */}
            {lockInfo && (
              <div style={{
                background: 'var(--warning-light)', border: '1px solid var(--warning)',
                borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
                fontSize: '0.875rem', color: '#92400e', display: 'flex', alignItems: 'center', gap: 8
              }}>
                <Lock size={14} />
                <span>{lockInfo}</span>
              </div>
            )}

            {/* Name (register only) */}
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input
                    type="text" placeholder="Abhyas Kathuria"
                    value={form.name} onChange={e => set('name', e.target.value)}
                    onKeyDown={handleKey}
                    className={errors.name ? 'error' : ''}
                    style={{ paddingLeft: '2.2rem' }}
                  />
                </div>
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
            )}

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => set('email', e.target.value)}
                  onKeyDown={handleKey}
                  className={errors.email ? 'error' : ''}
                  style={{ paddingLeft: '2.2rem' }}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => set('password', e.target.value)}
                  onKeyDown={handleKey}
                  className={errors.password ? 'error' : ''}
                  style={{ paddingLeft: '2.2rem', paddingRight: '2.5rem' }}
                />
                <button className="btn-icon" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
              {mode === 'login' && !errors.password && (
                <span className="form-hint">Account locks for 5 min after 3 failed attempts.</span>
              )}
            </div>

            <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ marginTop: 4 }}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginTop: '1.5rem' }}>
          VirtualWorks Lab · NoteApp v1.0
        </p>
      </div>
    </div>
  )
}
