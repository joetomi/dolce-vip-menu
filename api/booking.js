/**
 * Endpoint: POST /api/booking
 * استقبال طلبات حجز الطاولات وإرسالها إلى تيليجرام، عبر بوت الحجوزات وجروبه الخاص
 * لا يرد بالنجاح إلا إذا أكد تيليجرام وصول الرسالة
 */

import { escapeHtml } from './feedback.js';
import { IFTAR } from '../dist/v3/ramadan-booking/times.js'; // الوقت يحدده المطعم، ولا يؤخذ من الزبون
import { MENU } from './_ramadan-menu.js'; // الأسماء والأسعار من هنا، ولا تؤخذ من المتصفح

const MAX_GUESTS = 99; // حد تقني لمنع القيم الخاطئة، وليس سعة المطعم
const MAX_DAYS = 180;
const DAY = 864e5;
const PHONE = /^(09\d{8}|(\+|00)2189\d{8}|0[1-8]\d{7,8}|(\+|00)(?!218)[1-9]\d{7,13})$/;

/** يحوّل السلة إلى أسطر، أو null إن كانت غير صالحة. الإضافة على الحلو: cake+add_x */
function readOrder(items) {
  if (!Array.isArray(items) || !items.length || items.length > 60) return null;
  const picks = new Map();
  for (const item of items) {
    if (!Array.isArray(item)) return null;
    const [key, n] = item;
    if (typeof key !== 'string' || !Number.isInteger(n) || n < 1 || n > 20 || picks.has(key)) return null;
    const [base, extra, more] = key.split('+');
    if (more !== undefined || !Object.hasOwn(MENU, base) || (extra !== undefined && !Object.hasOwn(MENU, extra))) return null;
    picks.set(key, n);
  }
  const lines = [], rows = [...picks];
  let total = 0, dishes = 0;
  for (const [key, n] of rows) {
    if (key.includes('+')) { if (!(picks.get(key.split('+')[0]) >= n)) return null; continue; }
    const [name, price] = MENU[key];
    total += n * price; dishes++;
    lines.push(`${n} × ${name}، ${n * price} د.ل`);
    for (const [extraKey, q] of rows) if (extraKey.startsWith(`${key}+`)) {
      const [extraName, extraPrice] = MENU[extraKey.split('+')[1]];
      total += q * extraPrice;
      lines.push(`     مع ${q} × ${extraName}، ${q * extraPrice} د.ل`);
    }
  }
  return { lines, total, dishes };
}

const latin = text => text.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0);
const text = value => (typeof value === 'string' || typeof value === 'number' ? String(value) : '').trim();
// توقيت ليبيا ثابت على +2
const libyaDay = (now, days = 0) => new Date(now + 2 * 60 * 60 * 1000 + days * DAY).toISOString().slice(0, 10);
const format = (date, options) => date.toLocaleDateString('ar-LY', { timeZone: 'UTC', numberingSystem: 'latn', ...options });

/** يرجع { field, error } أو { booking } */
export function validate(body, now = Date.now()) {
  const fail = (field, error) => ({ field, error });
  const id = text(body.id), date = text(body.date);
  const guests = Number(latin(text(body.guests)) || NaN);
  const name = text(body.name).replace(/\s+/g, ' ');
  const phone = latin(text(body.phone)).replace(/[\s().-]/g, '');
  const note = text(body.note).replace(/\n{2,}/g, '\n');

  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) return fail('date', 'اختر اليوم');
  if (date < libyaDay(now)) return fail('date', 'هذا اليوم مضى، اختر يومًا قادمًا');
  if (date > libyaDay(now, MAX_DAYS)) return fail('date', 'اختر يومًا أقرب');

  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return fail('guests', 'اكتب عدد الضيوف');
  if (name.length < 2 || name.length > 60) return fail('name', 'اكتب اسمك');
  if (!PHONE.test(phone)) return fail('phone', 'اكتب رقم هاتف صحيح، مثل 0912345678');
  if (note.length > 300) return fail('note', 'اختصر الملاحظة قليلًا');
  if (!/^[0-9a-f]{16}$/.test(id)) return fail('', 'تعذر قراءة الطلب. حدّث الصفحة وأعد المحاولة.');

  const order = readOrder(body.items);
  if (!order) return fail('', 'تعذر قراءة أصناف السلة. راجع السلة وأعد المحاولة.');

  return { booking: { id, date, guests, name, phone, note, order } };
}

