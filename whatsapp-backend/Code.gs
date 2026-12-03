/**
 * TÁROVAÉ: WhatsApp messages for every website form (Google Apps Script + WhatsApp Cloud API)
 *
 * The website (js/main.js, TAROVAE_NOTIFY.endpoint) sends each form here. This script then sends:
 *   - the owners (OWNER_NUMBERS): all the details of the booking or enquiry
 *   - the customer: a confirmation with the same details and the "confirmed manually" note
 * Every message is an approved WhatsApp template (see WHATSAPP-SETUP.md for the exact texts).
 * If this script is made from a Google Sheet, every submit is also saved in a "Bookings" tab.
 *
 * EASY SETUP (no Meta dashboard needed):
 *   1. Paste the Meta access token into SETUP_TOKEN below and save.
 *   2. Run setupEverything once. It saves the token, finds your WhatsApp number, creates the
 *      4 message templates, makes a "TÁROVAÉ Bookings" sheet and sends a test message.
 *   3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * The token ends up in Project Settings > Script Properties (WA_TOKEN). Never put it in the website.
 */

// ---------- one-time setup ----------
const SETUP_TOKEN = '';   // paste the Meta access token between the quotes, then run setupEverything

// ---------- settings ----------
const OWNER_NUMBERS = ['918160440298', '918780715510'];  // country code + number, no + or spaces
const API_VERSION = 'v23.0';                              // Graph API version (see your Meta app dashboard)
const LANGUAGE = 'en';                                    // language code the templates were created in
const TEMPLATES = {
  ownerBooking: 'tarovae_new_booking_alert',          // no price in the messages (v24)
  ownerEnquiry: 'tarovae_owner_new_enquiry',
  customerBooking: 'tarovae_booking_request_received',
  customerEnquiry: 'tarovae_enquiry_received',
};
const TEMPLATE_TEXT = {
  tarovae_new_booking_alert: {
    text: 'New booking request on the TÁROVAÉ website.\n\nBooking ID: {{booking_id}}\nCustomer: {{customer_name}}\nWhatsApp: {{customer_phone}}\nService: {{service}}\nDate: {{date}}\nTime: {{time}}\nDetails: {{details}}\n\nPlease confirm the slot with the customer on WhatsApp.',
    examples: { booking_id: 'TARO26111661', customer_name: 'Riya Shah', customer_phone: '+91 8932573823', service: 'Haircut & Styling', date: 'Mon, 16 Nov 2026', time: '3:00 PM - 4:00 PM', details: 'Hair service, consent given' },
  },
  tarovae_owner_new_enquiry: {
    text: 'New enquiry on the TÁROVAÉ website.\n\nName: {{customer_name}}\nWhatsApp: {{customer_phone}}\nEmail: {{email}}\nReason: {{reason}}\nMessage: {{message}}\n\nPlease reply to the customer on WhatsApp.',
    examples: { customer_name: 'Aman Gupta', customer_phone: '+91 9876543210', email: 'aman@example.com', reason: 'Skin Treatment', message: 'I would like a facial next week.' },
  },
  tarovae_booking_request_received: {
    text: 'Hello {{customer_name}}, thank you for choosing TÁROVAÉ. We have received your booking request.\n\nBooking ID: {{booking_id}}\nService: {{service}}\nDate: {{date}}\nTime: {{time}}\n\nNote: Slots are confirmed manually by our team. You will receive your final booking confirmation on WhatsApp shortly.',
    examples: { customer_name: 'Riya Shah', booking_id: 'TARO26111661', service: 'Haircut & Styling', date: 'Mon, 16 Nov 2026', time: '3:00 PM - 4:00 PM' },
  },
  tarovae_enquiry_received: {
    text: 'Hello {{customer_name}}, thank you for contacting TÁROVAÉ. We have received your message about {{reason}}. Our team will reply to you on WhatsApp shortly.',
    examples: { customer_name: 'Aman Gupta', reason: 'Skin Treatment' },
  },
};
const LIMITS = { perCustomerPerHour: 5, allPerHour: 60 };  // protection against spam submits
const TYPES = { booking: 'Service booking', expert_booking: 'Expert booking', enquiry: 'Contact enquiry' };

