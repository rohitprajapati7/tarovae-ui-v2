// =====================================================
// WHATSAPP for every form (Book Appointment popup, Book Expert popup, contact form)
//   whatsapp : the salon's WhatsApp number (+91 7600310169). On every submit WhatsApp opens with all the
//              details already typed to this number, and the visitor taps Send.
//   endpoint : optional. Web app address of whatsapp-backend/Code.gs (the URL that ends in /exec).
//              When it is set, every submit is ALSO sent there in the background, and the script sends
//              the automatic WhatsApp messages (owners get the details, the customer a confirmation).
//              Leave it empty to use only the WhatsApp redirect.
// =====================================================
window.TAROVAE_NOTIFY = {
  whatsapp: '917600310169',   // +91 7600310169: country code 91 + number, digits only
  endpoint: '',               // optional: 'https://script.google.com/macros/s/XXXX/exec'
};
// wa.me link that opens a chat with the salon number with the text already typed
window.tarovaeWaLink = text => 'https://wa.me/' + window.TAROVAE_NOTIFY.whatsapp + '?text=' + encodeURIComponent(text);
// Opens that chat. Call it straight inside the click (before any await), otherwise the browser blocks the new tab.
window.tarovaeOpenWa = text => {
  const url = window.tarovaeWaLink(text);
  const w = window.open(url, '_blank');
  if (w) w.opener = null; else window.location.href = url;   // new tab blocked: open WhatsApp in this tab
};
// Automatic messages through Code.gs, only when endpoint is set. Runs in the background and never blocks the form.
window.tarovaeNotify = data => {
  if (!window.TAROVAE_NOTIFY.endpoint) return;
  window.tarovaeSend(data).catch(err => console.warn('TÁROVAÉ: Code.gs could not send the automatic messages:', err.code || err.message));
};
// A WhatsApp number we can message: 10-digit Indian mobile (optionally with +91 / 0), or a number with country code
window.tarovaePhoneOk = v => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '0') d = d.slice(1);
  if (d.length === 10) return /^[6-9]/.test(d);
  if (d.length === 12 && d.startsWith('91')) return /^[6-9]/.test(d[2]);
  return d.length >= 11 && d.length <= 15;
};
// Sends one form to the WhatsApp backend. Resolves with its answer, throws with err.code on failure.
window.tarovaeSend = async data => {
  if (!window.TAROVAE_NOTIFY.endpoint) {
    console.warn('TÁROVAÉ: set TAROVAE_NOTIFY.endpoint in js/main.js to the Code.gs web app URL (ends in /exec).');
    const err = new Error('not_connected'); err.code = 'not_connected'; throw err;
  }
  // a plain-text body keeps this a "simple" request, so the browser can read Google's answer
  const res = await fetch(window.TAROVAE_NOTIFY.endpoint, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
  let out = {};
  try { out = await res.json(); } catch (e) { /* no JSON */ }
  if (!res.ok || !out.ok) { const err = new Error(out.error || 'HTTP ' + res.status); err.code = out.error || 'http_' + res.status; throw err; }
  return out;
};
// Message shown to the visitor when sending failed
window.tarovaeSendError = err => ({
  invalid_phone: 'Please check your WhatsApp number and try again.',
  not_connected: 'Online requests are being set up. Please call us on +91 7600310169.',
  too_many_requests: 'You have sent several requests in a short time. Please try again in a while or call us on +91 7600310169.',
}[err && err.code] || 'Sorry, we could not send your request. Please try again or call us on +91 7600310169.');

// =====================================================
// "Appointment Confirmed!" card: one design for every booking popup
// (main booking popup and Book Expert popup). Styles: .ok-* in css/booking.css
// =====================================================
window.tarovaeConfirm = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const SPARKS = "<path d=\"M 116.97 64.43 L 117.86 62.54 L 118.79 64.47 C 119.38 65.66 120.41 66.57 121.66 67 L 123.5 67.63 L 121.35 68.55 C 120.29 69 119.41 69.81 118.88 70.84 L 117.86 72.79 L 116.89 70.87 C 116.38 69.82 115.5 68.99 114.43 68.52 L 112.4 67.63 L 114.11 67.02 C 115.38 66.58 116.41 65.64 116.97 64.43 Z M 116.97 64.43\" fill-opacity=\"0.16\"/><path d=\"M 136.31 101.78 L 136.65 101.05 L 137.03 101.82 C 137.61 103.01 138.64 103.92 139.89 104.35 L 140.58 104.59 L 139.59 105.01 C 138.52 105.46 137.64 106.27 137.11 107.3 L 136.65 108.17 L 136.23 107.33 C 135.71 106.28 134.84 105.45 133.77 104.98 L 132.86 104.59 L 133.45 104.38 C 134.71 103.93 135.75 103 136.31 101.78 Z M 136.31 101.78\" fill-opacity=\"0.16\"/><path d=\"M 106.79 107.44 L 107.12 106.71 L 107.5 107.48 C 108.09 108.67 109.11 109.58 110.37 110.01 L 111.05 110.25 L 110.06 110.66 C 109 111.12 108.12 111.93 107.58 112.96 L 107.12 113.83 L 106.71 112.99 C 106.19 111.94 105.31 111.11 104.24 110.64 L 103.34 110.25 L 103.93 110.04 C 105.19 109.59 106.22 108.65 106.79 107.44 Z M 106.79 107.44\" fill-opacity=\"0.16\"/><path d=\"M 71.18 69.96 L 71.52 69.23 L 71.89 70 C 72.48 71.19 73.5 72.1 74.76 72.53 L 75.44 72.77 L 74.45 73.18 C 73.39 73.64 72.51 74.45 71.97 75.48 L 71.52 76.35 L 71.1 75.51 C 70.58 74.46 69.7 73.63 68.63 73.16 L 67.73 72.77 L 68.32 72.55 C 69.58 72.11 70.61 71.17 71.18 69.96 Z M 71.18 69.96\" fill-opacity=\"0.08\"/><path d=\"M 91.05 150.34 L 91.16 150.09 L 91.3 150.38 C 91.88 151.56 92.91 152.47 94.16 152.91 L 94.35 152.97 L 93.86 153.18 C 92.79 153.64 91.91 154.45 91.38 155.47 L 91.16 155.89 L 90.97 155.51 C 90.45 154.46 89.57 153.62 88.5 153.16 L 88.08 152.97 L 88.19 152.93 C 89.45 152.48 90.48 151.55 91.05 150.34 Z M 91.05 150.34\" fill-opacity=\"0.12\"/><path d=\"M 155.12 165.94 L 155.24 165.7 L 155.38 165.98 C 155.96 167.17 156.99 168.08 158.24 168.51 L 158.43 168.58 L 157.93 168.79 C 156.87 169.24 155.99 170.05 155.46 171.08 L 155.24 171.49 L 155.05 171.11 C 154.53 170.06 153.65 169.23 152.58 168.76 L 152.16 168.58 L 152.27 168.54 C 153.53 168.09 154.56 167.16 155.12 165.94 Z M 155.12 165.94\" fill-opacity=\"0.12\"/><path d=\"M 174.05 102.62 L 174.16 102.38 L 174.3 102.66 C 174.88 103.85 175.91 104.76 177.16 105.19 L 177.36 105.26 L 176.86 105.47 C 175.79 105.92 174.91 106.73 174.38 107.76 L 174.16 108.17 L 173.98 107.79 C 173.45 106.75 172.58 105.91 171.5 105.44 L 171.08 105.26 L 171.2 105.22 C 172.45 104.77 173.48 103.84 174.05 102.62 Z M 174.05 102.62\" fill-opacity=\"0.08\"/><path d=\"M 188.32 53.11 L 188.44 52.88 L 188.57 53.15 C 189.16 54.34 190.18 55.25 191.44 55.68 L 191.63 55.75 L 191.13 55.96 C 190.07 56.41 189.19 57.22 188.65 58.25 L 188.44 58.66 L 188.25 58.29 C 187.73 57.24 186.85 56.41 185.78 55.93 L 185.36 55.75 L 185.47 55.71 C 186.73 55.26 187.76 54.33 188.32 53.11 Z M 188.32 53.11\" fill-opacity=\"0.12\"/><path d=\"M 207.2 17.18 L 207.31 16.94 L 207.45 17.22 C 208.03 18.41 209.06 19.32 210.31 19.75 L 210.5 19.82 L 210.01 20.03 C 208.94 20.48 208.07 21.29 207.53 22.32 L 207.31 22.73 L 207.12 22.35 C 206.6 21.3 205.73 20.47 204.65 20 L 204.23 19.82 L 204.34 19.78 C 205.61 19.33 206.63 18.39 207.2 17.18 Z M 207.2 17.18\" fill-opacity=\"0.12\"/><path d=\"M 101.73 196.48 L 101.84 196.23 L 101.98 196.52 C 102.56 197.7 103.59 198.61 104.84 199.05 L 105.03 199.11 L 104.54 199.32 C 103.47 199.78 102.59 200.59 102.05 201.61 L 101.84 202.03 L 101.65 201.65 C 101.13 200.6 100.25 199.77 99.18 199.3 L 98.76 199.11 L 98.87 199.07 C 100.13 198.62 101.16 197.69 101.73 196.48 Z M 101.73 196.48\" fill-opacity=\"0.08\"/><path d=\"M 52.97 187.21 L 53.08 186.96 L 53.22 187.25 C 53.8 188.43 54.83 189.34 56.08 189.78 L 56.27 189.84 L 55.78 190.05 C 54.71 190.51 53.83 191.32 53.3 192.34 L 53.08 192.76 L 52.89 192.38 C 52.37 191.33 51.5 190.5 50.42 190.03 L 50 189.84 L 50.11 189.8 C 51.37 189.36 52.4 188.42 52.97 187.21 Z M 52.97 187.21\" fill-opacity=\"0.12\"/><path d=\"M 442.11 64.43 L 441.23 62.54 L 440.29 64.47 C 439.71 65.66 438.68 66.57 437.43 67 L 435.59 67.63 L 437.73 68.55 C 438.8 69 439.68 69.81 440.21 70.84 L 441.23 72.79 L 442.19 70.87 C 442.71 69.82 443.59 68.99 444.66 68.52 L 446.69 67.63 L 444.97 67.02 C 443.71 66.58 442.68 65.64 442.11 64.43 Z M 442.11 64.43\" fill-opacity=\"0.16\"/><path d=\"M 422.77 101.78 L 422.43 101.05 L 422.05 101.82 C 421.47 103.01 420.45 103.92 419.19 104.35 L 418.51 104.59 L 419.5 105.01 C 420.56 105.46 421.44 106.27 421.98 107.3 L 422.43 108.17 L 422.85 107.33 C 423.37 106.28 424.25 105.45 425.32 104.98 L 426.22 104.59 L 425.63 104.38 C 424.37 103.93 423.34 103 422.77 101.78 Z M 422.77 101.78\" fill-opacity=\"0.16\"/><path d=\"M 452.3 107.44 L 451.96 106.71 L 451.58 107.48 C 451 108.67 449.97 109.58 448.72 110.01 L 448.04 110.25 L 449.02 110.66 C 450.09 111.12 450.97 111.93 451.5 112.96 L 451.96 113.83 L 452.38 112.99 C 452.9 111.94 453.77 111.11 454.85 110.64 L 455.75 110.25 L 455.16 110.04 C 453.9 109.59 452.87 108.65 452.3 107.44 Z M 452.3 107.44\" fill-opacity=\"0.16\"/><path d=\"M 487.91 69.96 L 487.57 69.23 L 487.19 70 C 486.61 71.19 485.58 72.1 484.33 72.53 L 483.64 72.77 L 484.63 73.18 C 485.7 73.64 486.58 74.45 487.11 75.48 L 487.57 76.35 L 487.99 75.51 C 488.51 74.46 489.38 73.63 490.46 73.16 L 491.36 72.77 L 490.77 72.55 C 489.51 72.11 488.48 71.17 487.91 69.96 Z M 487.91 69.96\" fill-opacity=\"0.08\"/><path d=\"M 468.04 150.34 L 467.93 150.09 L 467.79 150.38 C 467.21 151.56 466.18 152.47 464.93 152.91 L 464.73 152.97 L 465.23 153.18 C 466.3 153.64 467.17 154.45 467.71 155.47 L 467.93 155.89 L 468.11 155.51 C 468.64 154.46 469.51 153.62 470.59 153.16 L 471 152.97 L 470.89 152.93 C 469.63 152.48 468.61 151.55 468.04 150.34 Z M 468.04 150.34\" fill-opacity=\"0.12\"/><path d=\"M 403.96 165.94 L 403.85 165.7 L 403.71 165.98 C 403.13 167.17 402.1 168.08 400.85 168.51 L 400.66 168.58 L 401.15 168.79 C 402.22 169.24 403.09 170.05 403.63 171.08 L 403.85 171.49 L 404.04 171.11 C 404.56 170.06 405.43 169.23 406.51 168.76 L 406.93 168.58 L 406.82 168.54 C 405.55 168.09 404.53 167.16 403.96 165.94 Z M 403.96 165.94\" fill-opacity=\"0.12\"/><path d=\"M 385.04 102.62 L 384.92 102.38 L 384.79 102.66 C 384.2 103.85 383.18 104.76 381.92 105.19 L 381.73 105.26 L 382.23 105.47 C 383.29 105.92 384.17 106.73 384.71 107.76 L 384.92 108.17 L 385.11 107.79 C 385.63 106.75 386.51 105.91 387.58 105.44 L 388 105.26 L 387.89 105.22 C 386.63 104.77 385.6 103.84 385.04 102.62 Z M 385.04 102.62\" fill-opacity=\"0.08\"/><path d=\"M 370.76 53.11 L 370.65 52.88 L 370.51 53.15 C 369.93 54.34 368.9 55.25 367.65 55.68 L 367.46 55.75 L 367.95 55.96 C 369.02 56.41 369.9 57.22 370.43 58.25 L 370.65 58.66 L 370.84 58.29 C 371.36 57.24 372.23 56.41 373.31 55.93 L 373.73 55.75 L 373.62 55.71 C 372.36 55.26 371.33 54.33 370.76 53.11 Z M 370.76 53.11\" fill-opacity=\"0.12\"/><path d=\"M 351.89 17.18 L 351.77 16.94 L 351.64 17.22 C 351.05 18.41 350.02 19.32 348.77 19.75 L 348.58 19.82 L 349.08 20.03 C 350.14 20.48 351.02 21.29 351.55 22.32 L 351.77 22.73 L 351.96 22.35 C 352.48 21.3 353.36 20.47 354.43 20 L 354.86 19.82 L 354.74 19.78 C 353.48 19.33 352.45 18.39 351.89 17.18 Z M 351.89 17.18\" fill-opacity=\"0.12\"/><path d=\"M 457.36 196.48 L 457.25 196.23 L 457.11 196.52 C 456.53 197.7 455.5 198.61 454.25 199.05 L 454.05 199.11 L 454.55 199.32 C 455.62 199.78 456.5 200.59 457.03 201.61 L 457.25 202.03 L 457.43 201.65 C 457.96 200.6 458.83 199.77 459.91 199.3 L 460.33 199.11 L 460.21 199.07 C 458.96 198.62 457.93 197.69 457.36 196.48 Z M 457.36 196.48\" fill-opacity=\"0.08\"/><path d=\"M 506.12 187.21 L 506 186.96 L 505.87 187.25 C 505.29 188.43 504.26 189.34 503 189.78 L 502.81 189.84 L 503.31 190.05 C 504.38 190.51 505.25 191.32 505.79 192.34 L 506 192.76 L 506.19 192.38 C 506.71 191.33 507.59 190.5 508.66 190.03 L 509.09 189.84 L 508.97 189.8 C 507.71 189.36 506.68 188.42 506.12 187.21 Z M 506.12 187.21\" fill-opacity=\"0.12\"/>";
  const TICK = "M 276.83 115.02 L 290.27 101.59 C 290.89 100.97 291.89 100.97 292.51 101.59 C 293.12 102.2 293.12 103.21 292.51 103.82 L 276.83 119.5 L 267.88 110.54 C 267.26 109.93 267.26 108.92 267.88 108.3 C 268.49 107.69 269.5 107.69 270.11 108.3 Z M 276.83 115.02";
  const SCISSORS = "<path d=\"M 53.71 289.97 C 53.88 289.91 54.07 290 54.13 290.17 C 54.19 290.34 54.1 290.53 53.93 290.59 C 53.75 290.65 53.57 290.56 53.51 290.39 C 53.45 290.21 53.54 290.03 53.71 289.97 Z M 53.71 289.97\"/><path d=\"M 58.07 278.55 L 58.39 278.55 C 59.29 279.08 59.47 280.18 59.48 281.15 C 59.49 282.5 58.88 283.66 58.31 284.84 C 58.08 285.31 57.86 285.79 57.62 286.26 C 57.41 286.68 56.85 286.46 57.06 285.98 C 57.55 284.84 58.23 283.7 58.62 282.52 C 58.95 281.53 58.97 280.13 58.3 279.26 C 58.08 279.66 57.84 280.2 57.64 280.63 L 56.48 283.04 L 55.04 286.04 C 54.79 286.58 54.47 287.2 54.24 287.73 L 55.23 289.79 C 55.5 289.21 55.77 288.64 56.04 288.07 C 56.16 287.8 56.29 287.53 56.42 287.27 C 56.58 286.95 57.13 287.12 56.99 287.51 C 56.9 287.77 56.79 287.99 56.67 288.24 L 55.95 289.76 C 55.86 289.95 55.65 290.37 55.59 290.56 C 56.06 291.38 56.31 291.28 57.16 291.2 C 59.24 290.98 61.23 292.18 62.25 293.96 C 62.84 295 63.26 296.36 62.97 297.55 C 62.63 298.85 61.44 299.92 60.18 300.29 C 60.03 300.33 59.68 300.39 59.56 300.45 L 58.64 300.45 C 58.57 300.41 58.33 300.36 58.24 300.33 C 57.92 300.25 57.66 300.15 57.38 299.98 C 56.95 299.7 56.57 299.35 56.28 298.94 C 55.91 298.43 55.62 297.76 55.35 297.18 L 54.37 295.13 C 54.25 294.88 54.01 294.33 53.87 294.11 C 53.79 294.32 53.64 294.61 53.55 294.82 L 52.98 296 L 52.3 297.45 C 51.69 298.71 51.07 299.86 49.6 300.27 C 48.62 300.54 47.55 300.32 46.68 299.81 C 45.82 299.32 45.09 298.47 44.83 297.5 C 44.54 296.33 44.97 294.89 45.57 293.88 C 46.55 292.22 48.16 291.15 50.11 291.11 C 50.61 291.1 51.1 291.23 51.56 291.14 C 51.84 291.09 52.04 290.79 52.18 290.55 C 52.12 290.39 51.89 289.94 51.81 289.76 L 51.07 288.2 C 50.96 287.99 50.86 287.79 50.77 287.56 C 50.6 287.15 51.09 286.93 51.32 287.25 C 51.4 287.38 51.49 287.6 51.56 287.75 L 51.98 288.63 C 52.49 289.7 53.02 290.86 53.55 291.91 C 53.89 291.75 54.85 291.29 55.16 291.1 C 55 290.85 54.7 290.16 54.55 289.88 L 53.45 287.55 L 49.5 279.32 C 49.35 279.51 49.23 279.72 49.15 279.95 C 48.62 281.46 49.21 282.84 49.85 284.16 L 50.57 285.66 C 50.68 285.9 50.86 286.21 50.52 286.38 C 50.34 286.47 50.19 286.33 50.11 286.18 C 49.93 285.85 49.78 285.49 49.61 285.15 C 49.34 284.57 49.04 283.98 48.78 283.39 C 48.29 282.24 48.13 280.74 48.61 279.56 C 48.77 279.21 48.98 278.81 49.35 278.66 C 49.61 278.56 49.89 278.64 50.01 278.89 C 50.25 279.38 50.48 279.87 50.71 280.35 L 52.11 283.29 L 53.27 285.7 C 53.43 286.04 53.75 286.64 53.87 286.98 C 53.97 286.82 54.14 286.44 54.23 286.25 L 54.84 284.98 L 57.01 280.45 L 57.51 279.39 C 57.68 279.05 57.75 278.77 58.07 278.55 Z M 53.83 292.52 C 54.07 292.97 54.3 293.49 54.52 293.95 L 55.74 296.5 C 56.32 297.72 56.83 299.23 58.25 299.67 C 59.02 299.91 59.73 299.81 60.46 299.48 C 61.29 299.08 61.99 298.44 62.3 297.55 C 62.61 296.65 62.28 295.44 61.88 294.62 C 61.3 293.46 60.28 292.46 59.03 292.05 C 58.45 291.86 57.85 291.79 57.25 291.84 C 56.9 291.87 56.7 291.91 56.34 291.89 C 56.04 291.88 55.68 291.64 55.57 291.64 C 55.02 291.9 54.35 292.22 53.83 292.52 Z M 46.92 299.2 C 48.55 300.16 50.26 299.83 51.22 298.16 C 51.43 297.8 51.6 297.42 51.78 297.04 L 52.63 295.24 L 53.19 294.08 C 53.29 293.86 53.41 293.64 53.49 293.41 C 53.5 293.36 53.48 293.28 53.46 293.24 C 53.17 292.59 52.86 291.96 52.55 291.32 C 52.54 291.29 52.52 291.28 52.48 291.27 C 52.14 291.62 51.86 291.82 51.34 291.82 C 50.96 291.83 50.59 291.77 50.21 291.77 C 47.53 291.71 45.4 294.21 45.37 296.79 C 45.36 297.5 45.82 298.26 46.32 298.74 C 46.51 298.91 46.71 299.07 46.92 299.2 Z M 46.92 299.2\"/><path d=\"M 57.7 293.02 C 58.36 292.99 59.02 293.18 59.55 293.58 C 60.29 294.11 61.16 295.38 61.31 296.29 C 61.39 296.82 61.27 297.37 60.95 297.81 C 60.6 298.28 60.1 298.56 59.52 298.65 C 58.89 298.7 58.38 298.56 57.89 298.14 C 57.68 297.96 57.49 297.76 57.34 297.52 C 57.26 297.39 57.17 297.24 57.11 297.1 C 56.71 296.26 56.29 295.43 55.91 294.58 C 55.87 294.49 55.84 294.32 55.83 294.21 C 55.82 293.98 55.9 293.74 56.06 293.57 C 56.41 293.17 57.2 293.05 57.7 293.02 Z M 59.46 298.01 C 60.59 297.79 60.98 296.73 60.45 295.74 C 59.83 294.57 59.12 293.63 57.69 293.68 C 57.37 293.69 56.77 293.75 56.54 294 C 56.5 294.05 56.47 294.1 56.48 294.17 C 56.5 294.45 57.66 296.83 57.88 297.16 C 58 297.36 58.15 297.54 58.33 297.68 C 58.67 297.95 59.04 298.04 59.46 298.01 Z M 59.46 298.01\"/><path d=\"M 49.82 292.95 C 50.49 292.91 51.86 293.12 51.96 293.96 C 52 294.49 51.6 295.17 51.36 295.63 C 50.68 296.99 50.38 298.36 48.66 298.61 C 48.11 298.62 47.58 298.44 47.16 298.08 C 46.76 297.73 46.51 297.24 46.47 296.71 C 46.46 296.5 46.48 296.14 46.55 295.95 C 47.1 294.45 48.12 293.07 49.82 292.95 Z M 48.68 297.95 C 49.96 297.72 50.19 296.46 50.73 295.46 C 50.93 295.11 51.09 294.7 51.27 294.33 C 51.54 293.76 50.72 293.7 50.36 293.63 C 50.2 293.6 49.93 293.6 49.76 293.61 C 48.9 293.74 48.41 294.09 47.88 294.79 C 47.5 295.29 47.03 296.1 47.13 296.76 C 47.18 297.12 47.38 297.45 47.67 297.67 C 47.98 297.9 48.3 297.96 48.68 297.95 Z M 48.68 297.95\"/>";
  const CALENDAR = "<path d=\"M 301.86 275.55 L 302.48 275.55 C 303.24 275.97 303.24 276.16 303.22 277.01 L 312.79 277.02 C 312.76 276.62 312.74 276.2 313.02 275.89 C 313.21 275.68 313.3 275.68 313.5 275.55 L 314.13 275.55 C 314.19 275.59 314.25 275.62 314.31 275.65 C 314.91 275.96 314.89 276.43 314.87 277.01 C 315.15 277.02 315.44 277.02 315.72 277.02 C 316.39 277.01 316.91 277 317.41 277.52 C 317.9 278.03 317.85 278.55 317.85 279.2 L 317.85 294.33 C 317.85 294.82 317.85 295.32 317.85 295.79 C 317.84 296.52 317.47 297.09 316.79 297.35 C 316.74 297.37 316.59 297.42 316.55 297.45 L 299.45 297.45 C 299.12 297.28 298.92 297.28 298.6 296.96 C 298.36 296.73 298.21 296.41 298.17 296.08 C 298.12 295.69 298.15 294.7 298.15 294.25 L 298.16 290.83 L 298.15 278.96 C 298.16 278.36 298.17 277.94 298.64 277.46 C 299.09 277.01 299.64 277.01 300.24 277.02 L 301.12 277.02 C 301.08 276.23 301.14 275.92 301.86 275.55 Z M 301.12 277.68 C 300.68 277.68 300.21 277.66 299.78 277.68 C 298.61 277.71 298.79 278.82 298.79 279.65 L 298.79 281.59 C 299.55 281.6 300.33 281.61 301.1 281.6 C 301.5 281.6 301.89 281.59 302.29 281.62 C 302.7 281.65 302.64 282.21 302.28 282.23 C 302.04 282.25 301.8 282.25 301.55 282.25 L 300.37 282.25 C 300.06 282.25 299.75 282.25 299.43 282.25 C 299.27 282.25 298.98 282.27 298.83 282.26 C 298.81 282.25 298.8 282.25 298.79 282.25 L 298.79 293.33 C 298.79 293.6 298.79 293.87 298.79 294.13 C 298.79 294.55 298.75 294.91 299.07 295.23 C 299.38 295.54 299.69 295.52 300.09 295.52 L 308.47 295.52 L 311.02 295.52 C 311.44 295.52 311.9 295.54 312.31 295.51 C 312.96 295.46 312.97 294.8 312.97 294.34 L 312.96 293.21 C 312.96 292.93 312.96 292.66 313 292.4 C 313.04 291.97 313.46 291.45 313.89 291.35 C 314.63 291.19 315.52 291.31 316.29 291.28 C 316.75 291.26 317.14 291.14 317.19 290.61 C 317.23 290.24 317.21 289.89 317.21 289.53 L 317.21 287.72 C 317.21 285.95 317.24 284.1 317.21 282.33 C 317.21 282.3 317.21 282.28 317.21 282.25 C 316.84 282.25 316.46 282.25 316.09 282.25 L 304.86 282.25 C 304.46 282.25 304.06 282.25 303.66 282.25 C 303.36 282.25 303.04 281.99 303.3 281.71 C 303.4 281.61 303.56 281.61 303.7 281.6 C 304.44 281.59 305.2 281.6 305.94 281.6 L 314.9 281.6 C 315.59 281.6 316.52 281.57 317.2 281.6 C 317.22 280.96 317.22 280.29 317.21 279.64 C 317.21 279.14 317.31 278.38 316.96 277.97 C 316.79 277.77 316.46 277.68 316.2 277.67 C 315.53 277.66 314.85 277.68 314.18 277.68 C 313.94 277.68 313.65 277.7 313.42 277.68 C 313.41 277.88 313.41 278.08 313.41 278.28 C 313.41 278.43 313.39 278.7 313.5 278.82 C 313.67 278.99 314.07 278.91 314.07 279.24 C 314.07 279.47 313.91 279.59 313.68 279.57 C 313.43 279.56 313.19 279.45 313.03 279.26 C 312.66 278.84 312.81 278.21 312.78 277.68 L 304.87 277.67 L 302.79 277.68 C 302.57 277.68 301.96 277.7 301.77 277.67 C 301.77 277.92 301.7 278.61 301.86 278.82 C 302 278.98 302.43 278.92 302.42 279.23 C 302.39 279.82 301.64 279.54 301.39 279.27 C 301.02 278.86 301.14 278.2 301.12 277.68 Z M 302.47 277.02 C 302.54 277.01 302.54 277.03 302.58 276.98 C 302.6 276.77 302.62 276.23 302.32 276.21 C 302.22 276.21 302.09 276.21 301.99 276.22 C 301.7 276.36 301.76 276.73 301.76 277.01 Z M 298.78 295.86 C 298.83 296.09 298.84 296.2 298.97 296.41 C 299.16 296.63 299.38 296.79 299.69 296.8 C 300.03 296.81 300.39 296.8 300.73 296.8 L 302.65 296.8 L 315.33 296.8 C 315.7 296.8 316.07 296.81 316.43 296.78 C 316.57 296.78 316.62 296.73 316.73 296.67 C 317.04 296.5 317.21 296.14 317.21 295.79 C 317.2 295.47 317.26 292.51 317.18 292.42 C 316.89 292.66 316.53 293.05 316.25 293.33 L 314.64 294.95 C 314.34 295.24 313.81 295.82 313.47 296 C 313.29 296.09 313.09 296.15 312.89 296.16 C 312.2 296.2 311.16 296.17 310.44 296.17 L 301.74 296.17 C 301.05 296.17 300.33 296.18 299.64 296.16 C 299.33 296.14 299.04 296 298.78 295.86 Z M 313.66 276.22 C 313.34 276.34 313.42 276.71 313.41 277.01 C 313.62 277.01 313.85 277.02 314.07 277.02 L 314.24 277.02 C 314.24 276.48 314.32 276.17 313.66 276.22 Z M 313.74 294.94 L 315.77 292.91 C 316.01 292.66 316.57 292.07 316.81 291.89 L 316.49 291.92 C 316.01 291.93 315.53 291.93 315.04 291.93 C 314.51 291.93 313.75 291.81 313.63 292.51 C 313.58 292.79 313.61 293.09 313.61 293.38 C 313.6 293.93 313.61 294.47 313.6 295.02 L 313.61 295.05 C 313.67 295.03 313.7 294.99 313.74 294.94 Z M 313.74 294.94\"/><path d=\"M 300.64 291.47 C 300.98 291.45 302.24 291.41 302.51 291.54 C 302.66 291.61 302.76 291.74 302.82 291.89 C 302.89 292.12 302.89 293.68 302.78 293.89 C 302.68 294.09 302.51 294.18 302.31 294.25 C 301.79 294.29 301.18 294.26 300.67 294.25 C 300.24 294.18 300.07 293.91 300.07 293.52 C 300.08 293.01 300.05 292.53 300.09 292.03 C 300.11 291.69 300.32 291.53 300.64 291.47 Z M 300.71 293.59 C 301.2 293.6 301.71 293.59 302.2 293.6 C 302.23 293.21 302.21 292.52 302.21 292.12 C 301.98 292.12 300.9 292.14 300.73 292.1 C 300.69 292.6 300.75 293.13 300.71 293.59 Z M 300.71 293.59\"/><path d=\"M 305 291.47 C 305.34 291.45 306.58 291.41 306.84 291.53 C 307 291.6 307.11 291.71 307.17 291.88 C 307.25 292.11 307.25 293.69 307.14 293.9 C 307.04 294.09 306.87 294.18 306.67 294.25 C 306.31 294.27 305.01 294.32 304.73 294.15 C 304.59 294.06 304.48 293.93 304.45 293.77 C 304.39 293.49 304.4 292.34 304.44 292.04 C 304.46 291.93 304.48 291.83 304.54 291.73 C 304.66 291.56 304.8 291.5 305 291.47 Z M 305.07 293.59 C 305.56 293.6 306.07 293.59 306.56 293.6 C 306.57 293.11 306.57 292.61 306.57 292.12 C 306.34 292.12 305.25 292.14 305.09 292.1 C 305.04 292.61 305.1 293.11 305.07 293.59 Z M 305.07 293.59\"/><path d=\"M 300.6 283.54 C 300.95 283.51 302.26 283.47 302.52 283.61 C 302.67 283.69 302.78 283.82 302.82 283.98 C 302.89 284.22 302.87 285.41 302.84 285.68 C 302.83 285.79 302.82 285.9 302.76 286 C 302.66 286.17 302.5 286.26 302.31 286.3 C 301.8 286.34 301.18 286.32 300.66 286.3 C 299.8 286.28 300.14 284.95 300.07 284.39 C 300.02 284 300.17 283.63 300.6 283.54 Z M 300.71 285.66 C 301.21 285.67 301.73 285.65 302.21 285.67 C 302.19 285.22 302.22 284.64 302.21 284.18 C 301.93 284.18 301.65 284.18 301.36 284.18 C 301.2 284.18 300.87 284.19 300.73 284.16 C 300.7 284.66 300.73 285.16 300.71 285.66 Z M 300.71 285.66\"/><path d=\"M 313.69 283.54 C 314.03 283.51 315.32 283.47 315.59 283.61 C 315.71 283.66 315.84 283.78 315.88 283.91 C 315.96 284.18 315.97 285.75 315.85 285.96 C 315.75 286.16 315.6 286.25 315.4 286.3 C 315.09 286.32 314.77 286.31 314.46 286.32 C 313.8 286.32 313.12 286.43 313.14 285.52 C 313.15 285.06 313.12 284.56 313.16 284.09 C 313.19 283.77 313.38 283.59 313.69 283.54 Z M 313.78 285.65 C 314.29 285.67 314.79 285.66 315.29 285.67 C 315.25 285.3 315.3 284.58 315.29 284.18 C 314.99 284.18 314.7 284.17 314.41 284.18 C 314.25 284.18 313.95 284.19 313.81 284.18 C 313.76 284.3 313.8 285.4 313.78 285.65 Z M 313.78 285.65\"/><path d=\"M 300.68 287.49 C 301.18 287.46 301.78 287.49 302.28 287.5 C 302.57 287.52 302.84 287.78 302.84 288.08 C 302.86 288.62 302.88 289.21 302.83 289.76 C 302.8 290.05 302.54 290.24 302.26 290.27 C 301.73 290.3 301.17 290.28 300.64 290.27 C 300.38 290.24 300.13 290.05 300.1 289.78 C 300.04 289.31 300.07 288.83 300.07 288.36 C 300.07 287.86 300.16 287.58 300.68 287.49 Z M 300.71 289.62 C 301.19 289.62 301.74 289.61 302.2 289.63 C 302.22 289.15 302.19 288.6 302.22 288.14 C 301.86 288.14 301.04 288.16 300.73 288.13 C 300.69 288.36 300.72 289.34 300.71 289.62 Z M 300.71 289.62\"/><path d=\"M 309.33 283.54 C 309.67 283.51 310.97 283.47 311.23 283.61 C 311.36 283.68 311.48 283.79 311.52 283.93 C 311.61 284.22 311.62 285.75 311.49 285.98 C 311.39 286.16 311.23 286.25 311.04 286.3 C 310.73 286.32 310.4 286.31 310.09 286.32 C 309.43 286.32 308.77 286.42 308.79 285.52 C 308.8 285.06 308.77 284.57 308.8 284.12 C 308.83 283.79 309.01 283.6 309.33 283.54 Z M 309.43 285.65 C 309.92 285.67 310.46 285.64 310.93 285.67 C 310.91 285.2 310.93 284.66 310.93 284.18 C 310.63 284.18 310.34 284.17 310.04 284.18 C 309.89 284.18 309.58 284.19 309.45 284.17 C 309.4 284.34 309.44 285.39 309.43 285.65 Z M 309.43 285.65\"/><path d=\"M 304.96 283.54 C 305.29 283.51 306.64 283.48 306.89 283.61 C 307.03 283.69 307.14 283.82 307.18 283.98 C 307.28 284.37 307.18 285.27 307.2 285.7 C 307.22 286 306.96 286.23 306.68 286.3 C 306.23 286.33 305.75 286.3 305.3 286.32 C 305.11 286.32 304.88 286.3 304.71 286.21 C 304.58 286.12 304.49 285.99 304.45 285.84 C 304.36 285.43 304.46 284.56 304.44 284.12 C 304.43 283.82 304.68 283.6 304.96 283.54 Z M 305.07 285.66 C 305.57 285.67 306.08 285.65 306.57 285.67 C 306.55 285.22 306.57 284.64 306.57 284.18 C 306.28 284.18 305.99 284.18 305.7 284.18 C 305.54 284.18 305.23 284.19 305.09 284.17 C 305.04 284.4 305.08 285.35 305.07 285.66 Z M 305.07 285.66\"/><path d=\"M 309.41 287.49 C 309.55 287.48 309.72 287.49 309.85 287.49 C 311.12 287.48 311.7 287.29 311.57 288.84 C 311.53 289.34 311.76 290.17 310.98 290.27 C 310.49 290.3 309.84 290.29 309.35 290.26 C 308.66 290.23 308.77 289.34 308.79 288.84 C 308.8 288.25 308.64 287.61 309.41 287.49 Z M 309.43 289.62 C 309.81 289.62 310.57 289.61 310.92 289.63 C 310.92 289.17 310.91 288.6 310.93 288.14 C 310.56 288.14 309.78 288.16 309.46 288.13 C 309.4 288.21 309.43 289.41 309.43 289.62 Z M 309.43 289.62\"/><path d=\"M 305.04 287.49 C 305.55 287.46 306.16 287.48 306.66 287.51 C 307.13 287.54 307.26 288.05 307.21 288.43 C 307.14 289.02 307.49 290.17 306.62 290.27 C 306.11 290.3 305.47 290.29 304.95 290.25 C 304.71 290.21 304.47 290.02 304.45 289.76 C 304.41 289.21 304.41 288.61 304.45 288.07 C 304.47 287.7 304.7 287.55 305.04 287.49 Z M 305.07 289.62 C 305.44 289.62 306.24 289.61 306.57 289.63 C 306.56 289.18 306.55 288.58 306.57 288.14 C 306.21 288.14 305.41 288.16 305.09 288.13 C 305.05 288.25 305.08 289.4 305.07 289.62 Z M 305.07 289.62\"/><path d=\"M 313.69 287.6 C 314.06 287.57 315.35 287.52 315.63 287.69 C 315.76 287.77 315.86 287.89 315.89 288.04 C 315.96 288.34 315.98 289.83 315.82 290.08 C 315.73 290.23 315.57 290.32 315.41 290.36 C 315.07 290.39 313.71 290.43 313.46 290.28 C 313.32 290.2 313.21 290.07 313.17 289.9 C 313.11 289.64 313.12 288.45 313.16 288.16 C 313.18 288.05 313.2 287.95 313.26 287.85 C 313.36 287.7 313.52 287.63 313.69 287.6 Z M 313.78 289.72 C 313.99 289.71 315.16 289.75 315.28 289.71 C 315.28 289.22 315.28 288.73 315.29 288.24 C 314.99 288.23 314.7 288.23 314.41 288.23 C 314.23 288.23 313.95 288.25 313.79 288.23 C 313.79 288.66 313.81 289.3 313.78 289.72 Z M 313.78 289.72\"/><path d=\"M 309.36 291.47 C 309.75 291.45 310.96 291.4 311.27 291.56 C 311.41 291.64 311.5 291.77 311.54 291.92 C 311.59 292.11 311.59 293.41 311.56 293.65 C 311.55 293.75 311.52 293.85 311.48 293.93 C 311.39 294.08 311.23 294.19 311.07 294.23 C 310.82 294.29 309.69 294.29 309.42 294.25 C 309.3 294.23 309.18 294.19 309.07 294.13 C 308.95 294.05 308.83 293.94 308.8 293.79 C 308.76 293.64 308.81 293.5 308.89 293.37 C 309.16 293.23 309.33 293.3 309.45 293.58 C 309.83 293.62 310.52 293.6 310.93 293.6 C 310.91 293.48 310.93 293.22 310.93 293.09 L 310.93 292.11 C 310.68 292.12 309.63 292.14 309.45 292.1 C 309.44 292.32 309.45 292.54 309.33 292.73 C 309.14 293.05 308.82 292.76 308.79 292.5 C 308.76 292.25 308.76 291.94 308.91 291.72 C 309.03 291.55 309.16 291.5 309.36 291.47 Z M 309.36 291.47\"/>";
  // "13 Nov 2026, at 2:00 PM" from a date and a slot like "14:00 - 15:00"
  const when = (date, slot) => {
    const [h, m] = String(slot).slice(0, 5).split(':').map(Number);
    const t = `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    return `${date.getDate()} ${MO[date.getMonth()]} ${date.getFullYear()}, at ${t}`;
  };
  // TARO + YYMMDD of the appointment + 2 digits, e.g. TARO26111347
  const id = date => 'TARO' + String(date.getFullYear()).slice(2) + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0') + String(Math.floor(Math.random() * 90) + 10);
  const phone = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 10 ? '+91 ' + d : d.length === 12 && d.startsWith('91') ? '+91 ' + d.slice(2) : String(v || '').trim(); };
  // d = { service, when, id, mobile, email }   (email row only when given)
  const html = d => `<div class="ok">
    <svg class="ok-stars" viewBox="0 0 560 210" fill="#1f0302" aria-hidden="true">${SPARKS}</svg>
    <div class="ok-check" aria-hidden="true"><span><svg viewBox="245 75 70 70" fill="#f4f1ea"><path d="${TICK}"/></svg></span></div>
    <h3 class="ok-title" id="okTitle">Appointment Confirmed!</h3>
    <p class="ok-lead">We look forward to pampering you at TÁROVAÉ.</p>
    <div class="ok-pair">
      <div class="ok-cell"><svg class="ok-ico ok-ico--svc" viewBox="44.5 278.6 18.8 21.9" fill="#1f0302" aria-hidden="true">${SCISSORS}</svg><small>Service</small><b>${esc(d.service)}</b></div>
      <div class="ok-cell"><svg class="ok-ico ok-ico--cal" viewBox="298.1 275.6 19.8 21.8" fill="#1f0302" aria-hidden="true">${CALENDAR}</svg><small>Date &amp; Time</small><b>${esc(d.when)}</b></div>
    </div>
    <div class="ok-details">
      <h4>Booking Details</h4>
      <ul>
        <li><span>Booking ID</span><b>${esc(d.id)}</b></li>
        <li><span>Mobile Number</span><b>${esc(d.mobile)}</b></li>
        ${d.email ? `<li><span>Email ID</span><b>${esc(d.email)}</b></li>` : ''}
      </ul>
    </div>
    <button type="button" class="ok-done" data-ok-done>Done</button>
  </div>`;
  // "Mon, 16 Nov 2026" and "3:00 PM - 4:00 PM" for the WhatsApp messages
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dateLong = date => `${WD[date.getDay()]}, ${date.getDate()} ${MO[date.getMonth()]} ${date.getFullYear()}`;
  const t12 = hm => { const [h, m] = hm.trim().split(':').map(Number); return `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const slot12 = slot => String(slot).split('-').map(t12).join(' - ');
  return { html, when, id, phone, dateLong, slot12 };
})();

