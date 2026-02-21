import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import ProofBlock from '@/components/ProofBlock'
import Link from 'next/link'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
    const { username } = await params
    const { data: profile } = await supabase
        .from('profiles')
        .select('name, title, bio')
        .eq('username', username)
        .single()

    if (!profile) return { title: 'Profile not found | Proofly' }
    return {
        title: `${profile.name || username} | Proofly`,
        description: profile.bio || `View ${profile.name || username}'s credibility profile on Proofly.`,
    }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
    const { username } = await params

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()

    if (!profile) return notFound()

    const { data: entries } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('user_id', profile.id)
        .eq('visibility', 'public')
        .order('sort_order', { ascending: true })

    const proofEntries = entries || []
    const initials = (profile.name || profile.username)[0].toUpperCase()

    return (
        <div className="public-page">
            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-inner">
                    <Link href="/" className="navbar-logo">Proofly</Link>
                    <Link href="/signup" className="btn btn-primary btn-sm">Create Your Profile</Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="public-hero">
                <div className="public-hero-inner">
                    <div className="public-avatar">{initials}</div>
                    <h1 className="public-name">{profile.name || profile.username}</h1>
                    {profile.title && <p className="public-title">{profile.title}</p>}
                    {profile.bio && <p className="public-bio">{profile.bio}</p>}

                    {profile.cta_link && (
                        <a
                            href={profile.cta_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-lg"
                        >
                            💼 Work With Me
                        </a>
                    )}
                </div>
            </section>

            {/* Proof entries */}
            <div className="public-content">
                {proofEntries.length > 0 ? (
                    <>
                        <h2 className="public-section-title">
                            ✦ Proof & Testimonials
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '10px' }}>
                                {proofEntries.length} {proofEntries.length === 1 ? 'entry' : 'entries'}
                            </span>
                        </h2>
                        <div className="proof-list">
                            {proofEntries.map(entry => (
                                <ProofBlock key={entry.id} entry={entry} />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">🏆</div>
                        <div className="empty-state-title">No public proof entries yet</div>
                        <div className="empty-state-desc">Check back soon!</div>
                    </div>
                )}
            </div>

            {/* Footer CTA */}
            {profile.cta_link && (
                <div style={{ textAlign: 'center', padding: '40px 24px 60px', borderTop: '1px solid var(--border-subtle)' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                        Ready to work with {profile.name?.split(' ')[0] || 'them'}?
                    </p>
                    <a
                        href={profile.cta_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-lg"
                    >
                        💼 Work With Me
                    </a>
                </div>
            )}

            <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '20px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Powered by <Link href="/" style={{ color: 'var(--accent-secondary)' }}>Proofly</Link> — Turn proof into clients
            </footer>
        </div>
    )
}
