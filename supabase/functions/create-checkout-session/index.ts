import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Declare the Deno global provided by the Supabase Edge Functions (Deno) runtime
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CheckoutRequest {
  bookingId: string;
  returnUrl: string;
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
    if (!user) return json({ error: 'Please sign in to pay.' }, 401);

    const { bookingId, returnUrl } = (await req.json()) as CheckoutRequest;
    if (!bookingId || !returnUrl) return json({ error: 'Missing booking details.' }, 400);

    // Price is always read from the database, never trusted from the client.
    const { data: booking, error: bErr } = await admin
      .from('bookings')
      .select('id, code, customer_id, customer_name, customer_email, price, booking_fee, payment, status, slot_date, slot_time, service_id')
      .eq('id', bookingId)
      .maybeSingle();
    if (bErr || !booking) return json({ error: 'Booking not found.' }, 404);
    if (booking.customer_id !== user.id) return json({ error: 'This booking belongs to another account.' }, 403);
    if (booking.payment === 'Paid') return json({ error: 'This booking is already paid.' }, 400);
    if (booking.status === 'Cancelled' || booking.status === 'Rejected') {
      return json({ error: 'This booking is no longer active.' }, 400);
    }

    const { data: service } = await admin.from('services').select('title').eq('id', booking.service_id).maybeSingle();
    const title = service?.title ?? 'BookNest appointment';

    const price = Number(booking.price);
    const fee = Number(booking.booking_fee ?? 0);

    // Reuse or create the Stripe customer.
    const existing = await stripe.customers.list({ email: booking.customer_email, limit: 1 });
    const customer =
      existing.data[0] ??
      (await stripe.customers.create({
        name: booking.customer_name,
        email: booking.customer_email,
        metadata: { user_id: user.id },
      }));

    const base = returnUrl.split('?')[0];
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(price * 100),
          product_data: {
            name: title,
            description: `Booking ${booking.code} · ${booking.slot_date} at ${booking.slot_time}`,
          },
        },
      },
    ];
    if (fee > 0) {
      lineItems.push({
        quantity: 1,
        price_data: { currency: 'usd', unit_amount: Math.round(fee * 100), product_data: { name: 'Booking fee' } },
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: customer.id,
      line_items: lineItems,
      billing_address_collection: 'required',
      client_reference_id: booking.id,
      metadata: { booking_id: booking.id, booking_code: booking.code },
      payment_intent_data: {
        description: `${title} (${booking.code})`,
        metadata: { booking_id: booking.id, booking_code: booking.code },
      },
      success_url: `${base}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}?payment=cancelled`,
    });

    await admin.from('bookings').update({ stripe_session_id: session.id, stripe_customer_id: customer.id }).eq('id', booking.id);

    return json({ url: session.url, sessionId: session.id });
  } catch (e) {
    console.error('create-checkout-session failed:', e);
    return json({ error: e instanceof Error ? e.message : 'Could not start checkout.' }, 500);
  }
});
