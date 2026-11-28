const people = [
  { name: 'Henry Reid', handle: '@neliboykova', initials: 'HR', amount: 6000, date: '16 Nov', time: 'Today, 21:40', note: 'Leon' },
  { name: 'Willow Nash', handle: '@willownash', initials: 'WN', amount: 5000, date: '16 Nov', time: 'Today, 21:38', note: 'Interstellar Only Ch...' },
  { name: 'Nathan Hayes', handle: '@nathanhayes', initials: 'NH', amount: 30000, date: '16 Nov', time: '16 Nov', note: 'Transfer' },
  { name: 'Owen Pope', handle: '@owenpope', initials: 'OP', amount: 6000, date: '16 Nov', time: '16 Nov', note: 'Invoice' },
  { name: 'Daniel Davies', handle: '@jackshine5', initials: 'DD', amount: 5000, date: '16 Nov', time: '16 Nov', note: 'Transfer' },
  { name: 'Chloe Booth', handle: '@chloebooth', initials: 'CB', amount: 2000, date: '16 Nov', time: '16 Nov', note: 'Dinner' },
  { name: 'Henry Spencer', handle: '@henryspencer', initials: 'HS', amount: 5000, date: '16 Nov', time: '16 Nov', note: 'Transfer' },
  { name: 'Sophie Carter', handle: '@sophiecarter', initials: 'SC', amount: 5000, date: '16 Nov', time: '16 Nov', note: 'Transfer' },
  { name: 'Holly Rowe', handle: '@neliboy', initials: 'HR', amount: 1200, date: '15 Nov', time: '15 Nov', note: 'Sample contact' },
  { name: 'Louis Spencer', handle: '@gonehome24s', initials: 'LS', amount: 850, date: '15 Nov', time: '15 Nov', note: 'Sample contact' },
  { name: 'Edward Grant', handle: '@nedko8888', initials: 'EG', amount: 900, date: '14 Nov', time: '14 Nov', note: 'Sample contact' },
  { name: 'Callum Turner', handle: '@idkidkwhoo', initials: 'CT', amount: 400, date: '14 Nov', time: '14 Nov', note: 'Sample contact' },
  { name: 'Abigail Wade', handle: '@jadethune', initials: 'AW', amount: 750, date: '14 Nov', time: '14 Nov', note: 'Sample contact' }
];

const bankAccounts = [
  { name: 'Freddie', initials: 'F', last4: '9498' },
  { name: 'Ella Brooks', initials: 'EB', last4: '8417' },
  { name: 'Willow Nash', initials: 'WN', last4: '4846' }
];

const appEl = document.querySelector('.app');
const main = document.querySelector('#main');
const modalRoot = document.querySelector('#modalRoot');
const topbarActions = document.querySelector('#topbarActions');
const globalSearchInput = document.querySelector('#globalSearch');

let tab = 'home';
let selected = null;
let amount = '0';
let note = '';
let query = '';
let chatPreview = false;
let cameFromConversation = false;
let transferPreview = false;
let paymentIntent = 'send';
let contactsPromptDismissed = false;
let promoDismissed = false;
let accessUsername = '';

let ownActivity = [];
try {
  const saved = JSON.parse(localStorage.getItem('revtak-activity-v2') || '[]');
  ownActivity = Array.isArray(saved) ? saved : [];
} catch {
  ownActivity = [];
}

const defaults = {
  name: 'Henry Wilson',
  username: '@hazemishimfr',
  balance: '41116.00',
  photo: ''
};

let storedProfile = {};
try {
  storedProfile = JSON.parse(localStorage.getItem('revtak-profile') || '{}') || {};
} catch {
  storedProfile = {};
}

let profile = { ...defaults, ...storedProfile };
profile.balance = String(profile.balance ?? defaults.balance).replace(/,/g, '');
if (!Number.isFinite(Number(profile.balance)) || Number(profile.balance) < 0) {
  profile.balance = defaults.balance;
}

