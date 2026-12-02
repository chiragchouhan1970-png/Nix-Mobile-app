import { createClient, Session, SupabaseClient, User } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured =
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(rawUrl) && rawAnonKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'ceaser_nix_supabase_auth_v1',
      },
    })
  : null;

function requireClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase client is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Secrets.'
    );
  }
  return supabase;
}

export interface SupabaseProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean | null;
}

export interface SupabaseUserRecord {
  id: string;
  email: string | null;
  created_at: string | null;
}

export interface SupabaseVoiceSettings {
  id: string;
  user_id: string;
  language: string | null;
  created_at: string | null;
}

export interface SupabaseDesktopDevice {
  id: string;
  user_id: string;
  device_name: string | null;
  platform: string | null;
  last_seen_at: string | null;
  created_at: string | null;
}

export interface SupabaseConversationRow {
  id: string;
  user_id: string;
  title: string | null;
  created_at: string;
}

export interface SupabaseMessageRow {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface SupabaseFileRow {
  id: string;
  user_id: string;
  name: string | null;
  storage_path: string | null;
  file_type: string | null;
  created_at: string;
}

export type { Session, User };

// -------------------- Authentication --------------------

export async function getCurrentSession(): Promise<Session | null> {
  const client = requireClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function subscribeAuthState(
  callback: (event: string, session: Session | null) => void
): () => void {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => subscription.unsubscribe();
}

export async function signInWithGoogle() {
  const client = requireClient();
  const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
  accountAlreadyExists: boolean;
}> {
  const client = requireClient();
  const safeName = displayName.trim().slice(0, 64) || 'CEASER Explorer';
  const emailRedirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;

  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        display_name: safeName,
        full_name: safeName,
      },
      emailRedirectTo,
    },
  });
  if (error) throw error;

  // When email confirmation is enabled, Supabase returns a user with an empty
  // identities array (instead of an error) if the email is already registered.
  const accountAlreadyExists = Boolean(
    data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0
  );

  // When email confirmation is enabled for a new signup, session is null until verified
  const needsEmailConfirmation = Boolean(!accountAlreadyExists && data.user && !data.session);

  if (!accountAlreadyExists && data.user && data.session) {
    try {
      await upsertUserProfile(data.user.id, {
        display_name: safeName,
        onboarding_completed: false,
      });
    } catch {
      // Profile may be auto-created by DB trigger; ignore non-blocking seed failure
    }
  }

  return {
    user: data.user,
    session: data.session,
    needsEmailConfirmation,
    accountAlreadyExists,
  };
}

export async function resendSignupConfirmation(email: string) {
  const client = requireClient();
  const emailRedirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await client.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: { emailRedirectTo },
  });
  if (error) throw error;
}

export async function requestPasswordRecovery(email: string) {
  const client = requireClient();
  const redirectTo = typeof window !== 'undefined' ? window.location.origin : undefined;
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  if (error) throw error;
}

export async function updateUserPassword(newPassword: string) {
  const client = requireClient();
  const { data, error } = await client.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// -------------------- Inspected Database Operations --------------------

async function requireAuthenticatedUserId(expectedUserId: string): Promise<string> {
  const session = await getCurrentSession();
  if (!session?.user || session.user.id !== expectedUserId) {
    throw new Error('Authentication required for this operation.');
  }
  return session.user.id;
}

export async function loadUserProfile(userId: string): Promise<SupabaseProfile | null> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data, error } = await client
    .from('profiles')
    .select('id, user_id, display_name, avatar_url, onboarding_completed')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return (data as SupabaseProfile | null) ?? null;
}

export async function upsertUserProfile(
  userId: string,
  patch: {
    display_name?: string | null;
    avatar_url?: string | null;
    onboarding_completed?: boolean;
  }
): Promise<SupabaseProfile | null> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const cleanPatch: Record<string, unknown> = {};
  if (typeof patch.display_name === 'string') {
    cleanPatch.display_name = patch.display_name.trim().slice(0, 64) || 'CEASER Explorer';
  }
  if (typeof patch.avatar_url === 'string') {
    cleanPatch.avatar_url = patch.avatar_url.trim().slice(0, 512);
  }
  if (typeof patch.onboarding_completed === 'boolean') {
    cleanPatch.onboarding_completed = patch.onboarding_completed;
  }

  const existing = await loadUserProfile(userId);
  if (existing) {
    const { data, error } = await client
      .from('profiles')
      .update(cleanPatch)
      .eq('user_id', userId)
      .select('id, user_id, display_name, avatar_url, onboarding_completed')
      .maybeSingle();
    if (error) throw error;
    return (data as SupabaseProfile | null) ?? existing;
  }

  const { data, error } = await client
    .from('profiles')
    .insert({
      user_id: userId,
      ...cleanPatch,
    })
    .select('id, user_id, display_name, avatar_url, onboarding_completed')
    .maybeSingle();
  if (error) throw error;
  return (data as SupabaseProfile | null) ?? null;
}

