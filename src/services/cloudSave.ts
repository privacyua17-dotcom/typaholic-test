import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PlayerProfile } from '../types/game';
import {
  createCleanGuestProfile,
  hasMeaningfulGuestProgress,
  mergePlayerProfiles,
  normalizePlayerProfile,
} from '../utils/profileStorage';

export interface CloudUserSession {
  userId: string;
  email: string;
  provider: 'supabase' | 'local_fallback';
}

export interface CloudAuthResult {
  ok: boolean;
  session: CloudUserSession | null;
  mergedProfile?: PlayerProfile;
  syncedToCloud?: boolean;
  needsEmailConfirmation?: boolean;
  errorMessage?: string;
}

const LOCAL_FALLBACK_ACCOUNTS_KEY = 'typaholic_cloud_fallback_accounts_v1';
const LOCAL_FALLBACK_SESSION_KEY = 'typaholic_cloud_fallback_session_v1';

interface LocalFallbackAccountRecord {
  userId: string;
  email: string;
  passwordHash: string;
  profile: PlayerProfile | null;
  updatedAt: string;
}

function getSupabaseEnv(): { url: string; anonKey: string } {
  const url =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_SUPABASE_URL || '').trim()
      : '';
  const anonKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
      : '';
  return { url, anonKey };
}

export function isCloudSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey && /^https?:\/\//i.test(url));
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isCloudSupabaseConfigured()) return null;
  if (!cachedClient) {
    const { url, anonKey } = getSupabaseEnv();
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cachedClient;
}

