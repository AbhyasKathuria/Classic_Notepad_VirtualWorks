import React, { useState, useEffect } from 'react'
import { ToastProvider } from './ToastContext'
import AuthPage from './AuthPage'
import NotesPage from './NotesPage'

function AppInner() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (stored && token) {
      try { setUser(JSON.parse(stored)) } catch { /* invalid json */ }
    }
    setChecking(false)
  }, [])

  const handleAuth = (u) => setUser(u)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (checking) return null

  return user
    ? <NotesPage user={user} onLogout={handleLogout} />
    : <AuthPage onAuth={handleAuth} />
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  )
}
