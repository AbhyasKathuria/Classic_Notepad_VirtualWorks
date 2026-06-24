import React, { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'

export default function NoteModal({ note, onSave, onClose, loading }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (note) { setTitle(note.title); setContent(note.content) }
    else { setTitle(''); setContent('') }
  }, [note])

  const validate = () => {
    const e = {}
    if (!title.trim()) e.title = 'Title is required.'
    if (!content.trim()) e.content = 'Content cannot be empty.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ title: title.trim(), content: content.trim() })
  }

  const isEdit = !!note

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2>{isEdit ? 'Edit Note' : 'New Note'}</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text" placeholder="Give your note a title…"
              value={title} onChange={e => { setTitle(e.target.value); setErrors(v => ({ ...v, title: '' })) }}
              className={errors.title ? 'error' : ''}
              autoFocus
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          {/* Content */}
          <div className="form-group">
            <label className="form-label">Content</label>
            <textarea
              placeholder="Write your note here…"
              value={content} onChange={e => { setContent(e.target.value); setErrors(v => ({ ...v, content: '' })) }}
              className={errors.content ? 'error' : ''}
              style={{ minHeight: 160 }}
            />
            {errors.content && <span className="form-error">{errors.content}</span>}
            <span className="form-hint" style={{ textAlign: 'right' }}>{content.length} characters</span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: 4 }}>
            <button className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={loading} style={{ flex: 2 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Save size={15} />
                {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Save Note'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
