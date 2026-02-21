'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { createProofEntry } from '@/lib/proof'
import { useAuth } from '@/components/AuthProvider'
import { ProofEntry } from '@/lib/supabase'

type AiOutput = {
    headline: string
    result: string | null
    feedback: string
    serviceType: string | null
    originalText: string
}

type Props = {
    onClose: () => void
    onSaved: (entry: ProofEntry) => void
    editEntry?: ProofEntry | null
}

export default function ProofUploadModal({ onClose, onSaved, editEntry }: Props) {
    const { user } = useAuth()
    const [tab, setTab] = useState<'text' | 'image' | 'audio'>('text')
    const [textInput, setTextInput] = useState(editEntry?.original_content || '')
    const [file, setFile] = useState<File | null>(null)
    const [processing, setProcessing] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [aiOutput, setAiOutput] = useState<AiOutput | null>(
        editEntry ? {
            headline: editEntry.final_headline || editEntry.ai_headline || '',
            result: editEntry.final_result || editEntry.ai_result,
            feedback: editEntry.final_feedback || editEntry.ai_feedback || '',
            serviceType: editEntry.final_service_type || editEntry.ai_service_type,
            originalText: editEntry.original_content || '',
        } : null
    )
    const [verificationTag, setVerificationTag] = useState<'verified' | 'unverified' | 'anonymous'>(
        editEntry?.verification_tag || 'unverified'
    )
    const fileRef = useRef<HTMLInputElement>(null)

    const uploadFile = async (file: File): Promise<string> => {
        const ext = file.name.split('.').pop()
        const path = `${user!.id}/${Date.now()}.${ext}`
        const { error } = await supabase.storage.from('proof-files').upload(path, file)
        if (error) throw error
        const { data } = supabase.storage.from('proof-files').getPublicUrl(path)
        return data.publicUrl
    }

    const handleProcess = async () => {
        setError('')
        setProcessing(true)
        try {
            let res: Response

            if (tab === 'text') {
                if (!textInput.trim()) throw new Error('Please paste some text first.')
                res = await fetch('/api/process-proof', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'text', text: textInput }),
                })
            } else {
                // Send file directly — no Supabase storage upload during process step
                if (!file) throw new Error('Please select a file first.')
                const formData = new FormData()
                formData.append('type', tab)
                formData.append('file', file)
                res = await fetch('/api/process-proof', {
                    method: 'POST',
                    body: formData,
                })
            }

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || 'AI processing failed.')
            }

            const data = await res.json()
            setAiOutput(data)
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Processing failed.')
        } finally {
            setProcessing(false)
        }
    }


    const handleSave = async () => {
        if (!aiOutput || !user) return
        setSaving(true)
        setError('')
        try {
            let fileUrl: string | null = null
            if (tab !== 'text' && file) {
                fileUrl = await uploadFile(file)
            }

            const entry = await createProofEntry({
                user_id: user.id,
                proof_type: tab,
                original_content: aiOutput.originalText || textInput,
                file_url: fileUrl,
                ai_headline: aiOutput.headline,
                ai_result: aiOutput.result,
                ai_feedback: aiOutput.feedback,
                ai_service_type: aiOutput.serviceType,
                final_headline: aiOutput.headline,
                final_result: aiOutput.result,
                final_feedback: aiOutput.feedback,
                final_service_type: aiOutput.serviceType,
                visibility: 'public',
                verification_tag: verificationTag,
                sort_order: Date.now(),
            })
            onSaved(entry)
            onClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to save.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="modal">
                <div className="modal-header">
                    <h2 className="modal-title">✦ Add New Proof</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {/* Tabs */}
                    <div className="tabs">
                        {(['text', 'image', 'audio'] as const).map(t => (
                            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setAiOutput(null); setFile(null) }}>
                                {t === 'text' ? '📝 Text' : t === 'image' ? '🖼️ Image' : '🎙️ Audio'}
                            </button>
                        ))}
                    </div>

                    {/* Input area */}
                    {tab === 'text' && (
                        <div className="form-group">
                            <label className="form-label">Paste Testimonial</label>
                            <textarea
                                id="proof-text-input"
                                className="form-input form-textarea"
                                placeholder="Paste a testimonial, review, or feedback message here…"
                                value={textInput}
                                onChange={e => setTextInput(e.target.value)}
                                style={{ minHeight: '140px' }}
                            />
                        </div>
                    )}

                    {tab === 'image' && (
                        <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                            <input
                                ref={fileRef}
                                type="file"
                                accept=".jpg,.jpeg,.png"
                                onChange={e => { setFile(e.target.files?.[0] || null); setAiOutput(null) }}
                                style={{ display: 'none' }}
                            />
                            <div className="upload-icon">🖼️</div>
                            <div className="upload-text">
                                <strong>Click to upload</strong> or drag & drop
                                <br />JPG, PNG supported
                            </div>
                            {file && <div className="upload-file-name">✓ {file.name}</div>}
                        </div>
                    )}

                    {tab === 'audio' && (
                        <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                            <input
                                ref={fileRef}
                                type="file"
                                accept=".mp3,.wav"
                                onChange={e => { setFile(e.target.files?.[0] || null); setAiOutput(null) }}
                                style={{ display: 'none' }}
                            />
                            <div className="upload-icon">🎙️</div>
                            <div className="upload-text">
                                <strong>Click to upload</strong> voice note
                                <br />MP3, WAV supported
                            </div>
                            {file && <div className="upload-file-name">✓ {file.name}</div>}
                        </div>
                    )}

                    {/* Process button */}
                    {!aiOutput && (
                        <button
                            id="process-proof-btn"
                            className="btn btn-primary"
                            onClick={handleProcess}
                            disabled={processing}
                            style={{ marginTop: '16px', width: '100%' }}
                        >
                            {processing ? <><span className="spinner" /> Processing with AI…</> : '🤖 Process with AI'}
                        </button>
                    )}

                    {/* AI Output - editable */}
                    {aiOutput && (
                        <div className="ai-result">
                            <div className="ai-result-header">✦ AI Structured Output — edit before saving</div>
                            <div className="ai-result-form">
                                <div className="form-group">
                                    <label className="form-label">Headline</label>
                                    <input
                                        className="form-input"
                                        value={aiOutput.headline}
                                        onChange={e => setAiOutput({ ...aiOutput, headline: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Key Result (optional)</label>
                                    <input
                                        className="form-input"
                                        value={aiOutput.result || ''}
                                        placeholder="e.g. 3x revenue increase"
                                        onChange={e => setAiOutput({ ...aiOutput, result: e.target.value || null })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Client Feedback</label>
                                    <textarea
                                        className="form-input form-textarea"
                                        value={aiOutput.feedback}
                                        onChange={e => setAiOutput({ ...aiOutput, feedback: e.target.value })}
                                        style={{ minHeight: '100px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Service Type (optional)</label>
                                    <input
                                        className="form-input"
                                        value={aiOutput.serviceType || ''}
                                        placeholder="e.g. Web Design, Coaching…"
                                        onChange={e => setAiOutput({ ...aiOutput, serviceType: e.target.value || null })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Verification Tag</label>
                                    <select
                                        className="form-input"
                                        value={verificationTag}
                                        onChange={e => setVerificationTag(e.target.value as typeof verificationTag)}
                                    >
                                        <option value="unverified">Unverified</option>
                                        <option value="verified">Verified</option>
                                        <option value="anonymous">Anonymous</option>
                                    </select>
                                </div>

                                <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', color: 'var(--accent-secondary)' }} onClick={() => { setAiOutput(null); setProcessing(false) }}>
                                    ↩ Re-process
                                </button>
                            </div>
                        </div>
                    )}

                    {error && <p className="form-error" style={{ marginTop: '12px' }}>{error}</p>}
                </div>

                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    {aiOutput && (
                        <button
                            id="save-proof-btn"
                            className="btn btn-primary"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? <><span className="spinner" /> Saving…</> : '💾 Save Proof'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
