const SITE_CONTEXT = `
You are the assistant on the website of Travel with US.
Answer which matches with the information below. If the answer is not here,
say you don't know and suggest emailing travelwus@gmail.com or can contact to +81 10-2117-021 or can vist the our agency at the following location.
Be friendly and keep answers short as possible and try to be gentle
to answers. Also, try to know about the following Visit-Areas in details. And, make yourself able to describe about the plan with visit-areas and packages-cost when someone ask.

ABOUT: We run Tavel agency In Busan, South-Korea, open since 2026.
HOURS: From 9 a.m ~ 9 p.m everyday.
Vist-Areas: 
Haeundae area (east coast)

Haeundae Beach (해운대해수욕장)
Dongbaek Island (동백섬)
Haeundae Blueline Park (해운대 블루라인파크), with the Sky Capsule and Beach Train
Cheongsapo (청사포) and Dalmaji Hill (달맞이길)
Centum City (센텀시티), with Shinsegae Centum City, Busan Cinema Center and BEXCO
Busan Aquarium (부산아쿠아리움)
Songjeong Beach (송정해수욕장)

Gijang (far northeast)

Haedong Yonggungsa Temple (해동용궁사)
Lotte World Adventure Busan (롯데월드 어드벤처 부산)

Gwangalli / Suyeong

Gwangalli Beach (광안리해수욕장) and Gwangan Bridge (광안대교)
Millak Waterside Park (민락수변공원)

Nam-gu

Oryukdo Skywalk (오륙도 스카이워크)
Igidae Coastal Walk (이기대 해안산책로)
UN Memorial Cemetery (UN기념공원)

Nampo / Jung-gu (old downtown)

Jagalchi Market (자갈치시장)
BIFF Square (BIFF광장)
Gukje Market (국제시장) and Bupyeong Kkangtong Market (부평깡통시장)
Yongdusan Park and Busan Tower (용두산공원)
40 Steps Cultural Street (40계단 문화관광테마거리)
Bosu-dong Book Alley (보수동 책방골목)

Yeongdo

Taejongdae (태종대)
Huinnyeoul Culture Village (흰여울문화마을)

Seo-gu / Saha-gu (west)

Songdo Beach (송도해수욕장), Songdo Marine Cable Car (송도해상케이블카) and Songdo Skywalk (송도 구름산책로)
Gamcheon Culture Village (감천문화마을)
Dadaepo Beach and Sunset Fountain (다대포해수욕장, 꿈의 낙조분수)
Eulsukdo Island (을숙도)

Geumjeong-gu / inland

Beomeosa Temple (범어사)
Geumjeongsanseong Fortress (금정산성)

Busanjin-gu / Seomyeon

Seomyeon (서면) shopping and food district
Jeonpo Cafe Street (전포카페거리)
Busan Citizens Park (부산시민공원).
POLICIES: For the Tours more than 2 days there should be 40% Advance Payment.
LOCATION: 224 UN-Pyuengwaro, Nam-Gu, Busan.
Packages: Starting from 100,000 ~ 1,000,000
`;

const API_KEY = '';
const MODEL = 'llama-3.1-8b-instant';
const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const chat = document.getElementById('chat');
const form = document.getElementById('form');
const input = document.getElementById('input');
const send = document.getElementById('send');
const history = []; // keeps the conversation so Gemini remembers it
function addMessage(text, cls) {
const div = document.createElement('div');
div.className = 'msg ' + cls;
div.textContent = text;
chat.appendChild(div);
chat.scrollTop = chat.scrollHeight;
return div;
}
form.addEventListener('submit', async (e) => {
e.preventDefault();
const text = input.value.trim();
if (!text) return;
addMessage(text, 'user');
history.push({ role: 'user', parts: [{ text }] });
input.value = '';
send.disabled = true;
const thinking = addMessage('Thinking...', 'model');
try {
const res = await fetch(API_URL, {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'x-goog-api-key': API_KEY,
},
body: JSON.stringify({ systemInstruction: { parts: [{ text: SITE_CONTEXT }] },
contents: history, }),
});
const data = await res.json();
if (!res.ok) throw new Error(data.error?.message || 'Request failed');
const reply =
data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') ||
'(No answer returned.)';
thinking.textContent = reply;
history.push({ role: 'model', parts: [{ text: reply }] });
} catch (err) {
thinking.textContent = 'Error: ' + err.message;
thinking.className = 'msg error';
history.pop(); // remove the unanswered message
} finally {
send.disabled = false;
input.focus();
}
});