// ---------- web app ----------
/** Open the web app address in a browser to check the setup. */
function doGet() {
  return reply({ ok: true, service: 'TÁROVAÉ WhatsApp', configured: !!prop_('WA_TOKEN') && !!prop_('WA_PHONE_NUMBER_ID') });
}

/** Called by the website for every form submit. Always answers with JSON, so the website can read it. */
function doPost(e) {
  try { return handle_(e); }
  catch (err) { console.error('doPost failed', err); return reply({ ok: false, error: 'server_error' }); }
}

function handle_(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: 'bad_request' }); }
  if (!TYPES[b.type]) return reply({ ok: false, error: 'unknown_type' });
  if (b.website) return reply({ ok: true });                       // hidden field filled = a bot
  if (!prop_('WA_TOKEN') || !prop_('WA_PHONE_NUMBER_ID')) return reply({ ok: false, error: 'not_configured' });

  const phone = normalisePhone_(b.customer_phone);
  const name = clean_(b.customer_name, 60);
  if (!phone) return reply({ ok: false, error: 'invalid_phone' });
  if (name.length < 2) return reply({ ok: false, error: 'invalid_name' });
  if (!allow_('c:' + phone, LIMITS.perCustomerPerHour) || !allow_('all', LIMITS.allPerHour)) return reply({ ok: false, error: 'too_many_requests' });

  const d = {
    booking_id: clean_(b.booking_id, 24), customer_name: name, customer_phone: phone.indexOf('91') === 0 && phone.length === 12 ? '+91 ' + phone.slice(2) : '+' + phone, email: clean_(b.email, 80),
    service: clean_(b.service, 120), date: clean_(b.date, 40), time: clean_(b.time, 40),
    details: clean_(b.details, 300), reason: clean_(b.reason, 60), message: clean_(b.message, 500),
  };

  let owner, customer;
  if (b.type === 'enquiry') {
    owner = { template: TEMPLATES.ownerEnquiry, params: { customer_name: d.customer_name, customer_phone: d.customer_phone, email: d.email, reason: d.reason, message: d.message } };
    customer = { template: TEMPLATES.customerEnquiry, params: { customer_name: d.customer_name, reason: d.reason } };
  } else {
    owner = { template: TEMPLATES.ownerBooking, params: { booking_id: d.booking_id, customer_name: d.customer_name, customer_phone: d.customer_phone, service: d.service, date: d.date, time: d.time, details: d.details } };
    customer = { template: TEMPLATES.customerBooking, params: { customer_name: d.customer_name, booking_id: d.booking_id, service: d.service, date: d.date, time: d.time } };
  }

  const owners = OWNER_NUMBERS.map(n => sendTemplate_(n, owner.template, owner.params));
  const cust = sendTemplate_(phone, customer.template, customer.params);
  log_(b.type, d, owners, cust);
  return reply({ ok: owners.some(r => r.ok) || cust.ok, owners: owners, customer: cust });
}

// ---------- WhatsApp Cloud API ----------
function sendTemplate_(to, template, params) {
  const url = 'https://graph.facebook.com/' + API_VERSION + '/' + prop_('WA_PHONE_NUMBER_ID') + '/messages';
  const body = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to,
    type: 'template',
    template: {
      name: template,
      language: { code: LANGUAGE },
      components: [{
        type: 'body',
        parameters: Object.keys(params).map(k => ({ type: 'text', parameter_name: k, text: params[k] || '-' })),
      }],
    },
  };
  let res;
  try {
    res = UrlFetchApp.fetch(url, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + prop_('WA_TOKEN') }, payload: JSON.stringify(body),
    });
  } catch (err) {
    console.error('WhatsApp request failed', to, template, err);
    return { to: mask_(to), ok: false, error: String(err) };
  }
  const code = res.getResponseCode();
  let json = {};
  try { json = JSON.parse(res.getContentText()); } catch (err) { /* not JSON */ }
  if (code < 300) return { to: mask_(to), ok: true, id: json.messages && json.messages[0] && json.messages[0].id };
  const e = json.error || {};
  const error = (e.code ? e.code + ': ' : '') + ((e.error_data && e.error_data.details) || e.message || 'HTTP ' + code);
  console.error('WhatsApp error', to, template, error);
  return { to: mask_(to), ok: false, error: error };
}

