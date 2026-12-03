/* =====================================================
   TÁROVAÉ: Book Expert popup (About page, "Meet Our Expert Team")
   Step 1 Select Slot > Step 2 Service Details > Step 3 Confirm > Success.
   On "Confirm & Book Appointment":
     - the salon gets a WhatsApp alert with every detail (TAROVAE_NOTIFY in js/main.js)
     - the customer gets a WhatsApp confirmation with the same details and a note that
       the slot is confirmed manually (needs TAROVAE_NOTIFY.customerEndpoint, see README)
   ===================================================== */
(() => {
  // Experts shown on the team cards. The card's data-expert="..." picks one. Edit freely.
  const EXPERTS = {
    zoya: { name: 'Zoya', role: 'Hair Dresser', experience: '8+ Years Experience', rate: 1500, photo: 'assets/images/team-photo.jpg' },
  };
  // Same days and time slots as the main booking popup (js/booking.js)
  const SLOTS = ['09:00 - 10:00', '11:00 - 12:00', '12:00 - 13:00', '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00', '18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00', '21:00 - 22:00'];
  const MAX_TEXT = 300;
  const SALON = 'TÁROVAÉ';

  const SUBS = [
    'Choose a convenient date and time with your selected expert.',
    'Tell us about the service you need, so the expert can be prepared for your appointment.',
    'Check your booking and share your details to confirm.',
  ];
  const STEP_NAMES = ['Select Slot', 'Service Details', 'Confirm'];
  const NOTE = 'Note: Slots are confirmed manually by our team. You will receive your final booking confirmation on WhatsApp shortly.';

  /* ---------- icons ---------- */
  const I = {
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5l2.1 7.4 7.4 2.1-7.4 2.1L12 20.5l-2.1-7.4-7.4-2.1 7.4-2.1z"/><path d="M19.5 15.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z" opacity=".8"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1M15.5 16.5h1"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="18" r="2.6"/><circle cx="17" cy="18" r="2.6"/><path d="M8.6 16L16 2.5M15.4 16L8 2.5"/></svg>',
  };

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupee = n => '₹' + Number(n).toLocaleString('en-IN');
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ordinal = d => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
  const days = () => [0, 1, 2].map(i => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return { i, date: d, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `Next Day (${ordinal(d.getDate())} ${MO[d.getMonth()]})` };
  });
  const slotOpen = (dayIdx, slot) => {
    if (dayIdx !== 0) return true;
    const now = new Date(); const start = parseInt(slot.slice(0, 2), 10) * 60 + parseInt(slot.slice(3, 5), 10);
    return start > now.getHours() * 60 + now.getMinutes();
  };
  const longDate = d => `${WD[d.getDay()]}, ${ordinal(d.getDate())} ${MO[d.getMonth()]} ${d.getFullYear()}`;
  const shortDate = d => `${ordinal(d.getDate())} ${MO[d.getMonth()]} ${d.getFullYear()}`;
  const digits = v => v.replace(/\D/g, '');
  const phone10 = v => { const x = digits(v); return x.length === 12 && x.startsWith('91') ? x.slice(2) : x; };
  const bookingId = d => window.tarovaeConfirm.id(d);

  /* ---------- state ---------- */
  let S = null, lastFocus = null;
  const fresh = key => {
    const day = SLOTS.some(s => slotOpen(0, s)) ? 0 : 1;
    return { step: 1, expert: EXPERTS[key] || Object.values(EXPERTS)[0], day, slot: null, need: '', name: '', phone: '', email: '', result: null };
  };

  /* ---------- markup ---------- */
  const root = document.createElement('div');
  root.className = 'xb'; root.id = 'expertModal'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="xb-backdrop" data-xb-close></div>
    <div class="xb-dialog" role="dialog" aria-modal="true" aria-labelledby="xbTitle"></div>`;
  document.body.appendChild(root);
  const dialog = root.querySelector('.xb-dialog');

  const expertCard = () => `<div class="xb-expert"><img src="${esc(S.expert.photo)}" alt="" width="64" height="64"><div class="xb-expert-txt"><b>${esc(S.expert.name)}</b><span>${esc(S.expert.role)} &nbsp;|&nbsp; ${esc(S.expert.experience)}</span></div><div class="xb-rate">${rupee(S.expert.rate)} / hour</div></div>`;
  const summary = () => { const d = days()[S.day].date; return `<div class="xb-sum"><span>${I.cal}${longDate(d)}</span><i></i><span>${I.clock}${S.slot} (1 hour)</span><button type="button" class="xb-edit" data-edit>${I.edit}Edit</button></div>`; };

  function stepHTML() {
    if (S.step === 1) {
      const ds = days(); const anyToday = SLOTS.some(sl => slotOpen(0, sl));
      return `${expertCard()}
        <div class="xb-box"><h3 class="xb-h">Select Preferred Day &amp; Time</h3>
          <div class="xb-days" role="radiogroup" aria-label="Day">${ds.map(d => `<button type="button" class="xb-day" role="radio" data-day="${d.i}" aria-checked="${d.i === S.day}" ${d.i === 0 && !anyToday ? 'disabled' : ''}>${d.label}</button>`).join('')}</div>
          <p class="xb-slot-h">Select Time Slot</p>
          <div class="xb-slots" role="group" aria-label="Time slots">${SLOTS.map(sl => `<button type="button" class="xb-slot" data-slot="${sl}" aria-pressed="${sl === S.slot}" ${slotOpen(S.day, sl) ? '' : 'disabled'}>${sl}</button>`).join('')}</div>
        </div>`;
    }
    if (S.step === 2) return `${expertCard()}${summary()}
        <div class="xb-box"><label class="xb-field" data-f="need" style="margin-top:0"><span>Describe the service you need*</span>
          <div class="xb-ta-wrap"><textarea class="xb-ta" name="need" maxlength="${MAX_TEXT}" placeholder="e.g. Hair styling for an event, facial for glowing skin, or any specific beauty concern...">${esc(S.need)}</textarea><span class="xb-count" id="xbCount">${S.need.length} / ${MAX_TEXT}</span></div>
          <span class="xb-err">Please tell us a little about the service you need.</span></label>
        <p class="xb-info">${I.info}Price can vary based on service complexity.</p></div>`;
    return `${expertCard()}${summary()}
        <div class="xb-svc"><b>Service needed</b>${esc(S.need)}</div>
        <div class="xb-box"><h3 class="xb-h">Your Details</h3>
        <label class="xb-field" data-f="name"><span>Full Name*</span><input class="xb-in" name="name" type="text" autocomplete="name" placeholder="eg. Aman Gupta" value="${esc(S.name)}"><span class="xb-err">Please enter your full name.</span></label>
        <div class="xb-grid2">
          <label class="xb-field" data-f="phone"><span>WhatsApp Number*</span><div class="xb-phone"><b>+91</b><input class="xb-in" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="10-digit number" value="${esc(S.phone)}"></div><span class="xb-err">Please enter a valid 10-digit number.</span></label>
          <label class="xb-field" data-f="email"><span>Email (optional)</span><input class="xb-in" name="email" type="email" autocomplete="email" placeholder="eg. aman@gmail.com" value="${esc(S.email)}"><span class="xb-err">Please enter a valid email.</span></label>
        </div>
        <p class="xb-info">${I.info}Your booking details will be sent to you on WhatsApp. Slots are confirmed manually, so our team will confirm your appointment shortly.</p></div>`;
  }

  function render() {
    if (S.result) return renderDone();
    dialog.classList.remove('is-ok'); root.classList.remove('is-ok'); dialog.setAttribute('aria-labelledby', 'xbTitle');
    const steps = STEP_NAMES.map((n, i) => {
      const k = i + 1; const done = k <= S.step;
      return `<li class="xb-step${done ? ' done' : ''}"${k === S.step ? ' aria-current="step"' : ''}><span class="xb-dot">${done ? I.check : k}</span>${n}</li>`;
    }).join('<li class="xb-line" aria-hidden="true"></li>');
    dialog.innerHTML = `
      <header class="xb-head">
        <h2 class="xb-title" id="xbTitle">Book Expert ${I.spark}</h2>
        <p class="xb-sub">${SUBS[S.step - 1]}</p>
        <button class="bk-x" type="button" data-xb-close aria-label="Close booking"></button>
      </header>
      <div class="xb-body"><ol class="xb-steps">${steps}</ol><div class="xb-pane">${stepHTML()}</div></div>
      <div class="xb-actions">
        <button type="button" class="xb-btn xb-btn--ghost" id="xbBack">${S.step === 1 ? 'Close' : 'Go Back'}</button>
        <button type="button" class="xb-btn xb-btn--primary" id="xbNext">${S.step === 3 ? 'Confirm &amp; Book Appointment' : 'Proceed'}</button>
      </div>`;
    // the progress lines go between the steps
    dialog.querySelectorAll('.xb-line').forEach((l, i) => l.classList.toggle('done', i + 1 < S.step));
    paint();
  }

  function renderDone() {
    const r = S.result;
    dialog.classList.add('is-ok'); root.classList.add('is-ok');
    dialog.setAttribute('aria-labelledby', 'okTitle');
    dialog.innerHTML = window.tarovaeConfirm.html({ service: `${S.expert.name} (${S.expert.role})`, when: r.when, id: r.id, mobile: '+91 ' + r.phone, email: r.email, amount: rupee(r.amount) });
    dialog.scrollTop = 0;
  }

  /* ---------- validation ---------- */
  const RULES = {
    need: v => v.trim().length >= 5,
    name: v => v.trim().length >= 2,
    phone: v => phone10(v).length === 10 && /^[6-9]/.test(phone10(v)),
    email: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  };
  const valid = () => S.step === 1 ? !!S.slot : S.step === 2 ? RULES.need(S.need) : RULES.name(S.name) && RULES.phone(S.phone) && RULES.email(S.email);
  const paint = () => { const n = dialog.querySelector('#xbNext'); if (n) n.disabled = !valid(); };
  const showErr = el => { const f = el.closest('.xb-field'); if (f) f.classList.toggle('invalid', !RULES[el.name](el.value)); };

  /* ---------- submit ---------- */
  function messages(r) {
    const lines = [
      `Booking ID: ${r.id}`,
      `Expert: ${r.expert}`,
      `Date: ${r.dateLong}`,
      `Time: ${r.timeRange} (1 hour)`,
      `Service needed: ${r.need}`,
      `Amount: ${rupee(r.amount)} (price can vary based on service complexity)`,
      `Name: ${r.name}`,
      `WhatsApp: +91 ${r.phone}`,
    ];
    if (r.email) lines.push(`Email: ${r.email}`);
    return {
      salon: `New expert booking from the ${SALON} website\n\n` + lines.join('\n'),
      customer: `Hello ${r.name}, thank you for choosing ${SALON}. We have received your booking request.\n\n` + lines.slice(0, 6).join('\n') + `\n\n${NOTE}`,
    };
  }

  async function submit() {
    const next = dialog.querySelector('#xbNext');
    const d = days()[S.day].date;
    const r = {
      id: bookingId(d), expert: `${S.expert.name}, ${S.expert.role}`, dateLong: longDate(d), dateShort: shortDate(d),
      timeRange: S.slot, when: window.tarovaeConfirm.when(d, S.slot), need: S.need.trim().replace(/\s+/g, ' '),
      amount: S.expert.rate, name: S.name.trim(), phone: phone10(S.phone), email: S.email.trim(),
    };
    const msg = messages(r);
    // without the automatic key the salon alert opens in WhatsApp (must happen inside the click)
    const auto = window.tarovaeAuto && window.tarovaeAuto();
    if (!auto && window.tarovaeWaLink) { const w = window.open(window.tarovaeWaLink(msg.salon), '_blank'); if (w) w.opener = null; }
    next.disabled = true; next.textContent = 'Booking…';
    try {
      if (auto) await window.tarovaeNotify(msg.salon);
      if (window.tarovaeCustomerNotify) await window.tarovaeCustomerNotify({
        type: 'expert_booking', booking_id: r.id, name: r.name, customer_whatsapp: '91' + r.phone, email: r.email,
        service: `${S.expert.name} (${S.expert.role})`, details: r.need, date: r.dateLong, time: r.timeRange,
        amount: rupee(r.amount), message: msg.customer,
      });
    } catch (e) { /* the booking is still shown; the salon alert above already went out */ }
    S.result = r; render();
    const done = dialog.querySelector('[data-ok-done]'); if (done) done.focus({ preventScroll: true });
  }

  /* ---------- open / close ---------- */
  function open(key) {
    S = fresh(key); lastFocus = document.activeElement; render();
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('bk-lock');
    setTimeout(() => { const f = dialog.querySelector('.xb-day[aria-checked="true"]') || dialog.querySelector('button'); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('bk-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- events ---------- */
  root.addEventListener('click', e => {
    if (e.target.closest('[data-xb-close], [data-ok-done]')) return close();
    const day = e.target.closest('[data-day]');
    if (day && !day.disabled) { S.day = +day.dataset.day; if (S.slot && !slotOpen(S.day, S.slot)) S.slot = null; render(); dialog.querySelector(`[data-day="${S.day}"]`).focus({ preventScroll: true }); return; }
    const slot = e.target.closest('[data-slot]');
    if (slot && !slot.disabled) { S.slot = slot.dataset.slot; dialog.querySelectorAll('.xb-slot').forEach(b => b.setAttribute('aria-pressed', b === slot)); paint(); return; }
    if (e.target.closest('[data-edit]')) { S.step = 1; render(); return; }
    if (e.target.closest('#xbBack')) { if (S.step === 1) return close(); S.step--; render(); return; }
    if (e.target.closest('#xbNext')) {
      if (!valid()) { dialog.querySelectorAll('.xb-in, .xb-ta').forEach(showErr); return; }
      if (S.step < 3) { S.step++; render(); dialog.scrollTop = 0; const f = dialog.querySelector('.xb-ta, .xb-in'); if (f) f.focus({ preventScroll: true }); return; }
      submit();
    }
  });
  root.addEventListener('input', e => {
    const el = e.target.closest('.xb-in, .xb-ta'); if (!el) return;
    S[el.name] = el.value;
    if (el.name === 'need') { const c = dialog.querySelector('#xbCount'); if (c) c.textContent = `${el.value.length} / ${MAX_TEXT}`; }
    if (el.closest('.xb-field.invalid')) showErr(el);
    paint();
  });
  root.addEventListener('focusout', e => { const el = e.target.closest('.xb-in, .xb-ta'); if (el && el.value) showErr(el); }, true);
  document.addEventListener('keydown', e => {
    if (!root.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the popup
      const f = [...dialog.querySelectorAll('button:not([disabled]), input, textarea')]; if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // "Book Appointment" on a team card opens this popup
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-expert] .team-bar a'); if (!a) return;
    e.preventDefault(); open(a.closest('[data-expert]').dataset.expert);
  });
  window.TarovaeExpertBooking = { open, close };
})();