const codeOf = id => id.slice(0, 5).toUpperCase();

export function buildMessage(b, now = Date.now()) {
  const day = new Date(`${b.date}T00:00:00Z`);
  const weekday = d => format(d, { weekday: 'long' });
  const sent = new Date(now + 2 * 60 * 60 * 1000).toISOString();

  return [
    `<b>طلب حجز إفطار رمضان | DOLCE SKY</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `<b>اليوم:</b> ${weekday(day)} ${format(day, { day: 'numeric', month: 'long', year: 'numeric' })}`,
    `<b>وقت الإفطار:</b> ${IFTAR || 'لم يُحدد بعد'}`,
    `<b>عدد الضيوف:</b> ${b.guests}`,
    ``,
    `<b>الأصناف (${b.order.dishes}):</b>`,
    ...b.order.lines.map(escapeHtml),
    `<b>المجموع:</b> ${b.order.total} د.ل`,
    ``,
    `<b>الاسم:</b> ${escapeHtml(b.name)}`,
    `<b>رقم الهاتف:</b> <code>${escapeHtml(b.phone)}</code>`,
    `<b>ملاحظة:</b> ${b.note ? `"${escapeHtml(b.note)}"` : '<i>لا توجد</i>'}`,
    ``,
    `━━━━━━━━━━━━━━━━━━`,
    `بانتظار التأكيد مع الزبون`,
    `<b>رقم الطلب:</b> <code>${codeOf(b.id)}</code>`,
    `<b>وقت الإرسال:</b> ${sent.slice(0, 10)} ${sent.slice(11, 16)}`
  ].join('\n');
}

async function sendToTelegram(message, token, chatId) {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML', disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(`Telegram ${response.status}: ${data.description || 'رد غير مفهوم'}`);
}

// إعادة المحاولة بنفس الرقم لا ترسل رسالة ثانية (ما دامت نفس نسخة الخادم تعمل)
const recent = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ ok: false, error: 'طريقة الطلب غير مدعومة. استخدم POST فقط.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'تعذر قراءة الطلب.' });

  const { booking, field, error } = validate(body);
  if (!booking) return res.status(400).json({ ok: false, field, error });
  const code = codeOf(booking.id), message = buildMessage(booking);

  // معاينة محلية فقط: تُطبع الرسالة ولا تُرسل، والصفحة تقول ذلك صراحة
  if (process.env.BOOKING_PREVIEW === '1' && !process.env.VERCEL) {
    console.log(`\n[معاينة الحجز، لم تُرسل]\n${message}\n`);
    return res.status(200).json({ ok: true, code, preview: true });
  }

  // بوت الحجوزات وجروبه الخاص، منفصل عن بوت التقييمات
  const token = process.env.BOOKING_BOT_TOKEN, chatId = process.env.BOOKING_CHAT_ID;
  if (!token || !chatId || /YOUR_TELEGRAM|xxxxxxxxxx/.test(token + chatId)) {
    console.error('الحجز: مفاتيح تيليجرام غير مضبوطة');
    return res.status(503).json({ ok: false, error: 'الحجز من الموقع غير متاح الآن، ولم يُرسل طلبك.' });
  }

  for (const [key, item] of recent) if (Date.now() - item.at > 10 * 60 * 1000) recent.delete(key);
  try {
    // المفتاح يشمل المحتوى: لو صحّح الزبون بياناته بعد فشل، تُرسل النسخة الجديدة
    const key = JSON.stringify(booking);
    if (!recent.has(key)) recent.set(key, { at: Date.now(), job: sendToTelegram(message, token, chatId) });
    try { await recent.get(key).job; } catch (err) { recent.delete(key); throw err; }
    return res.status(200).json({ ok: true, code });
  } catch (err) {
    console.error('الحجز: فشل الإرسال إلى تيليجرام:', err.name, err.message);
    return res.status(502).json({ ok: false, error: 'لم نتمكن من تأكيد وصول طلبك إلى المطعم. أعد الإرسال.' });
  }
}
