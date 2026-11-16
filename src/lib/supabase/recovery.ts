import { createClient as createJsClient, type SupabaseClient } from '@supabase/supabase-js';

// Stateless implicit-flow client used ONLY for the password recovery flow.
// Implicit flow puts tokens in the URL hash, so no PKCE code-verifier cookie
// is needed (it is lost when the email link opens outside the app iframe).
let recoveryClient: SupabaseClient | null = null;

export function createRecoveryClient(): SupabaseClient {
  if (recoveryClient) return recoveryClient;
  recoveryClient = createJsClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        flowType: 'implicit',
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
  return recoveryClient;
}