// Full-screen menu (drawer)
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
const drawer = document.getElementById('drawer');
const drawerClose = document.getElementById('drawerClose');
function openMenu() {
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true');
  setTimeout(() => drawerClose.focus(), 60);
}
function closeMenu(returnFocus = true) {
  if (!drawer.classList.contains('open')) return;
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false');
  if (returnFocus) burger.focus();
}
burger.addEventListener('click', openMenu);
drawerClose.addEventListener('click', () => closeMenu());
drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
  if (e.key === 'Tab' && drawer.classList.contains('open')) {
    const f = [...drawer.querySelectorAll('a, button')]; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) closeMenu(false); });

// Tabs (works for every tablist on any page, no reload)
document.querySelectorAll('[role="tablist"]').forEach(list => {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('active', on);
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); select(next);
    });
  });
});

// Active nav item follows scroll (home page only; other pages keep their own active link)
if (!document.body.classList.contains('page-services')) {
  const links = [...nav.querySelectorAll('a')].filter(a => a.getAttribute('href').startsWith('#'));
  const sections = links.map(a => document.querySelector(a.getAttribute('href')));
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach((a, i) => a.classList.toggle('active', sections[i] === e.target));
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => s && spy.observe(s));
}

// Scroll reveal
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .05, rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.reveal, .zoom').forEach(el => io.observe(el));


