'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { ProofEntry } from '@/lib/supabase'
import { getUserProofEntries, deleteProofEntry, updateProofEntry, reorderProofEntries } from '@/lib/proof'
import { supabase } from '@/lib/supabase'
import ProofUploadModal from '@/components/ProofUploadModal'
import ProofBlock from '@/components/ProofBlock'
import Link from 'next/link'

type Toast = { message: string; type: 'success' | 'error' }

function EditProfileModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
    const { profile, refreshProfile } = useAuth()
    const [form, setForm] = useState({
        name: profile?.name || '',
        title: profile?.title || '',
        bio: profile?.bio || '',
        cta_link: profile?.cta_link || '',
    })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleSave = async () => {
        setSaving(true)
        setError('')
        try {
            const { error } = await supabase
                .from('profiles')
                .update(form)
                .eq('id', profile!.id)
            if (error) throw error
            await refreshProfile()
            onSaved()
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to save')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">Edit Profile</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Title / Role</label>
                            <input className="form-input" placeholder="e.g. Freelance Designer" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Short Bio</label>
                            <textarea className="form-input form-textarea" placeholder="A brief intro about you and what you do…" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Work With Me Link</label>
                            <input className="form-input" placeholder="https://wa.me/… or https://yoursite.com" value={form.cta_link} onChange={e => setForm({ ...form, cta_link: e.target.value })} />
                        </div>
                        {error && <p className="form-error">{error}</p>}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? <><span className="spinner" /> Saving…</> : 'Save Profile'}
                    </button>
                </div>
            </div>
        </div>
    )
}