const icons = {
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="6.75"/><path d="m16.2 16.2 4.3 4.3"/>',
  analytics: '<path d="M6 18v-5m6 5V7m6 11v-8" stroke-width="2.5"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v3.5M16 3v3.5M3.5 10h17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  shuffle: '<path d="M4 7h3.5a4 4 0 0 1 3.1 1.5l2.8 3.5a4 4 0 0 0 3.1 1.5H20m0 0-2.8-2.8M20 13.5l-2.8 2.8M4 17h3.5a4 4 0 0 0 3.1-1.5l.6-.8M13 10l.4-.5A4 4 0 0 1 16.5 8H20m0 0-2.8-2.8M20 8l-2.8 2.8"/>',
  details: '<rect x="5" y="3.5" width="14" height="17" rx="2.2"/><path d="M8.5 8.5h7m-7 3.5h7m-7 3.5h4.5"/>',
  more: '<circle cx="6" cy="12" r="1.4" class="icon-fill"/><circle cx="12" cy="12" r="1.4" class="icon-fill"/><circle cx="18" cy="12" r="1.4" class="icon-fill"/>',
  bank: '<path d="M3 9.5h18M5.5 9.5v8.5m4-8.5v8.5m5-8.5v8.5m4-8.5v8.5M3 18.5h18M12 4 3 9h18z"/>',
  contacts: '<rect x="5.5" y="4" width="13.5" height="16" rx="2.2"/><path d="M3.5 8.5h2m-2 3.5h2m-2 3.5h2"/><circle cx="12.2" cy="10" r="2"/><path d="M9 15.5c.6-1.5 1.8-2.2 3.2-2.2s2.6.7 3.2 2.2"/>',
  revtak: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M8 16V8h3.3c1.6 0 2.6.9 2.6 2.3 0 1.2-.8 2-2 2.2L14 16m-6-3.5h3.1M15.5 8h2.5m-1.25 0v8"/>',
  group: '<circle cx="9.2" cy="8.5" r="2.8"/><path d="M4 18.5c0-2.8 2.2-4.7 5.2-4.7s5.2 1.9 5.2 4.7"/><circle cx="16.4" cy="9.5" r="2.1"/><path d="M16.2 13.8c2.2.2 3.8 1.7 3.8 4.2"/>',
  share: '<path d="M12 15V4.5m0 0-3.5 3.5M12 4.5l3.5 3.5M5 13.5v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a13 13 0 0 1 0 17m0-17a13 13 0 0 0 0 17"/>',
  crypto: '<path d="M9.5 4.5v15m4-15v2m0 11v2M7.5 7h6.2a2.6 2.6 0 0 1 0 5.2H7.5m0 0h6.8a2.8 2.8 0 0 1 0 5.6H7.5"/>',
  person: '<circle cx="12" cy="8.5" r="3.4"/><path d="M5 19.5c.8-3.4 3.5-5.2 7-5.2s6.2 1.8 7 5.2"/>',
  qr: '<path d="M4.5 8.5V6a1.5 1.5 0 0 1 1.5-1.5h2.5M15.5 4.5H18A1.5 1.5 0 0 1 19.5 6v2.5M19.5 15.5V18a1.5 1.5 0 0 1-1.5 1.5h-2.5M8.5 19.5H6A1.5 1.5 0 0 1 4.5 18v-2.5"/><rect x="8.5" y="8.5" width="2.5" height="2.5" rx=".4"/><rect x="13" y="8.5" width="2.5" height="2.5" rx=".4"/><rect x="8.5" y="13" width="2.5" height="2.5" rx=".4"/><path d="M13 13h2.5v2.5H13z"/>',
  chevronDown: '<path d="m7 10 5 5 5-5"/>',
  arrowLeft: '<path d="M18 12H6m5-5-5 5 5 5"/>',
  arrowRight: '<path d="M6 12h12m-5-5 5 5-5 5"/>',
  branch: '<path d="M12 19v-5.5m0 0c0-2.5-1.8-4.5-4.5-4.5H6m0 0 2.5-2.5M6 9l2.5 2.5M12 13.5c0-2.5 1.8-4.5 4.5-4.5H18m0 0-2.5-2.5M18 9l-2.5 2.5"/>',
  palette: '<path d="M12 3.8a8.2 8.2 0 1 0 0 16.4h1.3a2.2 2.2 0 0 0 1.6-3.7 1.6 1.6 0 0 1 1.1-2.7h1.4A4.6 4.6 0 0 0 20.2 10 8.2 8.2 0 0 0 12 3.8Z"/><circle cx="8.2" cy="10.2" r="1" class="icon-fill"/><circle cx="11.2" cy="7.8" r="1" class="icon-fill"/><circle cx="14.8" cy="8.8" r="1" class="icon-fill"/>',
  backspace: '<path d="M9.5 6.5h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-9L4 12l5.5-5.5Z"/><path d="m12.2 9.8 4.4 4.4m0-4.4-4.4 4.4"/>'
};

function ico(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.more}</svg>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  return (parts.map((p) => p[0]).slice(0, 2).join('') || 'RT').toUpperCase();
}

