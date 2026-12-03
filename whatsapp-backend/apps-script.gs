/**
 * TÁROVAÉ: customer WhatsApp confirmation (Google Apps Script + WhatsApp Business Cloud API)
 *
 * The website sends every booking here (TAROVAE_NOTIFY.customerEndpoint in js/main.js).
 * This script sends the customer a WhatsApp message from the salon's WhatsApp Business number,
 * using a message template approved by Meta. Setup steps are in README.txt.
 */
const TOKEN = 'PASTE_PERMANENT_ACCESS_TOKEN';          // Meta > WhatsApp > API setup (system user token)
const PHONE_NUMBER_ID = 'PASTE_PHONE_NUMBER_ID';       // Meta > WhatsApp > API setup
const API_VERSION = 'v23.0';                           // use the version shown in your Meta app dashboard
const TEMPLATE = 'booking_request_received';           // approved template name (see README)
const LANGUAGE = 'en';                                 // template language code

function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  const to = String(b.customer_whatsapp || '').replace(/\D/g, '');
  if (to.length < 11) return reply({ ok: false, error: 'bad number' });
  // Template body variables {{1}}..{{6}}, in this order:
  const params = [b.name, b.booking_id, b.service, b.date, b.time, b.amount];
  const res = UrlFetchApp.fetch(`https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + TOKEN },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      messaging_product: 'whatsapp',
      to: to,
      type: 'template',
      template: {
        name: TEMPLATE,
        language: { code: LANGUAGE },
        components: [{ type: 'body', parameters: params.map(t => ({ type: 'text', text: clean(t) })) }],
      },
    }),
  });
  return reply({ ok: res.getResponseCode() < 300, status: res.getResponseCode() });
}

// WhatsApp does not allow new lines or long runs of spaces inside template variables
function clean(t) { return String(t || '-').replace(/\s+/g, ' ').trim().slice(0, 900) || '-'; }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
