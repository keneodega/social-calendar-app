// Generate Reminders Edge Function
// Cron job: creates reminders for contacts past their preferred check-in window.
// Schedule via Supabase Dashboard > Edge Functions > Cron (e.g. 0 9 * * * for daily 9am).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Service role key not configured' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    serviceRoleKey,
    { auth: { persistSession: false } }
  );

  try {
    const now = new Date();
    const { data: contacts } = await supabase
      .from('contacts')
      .select('id, user_id, name, last_interaction_at, preferred_check_in_days')
      .not('user_id', 'is', null);

    if (!contacts || contacts.length === 0) {
      return new Response(
        JSON.stringify({ created: 0, message: 'No contacts found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const remindersToCreate: { contact_id: string; user_id: string; scheduled_at: string; status: string }[] = [];
    for (const c of contacts) {
      const lastAt = c.last_interaction_at ? new Date(c.last_interaction_at) : new Date(0);
      const daysSince = Math.floor((now.getTime() - lastAt.getTime()) / (1000 * 60 * 60 * 24));
      const threshold = c.preferred_check_in_days ?? 7;
      if (daysSince >= threshold) {
        const scheduledAt = new Date(now);
        scheduledAt.setHours(9, 0, 0, 0);
        const existing = await supabase
          .from('reminders')
          .select('id')
          .eq('contact_id', c.id)
          .eq('user_id', c.user_id)
          .in('status', ['pending', 'scheduled'])
          .limit(1);
        if (!existing.data?.length) {
          remindersToCreate.push({
            contact_id: c.id,
            user_id: c.user_id,
            scheduled_at: scheduledAt.toISOString(),
            status: 'scheduled',
          });
        }
      }
    }

    if (remindersToCreate.length > 0) {
      const { error } = await supabase.from('reminders').insert(remindersToCreate);
      if (error) throw error;
    }

    return new Response(
      JSON.stringify({ created: remindersToCreate.length }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
