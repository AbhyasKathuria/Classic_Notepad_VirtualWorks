import React, { useState, useEffect, useCallback } from 'react'
import { notesAPI } from './api'
import { useToast } from './ToastContext'
import NoteModal from './NoteModal'
import { formatDistanceToNow } from 'date-fns'
import {
  Plus, Search, LogOut, Pin, Pencil, Trash2,
  FileText, StickyNote, MoreHorizontal, ChevronDown
} from 'lucide-react'

export default function NotesPage({ user, onLogout }) {
  const toast = useToast()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // null | 'create' | note object
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [sortBy, setSortBy] = useState('updated') // 'updated' | 'created' | 'title'

  const fetchNotes = useCallback(async () => {
    try {
      const res = await notesAPI.getAll()
      setNotes(res.data)
    } catch {
      toast('Failed to load notes.', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  const handleSave = async (data) => {
    setSaving(true)
    try {
      if (modal && modal.id) {
        const res = await notesAPI.update(modal.id, data)
        setNotes(prev => prev.map(n => n.id === modal.id ? res.data : n))
        toast('Note updated.', 'success')
      } else {
        const res = await notesAPI.create(data)
        setNotes(prev => [res.data, ...prev])
        toast('Note saved.', 'success')
      }
      setModal(null)
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to save note.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePin = async (note) => {
    try {
      const res = await notesAPI.update(note.id, { pinned: !note.pinned })
      setNotes(prev => prev.map(n => n.id === note.id ? res.data : n))
      toast(res.data.pinned ? 'Note pinned.' : 'Note unpinned.', 'info')
    } catch {
      toast('Failed to update pin.', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await notesAPI.delete(id)
      setNotes(prev => prev.filter(n => n.id !== id))
      toast('Note deleted.', 'success')
      setDeleteConfirm(null)
    } catch {
      toast('Failed to delete note.', 'error')
    }
  }

  // Filter + sort
  const filtered = notes
    .filter(n =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return b.pinned - a.pinned
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      if (sortBy === 'created') return new Date(b.created_at) - new Date(a.created_at)
      return new Date(b.updated_at) - new Date(a.updated_at)
    })

  const pinnedCount = notes.filter(n => n.pinned).length
  const wordCount = notes.reduce((acc, n) => acc + n.content.split(/\s+/).filter(Boolean).length, 0)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* ── Navbar ── */}
      <nav style={{
        background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-light)',
        position: 'sticky', top: 0, zIndex: 100,
        padding: '0 2rem', height: 58,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: 30, height: 30, background: 'var(--accent)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <FileText size={16} color="#fff" />
          </div>
          <span style={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.02em' }}>NoteApp</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            fontSize: '0.8125rem', color: 'var(--text-secondary)',
            background: 'var(--surface-secondary)', padding: '0.3rem 0.75rem',
            borderRadius: 99, border: '1px solid var(--border-light)'
          }}>
            {user.name}
          </div>
          <button className="btn-icon" onClick={onLogout} title="Sign out" style={{ color: 'var(--text-secondary)' }}>
            <LogOut size={17} />
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* ── Header ── */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ marginBottom: 4 }}>My Notes</h1>
          <p>Everything in one place — captured, organised, accessible.</p>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Total Notes', value: notes.length, icon: <StickyNote size={18} color="var(--accent)" /> },
            { label: 'Pinned', value: pinnedCount, icon: <Pin size={18} color="var(--pin)" /> },
            { label: 'Total Words', value: wordCount.toLocaleString(), icon: <FileText size={18} color="var(--success)" /> },
          ].map(s => (
            <div key={s.label} style={{
              background: 'var(--surface)', borderRadius: 'var(--radius-md)',
              padding: '1rem 1.25rem', border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '0.75rem'
            }}>
              <div style={{ padding: '0.5rem', background: 'var(--surface-secondary)', borderRadius: 'var(--radius-sm)' }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.03em' }}>{s.value}</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
            <input type="text" placeholder="Search notes…" value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '2.2rem', background: 'var(--surface)', border: '1px solid var(--border-light)' }}
            />
          </div>

          {/* Sort */}
          <div style={{ position: 'relative' }}>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{
              fontFamily: 'var(--font)', fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--text-secondary)', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
              padding: '0.65rem 2rem 0.65rem 0.9rem', cursor: 'pointer',
              outline: 'none', appearance: 'none'
            }}>
              <option value="updated">Last Modified</option>
              <option value="created">Date Created</option>
              <option value="title">Title A–Z</option>
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
          </div>

          <button className="btn-primary" onClick={() => setModal('create')} style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
            <Plus size={16} /> New Note
          </button>
        </div>

        {/* ── Notes Grid ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-tertiary)' }}>
            <div style={{ fontSize: '0.9375rem' }}>Loading notes…</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '5rem 2rem',
            background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border)'
          }}>
            <StickyNote size={40} color="var(--text-tertiary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>
              {search ? 'No notes match your search.' : 'No notes yet.'}
            </h3>
            <p style={{ marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              {search ? 'Try a different keyword.' : 'Create your first note to get started.'}
            </p>
            {!search && (
              <button className="btn-primary" onClick={() => setModal('create')} style={{ width: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Plus size={16} /> Create Note
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
            {filtered.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={() => setModal(note)}
                onPin={() => handlePin(note)}
                onDelete={() => setDeleteConfirm(note)}
              />
            ))}
          </div>
        )}

        {filtered.length > 0 && (
          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
            Showing {filtered.length} of {notes.length} note{notes.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* ── Modals ── */}
      {modal && (
        <NoteModal
          note={modal === 'create' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setDeleteConfirm(null) }}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <h2 style={{ marginBottom: 8 }}>Delete Note</h2>
            <p style={{ marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>"{deleteConfirm.title}"</strong>? This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)} style={{ flex: 1 }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} style={{
                flex: 1, background: 'var(--danger)', color: '#fff',
                padding: '0.7rem', borderRadius: 'var(--radius-sm)', fontWeight: 500,
                fontSize: '0.9375rem'
              }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NoteCard({ note, onEdit, onPin, onDelete }) {
  const preview = note.content.length > 120 ? note.content.slice(0, 120) + '…' : note.content
  const timeAgo = formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })

  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 'var(--radius-md)',
      padding: '1.25rem', border: `1px solid ${note.pinned ? 'rgba(255,159,10,0.25)' : 'var(--border-light)'}`,
      boxShadow: note.pinned ? '0 4px 16px rgba(255,159,10,0.08)' : 'var(--shadow-sm)',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
      transition: 'box-shadow 0.2s, transform 0.2s',
      cursor: 'default',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = note.pinned ? '0 4px 16px rgba(255,159,10,0.08)' : 'var(--shadow-sm)'; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '0.9375rem', lineHeight: 1.4, flex: 1 }}>{note.title}</h3>
        {note.pinned && (
          <span className="badge badge-orange" style={{ flexShrink: 0 }}>
            <Pin size={10} /> Pinned
          </span>
        )}
      </div>

      {/* Content preview */}
      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1 }}>
        {preview}
      </p>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{timeAgo}</span>
        <div style={{ display: 'flex', gap: 2 }}>
          <button className={`btn-icon ${note.pinned ? 'active' : ''}`} onClick={onPin} title={note.pinned ? 'Unpin' : 'Pin'}>
            <Pin size={14} />
          </button>
          <button className="btn-icon" onClick={onEdit} title="Edit">
            <Pencil size={14} />
          </button>
          <button className="btn-icon danger" onClick={onDelete} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
