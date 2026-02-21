import { supabase, ProofEntry } from './supabase'

export async function createProofEntry(entry: Omit<ProofEntry, 'id' | 'created_at'>) {
    const { data, error } = await supabase
        .from('proof_entries')
        .insert(entry)
        .select()
        .single()
    if (error) throw error
    return data as ProofEntry
}

export async function updateProofEntry(id: string, updates: Partial<ProofEntry>) {
    const { data, error } = await supabase
        .from('proof_entries')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
    if (error) throw error
    return data as ProofEntry
}

export async function deleteProofEntry(id: string) {
    const { error } = await supabase
        .from('proof_entries')
        .delete()
        .eq('id', id)
    if (error) throw error
}

export async function getUserProofEntries(userId: string) {
    const { data, error } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
    if (error) throw error
    return data as ProofEntry[]
}

export async function getPublicProofEntries(username: string) {
    // First get profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .single()
    if (profileError) throw profileError

    const { data, error } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('user_id', profile.id)
        .eq('visibility', 'public')
        .order('sort_order', { ascending: true })
    if (error) throw error
    return data as ProofEntry[]
}

export async function reorderProofEntries(entries: { id: string; sort_order: number }[]) {
    const updates = entries.map(({ id, sort_order }) =>
        supabase.from('proof_entries').update({ sort_order }).eq('id', id)
    )
    await Promise.all(updates)
}
