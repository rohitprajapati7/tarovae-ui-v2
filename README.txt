TÁROVAÉ website: deployment notes
==================================

FILES
  index.html      Home
  services.html   Services
  about.html      About Us
  contact.html    Contact Us (FAQ + enquiry form)
  css/style.css   All styles (colours, fonts, sizes are variables at the top, in :root)
  js/main.js      Menu, tabs, FAQ, team slider, form
  assets/images/  All images

DEPLOY
  Upload the whole folder to the web root (public_html / htdocs / any static host).
  No build step or database needed. Open index.html to start.
  Fonts load from Google Fonts, so the server/visitor needs internet access.

CONTACT FORM (contact.html)
  The form validates in the browser and sends the enquiry on WhatsApp to the owners and a
  confirmation to the visitor (see WHATSAPP MESSAGES below).

CONTENT THAT STILL NEEDS THE CLIENT'S REAL DATA
  - services.html: Women, Common Services and Kids tabs (sample services and prices).
  - index.html: Nails & Beauty, Makeup and Hair tabs (sample services and prices).
  - about.html: team cards (4 sample cards using the same photo, name ZOYA).
  - contact.html: FAQ answers for Skin (questions 2-5), and all Hair / Aesthetics FAQs.
  - Social media links in the footer (currently "#").

SEO / EXTRAS TO ADD BEFORE GO-LIVE (optional)
  favicon, Open Graph image, Google Analytics, Google Maps embed, privacy / terms pages.