// FAQ accordion (one open per panel)
document.querySelectorAll('.faq-q').forEach(btn => btn.addEventListener('click', () => {
  const item = btn.closest('.faq-item');
  const open = !item.classList.contains('open');
  item.closest('.faq-panel').querySelectorAll('.faq-item.open').forEach(i => {
    i.classList.remove('open'); i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
  });
  if (open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
}));

// Team slider: smooth endless loop, one card every 3.5 seconds, dots underneath.
// Pauses while the mouse is over it, while it has focus, while it is dragged/swiped and while a popup is open.
const track = document.getElementById('teamTrack');
if (track && track.children.length) {
  const AUTOPLAY_MS = 3500;
  const originals = [...track.children];
  const n = originals.length;
  const copy = () => originals.map(c => {
    const k = c.cloneNode(true); k.classList.add('is-clone'); k.setAttribute('aria-hidden', 'true');
    k.querySelectorAll('a, button').forEach(x => { x.tabIndex = -1; });
    return k;
  });
  const rail = document.createElement('div'); rail.className = 'team-rail';
  rail.append(...copy(), ...originals, ...copy());   // copies before and after, so the row never ends
  track.append(rail);

  // dots: one per expert
  const dots = document.createElement('div'); dots.className = 'team-dots'; dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Choose expert');
  dots.innerHTML = originals.map((c, i) => `<button type="button" class="team-dot" data-i="${i}" aria-label="Show expert ${i + 1} of ${n}"></button>`).join('');
  track.after(dots);

  let i = 0;                                        // index of the card on the left (0..n-1 after each move)
  const step = () => rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  const place = (animate, extra = 0) => {
    rail.classList.toggle('no-anim', !animate);
    rail.style.transform = `translate3d(${-(n + i) * step() + extra}px, 0, 0)`;
  };
  const paintDots = () => { const a = ((i % n) + n) % n; dots.querySelectorAll('.team-dot').forEach((d, k) => d.setAttribute('aria-current', String(k === a))); };
  const go = to => { i = to; place(true); paintDots(); };
  // after a move into the copies, jump back to the same card in the real set (looks identical)
  rail.addEventListener('transitionend', e => {
    if (e.target !== rail || e.propertyName !== 'transform') return;
    if (i >= n || i < 0) { i = ((i % n) + n) % n; place(false); void rail.offsetWidth; rail.classList.remove('no-anim'); }
  });
  place(false); paintDots(); requestAnimationFrame(() => rail.classList.remove('no-anim'));
  window.addEventListener('resize', () => place(false));

  dots.addEventListener('click', e => {
    const d = e.target.closest('.team-dot'); if (!d) return;
    const target = +d.dataset.i, cur = ((i % n) + n) % n;
    let diff = target - cur; if (diff > n / 2) diff -= n; if (diff < -n / 2) diff += n;   // shortest way round
    go(i + diff); hold = Date.now() + 6000;
  });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  });

  // drag with the mouse / swipe on touch
  let down = false, sx = 0, sy = 0, dx = 0, moved = false, horiz = null;
  track.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button !== 0) return;
    if (i >= n || i < 0) { i = ((i % n) + n) % n; place(false); }      // finish any loop jump first
    down = true; moved = false; horiz = null; sx = e.clientX; sy = e.clientY; dx = 0;
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (horiz === null && (Math.abs(mx) > 6 || Math.abs(my) > 6)) horiz = Math.abs(mx) > Math.abs(my);
    if (!horiz) return;
    moved = true; track.classList.add('dragging');
    dx = Math.max(-step() * n, Math.min(step() * n, mx));
    place(false, dx);
  });
  const end = () => {
    if (!down) return; down = false; track.classList.remove('dragging');
    if (!moved) return;
    const by = Math.abs(dx) > step() * 0.15 ? -Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / step())) : 0;
    go(i + by); hold = Date.now() + 5000;
  };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  track.addEventListener('dragstart', e => e.preventDefault());

  // autoplay
  let hover = false, focus = false, hold = 0;
  track.addEventListener('mouseenter', () => { hover = true; });
  track.addEventListener('mouseleave', () => { hover = false; });
  track.addEventListener('focusin', () => { focus = true; });
  track.addEventListener('focusout', () => { focus = false; });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (reduce.matches || hover || focus || down || Date.now() < hold || document.hidden) return;
    if (document.documentElement.classList.contains('bk-lock')) return;   // a booking popup is open
    const r = track.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; // off screen
    go(i + 1);
  }, AUTOPLAY_MS);
}