// ---------- helpers ----------
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }

// Template values may not contain new lines, tabs or long runs of spaces, and may not be empty
function clean_(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max); }

// 10-digit Indian mobile -> 91XXXXXXXXXX; numbers with a country code are kept (11 to 15 digits)
function normalisePhone_(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
  if (d.length === 10) return /^[6-9]/.test(d) ? '91' + d : null;
  if (d.length === 12 && d.indexOf('91') === 0) return /^[6-9]/.test(d.charAt(2)) ? d : null;
  return d.length >= 11 && d.length <= 15 ? d : null;
}

function mask_(n) { return String(n).slice(0, 4) + '******' + String(n).slice(-2); }

// Allows at most `max` calls per hour for a key
function allow_(key, max) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get(key) || 0);
    if (n >= max) return false;
    cache.put(key, String(n + 1), 3600);
    return true;
  } finally { lock.releaseLock(); }
}

// Saves the submit in a "Bookings" tab when the script belongs to a Google Sheet
function log_(type, d, owners, cust) {
  try {
    const id = prop_('LOG_SHEET_ID');
    const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    const st = r => r.ok ? 'Sent' : 'Failed: ' + r.error;
    const row = {
      'Received': new Date(), 'Type': TYPES[type], 'Booking ID': d.booking_id, 'Name': d.customer_name, 'WhatsApp': d.customer_phone, 'Email': d.email,
      'Service': d.service || d.reason, 'Date': d.date, 'Time': d.time, 'Details / Message': d.details || d.message,
      'Owner alert': owners.map(st).join(' | '), 'Customer message': st(cust), 'Slot confirmed?': '',
    };
    let sh = ss.getSheetByName('Bookings');
    if (!sh) {
      sh = ss.insertSheet('Bookings');
      sh.appendRow(Object.keys(row));
      sh.setFrozenRows(1);
    }
    // fill by column name, so an older sheet (for example one that still has an "Amount" column) stays in line
    const head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
    sh.appendRow(head.map(h => (h in row ? row[h] : '')));
  } catch (err) { console.error('Sheet log failed', err); }
}

function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// ---------- setup (run setupEverything once from the Apps Script editor) ----------
/**
 * Does the Meta side for you: saves the token, finds the WhatsApp Business account and the
 * sending number, creates the 4 templates, makes the bookings sheet and sends a test message.
 * Safe to run again: existing templates and settings are kept.
 */