export async function loadUserRecord(userId: string): Promise<SupabaseUserRecord | null> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data, error } = await client
    .from('users')
    .select('id, email, created_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as SupabaseUserRecord | null) ?? null;
}

export async function loadVoiceSettings(userId: string): Promise<SupabaseVoiceSettings | null> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data, error } = await client
    .from('voice_settings')
    .select('id, user_id, language, created_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as SupabaseVoiceSettings | null) ?? null;
}

export async function loadUserDesktopDevices(
  userId: string
): Promise<SupabaseDesktopDevice[]> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data, error } = await client
    .from('desktop_devices')
    .select('id, user_id, device_name, platform, last_seen_at, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as SupabaseDesktopDevice[]) ?? [];
}

export async function loadUserConversationsWithMessages(userId: string): Promise<
  Array<{
    conversation: SupabaseConversationRow;
    messages: SupabaseMessageRow[];
  }>
> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data: convRows, error: convErr } = await client
    .from('conversations')
    .select('id, user_id, title, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  if (convErr) throw convErr;

  const conversations = (convRows as SupabaseConversationRow[]) ?? [];
  if (conversations.length === 0) return [];

  const convIds = conversations.map((c) => c.id);
  const { data: msgRows, error: msgErr } = await client
    .from('messages')
    .select('id, conversation_id, role, content, metadata, created_at')
    .in('conversation_id', convIds)
    .order('created_at', { ascending: true });
  if (msgErr) throw msgErr;

  const byConv = new Map<string, SupabaseMessageRow[]>();
  for (const row of (msgRows as SupabaseMessageRow[]) ?? []) {
    const arr = byConv.get(row.conversation_id) || [];
    arr.push(row);
    byConv.set(row.conversation_id, arr);
  }

  return conversations.map((conversation) => ({
    conversation,
    messages: byConv.get(conversation.id) || [],
  }));
}

export async function createUserConversation(
  userId: string,
  title: string
): Promise<SupabaseConversationRow> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const safeTitle = title.trim().slice(0, 80) || 'New Conversation';
  const { data, error } = await client
    .from('conversations')
    .insert({ user_id: userId, title: safeTitle })
    .select('id, user_id, title, created_at')
    .single();
  if (error) throw error;
  return data as SupabaseConversationRow;
}

export async function updateConversationTitle(
  userId: string,
  conversationId: string,
  title: string
): Promise<void> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const safeTitle = title.trim().slice(0, 80) || 'New Conversation';
  const { error } = await client
    .from('conversations')
    .update({ title: safeTitle })
    .eq('id', conversationId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function appendConversationMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string,
  metadata?: Record<string, unknown>
): Promise<SupabaseMessageRow> {
  const client = requireClient();
  const session = await getCurrentSession();
  if (!session?.user) {
    throw new Error('Authentication required for this operation.');
  }

  const { data, error } = await client
    .from('messages')
    .insert({
      conversation_id: conversationId,
      role,
      content: content.trim(),
      metadata: metadata ?? null,
    })
    .select('id, conversation_id, role, content, metadata, created_at')
    .single();
  if (error) throw error;
  return data as SupabaseMessageRow;
}

export async function deleteUserConversation(
  userId: string,
  conversationId: string
): Promise<void> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { error } = await client
    .from('conversations')
    .delete()
    .eq('id', conversationId)
    .eq('user_id', userId);
  if (error) throw error;
}

// -------------------- Storage & Files Operations --------------------

export async function listAccessibleBuckets(): Promise<Array<{ id: string; name: string; public: boolean }>> {
  const client = requireClient();
  const session = await getCurrentSession();
  if (!session?.user) return [];

  const { data, error } = await client.storage.listBuckets();
  if (error || !data) return [];
  return data.map((b) => ({ id: b.id, name: b.name, public: b.public }));
}

export async function loadUserFiles(userId: string): Promise<SupabaseFileRow[]> {
  const client = requireClient();
  await requireAuthenticatedUserId(userId);

  const { data, error } = await client
    .from('files')
    .select('id, user_id, name, storage_path, file_type, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw error;
  return (data as SupabaseFileRow[]) ?? [];
}

export async function createSignedFileUrl(
  bucketName: string,
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string | null> {
  const client = requireClient();
  const session = await getCurrentSession();
  if (!session?.user) return null;

  const { data, error } = await client.storage
    .from(bucketName)
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