// Contact form: validates, then sends the enquiry on WhatsApp (see TAROVAE_NOTIFY above):
// the owners get the enquiry and the visitor gets a "we received your message" reply.
const form = document.getElementById('contactForm');
if (form) {
  const status = document.getElementById('formStatus');
  const validators = {
    first_name: v => v.trim().length > 1,
    last_name: v => v.trim().length > 0,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: v => window.tarovaePhoneOk(v),
    message: v => v.trim().length > 4,
  };
  const check = el => {
    const rule = validators[el.name]; if (!rule) return true;
    const ok = rule(el.value); el.closest('.f-field').classList.toggle('invalid', !ok); return ok;
  };
  form.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.closest('.f-field').classList.contains('invalid')) check(el); });
  });
  form.addEventListener('submit', async e => {
    e.preventDefault(); status.textContent = '';
    const fields = [...form.elements].filter(el => el.name);
    const bad = fields.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); status.textContent = 'Please fill in the highlighted fields.'; return; }
    const data = Object.fromEntries(fields.map(el => [el.name, el.value.trim()]));
    const name = data.first_name + ' ' + data.last_name;
    // WhatsApp opens with the enquiry typed to the salon number (+91 7600310169)
    window.tarovaeOpenWa('New enquiry from the TÁROVAÉ website\n\nName: ' + name + '\nWhatsApp: ' + window.tarovaeConfirm.phone(data.phone) +
      '\nEmail: ' + data.email + '\nReason: ' + data.reason + (data.location ? '\nLocation: ' + data.location : '') + '\nMessage: ' + data.message);
    window.tarovaeNotify({
      type: 'enquiry', customer_name: name, customer_phone: data.phone, email: data.email, reason: data.reason,
      message: data.message + (data.location ? ' (Location: ' + data.location + ')' : ''), page: 'contact.html',
    });
    form.reset();
    status.textContent = 'Thank you, ' + data.first_name + '! WhatsApp is opening with your message. Please tap Send so it reaches us.';
  });
}

