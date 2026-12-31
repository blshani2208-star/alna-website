// Sends the short intro form of the home page to ALNA by mail. Nothing is stored and no answer is written to the log.
export const TOPICS = ['זמני המתנה', 'עומס על הצוות', 'מידע שהולך לאיבוד בין אנשים', 'תחלופת עובדים', 'גיוס משאבים', 'הטמעת מערכת או AI', 'אחר'];
export const FIELDS = ['טיפול', 'שיקום', 'רווחה', 'חינוך', 'אחר'];
export const SIZES = ['עד 20', '21 עד 50', '51 עד 200', 'יותר מ 200'];
export const TIMES = ['בחודש הקרוב', 'בחודשים הקרובים', 'רק מתעניינים כרגע'];

const ORIGINS = new Set(['https://alnasystems.com', 'https://www.alnasystems.com']);
const FROM = {name: 'האתר של ALNA', email: 'no-reply@mg.alnasystems.com'};
const TO = 'hello@alnasystems.com';
const HOUR = 3600000, PER_ADDRESS = 4, PER_DAY = 40, MAX_BYTES = 12000;
const seen = new Map();
let day = {start: 0, count: 0};

const answer = (status, state) => new Response(JSON.stringify({state}), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}});
const esc = s => s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const line = (value, max) => typeof value === 'string' && value.length <= max ? value.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').replace(/ +/g, ' ').trim() : null;
const long = (value, max) => typeof value === 'string' && value.length <= max ? value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200e\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').trim() : null;

export function read(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const v = {
    field: line(body.field, 40), size: line(body.size, 40), when: line(body.when, 40),
    topics: Array.isArray(body.topics) ? [...new Set(body.topics)] : null,
    story: long(body.story, 1200), tried: long(body.tried ?? '', 1200),
    name: line(body.name, 80), role: line(body.role ?? '', 80), organization: line(body.organization, 120),
    email: line(body.email, 160), phone: line(body.phone ?? '', 30)
  };
  const ok = FIELDS.includes(v.field) && SIZES.includes(v.size) && TIMES.includes(v.when) &&
    v.topics && v.topics.length >= 1 && v.topics.length <= 2 && v.topics.every(t => TOPICS.includes(t)) &&
    v.story && v.tried !== null && v.name && v.role !== null && v.organization &&
    v.email && /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/.test(v.email) &&
    v.phone !== null && /^[\d+()\-\s]*$/.test(v.phone);
  return ok ? v : null;
}

export function mail(v) {
  const rows = [['תחום הארגון', v.field], ['גודל הארגון', v.size], ['מה הכי מעסיק עכשיו', v.topics.join(', ')], ['מה קורה', v.story],
    ['מה כבר ניסו', v.tried || 'לא מילאו'], ['מתי רוצים להתקדם', v.when]];
  const contact = [['שם', v.name], ['תפקיד', v.role || 'לא מילאו'], ['ארגון', v.organization], ['מייל', v.email], ['טלפון', v.phone || 'לא מילאו']];
  const table = list => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">' + list.map(([k, x]) =>
    `<tr><td style="padding:12px 0;border-bottom:1px solid #E6E8F0;text-align:right"><div style="font-size:14px;color:#56637C">${esc(k)}</div><div style="font-size:17px;line-height:1.55;color:#182D57;font-weight:600">${esc(x).replace(/\n/g, '<br>')}</div></td></tr>`).join('') + '</table>';
  const h = text => `<h2 style="margin:26px 0 4px;font-size:18px;color:#344F92;text-align:right">${text}</h2>`;
  return {
    sender: FROM, to: [{email: TO}], replyTo: {email: v.email, name: v.name},
    subject: `פנייה חדשה: ${v.organization}, ${v.topics.join(' וגם ')}`,
    htmlContent: '<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><body style="margin:0;background:#FCF6EA;font-family:Heebo,Arial,sans-serif" dir="rtl">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" dir="rtl" style="max-width:600px;width:100%;background:#fff;border-radius:16px;overflow:hidden">' +
      `<tr><td style="background:#182D57;padding:22px 28px;text-align:right;border-bottom:4px solid #E6B858"><div style="color:#E6B858;font-size:15px;font-weight:700">ALNA</div><div style="color:#fff;font-size:24px;font-weight:700;line-height:1.35">${esc(v.organization)}</div><div style="color:#fff;font-size:16px">פנייה חדשה מהאתר</div></td></tr>` +
      `<tr><td style="padding:4px 28px 28px">${h('מה סיפרו')}${table(rows)}${h('למי חוזרים')}${table(contact)}<p style="margin:22px 0 0;font-size:15px;color:#42506A;text-align:right">לחיצה על השב תפתח תשובה ישירות אל ${esc(v.name)}.</p></td></tr></table></td></tr></table></body></html>`,
    textContent: 'פנייה חדשה מהאתר\n\n' + [...rows, ...contact].map(([k, x]) => `${k}: ${x}`).join('\n') + '\n'
  };
}

function tooMany(address, now) {
  if (now - day.start > 24 * HOUR) day = {start: now, count: 0};
  for (const [k, times] of seen) if (times.every(t => now - t > HOUR)) seen.delete(k);
  const mine = (seen.get(address) ?? []).filter(t => now - t <= HOUR);
  if (mine.length >= PER_ADDRESS || day.count >= PER_DAY) return true;
  mine.push(now); seen.set(address, mine); day.count++;
  return false;
}

export async function POST(request) {
  const preview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : null;
  const origin = request.headers.get('origin');
  if (!origin || !ORIGINS.has(origin) && origin !== preview && origin !== process.env.ALNA_LOCAL_ORIGIN) return answer(403, 'NOT_FROM_THE_SITE');
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) return answer(400, 'NOT_VALID');
  let body;
  try {
    if (Number(request.headers.get('content-length')) > MAX_BYTES) return answer(413, 'TOO_LONG');
    const text = await request.text();
    if (new TextEncoder().encode(text).length > MAX_BYTES) return answer(413, 'TOO_LONG');
    body = JSON.parse(text);
  } catch { return answer(400, 'NOT_VALID'); }
  // A field people never see, and a form that was filled faster than anybody reads it. The sender learns nothing.
  if (body?.website || !(Number(body?.took) >= 3000)) return answer(200, 'SENT');
  const value = read(body);
  if (!value) return answer(400, 'NOT_VALID');
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.error('INTRO_MAIL_KEY_MISSING'); return answer(503, 'NOT_SENT'); }
  if (tooMany((request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(), Date.now())) return answer(429, 'TOO_MANY');
  try {
    const sent = await fetch('https://api.brevo.com/v3/smtp/email', {method: 'POST', redirect: 'error', signal: AbortSignal.timeout(9000),
      headers: {'api-key': key, 'content-type': 'application/json', accept: 'application/json'}, body: JSON.stringify(mail(value))});
    if (sent.status === 201) return answer(200, 'SENT');
    console.error('INTRO_MAIL_REFUSED', sent.status);
  } catch (error) { console.error('INTRO_MAIL_FAILED', error?.name); }
  return answer(502, 'NOT_SENT');
}