BOOKING MODAL (every "Book Appointment" button)
  js/booking.js  : 4-step flow: Service > Your Details > Select Slot > Consent > Success (membership step removed).
  css/booking.css : modal styles (dark brand theme #1f0302) (560px wide on desktop, full-screen sheet on phones).
  - Services, prices, time slots and consent texts are lists at the top of js/booking.js.
  - Clicking "Book Appointment" on a service card opens the modal with that service pre-selected.
  - To RECEIVE bookings: set CONFIG.endpoint in js/booking.js to a URL that accepts a JSON POST
    (Formspree, Google Apps Script, your own API). Payload: service, category, price, name, email,
    whatsapp, date, time, consent, source.
  - Every booking is also sent on WhatsApp (see WHATSAPP MESSAGES below).

CHANGES (31 Oct 2026, designer feedback)
  - Logo in header and mobile menu is 30px tall; header logo colour is #F4F1EA.
  - Brand name is written TÁROVAÉ everywhere in the text (email address unchanged).
  - Same dark header (#1f0302) on every page; the light header on About / Contact is removed.
  - Header and buttons use #F4F1EA instead of white, and #1f0302 for dark.
  - Every button uses the header button design: 4px radius, 13px 28px padding (45px tall),
    Inter 14px semibold. Change them all at once with --radius-btn and --btn-pad in css/style.css.
  - Rounded corners on photos: --radius-img (32px) and --radius-img-sm (24px) in css/style.css.
  - Long dashes removed from the site text.
  - All headings are semibold (600): --fw-heading in css/style.css.

CHANGES (31 Oct 2026, second round)
  - Contact page FAQ: new Skin, Hair and Aesthetics questions and answers (5 each).
  - Booking modal: membership (5th) step removed; dark brand theme for header, steps,
    selected category, day, time slot and success icon.
  - Services page: "View More" smoothly opens a "Chemical Hair Treatments" section
    (Keratin, Botox, Smoothening, Kera Smooth, Perming) in the Women and Men tabs; the button
    then reads "View Less" and closes it smoothly. Tabs without extra services hide the button.
    To add more services there, copy a card inside <div class="s-extra"> in services.html.

CHANGES (31 Oct 2026, third round)
  - Services page opens on the Women tab.
  - Common Services: "Manicure & Pedicure" (Classic, Premium, Luxury) is shown first; "View More"
    opens the Skin services. A consultation charges note (First Visit, Second Visit) shows below.
  - Booking modal has a close (X) icon on desktop and mobile.
  - Contact page FAQ keeps the accordion design: the first question of each tab is open, the rest
    are closed, and opening one closes the others. Inside an open question, a photo sits beside the
    answer. 

CHANGES (31 Oct 2026, fourth round)
  - Every button on the site (including the contact form and booking popup) has the same size and
    style as the header "Book Appointment" button: 45px tall, 28px side padding, 4px radius,
    Inter 14px semibold.
  - Hover swaps the colours smoothly: light buttons turn dark brand (#1f0302) with light text,
    dark buttons turn light (#F4F1EA) with dark text, outline buttons fill dark with light text.

WHATSAPP MESSAGES (all forms)
  See WHATSAPP-SETUP.md. Every form (Book Appointment popup, Book Expert popup, contact form) sends
  WhatsApp messages through the WhatsApp Cloud API: the owners (8160440298, 8780715510) get all the
  details, and the visitor gets a confirmation. The sending runs in whatsapp-backend/Code.gs
  (Google Apps Script); the website only needs its address in js/main.js (TAROVAE_NOTIFY.endpoint).
  While that address is empty, WhatsApp opens on the visitor's phone with the details for 8160440298.

CHANGES (services rework, client services PDFs, 12 Nov 2026)
  - Services page follows the client PDFs: every service is a card with its PDF description.
      Women: Hair (4) + View More: Chemical Hair Treatments (7) and Bride Makeup (2).
      Men:   Hair (5) + View More: Chemical Hair Treatments (5).
      Common Services: Manicure & Pedicure (3) + View More: Nail Art, Waxing, Stripless Wax,
        Body Care, Skin Care, Threading & Facial Waxing, Tan Removing, Hair Care, Head Massage,
        Hair Colour, Makeup, Advanced Aesthetics. Consultation note below.
      Kids: Baby Boy Cut and Baby Girl (Under 5 Years).
  - The price-menu layout, Coming Soon strip and pricing note were removed (not in the design).
  - Prices come from TAROVAE_price_list.pdf (100 services); the booking popup lists the same 100.
  - Contact page FAQ: photos removed from the answers.
  - Long dashes in service names are written as brackets, e.g. "Oil Body Spa (45 min)".

CHANGES (12 Nov 2026, later)
  - Services page: the consultation Note box is centred and lines up with the service cards
    on every screen size, including wide screens.
  - Price check: all prices on the services page (100), home page (16) and booking popup (100)
    were checked again against TAROVAE_price_list.pdf. All match.

BOOK EXPERT POPUP (About page, team cards)
  "Book Appointment" on a team card opens: 1 Select Slot > 2 Service Details > 3 Confirm > success screen.
  Experts (name, role, experience, rate, photo), slot times and how many days ahead can be booked are
  at the top of js/expert-booking.js. Each team card picks its expert with data-expert="..." in about.html.
  On "Confirm & Book Appointment":
    - The owners get a WhatsApp alert with every detail (see WHATSAPP-SETUP.md).
    - The customer gets a WhatsApp confirmation with the same details and this note:
      "Slots are confirmed manually by our team. You will receive your final booking confirmation
       on WhatsApp shortly."  (The main booking popup sends the same customer message.)


CHANGES (12 Nov 2026, popups made consistent)
  - The photo in the header of both popups (main booking and Book Expert) is removed.
  - Book Expert now uses the same day and time step as the main booking popup:
    "Select Preferred Day & Time" with Today / Tomorrow / Next Day and the same time slots
    (09:00 - 10:00 ... 21:00 - 22:00), same colours, same progress ticks, same buttons
    (Close / Go Back / Proceed).
  - Time slots in both popups use the design colours: light gold slots, the chosen slot has a
    dark border.

CHANGES (12 Nov 2026, team slider + colours)
  - About page "Meet Our Expert Team" is a smooth endless slider with dots underneath: it glides to
    the next card every 3.5 seconds and loops without any jump. Click a dot to go to that expert,
    drag with the mouse or swipe on a phone. It pauses while the mouse is over it, while someone
    drags or swipes it, and while a booking popup is open. Speed: AUTOPLAY_MS in js/main.js.
  - Pure white (#fff) is no longer used anywhere: every white is the brand light colour #F4F1EA,
    including the booking popup, the category icons and the footer logo.

CHANGES (15 Nov 2026, Appointment Confirmed card)
  - Both booking popups (main "Book Appointment" and "Book Expert") now end on the same
    "Appointment Confirmed!" card, built exactly from the design (Book Appointment 7): check badge with
    sparkles, Service + Date & Time box, Booking Details (Booking ID, Mobile Number, Email ID,
    Total Amount) and a Done button. The card is made in one place: tarovaeConfirm in js/main.js,
    styles .ok-* in css/booking.css. Email ID is shown only when the customer typed one.
  - Booking ID format: TARO + YYMMDD of the appointment + 2 digits (e.g. TARO26111661). The same ID
    is in the salon WhatsApp alert and the customer message.
  - Main popup: when the automatic WhatsApp key is not set, WhatsApp opens with the booking for the
    salon as soon as the customer confirms (same as the Book Expert popup), so the success card only
    needs the Done button.

CHANGES (15 Nov 2026, WhatsApp Cloud API)
  - All three forms now send WhatsApp messages through the official WhatsApp Cloud API:
    owners get the booking or enquiry, the visitor gets a confirmation. Setup: WHATSAPP-SETUP.md.
  - whatsapp-backend/Code.gs replaces the old apps-script.gs and the CallMeBot option.
  - Contact form: the phone field now asks for a WhatsApp number and checks it is a valid mobile.

CHANGES (15 Nov 2026, one-click WhatsApp setup)
  - whatsapp-backend/Code.gs has a setupEverything function: with the Meta access token pasted into
    SETUP_TOKEN, one run checks the token, finds the WhatsApp number, creates the 4 templates, makes
    a bookings sheet and sends a test message. See "Quick setup" in WHATSAPP-SETUP.md.
  - Never upload a copy of the script that contains the token to the website.

CHANGES (23 Nov 2026, version 24)
  - Forms no longer open WhatsApp on the visitor's phone. Every form (Book Appointment popup, Book
    Expert popup, contact form, and every "Book Appointment" button that opens the popup) sends the
    details to the Google Apps Script (whatsapp-backend/Code.gs), and the script sends the WhatsApp
    messages to both owners and the visitor. Paste the script's web app URL (ends in /exec) into
    TAROVAE_NOTIFY.endpoint at the top of js/main.js. Until then the forms show
    "Online requests are being set up. Please call us on +91 7600310169."
  - All prices removed from the whole site: the price on every service card (Home and Services),
    the Consultation charges note under Common Services, the prices in the booking popup service
    list, the expert's rate per hour and the "Price can vary" note in the Book Expert popup, and the
    Total Amount row on the Appointment Confirmed card. Service cards now have one centred
    "Book Appointment" link, and the whole gold bar is clickable.
  - WhatsApp messages no longer contain an amount. The two booking templates have new names
    (tarovae_new_booking_alert, tarovae_booking_request_received): run setupEverything once more
    and deploy a new version (see WHATSAPP-SETUP.md).
  - "Your beauty, your moment." contact image (Home, About, Services, Contact): square corners on
    every screen size, and the image always touches the left edge of the screen; on screens wider
    than 1440px it grows to the left, so the text stays where it was.

CHANGES (3 Dec 2026, version 25)
  - WhatsApp redirect to the salon number +91 7600310169 on every form: Book Appointment popup
    (from any "Book Appointment" button), Book Expert popup and the Contact Us form. On submit,
    WhatsApp opens with all the details already typed (booking ID, service or expert, date, time,
    name, WhatsApp number, email; for the contact form also reason, location and message), and the
    visitor taps Send. The booking popups still end on the "Appointment Confirmed!" card.
    Number: TAROVAE_NOTIFY.whatsapp at the top of js/main.js (digits only, with 91 in front).
  - The Code.gs automatic messages are now optional: leave TAROVAE_NOTIFY.endpoint empty to use only
    the WhatsApp redirect. If the /exec URL is pasted there, every submit is also sent to the script
    in the background.
  - Contact Us form: the Location dropdown is now a normal text box with the placeholder
    "Your city or area", and the Email box has the placeholder "Your email address".
  - Kept your own change in css/style.css (button in the contact section: margin-top 0).

CHANGES (4 Dec 2026, version 26)
  - Booking popups (Book Appointment and Book Expert): a time slot that is not available any more
    (today's slots whose start time has passed) is now shown with a strike-through line (colour #B1A898), keeps its
    faded colour and cannot be clicked. It also says "Not available" on hover and to screen readers.
