import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Declare Deno global for non-Deno linting/TypeScript environments
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): unknown;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ConfirmRequest {
  sessionId: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) return json({ error: 'Payments are not configured yet.' }, 500);
    const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16', httpClient: Stripe.createFetchHttpClient() });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    });
    const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) return json({ error: 'Please sign in.' }, 401);

    const { sessionId } = (await req.json()) as ConfirmRequest;
    if (!sessionId) return json({ error: 'Missing session.' }, 400);

    // Verify the session directly with Stripe - never trust the client.
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const bookingId = session.metadata?.booking_id;
    if (!bookingId) return json({ error: 'Session is not linked to a booking.' }, 400);

    const { data: booking } = await admin.from('bookings').select('id, customer_id').eq('id', bookingId).maybeSingle();
    if (!booking) return json({ error: 'Booking not found.' }, 404);
    if (booking.customer_id !== user.id) return json({ error: 'This booking belongs to another account.' }, 403);

    if (session.payment_status === 'paid') {
      const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? '';
      const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id ?? '';
      const { data, error } = await admin.rpc('mark_booking_paid', {
        p_booking_id: bookingId,
        p_session_id: session.id,
        p_payment_intent_id: paymentIntentId,
        p_customer_id: customerId,
        p_amount: (session.amount_total ?? 0) / 100,
      });
      if (error) throw error;
      return json({ status: 'paid', result: data });
    }

    if (session.status === 'expired') {
      await admin.rpc('mark_booking_payment_failed', { p_booking_id: bookingId, p_session_id: session.id });
      return json({ status: 'failed' });
    }

    return json({ status: 'pending' });
  } catch (e) {
    console.error('confirm-payment failed:', e);
    return json({ error: e instanceof Error ? e.message : 'Could not confirm payment.' }, 500);
  }
});