function EditProofModal({ entry, onClose, onSaved }: { entry: ProofEntry; onClose: () => void; onSaved: (updated: ProofEntry) => void }) {
    const [form, setForm] = useState({
        final_headline: entry.final_headline || entry.ai_headline || '',
        final_result: entry.final_result || entry.ai_result || '',
        final_feedback: entry.final_feedback || entry.ai_feedback || '',
        final_service_type: entry.final_service_type || entry.ai_service_type || '',
        verification_tag: entry.verification_tag,
    })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleSave = async () => {
        setSaving(true)
        setError('')
        try {
            const updated = await updateProofEntry(entry.id, {
                final_headline: form.final_headline,
                final_result: form.final_result || null,
                final_feedback: form.final_feedback,
                final_service_type: form.final_service_type || null,
                verification_tag: form.verification_tag as ProofEntry['verification_tag'],
            })
            onSaved(updated)
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to save')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">Edit Proof Entry</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group">
                            <label className="form-label">Headline</label>
                            <input className="form-input" value={form.final_headline} onChange={e => setForm({ ...form, final_headline: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Key Result</label>
                            <input className="form-input" value={form.final_result} placeholder="e.g. 3x revenue" onChange={e => setForm({ ...form, final_result: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Client Feedback</label>
                            <textarea className="form-input form-textarea" value={form.final_feedback} onChange={e => setForm({ ...form, final_feedback: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Service Type</label>
                            <input className="form-input" value={form.final_service_type} onChange={e => setForm({ ...form, final_service_type: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Verification Tag</label>
                            <select className="form-input" value={form.verification_tag} onChange={e => setForm({ ...form, verification_tag: e.target.value as ProofEntry['verification_tag'] })}>
                                <option value="unverified">Unverified</option>
                                <option value="verified">Verified</option>
                                <option value="anonymous">Anonymous</option>
                            </select>
                        </div>
                        {error && <p className="form-error">{error}</p>}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? <><span className="spinner" /> Saving…</> : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const router = useRouter()
    const { user, profile, loading, signOut } = useAuth()
    const [entries, setEntries] = useState<ProofEntry[]>([])
    const [loadingEntries, setLoadingEntries] = useState(true)
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [showProfileModal, setShowProfileModal] = useState(false)
    const [editingEntry, setEditingEntry] = useState<ProofEntry | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
    const [toast, setToast] = useState<Toast | null>(null)
    const [dragIndex, setDragIndex] = useState<number | null>(null)

    const showToast = (message: string, type: Toast['type'] = 'success') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const loadEntries = useCallback(async () => {
        if (!user) return
        try {
            const data = await getUserProofEntries(user.id)
            setEntries(data)
        } catch {
            showToast('Failed to load proof entries', 'error')
        } finally {
            setLoadingEntries(false)
        }
    }, [user])

    useEffect(() => {
        if (!loading && !user) router.push('/login')
        if (!loading && user) loadEntries()
    }, [user, loading, router, loadEntries])

    const handleDelete = async (id: string) => {
        try {
            await deleteProofEntry(id)
            setEntries(prev => prev.filter(e => e.id !== id))
            setDeleteConfirm(null)
            showToast('Proof entry deleted')
        } catch {
            showToast('Failed to delete', 'error')
        }
    }

    const handleToggleVisibility = async (entry: ProofEntry) => {
        const newVis = entry.visibility === 'public' ? 'private' : 'public'
        try {
            const updated = await updateProofEntry(entry.id, { visibility: newVis })
            setEntries(prev => prev.map(e => e.id === entry.id ? updated : e))
            showToast(`Set to ${newVis}`)
        } catch {
            showToast('Failed to update', 'error')
        }
    }

    const handleCopyLink = async () => {
        const url = `${window.location.origin}/p/${profile?.username}`
        await navigator.clipboard.writeText(url)
        showToast('Link copied to clipboard! 🔗')
    }

    // Drag & drop reorder
    const handleDragStart = (index: number) => setDragIndex(index)
    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault()
        if (dragIndex === null || dragIndex === index) return
        const reordered = [...entries]
        const [dragged] = reordered.splice(dragIndex, 1)
        reordered.splice(index, 0, dragged)
        setDragIndex(index)
        setEntries(reordered)
    }
    const handleDrop = async () => {
        if (dragIndex === null) return
        setDragIndex(null)
        const updates = entries.map((e, i) => ({ id: e.id, sort_order: i }))
        try {
            await reorderProofEntries(updates)
        } catch {
            showToast('Reorder failed', 'error')
        }
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <span className="spinner" style={{ width: '32px', height: '32px' }} />
            </div>
        )
    }

    return (
        <div className="dashboard-layout">
            {/* Toast */}
            {toast && (
                <div className={`toast toast-${toast.type}`}>
                    {toast.type === 'success' ? '✓' : '✕'} {toast.message}
                </div>
            )}

            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/" className="navbar-logo">Proofly</Link>
                    <div className="navbar-actions">
                        <button className="btn btn-secondary btn-sm" onClick={handleCopyLink}>🔗 Copy Link</button>
                        {profile?.username && (
                            <Link href={`/p/${profile.username}`} target="_blank" className="btn btn-ghost btn-sm">View Page ↗</Link>
                        )}
                        <button onClick={signOut} className="btn btn-ghost btn-sm">Log out</button>
                    </div>
                </div>
            </nav>

            {/* Dashboard header */}
            <div className="dashboard-header">
                <div className="dashboard-header-inner">
                    <div>
                        <h1 className="dashboard-title">
                            Welcome back, {profile?.name?.split(' ')[0] || 'there'} 👋
                        </h1>
                        <p className="dashboard-subtitle">
                            Manage your proof entries and public credibility page
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" onClick={() => setShowProfileModal(true)}>
                            ✏️ Edit Profile
                        </button>
                        <button id="add-proof-btn" className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
                            + Add Proof
                        </button>
                    </div>
                </div>
            </div>

            {/* Profile summary card */}
            <div className="dashboard-content">
                {profile && (
                    <div className="dashboard-section">
                        <div className="card" style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.4rem', color: 'white', flexShrink: 0 }}>
                                {(profile.name || profile.username)[0].toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: '200px' }}>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{profile.name || profile.username}</div>
                                {profile.title && <div style={{ color: 'var(--accent-secondary)', fontSize: '0.875rem', fontWeight: 600, marginTop: '2px' }}>{profile.title}</div>}
                                {profile.bio && <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '8px', lineHeight: 1.6 }}>{profile.bio}</div>}
                            </div>
                            <div className="copy-link-box" style={{ maxWidth: '280px', flex: 1 }}>
                                <span className="copy-link-url" style={{ fontSize: '0.78rem' }}>
                                    {typeof window !== 'undefined' ? window.location.host : ''}/p/{profile.username}
                                </span>
                                <button onClick={handleCopyLink} style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer' }}>Copy</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Proof entries */}
                <div className="dashboard-section">
                    <div className="dashboard-section-header">
                        <h2 className="dashboard-section-title">
                            Your Proof Entries {entries.length > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.875rem' }}>({entries.length})</span>}
                        </h2>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowUploadModal(true)}>+ Add Proof</button>
                    </div>

                    {loadingEntries ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '100px' }} />)}
                        </div>
                    ) : entries.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">🏆</div>
                            <div className="empty-state-title">No proof entries yet</div>
                            <div className="empty-state-desc">Start by adding your first testimonial, screenshot or voice note</div>
                            <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>+ Add Your First Proof</button>
                        </div>
                    ) : (
                        <div className="proof-grid">
                            {entries.map((entry, index) => (
                                <div
                                    key={entry.id}
                                    draggable
                                    onDragStart={() => handleDragStart(index)}
                                    onDragOver={e => handleDragOver(e, index)}
                                    onDrop={handleDrop}
                                    style={{ opacity: dragIndex === index ? 0.6 : 1 }}
                                >
                                    <div className="proof-item">
                                        <div className="proof-drag-handle" title="Drag to reorder">⠿</div>
                                        <div className="proof-item-body">
                                            <div className="proof-item-headline">
                                                {entry.final_headline || entry.ai_headline || 'Untitled Entry'}
                                            </div>
                                            <div className="proof-item-meta">
                                                <span className={`badge ${entry.visibility === 'public' ? 'badge-public' : 'badge-private'}`}>
                                                    {entry.visibility === 'public' ? '👁 Public' : '🔒 Private'}
                                                </span>
                                                <span className={`badge badge-${entry.verification_tag}`}>
                                                    {entry.verification_tag}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {entry.proof_type === 'text' ? '📝' : entry.proof_type === 'image' ? '🖼️' : '🎙️'} {entry.proof_type}
                                                </span>
                                            </div>
                                            <div className="proof-item-feedback">
                                                {entry.final_feedback || entry.ai_feedback || entry.original_content || ''}
                                            </div>
                                        </div>
                                        <div className="proof-item-actions">
                                            <label className="toggle" title={`Toggle ${entry.visibility === 'public' ? 'private' : 'public'}`}>
                                                <input type="checkbox" checked={entry.visibility === 'public'} onChange={() => handleToggleVisibility(entry)} />
                                                <span className="toggle-slider"></span>
                                            </label>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingEntry(entry)}>Edit</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(entry.id)}>Delete</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Delete confirm modal */}
            {deleteConfirm && (
                <div className="modal-overlay">
                    <div className="modal" style={{ maxWidth: '400px' }}>
                        <div className="modal-header">
                            <h2 className="modal-title">Delete Proof?</h2>
                            <button className="modal-close" onClick={() => setDeleteConfirm(null)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: 'var(--text-secondary)' }}>This action cannot be undone. The proof entry will be permanently deleted.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete Permanently</button>
                        </div>
                    </div>
                </div>
            )}

            {showUploadModal && (
                <ProofUploadModal
                    onClose={() => setShowUploadModal(false)}
                    onSaved={entry => {
                        setEntries(prev => [...prev, entry])
                        showToast('Proof entry saved! ✓')
                    }}
                />
            )}

            {showProfileModal && (
                <EditProfileModal
                    onClose={() => setShowProfileModal(false)}
                    onSaved={() => showToast('Profile updated!')}
                />
            )}

            {editingEntry && (
                <EditProofModal
                    entry={editingEntry}
                    onClose={() => setEditingEntry(null)}
                    onSaved={updated => {
                        setEntries(prev => prev.map(e => e.id === updated.id ? updated : e))
                        showToast('Proof updated!')
                        setEditingEntry(null)
                    }}
                />
            )}
        </div>
    )
}
