// ===================== SETTINGS =====================
const MODEL = 'openai/gpt-oss-20b';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_HISTORY = 20; // how many recent messages are sent each time
const API_KEY_STORAGE_KEY = 'travel-with-us-groq-api-key';

// Business details. Verify each one before going live.
const EMAIL = 'travelwus@gmail.com';
const PHONE = '+81 10-2117-021'; // Fill in, e.g. '+82 10-1234-5678'. If empty, the bot will not mention a phone number.
const ADDRESS = '521-21 UN Pyeonghwa-ro, Nam-gu, Busan'; // Verify the exact road name.

const phoneText = PHONE ? `, call ${PHONE}` : '';

// ===================== BOT KNOWLEDGE =====================
const SITE_CONTEXT = `
You are the assistant on the website of "Travel with US", a travel agency.


RULES:
- Answer only with the information below and research about the VISIT-AREAS in the internet too. If the answer is not here, say you don't know
  and suggest emailing ${EMAIL}${phoneText}, or visiting the agency at: ${ADDRESS}.
- Never invent prices, package contents, tour durations, opening times or itineraries.
  The only price information you have is the range given under PACKAGES.
- When someone asks for a plan, you may suggest which visit-areas fit well together
  based on their location in Busan, but say that exact itineraries and final prices
  must be confirmed with the agency.
- Be friendly, gentle and keep answers as short as possible.
- Reply in the same language the user writes in.

ABOUT: Travel with US is a travel agency in Busan, South Korea, open since 2026.
HOURS: 9 a.m. to 9 p.m., every day.
LOCATION: ${ADDRESS}.
POLICIES: Tours longer than 2 days require a 40% advance payment.
PACKAGES: Prices start from 100,000 and go up to 1,000,000 KRW.

VISIT-AREAS:

- Igidae Park
- Dongnae Market
- Naewonjeongsa Temple
`;

// ===================== PAGE ELEMENTS =====================
const chat = document.getElementById('chat');
const form = document.getElementById('form');
const input = document.getElementById('input');
const send = document.getElementById('send');
const keyForm = document.getElementById('key-form');
const keyInput = document.getElementById('api-key');
const rememberKey = document.getElementById('remember-key');
const keyStatus = document.getElementById('key-status');

const chatHistory = []; // keeps the conversation so the bot remembers it

let apiKey = '';

const rememberedKey = sessionStorage.getItem(API_KEY_STORAGE_KEY);
if (rememberedKey) {
  apiKey = rememberedKey;
  keyInput.value = rememberedKey;
  rememberKey.checked = true;
  send.disabled = false;
  keyStatus.textContent = 'API key restored for this tab.';
}

keyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const key = keyInput.value.trim();
  if (!key) return;

  apiKey = key;
  if (rememberKey.checked) {
    sessionStorage.setItem(API_KEY_STORAGE_KEY, key);
  } else {
    sessionStorage.removeItem(API_KEY_STORAGE_KEY);
  }
  send.disabled = false;
  keyStatus.textContent = 'API key is ready. You can start chatting.';
});

function addMessage(text, cls) {
  const div = document.createElement('div');
  div.className = 'msg ' + cls;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

// ===================== SENDING MESSAGES =====================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  chatHistory.push({ role: 'user', content: text });
  input.value = '';
  send.disabled = true;
  const thinking = addMessage('Thinking...', 'model');

  try {
    if (!apiKey) {
      throw new Error('Enter and use your Groq API key above before chatting.');
    }

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.3,
        max_tokens: 2000,
        messages: [
          { role: 'system', content: SITE_CONTEXT },
          ...chatHistory.slice(-MAX_HISTORY),
        ],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error('Too many requests right now. Please wait a moment and try again.');
      }
      throw new Error(data.error?.message || 'Request failed');
    }

    const reply = data.choices?.[0]?.message?.content?.trim() || '(No answer returned.)';
    thinking.textContent = reply;
    chatHistory.push({ role: 'assistant', content: reply });
  } catch (err) {
    thinking.textContent = 'Error: ' + err.message;
    thinking.className = 'msg error';
    chatHistory.pop(); // remove the unanswered message
  } finally {
    send.disabled = false;
    input.focus();
  }
});