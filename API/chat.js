// ===================== SETTINGS =====================
// Create a NEW key at https://console.groq.com/keys (revoke the old one first).
const API_KEY = '';
const MODEL = 'openai/gpt-oss-20b';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_HISTORY = 20; // how many recent messages are sent each time

// Business details. Verify each one before going live.
const EMAIL = 'travelwus@gmail.com';
const PHONE = '+81 10-2117-021'; // Fill in, e.g. '+82 10-1234-5678'. If empty, the bot will not mention a phone number.
const ADDRESS = '521-21 UN Pyeonghwa-ro, Nam-gu, Busan'; // Verify the exact road name.

const phoneText = PHONE ? `, call ${PHONE}` : '';

// ===================== BOT KNOWLEDGE =====================
const SITE_CONTEXT = `
You are the assistant on the website of "Travel with US", a travel agency.
And, Show an early message saying "Hello!, I'm Ai Agent helping from the Travel With US. How can I help you? 😊" similar like this in proper manner.

RULES:
- Answer only with the information below. If the answer is not here, say you don't know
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

Haeundae area (east coast)
- Haeundae Beach (해운대해수욕장)
- Dongbaek Island (동백섬)
- Haeundae Blueline Park (해운대 블루라인파크), with the Sky Capsule and Beach Train
- Cheongsapo (청사포) and Dalmaji Hill (달맞이길)
- Centum City (센텀시티), with Shinsegae Centum City, Busan Cinema Center and BEXCO
- Busan Aquarium (부산아쿠아리움)
- Songjeong Beach (송정해수욕장)

Gijang (far northeast)
- Haedong Yonggungsa Temple (해동용궁사)
- Lotte World Adventure Busan (롯데월드 어드벤처 부산)

Gwangalli / Suyeong
- Gwangalli Beach (광안리해수욕장) and Gwangan Bridge (광안대교)
- Millak Waterside Park (민락수변공원)

Nam-gu
- Oryukdo Skywalk (오륙도 스카이워크)
- Igidae Coastal Walk (이기대 해안산책로)
- UN Memorial Cemetery (UN기념공원)

Nampo / Jung-gu (old downtown)
- Jagalchi Market (자갈치시장)
- BIFF Square (BIFF광장)
- Gukje Market (국제시장) and Bupyeong Kkangtong Market (부평깡통시장)
- Yongdusan Park and Busan Tower (용두산공원)
- 40 Steps Cultural Street (40계단 문화관광테마거리)
- Bosu-dong Book Alley (보수동 책방골목)

Yeongdo
- Taejongdae (태종대)
- Huinnyeoul Culture Village (흰여울문화마을)

Seo-gu / Saha-gu (west)
- Songdo Beach (송도해수욕장), Songdo Marine Cable Car (송도해상케이블카) and Songdo Skywalk (송도 구름산책로)
- Gamcheon Culture Village (감천문화마을)
- Dadaepo Beach and Sunset Fountain (다대포해수욕장, 꿈의 낙조분수)
- Eulsukdo Island (을숙도)

Geumjeong-gu / inland
- Beomeosa Temple (범어사)
- Geumjeongsanseong Fortress (금정산성)

Busanjin-gu / Seomyeon
- Seomyeon (서면) shopping and food district
- Jeonpo Cafe Street (전포카페거리)
- Busan Citizens Park (부산시민공원)
`;

// ===================== PAGE ELEMENTS =====================
const chat = document.getElementById('chat');
const form = document.getElementById('form');
const input = document.getElementById('input');
const send = document.getElementById('send');

const chatHistory = []; // keeps the conversation so the bot remembers it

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
    if (!API_KEY || API_KEY.startsWith('PASTE_')) {
      throw new Error('The API key is not set in script.js.');
    }

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY.trim()}`,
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