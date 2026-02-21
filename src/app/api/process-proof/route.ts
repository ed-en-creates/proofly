import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const SYSTEM_PROMPT = `You are an AI assistant that structures client testimonials and feedback into professional proof blocks for a credibility page.

Given raw testimonial content, extract and return a JSON object with exactly these fields:
- headline: A short, punchy headline (max 10 words) summarizing the outcome
- result: The key measurable result or outcome mentioned (null if none)
- feedback: The cleaned, professional version of the client's feedback (1-3 sentences)
- serviceType: The type of service being reviewed (e.g. "Web Design", "Coaching", "Marketing", "Copywriting", etc. — null if unclear)

Return ONLY valid JSON, no markdown, no explanation.`

export async function POST(req: NextRequest) {
    try {
        const contentType = req.headers.get('content-type') || ''
        let type = ''
        let contentToProcess = ''

        if (contentType.includes('multipart/form-data')) {
            // File was sent directly — no Supabase storage needed for processing
            const formData = await req.formData()
            type = formData.get('type') as string

            if (type === 'audio') {
                const file = formData.get('file') as File
                if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

                const transcription = await groq.audio.transcriptions.create({
                    file,
                    model: 'whisper-large-v3',
                })
                contentToProcess = transcription.text

            } else if (type === 'image') {
                return NextResponse.json(
                    { error: 'Image AI processing requires an OpenAI key. Please use the Text tab to paste the testimonial manually.' },
                    { status: 400 }
                )
            }
        } else {
            // JSON body (text mode)
            const body = await req.json()
            type = body.type
            if (type === 'text') {
                if (!body.text) return NextResponse.json({ error: 'No text provided' }, { status: 400 })
                contentToProcess = body.text
            }
        }

        if (!contentToProcess) {
            return NextResponse.json({ error: 'No content to process' }, { status: 400 })
        }

        // Structure the content with Groq LLaMA
        const structureResponse = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: contentToProcess },
            ],
            max_tokens: 500,
            response_format: { type: 'json_object' },
        })

        const structured = JSON.parse(structureResponse.choices[0].message.content || '{}')

        return NextResponse.json({
            headline: structured.headline || '',
            result: structured.result || null,
            feedback: structured.feedback || contentToProcess,
            serviceType: structured.serviceType || null,
            originalText: contentToProcess,
        })
    } catch (error: unknown) {
        console.error('Process proof error:', error)
        const message = error instanceof Error ? error.message : 'Failed to process proof'
        return NextResponse.json({ error: message }, { status: 500 })
    }
}