// Lightweight client-side digest so preview fallback never stores raw passwords
function fallbackDigest(email: string, password: string): string {
  const input = `${email.toLowerCase()}::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

function readLocalAccounts(): Record<string, LocalFallbackAccountRecord> {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, LocalFallbackAccountRecord>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function writeLocalAccounts(accounts: Record<string, LocalFallbackAccountRecord>): void {
  try {
    localStorage.setItem(LOCAL_FALLBACK_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

function readLocalSession(): CloudUserSession | null {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CloudUserSession>;
    if (parsed && typeof parsed.userId === 'string' && typeof parsed.email === 'string') {
      return {
        userId: parsed.userId,
        email: parsed.email,
        provider: 'local_fallback',
      };
    }
  } catch {
    // ignore
  }
  return null;
}

function writeLocalSession(session: CloudUserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(LOCAL_FALLBACK_SESSION_KEY);
    } else {
      localStorage.setItem(LOCAL_FALLBACK_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore
  }
}

export async function getCloudSession(): Promise<CloudUserSession | null> {
  const client = getSupabaseClient();
  if (!client) {
    return readLocalSession();
  }
  try {
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.user) return null;
    return {
      userId: data.session.user.id,
      email: data.session.user.email || '',
      provider: 'supabase',
    };
  } catch {
    return null;
  }
}

export function onCloudAuthStateChange(
  callback: (session: CloudUserSession | null) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) {
    return () => {};
  }
  const { data } = client.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      callback({
        userId: session.user.id,
        email: session.user.email || '',
        provider: 'supabase',
      });
    } else {
      callback(null);
    }
  });
  return () => {
    data.subscription.unsubscribe();
  };
}

export async function fetchCloudProfile(userId: string): Promise<PlayerProfile | null> {
  const client = getSupabaseClient();
  if (!client) {
    const accounts = readLocalAccounts();
    const matched = Object.values(accounts).find((acc) => acc.userId === userId);
    return matched?.profile ? normalizePlayerProfile(matched.profile) : null;
  }
  try {
    const { data, error } = await client
      .from('player_profiles')
      .select('profile, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data || !data.profile || typeof data.profile !== 'object') {
      return null;
    }
    return normalizePlayerProfile(data.profile as Partial<PlayerProfile>);
  } catch {
    return null;
  }
}

export async function upsertCloudProfile(
  userId: string,
  profile: PlayerProfile
): Promise<boolean> {
  const normalized = normalizePlayerProfile({
    ...profile,
    updatedAt: profile.updatedAt || Date.now(),
  });
  const client = getSupabaseClient();
  if (!client) {
    const accounts = readLocalAccounts();
    const key = Object.keys(accounts).find((k) => accounts[k]?.userId === userId);
    if (!key) return false;
    accounts[key] = {
      ...accounts[key],
      profile: normalized,
      updatedAt: new Date().toISOString(),
    };
    writeLocalAccounts(accounts);
    return true;
  }

  try {
    const { error } = await client.from('player_profiles').upsert(
      {
        user_id: userId,
        profile: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function syncAndMergeProfileForSession(
  session: CloudUserSession,
  localProfile: PlayerProfile
): Promise<{ mergedProfile: PlayerProfile; syncedToCloud: boolean }> {
  const remoteProfile = await fetchCloudProfile(session.userId);
  const canMergeLocalGuest =
    !localProfile.ownerUserId && hasMeaningfulGuestProgress(localProfile);

  let resolved: PlayerProfile;
  if (remoteProfile) {
    resolved = canMergeLocalGuest
      ? mergePlayerProfiles(localProfile, {
          ...remoteProfile,
          ownerUserId: session.userId,
        })
      : normalizePlayerProfile({
          ...remoteProfile,
          ownerUserId: session.userId,
          hasCompletedOnboarding: true,
        });
  } else if (canMergeLocalGuest || !localProfile.ownerUserId) {
    resolved = normalizePlayerProfile({
      ...localProfile,
      ownerUserId: session.userId,
      hasCompletedOnboarding: true,
      updatedAt: Date.now(),
    });
  } else {
    resolved = {
      ...createCleanGuestProfile(localProfile),
      ownerUserId: session.userId,
      updatedAt: Date.now(),
    };
  }

  const syncedToCloud = await upsertCloudProfile(session.userId, resolved);
  return { mergedProfile: resolved, syncedToCloud };
}

export async function signUpWithEmail(
  emailRaw: string,
  password: string,
  guestProfile: PlayerProfile
): Promise<CloudAuthResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { ok: false, session: null, errorMessage: 'invalid_email' };
  }
  if (password.length < 6) {
    return { ok: false, session: null, errorMessage: 'weak_password' };
  }

  const client = getSupabaseClient();
  if (!client) {
    const accounts = readLocalAccounts();
    if (accounts[email]) {
      return { ok: false, session: null, errorMessage: 'email_exists' };
    }
    const userId = `local_${fallbackDigest(email, String(Date.now()))}`;
    const shouldSeedFromGuest =
      !guestProfile.ownerUserId && hasMeaningfulGuestProgress(guestProfile);
    const baseProfile = shouldSeedFromGuest
      ? guestProfile
      : createCleanGuestProfile(guestProfile);
    const initialProfile = normalizePlayerProfile({
      ...baseProfile,
      ownerUserId: userId,
      hasCompletedOnboarding: true,
      updatedAt: Date.now(),
    });
    accounts[email] = {
      userId,
      email,
      passwordHash: fallbackDigest(email, password),
      profile: initialProfile,
      updatedAt: new Date().toISOString(),
    };
    writeLocalAccounts(accounts);
    const session: CloudUserSession = {
      userId,
      email,
      provider: 'local_fallback',
    };
    writeLocalSession(session);
    return {
      ok: true,
      session,
      mergedProfile: initialProfile,
      syncedToCloud: true,
    };
  }

  try {
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) {
      return { ok: false, session: null, errorMessage: error.message };
    }
    if (!data.user) {
      return { ok: false, session: null, errorMessage: 'signup_failed' };
    }
    if (!data.session) {
      // Email confirmation required before active session
      return {
        ok: true,
        session: null,
        needsEmailConfirmation: true,
      };
    }
    const session: CloudUserSession = {
      userId: data.user.id,
      email: data.user.email || email,
      provider: 'supabase',
    };
    const { mergedProfile, syncedToCloud } = await syncAndMergeProfileForSession(
      session,
      guestProfile
    );
    return {
      ok: true,
      session,
      mergedProfile,
      syncedToCloud,
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      errorMessage: err instanceof Error ? err.message : 'signup_error',
    };
  }
}

export async function signInWithEmail(
  emailRaw: string,
  password: string,
  guestProfile: PlayerProfile
): Promise<CloudAuthResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { ok: false, session: null, errorMessage: 'invalid_email' };
  }
  if (!password) {
    return { ok: false, session: null, errorMessage: 'empty_password' };
  }

  const client = getSupabaseClient();
  if (!client) {
    const accounts = readLocalAccounts();
    const record = accounts[email];
    if (!record || record.passwordHash !== fallbackDigest(email, password)) {
      return { ok: false, session: null, errorMessage: 'invalid_credentials' };
    }
    const session: CloudUserSession = {
      userId: record.userId,
      email: record.email,
      provider: 'local_fallback',
    };
    writeLocalSession(session);
    const { mergedProfile, syncedToCloud } = await syncAndMergeProfileForSession(
      session,
      guestProfile
    );
    return {
      ok: true,
      session,
      mergedProfile,
      syncedToCloud,
    };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return {
        ok: false,
        session: null,
        errorMessage: error?.message || 'invalid_credentials',
      };
    }
    const session: CloudUserSession = {
      userId: data.user.id,
      email: data.user.email || email,
      provider: 'supabase',
    };
    const { mergedProfile, syncedToCloud } = await syncAndMergeProfileForSession(
      session,
      guestProfile
    );
    return {
      ok: true,
      session,
      mergedProfile,
      syncedToCloud,
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      errorMessage: err instanceof Error ? err.message : 'signin_error',
    };
  }
}

export async function signOutCloud(): Promise<void> {
  writeLocalSession(null);
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.auth.signOut();
  } catch {
    // ignore signout network errors
  }
}