function formatMoney(num, decimals = 2) {
  return Number(num || 0).toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatAmountDisplay(raw) {
  if (!raw || raw === '0') return '0';
  const [intPart, decPart] = String(raw).split('.');
  const formattedInt = Number(intPart || '0').toLocaleString('en-GB');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function profileAvatarHtml(cls = 'top-avatar') {
  const initials = getInitials(profile.name);
  if (profile.photo) {
    return `<img class="${cls}" src="${profile.photo}" alt="${escapeHtml(profile.name)}">`;
  }
  return `<span class="${cls}">${escapeHtml(initials)}</span>`;
}

function ukFlagSvg() {
  return `<svg class="uk-flag" viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" fill="#012169"/>
    <path d="M0 0l24 24M24 0L0 24" stroke="#fff" stroke-width="4.2"/>
    <path d="M0 0l24 24M24 0L0 24" stroke="#C8102E" stroke-width="2"/>
    <path d="M12 0v24M0 12h24" stroke="#fff" stroke-width="6.5"/>
    <path d="M12 0v24M0 12h24" stroke="#C8102E" stroke-width="3.6"/>
  </svg>`;
}

function renderTopbar() {
  const av = document.querySelector('#profileBtn');
  if (av) {
    av.innerHTML = `${profileAvatarHtml('top-avatar')}<span class="dot" aria-hidden="true"></span>`;
  }

  if (tab === 'payments') {
    topbarActions.innerHTML = `
      <button type="button" class="round-btn" data-action="calendar-preview" aria-label="Scheduled payments">${ico('calendar')}</button>
      <button type="button" class="round-btn" data-action="new-payment" aria-label="New payment">${ico('plus')}</button>
    `;
  } else {
    topbarActions.innerHTML = `
      <button type="button" class="round-btn" data-action="analytics-preview" aria-label="Analytics">${ico('analytics')}</button>
      <button type="button" class="round-btn" data-action="cards-preview" aria-label="Cards">${ico('card')}</button>
    `;
  }
}

function renderHome() {
  const [whole, cents] = formatMoney(profile.balance, 2).split('.');
  const recent = [...ownActivity, ...people].slice(0, 2);

  main.innerHTML = `
    <section class="hero">
      <div class="demo-chip">Revtak Demo</div>
      <div class="eyebrow">Personal · All accounts</div>
      <div class="balance">£${whole}<span class="decimals">.${cents}</span></div>
      <div class="account">${ico('bank')}<span>Sort code 04-00-76 · Acc 95352532</span></div>
      <div>
        <button type="button" class="account-pill" data-action="accounts">Accounts</button>
      </div>
    </section>

    <div class="quick-actions">
      <button type="button" class="quick" data-action="Add money">
        <span class="quick-icon">${ico('plus')}</span>
        <span>Add money</span>
      </button>
      <button type="button" class="quick" data-action="new-payment">
        <span class="quick-icon">${ico('shuffle')}</span>
        <span>Move</span>
      </button>
      <button type="button" class="quick" data-action="Details">
        <span class="quick-icon">${ico('details')}</span>
        <span>Details</span>
      </button>
      <button type="button" class="quick" data-action="More">
        <span class="quick-icon">${ico('more')}</span>
        <span>More</span>
      </button>
    </div>

    <div class="card tx-list">
      ${recent.map((item) => {
        const key = item.custom ? `custom:${item.id}` : `person:${people.indexOf(item)}`;
        const subtitle = item.note ? `${item.time} · ${item.note}` : item.time;
        const sign = item.intent === 'request' ? '+' : '−';
        return `
          <button type="button" class="tx" data-person="${key}">
            <span class="tx-avatar outline">
              ${escapeHtml(item.initials.slice(0, 1))}
              <i class="mini-badge" aria-hidden="true">
                <svg viewBox="0 0 16 16"><path d="M4 8h8m-3-3 3 3-3 3"/></svg>
              </i>
            </span>
            <span class="tx-info">
              <strong>${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(subtitle)}</small>
            </span>
            <span class="tx-amount">${sign}£${formatMoney(item.amount, 2)}</span>
          </button>
        `;
      }).join('')}
      <button type="button" class="see-all-btn" data-action="see-all">See all</button>
    </div>

    ${promoDismissed ? '' : `
      <section class="promo">
        <button type="button" class="promo-close" data-action="dismiss-promo" aria-label="Dismiss promotion">${ico('close')}</button>
        <h2>Invest from £1</h2>
        <p>Simulated portfolio preview. Demo only.</p>
      </section>
    `}

    <p class="notice">SIMULATED DEMO · Sample balance & preview activity only.</p>
  `;
}

function renderPayments() {
  const q = query.trim().toLowerCase();
  const combined = [...ownActivity, ...people];
  const filtered = q
    ? combined.filter((p) => `${p.name} ${p.handle}`.toLowerCase().includes(q))
    : combined;

  main.innerHTML = `
    <div class="payment-feed">
      ${contactsPromptDismissed ? '' : `
        <div class="card contacts-prompt">
          <div class="prompt-heading">
            <span class="prompt-icon">${ico('contacts')}</span>
            <div class="prompt-copy">
              <strong>Add your contacts</strong>
              <p>Preview sending to sample contacts in Revtak Demo</p>
            </div>
            <button type="button" class="prompt-dismiss" data-action="dismiss-contacts" aria-label="Dismiss">${ico('close')}</button>
          </div>
          <button type="button" class="prompt-continue" data-action="enable-contacts">Continue</button>
        </div>
      `}

      <div class="card feed-contacts" id="paymentsFeedList">
        ${filtered.length ? filtered.map((p) => {
          const key = p.custom ? `custom:${p.id}` : `person:${people.indexOf(p)}`;
          const verb = p.custom
            ? (p.intent === 'request' ? 'Demo requested' : 'Demo sent')
            : 'Demo sent';
          const amtText = Number(p.amount) % 1 === 0
            ? `£${Number(p.amount).toLocaleString('en-GB')}`
            : `£${formatMoney(p.amount, 2)}`;
          return `
            <button type="button" class="contact-row" data-person="${key}">
              <span class="tx-avatar">${escapeHtml(p.initials)}<i class="mini-badge">RT</i></span>
              <span class="tx-info">
                <strong>${escapeHtml(p.name)}</strong>
                <small>${verb} ${amtText}</small>
              </span>
              <span class="tx-date">${escapeHtml(p.date)}</span>
            </button>
          `;
        }).join('') : '<p class="empty">No matching demo contacts</p>'}
      </div>

      <p class="notice">SIMULATED DEMO · Sample recipients and preview history only.</p>
    </div>
  `;
}

function renderSearchResults(container, raw) {
  if (!container) return;
  const q = raw.trim();

  if (!q) {
    container.innerHTML = people.slice(0, 6).map((p, idx) => `
      <button type="button" class="contact-row" data-person="person:${idx}">
        <span class="tx-avatar">${escapeHtml(p.initials)}<i class="mini-badge">RT</i></span>
        <span class="tx-info">
          <strong>${escapeHtml(p.name)}</strong>
          <small>${escapeHtml(p.handle)}</small>
        </span>
      </button>
    `).join('');
    return;
  }

  const lower = q.toLowerCase();
  const matches = people
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => `${p.name} ${p.handle}`.toLowerCase().includes(lower));

  if (matches.length) {
    container.innerHTML = matches.map(({ p, idx }) => `
      <button type="button" class="contact-row" data-person="person:${idx}">
        <span class="tx-avatar">${escapeHtml(p.initials)}<i class="mini-badge">RT</i></span>
        <span class="tx-info">
          <strong>${escapeHtml(p.name)}</strong>
          <small>${escapeHtml(p.handle)}</small>
        </span>
      </button>
    `).join('');
    return;
  }

  const cleanName = q.replace(/^@/, '').trim();
  const handle = '@' + cleanName.toLowerCase().replace(/[^a-z0-9._]+/g, '');
  const initials = getInitials(cleanName);
  container.innerHTML = `
    <button type="button" class="contact-row" data-custom-name="${escapeHtml(cleanName)}">
      <span class="tx-avatar">${escapeHtml(initials)}<i class="mini-badge">RT</i></span>
      <span class="tx-info">
        <strong>${escapeHtml(cleanName)}</strong>
        <small>${escapeHtml(handle)}</small>
      </span>
    </button>
  `;
}

function openSearch() {
  query = '';
  const options = [
    ['revtak', 'Revtak'],
    ['bank', 'Bank'],
    ['card', 'Card'],
    ['group', 'Group'],
    ['share', 'Link'],
    ['globe', 'International'],
    ['crypto', 'Crypto'],
    ['more', 'More']
  ];

  modalRoot.innerHTML = `
    <div class="modal-back new-payment-back" data-action="dismiss">
      <section class="new-payment-screen" role="dialog" aria-modal="true" aria-labelledby="newPayTitle">
        <button type="button" class="circle-btn" data-action="dismiss-modal" aria-label="Close">${ico('close')}</button>
        <h1 id="newPayTitle" class="screen-title">New payment</h1>

        <label class="pay-search" for="paySearch">
          ${ico('search')}
          <input id="paySearch" type="search" placeholder="Name, @handle, phone, email" autocomplete="off" aria-label="Search recipients">
          <button type="button" class="search-clear-btn" data-action="clear-search" aria-label="Clear search">${ico('close')}</button>
          <button type="button" class="search-qr-btn" data-option="QR Scanner" aria-label="Scan QR">${ico('qr')}</button>
        </label>

        <div class="pay-grid hide-on-search">
          ${options.map(([iconName, label]) => `
            <button type="button" class="pay-option" data-option="${label}">
              <span class="pay-tile">${ico(iconName)}</span>
              <span>${label}</span>
            </button>
          `).join('')}
        </div>

        <button type="button" class="info-card hide-on-search" data-action="enable-contacts">
          <span class="info-card-icon">${ico('person')}</span>
          <span class="info-card-copy">
            <strong>Enable contacts permission</strong>
            <small>To preview free and instant transfers</small>
          </span>
        </button>

        <button type="button" class="info-card hide-on-search" data-action="open-profile">
          <span class="tx-avatar">${escapeHtml(getInitials(profile.name))}</span>
          <span class="info-card-copy">
            <strong>${escapeHtml(profile.username)}</strong>
            <small>Share your Revtak handle (demo)</small>
          </span>
          <span class="qr-circle">${ico('qr')}</span>
        </button>

        <h2 class="section-subhead hide-on-search">Bank accounts · ${bankAccounts.length}</h2>
        <div class="list-card hide-on-search">
          ${bankAccounts.map((b) => `
            <button type="button" class="contact-row" data-option="Bank account">
              <span class="tx-avatar">
                ${escapeHtml(b.initials)}
                <i class="mini-badge" aria-hidden="true">
                  <svg viewBox="0 0 16 16"><path d="M3 7h10M4.5 7v5m3.5-5v5m3.5-5v5M3 12.5h10M8 3.5 3 6.5h10z"/></svg>
                </i>
              </span>
              <span class="tx-info">
                <strong>${escapeHtml(b.name)}</strong>
                <small>GBP · Account ··${b.last4}</small>
              </span>
            </button>
          `).join('')}
        </div>

        <h2 class="section-subhead hide-on-search">People</h2>
        <div class="search-results-wrap">
          <div class="list-card search-results" id="paySearchResults"></div>
        </div>

        <p class="notice">SIMULATED DEMO · Sample accounts and recipients only.</p>
      </section>
    </div>
  `;

  renderSearchResults(document.querySelector('#paySearchResults'), '');
  document.querySelector('#paySearch')?.focus();
}

function renderConversationScreen() {
  const amtNum = Number(amount || 0);
  const formattedBubbleAmount = amtNum % 1 === 0
    ? `£${amtNum.toLocaleString('en-GB')}`
    : `£${formatMoney(amtNum, 2)}`;
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  main.innerHTML = `
    <section class="conversation-screen">
      ${transferPreview ? `
        <header class="conversation-header">
          <button type="button" class="circle-btn" data-action="back" aria-label="Go back">${ico('back')}</button>
          <div class="conversation-header-center">
            <strong>${escapeHtml(selected.name)}</strong>
            <small>${escapeHtml(selected.handle)}</small>
          </div>
          <span class="tx-avatar">${escapeHtml(selected.initials)}<i class="mini-badge">RT</i></span>
        </header>
        <div class="not-contact">${ico('contacts')}<span>Not in your contacts</span></div>
      ` : `
        <header class="conversation-header">
          <button type="button" class="circle-btn" data-action="back" aria-label="Go back">${ico('back')}</button>
          <div></div>
          <div></div>
        </header>
        <div class="conversation-profile">
          <span class="conversation-avatar">${escapeHtml(selected.initials)}<i class="mini-badge">RT</i></span>
          <strong>${escapeHtml(selected.name)}</strong>
          <small>${escapeHtml(selected.handle)}</small>
        </div>
        <div class="not-contact">${ico('contacts')}<span>Not in your contacts</span></div>
      `}

      <div class="conversation-body">
        ${transferPreview ? `
          <div class="day-divider">Today</div>
          <div class="chat-bubble">
            <span class="sent-label">
              ${ico(paymentIntent === 'request' ? 'arrowLeft' : 'arrowRight')}
              <span>${paymentIntent === 'request' ? 'Demo requested' : 'Demo sent'}</span>
            </span>
            <strong>${formattedBubbleAmount}</strong>
            <div class="chat-bubble-meta">
              <span class="chat-bubble-note" id="previewNote">${escapeHtml(note || 'Demo transfer')}</span>
              <time>${timeNow}</time>
            </div>
          </div>
          <div class="preview-stamp">SIMULATED DEMO · NO MONEY MOVED</div>
        ` : ''}
      </div>

      <footer class="conversation-footer">
        <p class="encrypted-copy">Revtak Demo simulation. No real messages or payments are sent.</p>
        <div class="chat-actions">
          <button type="button" class="split-icon-btn" data-option="Split bill" aria-label="Split bill">${ico('branch')}</button>
          <button type="button" class="split-btn" data-action="open-request">${ico('arrowLeft')}<span>Request</span></button>
          <button type="button" class="split-btn send-preview" data-action="open-send">${ico('arrowRight')}<span>Send</span></button>
        </div>
        <input class="chat-compose" id="chatNote" placeholder="Type a message..." aria-label="Type a message" value="${escapeHtml(note)}">
      </footer>
    </section>
  `;
}

function renderPaymentScreen() {
  const numVal = Number(amount || 0);
  const validAmount = numVal > 0 && (paymentIntent === 'request' || numVal <= Number(profile.balance || 0));

  main.innerHTML = `
    <section class="payment-screen">
      <header class="payment-header">
        <button type="button" class="circle-btn" data-action="back" aria-label="Go back">${ico('back')}</button>
        <div class="payment-header-center">
          <div class="payee-name">${escapeHtml(selected.name)}</div>
          <div class="payee-handle">${escapeHtml(selected.handle)}</div>
        </div>
        <span class="tx-avatar">${escapeHtml(selected.initials)}<i class="mini-badge">RT</i></span>
      </header>

      <div class="amount-box">
        <div class="amount-display" aria-live="polite">
          <span>£${formatAmountDisplay(amount)}</span><span class="amount-caret" aria-hidden="true"></span>
        </div>
        <div class="fees">No fees · Demo</div>
      </div>

      <button type="button" class="balance-select" data-action="accounts">
        ${ukFlagSvg()}
        <span>Personal · £${formatMoney(profile.balance, 2)}</span>
        ${ico('chevronDown')}
      </button>

      <label class="note-field" for="note">
        <input id="note" placeholder="Add note" value="${escapeHtml(note)}" aria-label="Payment note">
        <button type="button" class="note-style" data-option="Note theme" aria-label="Note theme">${ico('palette')}</button>
      </label>

      <div class="amount-spacer"></div>

      <div class="continue-row">
        <button type="button" class="calendar-button" data-action="calendar-preview" aria-label="Schedule date">${ico('calendar')}</button>
        <button type="button" class="continue" data-action="continue" ${validAmount ? '' : 'disabled'}>
          ${paymentIntent === 'request' ? 'Request' : 'Continue'}
        </button>
      </div>

      <div class="presets">
        ${[10, 20, 50, 100].map((val) => `
          <button type="button" class="preset ${Number(amount) === val ? 'active' : ''}" data-amount="${val}">£${val}</button>
        `).join('')}
      </div>

      <div class="keypad">
        ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map((k) => `
          <button type="button" data-key="${k}" aria-label="${k === 'back' ? 'Backspace' : k}">
            ${k === 'back' ? ico('backspace') : k}
          </button>
        `).join('')}
      </div>

      <p class="notice payment-notice">SIMULATED DEMO ${paymentIntent === 'request' ? 'REQUEST' : 'TRANSFER'} · No real money moves.</p>
    </section>
  `;
}

function openAddMoneyModal() {
  modalRoot.innerHTML = `
    <div class="modal-back" data-action="dismiss">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="addMoneyTitle">
        <button type="button" class="circle-btn" data-action="dismiss-modal" aria-label="Close">${ico('close')}</button>
        <h1 class="screen-title" id="addMoneyTitle">Add money</h1>
        <p class="muted">Update your local simulated demo balance.</p>
        <label class="form-label">
          Amount to add (£)
          <input id="addAmount" type="number" min="0.01" step="0.01" placeholder="0.00">
        </label>
        <p class="notice">Local demo only. No real deposit is made.</p>
        <button type="button" class="continue" data-action="confirm-add">Add to demo balance</button>
      </section>
    </div>
  `;
  document.querySelector('#addAmount')?.focus();
}

function openProfileModal() {
  modalRoot.innerHTML = `
    <div class="modal-back" data-action="dismiss">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="profileTitle">
        <button type="button" class="circle-btn" data-action="dismiss-modal" aria-label="Close">${ico('close')}</button>
        <h1 class="screen-title" id="profileTitle">Demo profile</h1>
        <div class="profile-preview">
          ${profileAvatarHtml('profile-avatar')}
          <label class="upload-btn">
            Change photo
            <input id="profilePhoto" type="file" accept="image/*" hidden>
          </label>
        </div>
        <label class="form-label">
          Display name
          <input id="profileName" value="${escapeHtml(profile.name)}" maxlength="48">
        </label>
        <label class="form-label">
          Handle
          <input id="profileUsername" value="${escapeHtml(profile.username)}" maxlength="32">
        </label>
        <label class="form-label">
          Demo balance (£)
          <input id="profileBalance" type="number" min="0" step="0.01" value="${escapeHtml(profile.balance)}">
        </label>
        <p class="notice">Stored locally on this device for UI preview only.</p>
        <button type="button" class="continue" data-action="save-profile">Save changes</button>
        <button type="button" class="text-btn" data-action="reset-profile">Reset demo profile</button>
      </section>
    </div>
  `;
}

function completeTransferPreview() {
  if (transferPreview) return;
  const value = Number(amount);
  if (!(value > 0)) {
    toast('Enter an amount greater than zero');
    return;
  }
  if (paymentIntent === 'send' && value > Number(profile.balance || 0)) {
    toast('Amount exceeds demo balance');
    return;
  }

  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const record = {
    id: Date.now(),
    custom: true,
    name: selected.name,
    handle: selected.handle,
    initials: selected.initials,
    amount: value,
    date: timeStr,
    time: `Today, ${timeStr}`,
    note: note || 'Demo transfer',
    intent: paymentIntent
  };

  ownActivity.unshift(record);
  localStorage.setItem('revtak-activity-v2', JSON.stringify(ownActivity));

  if (paymentIntent === 'send') {
    profile.balance = (Number(profile.balance || 0) - value).toFixed(2);
    localStorage.setItem('revtak-profile', JSON.stringify(profile));
  }

  transferPreview = true;
  chatPreview = true;
  render();
}

function renderOtherTab() {
  const copy = {
    invest: { title: 'Invest', heading: 'Invest from £1', body: 'Simulated portfolio space for UI preview.' },
    crypto: { title: 'Crypto', heading: 'Explore crypto', body: 'Simulated crypto watchlist for UI preview.' },
    rewards: { title: 'Rewards', heading: 'Revtak Rewards', body: 'Simulated points and perks preview.' }
  }[tab] || { title: 'Preview', heading: 'Demo view', body: 'UI preview.' };

  main.innerHTML = `
    <h1 class="screen-title">${copy.title}</h1>
    <div class="card">
      <h2 style="margin:0 0 8px;font-size:19px;">${copy.heading}</h2>
      <p class="muted" style="margin:0;">${copy.body}</p>
    </div>
    <p class="notice">SIMULATED DEMO · Interface preview only.</p>
  `;
}

function render() {
  appEl.dataset.view = tab;
  renderTopbar();

  if (selected) {
    if (chatPreview) renderConversationScreen();
    else renderPaymentScreen();
  } else if (tab === 'home') {
    renderHome();
  } else if (tab === 'payments') {
    renderPayments();
  } else {
    renderOtherTab();
  }

  document.querySelectorAll('.tab').forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}
window.render = render;


function goHome() {
  selected = null;
  chatPreview = false;
  cameFromConversation = false;
  transferPreview = false;
  modalRoot.innerHTML = '';
  tab = 'home';
  render();
}

let toastTimer = null;
function toast(message) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

function applyKey(key) {
  if (key === 'back') {
    amount = amount.slice(0, -1) || '0';
  } else if (key === '.') {
    if (!amount.includes('.')) amount += '.';
  } else if (/^\d$/.test(key)) {
    const [, dec] = amount.split('.');
    if (dec && dec.length >= 2) return;
    if (amount.replace('.', '').length >= 9) return;
    amount = amount === '0' ? key : amount + key;
  }
  render();
}

document.querySelector('#profileBtn')?.addEventListener('click', openProfileModal);

document.addEventListener('keydown', (e) => {
  if (!selected || chatPreview) return;
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (/^\d$/.test(e.key) || e.key === '.') {
    e.preventDefault();
    applyKey(e.key);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    applyKey('back');
  } else if (e.key === 'Enter') {
    e.preventDefault();
    completeTransferPreview();
  }
});

let swipeOrigin = null;
main.addEventListener('touchstart', (e) => {
  if (!document.querySelector('.conversation-screen') || e.touches.length !== 1) return;
  if (e.target.closest('button, input, label')) return;
  swipeOrigin = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });

main.addEventListener('touchend', (e) => {
  if (!swipeOrigin) return;
  const dx = e.changedTouches[0].clientX - swipeOrigin.x;
  const dy = e.changedTouches[0].clientY - swipeOrigin.y;
  swipeOrigin = null;
  if (dx > 76 && dx > Math.abs(dy) * 1.3) goHome();
}, { passive: true });

document.addEventListener('click', (e) => {
  const target = e.target.closest('button, [data-action], .modal-back');
  if (!target) return;

  if (target.dataset.tab) {
    tab = target.dataset.tab;
    selected = null;
    chatPreview = false;
    transferPreview = false;
    modalRoot.innerHTML = '';
    if (tab !== 'payments') {
      query = '';
      if (globalSearchInput) globalSearchInput.value = '';
    }
    render();
    return;
  }

  if (target.dataset.person !== undefined) {
    const key = String(target.dataset.person);
    if (key.startsWith('custom:')) {
      selected = ownActivity.find((item) => String(item.id) === key.slice(7)) || people[0];
    } else if (key.startsWith('person:')) {
      selected = people[Number(key.slice(7))] || people[0];
    }
    amount = '0';
    note = '';
    paymentIntent = 'send';
    cameFromConversation = false;
    transferPreview = false;
    chatPreview = true;
    modalRoot.innerHTML = '';
    render();
    return;
  }

  if (target.dataset.customName) {
    const name = target.dataset.customName;
    selected = {
      name,
      handle: '@' + name.toLowerCase().replace(/[^a-z0-9._]+/g, ''),
      initials: getInitials(name),
      amount: 0,
      date: 'Now',
      time: 'Now',
      note: ''
    };
    amount = '0';
    note = '';
    paymentIntent = 'send';
    cameFromConversation = false;
    transferPreview = false;
    chatPreview = true;
    modalRoot.innerHTML = '';
    render();
    return;
  }

  if (target.dataset.amount) {
    amount = String(target.dataset.amount);
    render();
    return;
  }

  if (target.dataset.key) {
    applyKey(target.dataset.key);
    return;
  }

  if (target.dataset.option) {
    toast(`${target.dataset.option} (demo preview)`);
    return;
  }

  const action = target.dataset.action;
  if (!action) return;

  switch (action) {
    case 'new-payment':
      openSearch();
      break;
    case 'open-profile':
      modalRoot.innerHTML = '';
      openProfileModal();
      break;
    case 'dismiss':
      if (e.target === target) modalRoot.innerHTML = '';
      break;
    case 'dismiss-modal':
      modalRoot.innerHTML = '';
      break;
    case 'dismiss-promo':
      promoDismissed = true;
      render();
      break;
    case 'dismiss-contacts':
      contactsPromptDismissed = true;
      render();
      break;
    case 'clear-search': {
      const input = document.querySelector('#paySearch');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      }
      break;
    }
    case 'back':
      if (transferPreview) {
        goHome();
      } else if (cameFromConversation) {
        cameFromConversation = false;
        chatPreview = true;
        render();
      } else {
        selected = null;
        chatPreview = false;
        render();
      }
      break;
    case 'open-send':
      paymentIntent = 'send';
      transferPreview = false;
      cameFromConversation = true;
      chatPreview = false;
      render();
      break;
    case 'open-request':
      paymentIntent = 'request';
      transferPreview = false;
      cameFromConversation = true;
      chatPreview = false;
      render();
      break;
    case 'continue':
      completeTransferPreview();
      break;
    case 'Add money':
      openAddMoneyModal();
      break;
    case 'confirm-add': {
      const val = Number(document.querySelector('#addAmount')?.value);
      if (val > 0) {
        profile.balance = (Number(profile.balance || 0) + val).toFixed(2);
        localStorage.setItem('revtak-profile', JSON.stringify(profile));
        modalRoot.innerHTML = '';
        render();
        toast('Demo balance updated');
      } else {
        toast('Enter an amount greater than zero');
      }
      break;
    }
    case 'save-profile': {
      const nameVal = document.querySelector('#profileName')?.value.trim() || defaults.name;
      const userVal = document.querySelector('#profileUsername')?.value.trim() || defaults.username;
      const balVal = Number(document.querySelector('#profileBalance')?.value);
      profile.name = nameVal;
      profile.username = userVal.startsWith('@') ? userVal : `@${userVal}`;
      profile.balance = Number.isFinite(balVal) && balVal >= 0 ? balVal.toFixed(2) : defaults.balance;
      profile.photo = profile.pendingPhoto ?? profile.photo;
      delete profile.pendingPhoto;
      localStorage.setItem('revtak-profile', JSON.stringify(profile));
      modalRoot.innerHTML = '';
      render();
      toast('Demo profile saved locally');
      break;
    }
    case 'reset-profile':
      profile = { ...defaults };
      localStorage.removeItem('revtak-profile');
      modalRoot.innerHTML = '';
      render();
      toast('Demo profile reset');
      break;
    case 'see-all':
      tab = 'payments';
      render();
      break;
    case 'enable-contacts':
      toast('Contacts access is disabled in demo mode');
      break;
    case 'calendar-preview':
      toast('Scheduled transfer preview');
      break;
    case 'analytics-preview':
      toast('Analytics preview');
      break;
    case 'cards-preview':
      toast('Cards preview');
      break;
    default:
      toast(`${action} (demo preview)`);
      break;
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'paySearch') {
    query = e.target.value;
    const screen = document.querySelector('.new-payment-screen');
    screen?.classList.toggle('is-searching', !!query.trim());
    renderSearchResults(document.querySelector('#paySearchResults'), query);
  } else if (e.target.id === 'globalSearch') {
    query = e.target.value;
    if (tab !== 'payments') {
      tab = 'payments';
      selected = null;
      chatPreview = false;
    }
    render();
    globalSearchInput?.focus();
  } else if (e.target.id === 'note' || e.target.id === 'chatNote') {
    note = e.target.value;
    const preview = document.querySelector('#previewNote');
    if (preview) preview.textContent = note || 'Demo transfer';
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id !== 'profilePhoto' || !e.target.files?.[0]) return;
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 512 / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      profile.pendingPhoto = dataUrl;
      const previewEl = document.querySelector('.profile-preview .profile-avatar');
      if (previewEl) {
        previewEl.outerHTML = `<img class="profile-avatar" src="${dataUrl}" alt="Profile preview">`;
      }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

