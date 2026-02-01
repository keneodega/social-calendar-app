// Summarize Conversation Edge Function
// Invokes OpenAI to extract summary and topics from conversation notes.
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import OpenAI from 'https://deno.land/x/openai@v4.20.1/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { notes, interactionId } = (await req.json()) as { notes?: string; interactionId?: string };
    if (!notes || typeof notes !== 'string') {
      return new Response(
        JSON.stringify({ error: 'notes is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that summarizes conversation notes for the Social Calendar app. Given raw notes from a user's interaction with a contact, produce:
1. A brief summary (1-3 sentences) capturing the key points and outcomes.
2. A JSON array of 2-5 topic keywords or phrases that could be used as reminders for follow-up.

Respond ONLY with valid JSON in this exact format:
{"summary": "your summary here", "topics": ["topic1", "topic2", "topic3"]}`,
        },
        { role: 'user', content: notes },
      ],
      max_tokens: 300,
    });

    const content = completion.choices[0]?.message?.content ?? '';
    const parsed = JSON.parse(content) as { summary: string; topics: string[] };
    return new Response(
      JSON.stringify({
        summary: parsed.summary ?? content,
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        interactionId,
      }),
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