function setupEverything() {
  const props = PropertiesService.getScriptProperties();
  if (SETUP_TOKEN) props.setProperty('WA_TOKEN', SETUP_TOKEN.trim());
  if (!prop_('WA_TOKEN')) throw new Error('Paste the Meta access token into SETUP_TOKEN (top of this file), save, and run setupEverything again.');

  console.log('1/5  Checking the access token ...');
  const info = graph_('GET', 'debug_token?input_token=' + encodeURIComponent(prop_('WA_TOKEN')));
  if (!info.ok) throw new Error('Meta did not accept the token: ' + info.error + '. Copy a fresh token and run again.');
  const t = info.json.data || {};
  if (t.is_valid === false) throw new Error('This token is no longer valid. Copy a fresh token and run again.');
  const exp = Number(t.expires_at || 0);
  console.log(exp ? '     Token works, but it EXPIRES on ' + new Date(exp * 1000) + '. Make a permanent System user token before going live (WHATSAPP-SETUP.md, step 4).' : '     Token works and does not expire.');

  console.log('2/5  Finding your WhatsApp Business account ...');
  let waba = prop_('WABA_ID');
  if (!waba) {
    const ids = [];
    (t.granular_scopes || []).forEach(g => { if (/whatsapp/.test(g.scope)) (g.target_ids || []).forEach(id => { if (ids.indexOf(id) < 0) ids.push(id); }); });
    if (!ids.length) {
      const biz = graph_('GET', 'me/businesses?fields=id,name');
      ((biz.json && biz.json.data) || []).forEach(b => ['owned_whatsapp_business_accounts', 'client_whatsapp_business_accounts'].forEach(edge => {
        const r = graph_('GET', b.id + '/' + edge + '?fields=id,name');
        ((r.json && r.json.data) || []).forEach(w => { if (ids.indexOf(w.id) < 0) ids.push(w.id); });
      }));
    }
    if (!ids.length) throw new Error('No WhatsApp Business account found for this token. In Meta, open WhatsApp > API Setup, copy the "WhatsApp Business Account ID", add it in Project Settings > Script Properties as WABA_ID, and run again.');
    waba = ids[0];
    props.setProperty('WABA_ID', waba);
  }
  console.log('     WhatsApp Business account: ' + waba);

  console.log('3/5  Finding the sending number ...');
  const nums = graph_('GET', waba + '/phone_numbers?fields=id,display_phone_number,verified_name,quality_rating');
  if (!nums.ok) throw new Error('Could not read the phone numbers: ' + nums.error);
  const list = (nums.json && nums.json.data) || [];
  if (!list.length) throw new Error('This WhatsApp account has no phone number yet. Add one in Meta (WhatsApp > API Setup) and run again.');
  const real = list.filter(n => !/test/i.test(n.verified_name || ''));
  const pick = list.filter(n => n.id === prop_('WA_PHONE_NUMBER_ID'))[0] || real[0] || list[0];
  props.setProperty('WA_PHONE_NUMBER_ID', pick.id);
  list.forEach(n => console.log('     ' + (n.id === pick.id ? 'USING ' : '      ') + n.display_phone_number + '  (' + (n.verified_name || '') + ')  id ' + n.id));
  const testNumber = /test/i.test(pick.verified_name || '');
  if (testNumber) console.log('     This is Meta\'s TEST number: it only delivers to numbers on the allowed list in WhatsApp > API Setup ("To" > Manage phone number list).');

  console.log('4/5  Creating the 4 message templates ...');
  Object.keys(TEMPLATE_TEXT).forEach(name => {
    const def = TEMPLATE_TEXT[name];
    const r = graph_('POST', waba + '/message_templates', {
      name: name, language: LANGUAGE, category: 'utility', parameter_format: 'named',
      components: [{ type: 'body', text: def.text, example: { body_text_named_params: Object.keys(def.examples).map(k => ({ param_name: k, example: def.examples[k] })) } }],
    });
    if (r.ok) console.log('     ' + name + ': submitted (' + (r.json.status || 'PENDING') + ')');
    else if (/already exists|2388023|2388024/i.test(r.error)) console.log('     ' + name + ': already exists');
    else console.log('     ' + name + ': NOT created: ' + r.error);
  });
  checkTemplates();

  console.log('5/5  Bookings sheet and test message ...');
  if (!prop_('LOG_SHEET_ID') && !SpreadsheetApp.getActiveSpreadsheet()) {
    const ss = SpreadsheetApp.create('TÁROVAÉ Bookings');
    props.setProperty('LOG_SHEET_ID', ss.getId());
  }
  const sheetId = prop_('LOG_SHEET_ID');
  if (sheetId) console.log('     Bookings are saved in: https://docs.google.com/spreadsheets/d/' + sheetId);
  OWNER_NUMBERS.forEach(n => {
    const r = graph_('POST', prop_('WA_PHONE_NUMBER_ID') + '/messages', { messaging_product: 'whatsapp', to: n, type: 'template', template: { name: 'hello_world', language: { code: 'en_US' } } });
    console.log('     Test "Hello World" to +' + n + ': ' + (r.ok ? 'sent' : 'failed: ' + r.error + (/131030/.test(r.error) ? '  (add this number to the allowed list in WhatsApp > API Setup)' : '')));
  });

  console.log('\nDONE. Next: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone, then Deploy and copy the Web app URL.');
  console.log('When all 4 templates show APPROVED (run checkTemplates to see), the website messages start working.');
}

