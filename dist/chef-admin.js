import { chefDishes, findChefDish } from './chef-dishes.js';
import { renderChefDish } from './chef-feature.js';

const loading = document.getElementById('admin-loading');
const login = document.getElementById('admin-login');
const password = document.getElementById('admin-key');
const form = document.getElementById('chef-form');
const select = document.getElementById('chef-dish');
const save = document.getElementById('save-chef-dish');
const logout = document.getElementById('admin-logout');
const preview = document.getElementById('admin-preview');
const previewNotice = document.getElementById('preview-notice');
const status = document.getElementById('chef-status');
const commit = document.getElementById('chef-commit');

let key = '';
let current;
let feature;

for (const dish of chefDishes) {
  select.add(new Option(`${dish.name} · ${dish.price} د.ل`, dish.id));
}

function tell(message, isError = false) {
  status.textContent = message;
  status.dataset.error = String(isError);
}

async function request(action, details = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  const response = await fetch('/api/chef-choice', {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, ...details })
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status });
  return result;
}

async function preparePreview() {
  const response = await fetch('/');
  if (!response.ok) throw new Error('تعذّر تحميل قالب المنيو.');
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const card = page.querySelector('.mains-feature');
  if (!card) throw new Error('تعذّر العثور على قالب اختيار الشيف.');
  const copy = document.importNode(card, true);
  copy.removeAttribute('id');
  return copy;
}

function updatePreview() {
  const dish = findChefDish(select.value);
  renderChefDish(feature, dish);
  save.disabled = current.dishId === dish.id;
}

function showCurrent(result) {
  current = result;
  select.value = current.dishId;
  document.getElementById('saved-dish').textContent = findChefDish(current.dishId).name;
  previewNotice.hidden = !result.preview;
  logout.hidden = result.preview;
  save.textContent = result.preview ? 'حفظ للمعاينة' : 'حفظ الاختيار';
  login.hidden = true;
  form.hidden = false;
  preview.hidden = false;
  updatePreview();
}

async function openPanel() {
  const currentChoice = await request('read');
  if (!feature) {
    feature = await preparePreview();
    document.getElementById('chef-preview-card').append(feature);
  }
  showCurrent(currentChoice);
}

login.addEventListener('submit', async event => {
  event.preventDefault();
  const button = login.querySelector('button');
  button.disabled = true;
  key = password.value.trim();
  password.value = '';
  tell('جارٍ تسجيل الدخول…');
  try {
    await openPanel();
    tell('');
  } catch (error) {
    key = '';
    tell(error.status ? error.message : 'تعذّر فتح لوحة الإدارة.', true);
    password.focus();
  } finally {
    button.disabled = false;
  }
});

select.addEventListener('change', () => {
  commit.hidden = true;
  tell('');
  updatePreview();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (save.disabled) return;
  const dishId = select.value;
  save.disabled = select.disabled = logout.disabled = true;
  commit.hidden = true;
  tell('جارٍ حفظ الاختيار…');
  try {
    const result = await request('save', { dishId, revision: current.revision });
    showCurrent(result);
    tell(result.preview
      ? 'حُفظ في المعاينة المحلية. حدّث المنيو لترى الطبق.'
      : result.changed
        ? 'حُفظ في GitHub. سيظهر الطبق بعد اكتمال نشر Vercel.'
        : 'هذا الطبق هو الاختيار المحفوظ بالفعل.');
    if (result.commitUrl) {
      commit.href = result.commitUrl;
      commit.hidden = false;
    }
  } catch (error) {
    tell(error.status ? error.message : 'تعذّر تأكيد الحفظ. أعد فتح اللوحة للتحقق.', true);
  } finally {
    select.disabled = logout.disabled = false;
    save.disabled = current.dishId === select.value;
  }
});

logout.addEventListener('click', () => {
  key = '';
  current = undefined;
  commit.hidden = form.hidden = preview.hidden = true;
  commit.removeAttribute('href');
  login.hidden = false;
  tell('');
  password.focus();
});

try {
  await openPanel();
} catch (error) {
  if (error.status === 401) login.hidden = false;
  else tell(error.status ? error.message : 'تعذّر الاتصال بلوحة الإدارة.', true);
} finally {
  loading.hidden = true;
}