// Services page: "View More" opens the extra section of the active tab smoothly, "View Less" closes it
const moreBtn = document.getElementById('sMore');
if (moreBtn) {
  const moreWrap = document.getElementById('sMoreWrap');
  const activeExtra = () => document.querySelector('.s-panel.active .s-extra');
  const setExtra = (x, open) => { x.classList.toggle('open', open); x.inert = !open; };
  const setBtn = open => { moreBtn.textContent = open ? 'View Less' : 'View More'; moreBtn.setAttribute('aria-expanded', String(open)); };
  const sync = () => {
    document.querySelectorAll('.s-extra').forEach(x => { if (!x.closest('.s-panel.active')) setExtra(x, false); });
    const x = activeExtra();
    moreWrap.hidden = !x;
    document.querySelectorAll('[data-for]').forEach(n => { n.hidden = !document.getElementById(n.dataset.for).classList.contains('active'); });
    if (x) { moreBtn.setAttribute('aria-controls', x.id); setBtn(x.classList.contains('open')); }
  };
  moreBtn.addEventListener('click', () => {
    const x = activeExtra(); if (!x) return;
    const open = !x.classList.contains('open');
    if (!open) {
      // keep the button in view while the section closes
      const target = x.getBoundingClientRect().top + window.scrollY + 170 - window.innerHeight * 0.8;
      if (window.scrollY > target) window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
    setExtra(x, open); setBtn(open);
  });
  document.querySelectorAll('.s-tab').forEach(t => {
    t.addEventListener('click', () => setTimeout(sync));
    t.addEventListener('keydown', () => setTimeout(sync));
  });
  sync();
}
