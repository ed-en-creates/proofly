'use client'

import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) router.push('/dashboard')
  }, [user, loading, router])

  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <span className="navbar-logo">Proofly</span>
          <div className="navbar-actions">
            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link href="/signup" className="btn btn-primary btn-sm">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-eyebrow">✦ AI-Powered Credibility</div>
        <h1 className="landing-title">
          Turn Private Praise Into <span className="gradient-text">Public Proof</span>
        </h1>
        <p className="landing-subtitle">
          Proofly converts your WhatsApp messages, screenshots, and voice notes into a stunning, structured credibility page — in seconds.
        </p>
        <div className="landing-cta-group">
          <Link href="/signup" className="btn btn-primary btn-lg">
            Create Your Proof Page →
          </Link>
          <button
            className="btn btn-secondary btn-lg"
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
          >
            See How It Works ↓
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '12px' }}>
            Everything you need to build trust
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
            Upload once, impress forever. Your AI extracts the best from every testimonial.
          </p>
        </div>
        <div className="features-grid">
          {[
            { icon: '📷', title: 'Screenshot to Proof', desc: 'Upload a screenshot of any chat or message. Our AI reads and structures it instantly.' },
            { icon: '🎙️', title: 'Voice Note Processing', desc: 'Record a voice testimonial or upload audio. AI transcribes and structures the content automatically.' },
            { icon: '✍️', title: 'Text Testimonials', desc: 'Paste any raw text. AI extracts key results, service type, and crafts a headline for you.' },
            { icon: '🔗', title: 'Public Credibility Page', desc: 'Get a shareable link at proofly.app/yourname. Show clients your proof before they even ask.' },
            { icon: '🤖', title: 'AI Structuring', desc: 'Our AI extracts headlines, outcomes, and service type to make every testimonial shine.' },
            { icon: '🛡️', title: 'Full Control', desc: 'Toggle visibility, reorder blocks, edit AI output, and manage everything from your dashboard.' },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: 'center', padding: '80px 24px' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '16px' }}>
          Ready to build your credibility?
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Join freelancers & consultants who use Proofly to close more clients.
        </p>
        <Link href="/signup" className="btn btn-primary btn-lg">
          Start for Free — It Takes 2 Minutes
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        © {new Date().getFullYear()} Proofly — Built for freelancers and consultants
      </footer>
    </div>
  )
}
