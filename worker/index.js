const ALLOWED_ORIGIN = 'https://maheshx008-prog.github.io';
const MAX_MESSAGES = 21;
const MAX_MESSAGE_LENGTH = 8000;
const MAX_TOTAL_LENGTH = 50000;

function jsonResponse(body, status, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const corsHeaders = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };

    if (origin !== ALLOWED_ORIGIN) {
      return new Response('Forbidden', { status: 403 });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }
    if (request.method !== 'POST') {
      return jsonResponse({ error: { message: 'Method not allowed' } }, 405, corsHeaders);
    }
    if (!env.GROQ_API_KEY) {
      return jsonResponse({ error: { message: 'The chat service is not configured' } }, 500, corsHeaders);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: { message: 'Invalid JSON body' } }, 400, corsHeaders);
    }

    const messages = payload?.messages;
    const validMessages = Array.isArray(messages)
      && messages.length > 0
      && messages.length <= MAX_MESSAGES
      && messages.every((message) => (
        message
        && ['system', 'user', 'assistant'].includes(message.role)
        && typeof message.content === 'string'
        && message.content.length <= MAX_MESSAGE_LENGTH
      ))
      && messages.reduce((total, message) => total + message.content.length, 0) <= MAX_TOTAL_LENGTH;

    if (!validMessages) {
      return jsonResponse({ error: { message: 'Invalid messages' } }, 400, corsHeaders);
    }

    let groqResponse;
    try {
      groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          temperature: 0.3,
          max_tokens: 2000,
          messages,
        }),
      });
    } catch {
      return jsonResponse({ error: { message: 'Could not reach the chat provider' } }, 502, corsHeaders);
    }

    return new Response(groqResponse.body, {
      status: groqResponse.status,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  },
};