/** Shows the review status of the 4 templates (APPROVED, PENDING or REJECTED). */
function checkTemplates() {
  const waba = prop_('WABA_ID');
  if (!waba) { console.log('Run setupEverything first.'); return; }
  const r = graph_('GET', waba + '/message_templates?fields=name,status,language,category,rejected_reason&limit=200');
  if (!r.ok) { console.log('Could not read templates: ' + r.error); return; }
  const all = (r.json && r.json.data) || [];
  Object.keys(TEMPLATE_TEXT).forEach(name => {
    const t = all.filter(x => x.name === name && x.language === LANGUAGE)[0];
    console.log('     ' + name + ': ' + (t ? t.status + (t.category && t.category !== 'UTILITY' ? ' (category ' + t.category + ')' : '') + (t.rejected_reason && t.rejected_reason !== 'NONE' ? ' reason: ' + t.rejected_reason : '') : 'not found'));
  });
}

// Graph API call with the saved token. Returns { ok, status, json, error }.
function graph_(method, path, body) {
  const o = { method: method.toLowerCase(), muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + prop_('WA_TOKEN') } };
  if (body) { o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
  let res;
  try { res = UrlFetchApp.fetch('https://graph.facebook.com/' + API_VERSION + '/' + path, o); }
  catch (err) { return { ok: false, status: 0, json: {}, error: String(err) }; }
  const code = res.getResponseCode();
  let json = {};
  try { json = JSON.parse(res.getContentText()); } catch (err) { /* not JSON */ }
  if (code < 300) return { ok: true, status: code, json: json };
  const e = json.error || {};
  return { ok: false, status: code, json: json, error: (e.code ? e.code + (e.error_subcode ? '/' + e.error_subcode : '') + ': ' : '') + (e.error_user_msg || (e.error_data && e.error_data.details) || e.message || 'HTTP ' + code) };
}

// ---------- tests (run these from the Apps Script editor) ----------
/** Step 1: sends Meta's ready-made "hello_world" template to the first owner number. */
function testHelloWorld() {
  const res = UrlFetchApp.fetch('https://graph.facebook.com/' + API_VERSION + '/' + prop_('WA_PHONE_NUMBER_ID') + '/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + prop_('WA_TOKEN') },
    payload: JSON.stringify({ messaging_product: 'whatsapp', to: OWNER_NUMBERS[0], type: 'template', template: { name: 'hello_world', language: { code: 'en_US' } } }),
  });
  console.log(res.getResponseCode(), res.getContentText());
}

/** Step 2: a full test booking. The owners and TEST_CUSTOMER get the real template messages. */
function testBooking() {
  const TEST_CUSTOMER = OWNER_NUMBERS[0];  // put your own WhatsApp number here to see the customer message
  const out = doPost({ postData: { contents: JSON.stringify({
    type: 'booking', booking_id: 'TARO00000000', customer_name: 'Test Customer', customer_phone: TEST_CUSTOMER, email: 'test@example.com',
    service: 'Haircut & Styling', date: 'Fri, 22 May 2026', time: '3:00 PM - 4:00 PM', details: 'Test booking from the Apps Script editor',
  }) } });
  console.log(out.getContent());
}
