import { SUPABASE_URL, SUPABASE_KEY } from './realtime-config.js';
export const roomPattern = /^password-v1:[0-9a-f-]{36}:[0-9a-f]{32}$/;
export async function connectClient(role) {
    if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error('Spectator service is not configured. See SPECTATOR-SETUP.md.');
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    const client = createClient(SUPABASE_URL, SUPABASE_KEY, {auth:{storageKey:`password-spectator-${role}-auth`, detectSessionInUrl:false}});
    let {data:{session}, error} = await client.auth.getSession();
    if (error) throw error;
    if (!session) {
        const result = await client.auth.signInAnonymously();
        if (result.error) throw result.error;
        session = result.data.session;
    }
    if (!session) throw new Error('Could not establish an anonymous session.');
    await client.realtime.setAuth(session.access_token);
    return {client, uid:session.user.id};
}
export function makeRoom(uid) {
    const random = Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,'0')).join('');
    return `password-v1:${uid}:${random}`;
}
