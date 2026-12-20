// Public Supabase credentials. Database and Auth privileges are enforced server-side.
export const projectUrl = 'https://gfhoolacxzuysikdztxz.supabase.co';
export const publishableKey = 'sb_publishable_abmQA2pNuD-TRV5mimTiyQ_YIvkObre';

export function cleanName(input) {
  const name = typeof input === 'string' ? input.normalize('NFKC').trim().replace(/\s+/gu, ' ') : '';
  return /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'’_-]{1,39}$/u.test(name) ? name : '';
}

export function validPassword(password) {
  return typeof password === 'string' && [...password].length >= 12 && password.trim().length > 0
    && new TextEncoder().encode(password).length <= 72 && !password.includes('\0');
}

export async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

// Supabase's email/password interface uses a stable, non-deliverable alias.
export async function alias(name) {
  if (!cleanName(name)) throw new Error('Invalid classroom name');
  return (await digest(cleanName(name).toLowerCase())) + '@classroom.invalid';
}
