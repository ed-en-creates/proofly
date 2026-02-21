import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Profile = {
    id: string
    username: string
    name: string | null
    title: string | null
    bio: string | null
    cta_link: string | null
    created_at: string
}

export type ProofEntry = {
    id: string
    user_id: string
    proof_type: 'text' | 'image' | 'audio'
    original_content: string | null
    file_url: string | null
    ai_headline: string | null
    ai_result: string | null
    ai_feedback: string | null
    ai_service_type: string | null
    final_headline: string | null
    final_result: string | null
    final_feedback: string | null
    final_service_type: string | null
    visibility: 'public' | 'private'
    verification_tag: 'verified' | 'unverified' | 'anonymous'
    sort_order: number
    created_at: string
}
