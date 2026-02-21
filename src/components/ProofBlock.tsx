'use client'

import { ProofEntry } from '@/lib/supabase'

type Props = {
    entry: ProofEntry
    showActions?: boolean
    onEdit?: () => void
    onDelete?: () => void
    onToggleVisibility?: () => void
}

export default function ProofBlock({ entry, showActions, onEdit, onDelete, onToggleVisibility }: Props) {
    const headline = entry.final_headline || entry.ai_headline || 'Untitled Entry'
    const result = entry.final_result || entry.ai_result
    const feedback = entry.final_feedback || entry.ai_feedback || entry.original_content || ''
    const serviceType = entry.final_service_type || entry.ai_service_type

    const verificationColors: Record<string, string> = {
        verified: 'badge-verified',
        unverified: 'badge-unverified',
        anonymous: 'badge-anonymous',
    }

    return (
        <div className="proof-block">
            <h3 className="proof-block-headline">{headline}</h3>

            {result && (
                <div className="proof-block-result">
                    <span>🏆</span> {result}
                </div>
            )}

            {feedback && (
                <blockquote className="proof-block-quote">
                    &ldquo;{feedback}&rdquo;
                </blockquote>
            )}

            <div className="proof-block-footer">
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {serviceType && (
                        <span style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '100px',
                            padding: '3px 10px',
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                        }}>
                            {serviceType}
                        </span>
                    )}
                    <span className={`badge ${verificationColors[entry.verification_tag] || 'badge-unverified'}`}>
                        {entry.verification_tag === 'verified' ? '✓' : entry.verification_tag === 'anonymous' ? '○' : '·'} {entry.verification_tag}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {entry.proof_type === 'text' ? '📝' : entry.proof_type === 'image' ? '🖼️' : '🎙️'}
                    </span>
                </div>

                {showActions && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={onToggleVisibility} className={`badge ${entry.visibility === 'public' ? 'badge-public' : 'badge-private'}`} style={{ cursor: 'pointer' }}>
                            {entry.visibility === 'public' ? '👁 Public' : '🔒 Private'}
                        </button>
                        <button onClick={onEdit} className="btn btn-secondary btn-sm">Edit</button>
                        <button onClick={onDelete} className="btn btn-danger btn-sm">Delete</button>
                    </div>
                )}
            </div>
        </div>
    )
}
