/**
 * 简历页脚本：HTML 只提供挂载点，所有内容来自 data/*.json。
 * 接入后端时，只需把 DATA_FILES 中的路径换成返回同结构 JSON 的接口地址。
 */

const DATA_FILES = {
  zh: 'data/zh.json',
  en: 'data/en.json',
};

const FALLBACK_LANG = 'zh';
const app = document.querySelector('#app');

const currentLang = (() => {
  const lang = new URLSearchParams(window.location.search).get('lang');
  return DATA_FILES[lang] ? lang : FALLBACK_LANG;
})();

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * 渲染作者列表，并将本人姓名加粗。
 * names 为需要高亮的名字变体，例如 ["Zhaoan Wang", "王赵安"]。
 */
function renderAuthors(text, names = []) {
  if (!text) return '';

  const variants = [...new Set(names.filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!variants.length) return escapeHtml(text);

  const pattern = new RegExp(variants.map(escapeRegExp).join('|'), 'g');
  let html = '';
  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(cursor, match.index));
    html += `<strong>${escapeHtml(match[0])}</strong>`;
    cursor = match.index + match[0].length;
  }

  return html + escapeHtml(text.slice(cursor));
}

function renderLink(href, label, className) {
  const isExternal = /^https?:\/\//i.test(href);
  const target = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a class="${className}" href="${escapeHtml(href)}"${target}>${escapeHtml(label)}</a>`;
}

function renderToolbar(data) {
  const nextLang = currentLang === 'zh' ? 'en' : 'zh';
  const { toolbarLabel, switch: switchUi, print: printUi } = data.ui;

  return `
    <div class="toolbar" role="group" aria-label="${escapeHtml(toolbarLabel)}">
      <a class="toolbar__btn" href="?lang=${nextLang}" hreflang="${nextLang}" title="${escapeHtml(switchUi.title)}">${escapeHtml(switchUi.label)}</a>
      <button class="toolbar__btn" type="button" data-action="print" title="${escapeHtml(printUi.title)}">${escapeHtml(printUi.label)}</button>
    </div>`;
}

function renderProfile(basics) {
  const contacts = (basics.contacts || [])
    .map(({ label, value, href }) => `
      <li class="contact">
        <span class="contact__label">${escapeHtml(label)}</span>
        ${href ? renderLink(href, value, 'contact__value') : `<span class="contact__value">${escapeHtml(value)}</span>`}
      </li>`)
    .join('');

  return `
    <header class="profile">
      <div class="profile__intro">
        <h1 class="profile__name">${escapeHtml(basics.name)}</h1>
        <p class="profile__title">${escapeHtml(basics.title)}</p>
        <p class="profile__affiliation">${escapeHtml(basics.affiliation)}</p>
        <p class="profile__summary">${escapeHtml(basics.summary)}</p>
        <ul class="profile__contacts">${contacts}</ul>
      </div>
      <figure class="profile__photo">
        <img src="${escapeHtml(basics.photo)}" alt="${escapeHtml(basics.photoAlt || basics.name)}">
      </figure>
    </header>`;
}

function renderSection(title, body) {
  if (!body) return '';
  return `
    <section class="section">
      <h2 class="section__title"><span>${escapeHtml(title)}</span></h2>
      ${body}
    </section>`;
}

function renderEntries(items = []) {
  if (!items.length) return '';

  const entries = items
    .map((item) => `
      <article class="entry">
        <p class="entry__meta">${escapeHtml(item.period)}</p>
        <div class="entry__body">
          <h3 class="entry__title">${escapeHtml(item.title)}</h3>
          <p class="entry__subtitle">${escapeHtml(item.subtitle)}</p>
          ${item.detail ? `<p class="entry__detail">${escapeHtml(item.detail)}</p>` : ''}
        </div>
      </article>`)
    .join('');

  return `<div class="entries">${entries}</div>`;
}

function renderInterests(items = []) {
  if (!items.length) return '';
  const chips = items.map((item) => `<li class="chip">${escapeHtml(item)}</li>`).join('');
  return `<ul class="chips">${chips}</ul>`;
}

function renderPublication(item, authorNames = []) {
  const tags = (item.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join('');
  const links = (item.links || [])
    .map((link) => renderLink(link.href, link.label, 'pub__link'))
    .join('');
  const hasFoot = tags || links;

  return `
    <article class="pub">
      <h3 class="pub__title">${escapeHtml(item.title)}</h3>
      <p class="pub__meta">
        <span class="pub__authors">${renderAuthors(item.authors, authorNames)}</span>
        ${item.venue ? `<span class="pub__venue">${escapeHtml(item.venue)}</span>` : ''}
        ${item.note ? `<span class="pub__note">${escapeHtml(item.note)}</span>` : ''}
      </p>
      ${hasFoot ? `
        <div class="pub__foot">
          ${tags ? `<span class="tags">${tags}</span>` : ''}
          ${links ? `<span class="pub__links">${links}</span>` : ''}
        </div>` : ''}
    </article>`;
}

function renderPublications(items = [], authorNames = []) {
  if (!items.length) return '';

  const groups = new Map();
  items.forEach((item) => {
    const year = String(item.year ?? '');
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(item);
  });

  const groupHtml = [...groups.keys()]
    .sort((a, b) => b.localeCompare(a))
    .map((year) => `
      <div class="pub-group">
        <p class="pub-group__year">${escapeHtml(year)}</p>
        <div class="pub-group__list">
          ${groups.get(year).map((item) => renderPublication(item, authorNames)).join('')}
        </div>
      </div>`)
    .join('');

  return `<div class="pub-groups">${groupHtml}</div>`;
}

function renderAwards(items = []) {
  if (!items.length) return '';

  const awards = items
    .map((item) => `
      <li class="award">
        <span class="award__year">${escapeHtml(item.year)}</span>
        <span class="award__title">${escapeHtml(item.title)}</span>
        <span class="award__issuer">${escapeHtml(item.issuer)}</span>
      </li>`)
    .join('');

  return `<ul class="awards">${awards}</ul>`;
}

function renderSkills(items = []) {
  if (!items.length) return '';

  const skills = items
    .map((item) => `
      <div class="skill">
        <dt class="skill__label">${escapeHtml(item.label)}</dt>
        <dd class="skill__value">${escapeHtml(item.items)}</dd>
      </div>`)
    .join('');

  return `<dl class="skills">${skills}</dl>`;
}

function renderResume(data) {
  const { ui, basics } = data;
  const titles = ui.sections;

  // 教育经历与科研项目共用同一套时间线结构
  const education = (data.education || []).map((item) => ({
    period: item.period,
    title: item.degree,
    subtitle: item.school,
    detail: item.detail,
  }));

  const projects = (data.projects || []).map((item) => ({
    period: item.period,
    title: item.name,
    subtitle: item.role,
    detail: item.description,
  }));

  app.innerHTML = `
    <div class="page">
      ${renderToolbar(data)}
      <main class="content">
        ${renderProfile(basics)}
        ${renderSection(titles.education, renderEntries(education))}
        ${renderSection(titles.interests, renderInterests(data.interests))}
        ${renderSection(titles.publications, renderPublications(data.publications, basics.authorNames))}
        ${renderSection(titles.projects, renderEntries(projects))}
        ${renderSection(titles.awards, renderAwards(data.awards))}
        ${renderSection(titles.skills, renderSkills(data.skills))}
        <footer class="footer">${escapeHtml(ui.footer)}</footer>
      </main>
    </div>`;

  document.documentElement.lang = ui.lang || currentLang;
  document.title = `${basics.name} · ${basics.title}`;
}

function renderError(error) {
  console.error('[resume] 简历数据加载失败：', error);

  app.innerHTML = `
    <div class="fallback">
      <h1>无法加载简历数据</h1>
      <p>页面通过 <code>fetch</code> 读取 <code>data/</code> 目录下的 JSON 文件，直接双击打开 HTML 会被浏览器的安全策略拦截。请在项目根目录启动一个静态服务器：</p>
      <p><code>python -m http.server 8000</code>，然后访问 <code>http://localhost:8000</code>。</p>
      <p lang="en">Unable to load the resume data. Please serve this folder over HTTP, e.g. <code>python -m http.server 8000</code>, instead of opening the file directly.</p>
    </div>`;
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="print"]')) {
    window.print();
  }
});

async function init() {
  try {
    const response = await fetch(DATA_FILES[currentLang], { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${DATA_FILES[currentLang]}`);
    }
    renderResume(await response.json());
  } catch (error) {
    renderError(error);
  }
}

init();
