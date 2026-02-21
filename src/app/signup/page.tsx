'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function SignupPage() {
    const router = useRouter()
    const [form, setForm] = useState({ email: '', password: '', username: '', name: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            // Check username availability
            const { data: existing } = await supabase
                .from('profiles')
                .select('id')
                .eq('username', form.username.toLowerCase())
                .single()

            if (existing) {
                setError('Username is already taken.')
                setLoading(false)
                return
            }

            // Create auth user
            const { data: authData, error: signupError } = await supabase.auth.signUp({
                email: form.email,
                password: form.password,
            })

            if (signupError) throw signupError

            // Create profile
            if (authData.user) {
                const { error: profileError } = await supabase.from('profiles').insert({
                    id: authData.user.id,
                    username: form.username.toLowerCase(),
                    name: form.name,
                })
                if (profileError) throw profileError
            }

            router.push('/dashboard')
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Signup failed.'
            setError(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-logo">Proofly</div>
                <p className="auth-subtitle">Create your free credibility profile</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            id="signup-name"
                            className="form-input"
                            type="text"
                            placeholder="Jane Smith"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            id="signup-username"
                            className="form-input"
                            type="text"
                            placeholder="janesmith"
                            value={form.username}
                            onChange={e => setForm({ ...form, username: e.target.value.replace(/\s/g, '').toLowerCase() })}
                            pattern="[a-z0-9_-]+"
                            minLength={3}
                            title="Lowercase letters, numbers, hyphens and underscores only"
                            required
                        />
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                            At least 3 characters. Letters, numbers, hyphens (-) and underscores (_) only.
                        </span>
                        {form.username && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                Your page: /p/{form.username}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            id="signup-email"
                            className="form-input"
                            type="email"
                            placeholder="jane@example.com"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            id="signup-password"
                            className="form-input"
                            type="password"
                            placeholder="Min. 8 characters"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            minLength={8}
                            required
                        />
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                            At least 8 characters.
                        </span>
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <button id="signup-submit" className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: '4px' }}>
                        {loading ? <span className="spinner" /> : null}
                        {loading ? 'Creating account…' : 'Create Account →'}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link href="/login">Log in</Link>
                </p>
            </div>
        </div>
    )
}
