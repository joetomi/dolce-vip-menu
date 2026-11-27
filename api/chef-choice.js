import { createHash, timingSafeEqual } from 'node:crypto';
import { defaultDishId, findChefDish } from '../dist/chef-dishes.js';

const repo = 'joetomi/dolce-vip-menu';
const branch = 'main';
const configUrl = `https://api.github.com/repos/${repo}/contents/dist/chef-choice.json`;

function respond(res, status, data) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function matchesSecret(provided, expected) {
  const digest = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(provided), digest(`Bearer ${expected}`));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  let body = req.body?.toString() ?? '';
  if (req.body === undefined) {
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) throw new Error('Body too large');
    }
  }
  if (body.length > 4096) throw new Error('Body too large');
  return JSON.parse(body);
}

async function githubRequest(url, token, options = {}) {
  return fetch(url, {
    ...options,
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2026-03-10',
      'User-Agent': 'Dolce-Sky-Chef-Admin'
    }
  });
}

export function createChefChoiceHandler(preview) {
  return async function chefChoice(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return respond(res, 405, { error: 'طريقة الطلب غير مدعومة.' });
    }
    const { CHEF_ADMIN_KEY: key, CHEF_ADMIN_ORIGIN: origin, CHEF_GITHUB_TOKEN: token, VERCEL_ENV } = process.env;
    if (!preview && (VERCEL_ENV !== 'production' || !origin || !token || !/^[a-f0-9]{64}$/i.test(key || ''))) {
      return respond(res, 503, { error: 'النشر من لوحة الإدارة غير مفعّل على هذه النسخة.' });
    }
    if (req.headers.origin !== (preview?.origin ?? origin)) {
      return respond(res, 403, { error: 'مصدر الطلب غير مسموح.' });
    }
    if (!preview && !matchesSecret(req.headers.authorization || '', key)) {
      return respond(res, 401, { error: 'مفتاح الدخول غير صحيح.' });
    }
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
      return respond(res, 415, { error: 'صيغة الطلب غير مدعومة.' });
    }
    let body;
    try {
      body = await readBody(req);
    } catch {
      return respond(res, 400, { error: 'تعذّرت قراءة الطلب.' });
    }
    const { action, dishId, revision } = body || {};
    if (action !== 'read' && (action !== 'save' || !findChefDish(dishId) || typeof revision !== 'string')) {
      return respond(res, 400, { error: 'اختر طبقًا صالحًا من القائمة.' });
    }

    try {
      const current = preview ? preview.current : await readGitHubChoice(token);
      if (action === 'read' || current.dishId === dishId) {
        return respond(res, 200, { ...current, changed: false, preview: Boolean(preview) });
      }
      if (revision !== current.revision) {
        return respond(res, 409, { error: 'تغيّر الاختيار في جلسة أخرى. افتح اللوحة من جديد قبل الحفظ.' });
      }
      if (preview) {
        preview.current = { dishId, revision: String(Number(current.revision) + 1) };
        return respond(res, 200, { ...preview.current, changed: true, preview: true });
      }

      const result = await githubRequest(configUrl, token, {
        method: 'PUT',
        body: JSON.stringify({
          branch,
          message: `Update chef choice to ${dishId}`,
          sha: current.revision,
          content: Buffer.from(JSON.stringify({ dishId }, null, 2) + '\n').toString('base64')
        })
      });
      if (result.status === 409) {
        return respond(res, 409, { error: 'تعارض الحفظ على GitHub. افتح اللوحة من جديد قبل الحفظ.' });
      }
      if (!result.ok) throw new Error(`GitHub write status ${result.status}`);
      const { content, commit } = await result.json();
      return respond(res, 200, {
        dishId,
        revision: content.sha,
        changed: true,
        commitUrl: `https://github.com/${repo}/commit/${commit.sha}`
      });
    } catch (error) {
      console.error('Unable to update chef choice:', error.name, error.message);
      return respond(res, 502, { error: 'تعذّر الحصول على تأكيد من GitHub. أعد فتح اللوحة للتحقق قبل إعادة المحاولة.' });
    }
  };
}

async function readGitHubChoice(token) {
  const response = await githubRequest(`${configUrl}?ref=${branch}`, token);
  if (!response.ok) throw new Error(`GitHub read status ${response.status}`);
  const { content, sha } = await response.json();
  const { dishId } = JSON.parse(Buffer.from(content, 'base64').toString('utf8'));
  return { dishId: findChefDish(dishId) ? dishId : defaultDishId, revision: sha };
}

export default createChefChoiceHandler();
