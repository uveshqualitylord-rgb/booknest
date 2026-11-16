import { createClient } from '@/lib/supabase/server';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/sign-up-login-screen';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/sign-up-login-screen';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
    if (safeNext === '/reset-password') {
      return NextResponse.redirect(`${origin}/reset-password?error=invalid_link`);
    }
  }

  if (safeNext === '/reset-password') {
    return NextResponse.redirect(`${origin}/reset-password?error=invalid_link`);
  }

  return NextResponse.redirect(`${origin}/sign-up-login-screen`);
}
