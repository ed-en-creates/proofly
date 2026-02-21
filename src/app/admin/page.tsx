'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Profile, ProofEntry } from '@/lib/supabase'

type AdminData = {
    profiles: (Profile & { email?: string })[]
    proofEntries: (ProofEntry & { profiles?: { username: string; name: string } })[]
}

type Tab = 'users' | 'proof'

export default function AdminPage() {
    const { user, profile, session, loading } = useAuth()
    const router = useRouter()
    const [data, setData] = useState<AdminData | null>(null)
    const [tab, setTab] = useState<Tab>('users')
    const [loadingData, setLoadingData] = useState(true)
    const [toast, setToast] = useState('')

    const showToast = (msg: string) => {
        setToast(msg)
        setTimeout(() => setToast(''), 3000)
    }

    useEffect(() => {
        if (!loading && !user) router.push('/login')
    }, [user, loading, router])

    useEffect(() => {
        if (!session || !profile) return
        const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL
        if (user?.email !== adminEmail) {
            router.push('/dashboard')
            return
        }
        fetchData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session, profile])

    const fetchData = async () => {
        setLoadingData(true)
        try {
            const res = await fetch('/api/admin', {
                headers: { Authorization: `Bearer ${session?.access_token}` },
            })
            const json = await res.json()
            setData(json)
        } catch {
            showToast('Failed to fetch admin data')
        } finally {
            setLoadingData(false)
        }
    }

    const handleDelete = async (type: 'proof' | 'user', id: string) => {
        if (!confirm(`Delete this ${type}? This cannot be undone.`)) return
        try {
            await fetch(`/api/admin?type=${type}&id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` },
            })
            showToast(`${type} deleted`)
            await fetchData()
        } catch {
            showToast('Delete failed')
        }
    }

    if (loading || loadingData) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                <span className="spinner" style={{ width: '32px', height: '32px' }} />
            </div>
        )
    }

    return (
        <div className="page-wrapper">
            {toast && <div className="toast toast-success">✓ {toast}</div>}

            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/" className="navbar-logo">Proofly Admin</Link>
                    <Link href="/dashboard" className="btn btn-ghost btn-sm">← Dashboard</Link>
                </div>
            </nav>

            <div className="container" style={{ padding: '40px 24px' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Admin Panel</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '0.875rem' }}>
                    {data?.profiles?.length || 0} users · {data?.proofEntries?.length || 0} proof entries
                </p>

                <div className="tabs" style={{ maxWidth: '300px', marginBottom: '28px' }}>
                    <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>👥 Users</button>
                    <button className={`tab ${tab === 'proof' ? 'active' : ''}`} onClick={() => setTab('proof')}>🏆 Proof</button>
                </div>

                {tab === 'users' && (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Name</th>
                                    <th>Title</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(data?.profiles || []).map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <Link href={`/p/${p.username}`} target="_blank" style={{ color: 'var(--accent-secondary)' }}>
                                                @{p.username}
                                            </Link>
                                        </td>
                                        <td>{p.name || '—'}</td>
                                        <td>{p.title || '—'}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                            {new Date(p.created_at).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('user', p.id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!data?.profiles?.length && <div className="empty-state"><div className="empty-state-title">No users yet</div></div>}
                    </div>
                )}

                {tab === 'proof' && (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Headline</th>
                                    <th>Type</th>
                                    <th>Visibility</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(data?.proofEntries || []).map(e => (
                                    <tr key={e.id}>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                                            {e.profiles?.username ? `@${e.profiles.username}` : '—'}
                                        </td>
                                        <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {e.final_headline || e.ai_headline || '—'}
                                        </td>
                                        <td>
                                            <span style={{ fontSize: '0.8rem' }}>
                                                {e.proof_type === 'text' ? '📝' : e.proof_type === 'image' ? '🖼️' : '🎙️'} {e.proof_type}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge badge-${e.visibility}`}>{e.visibility}</span>
                                        </td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                            {new Date(e.created_at).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('proof', e.id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!data?.proofEntries?.length && <div className="empty-state"><div className="empty-state-title">No proof entries yet</div></div>}
                    </div>
                )}
            </div>
        </div>
    )
}
