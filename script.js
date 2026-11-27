/* =====================================================
   EDIT EVERYTHING HERE — all invite details live in CONFIG
   Anything still in [square brackets] or with XXXX is treated
   as "not filled yet" and hidden where it would look broken.
   ===================================================== */
const CONFIG = {
  // ISO format with IST offset — drives the countdown + calendar
  weddingDateISO: "2027-02-14T19:00:00+05:30",
  dateDisplay: "[Wedding Date]",          // e.g. "Sunday, 14 February 2027"
  city: "[City]",
  venueName: "[Venue Name]",
  venueAddress: "[Full venue address]",
  mapsUrl: "https://maps.google.com/?q=",  // paste the Google Maps share link
  hashtag: "#DarshiniWedsPavan",
  rsvpWhatsApp: "91XXXXXXXXXX",            // number with country code, no +

  // Background music — drop an mp3 in assets/audio/ and set the path.
  // Leave "" to hide the music toggle.
  musicSrc: "",                            // e.g. "assets/audio/shehnai.mp3"

  // Photos in assets/images/ — first one is the large couple photo.
  // Leave [] to hide the gallery section.
  photos: [
    // { src: "assets/images/couple.jpg", alt: "Darshini and Pavan" },
    // { src: "assets/images/01.jpg", alt: "" },
  ],
};

// start/end: ISO with +05:30. Used for "Add to calendar".
// Remove any event that isn't happening.
const EVENTS = [
  { name: "Haldi",   date: "[Date]", time: "[Time]", place: "[Place]", dress: "Yellow",
    start: "", end: "" },
  { name: "Mehendi", date: "[Date]", time: "[Time]", place: "[Place]", dress: "Green",
    start: "", end: "" },
  { name: "Sangeet", date: "[Date]", time: "[Time]", place: "[Place]", dress: "Indo-western",
    start: "", end: "" },
  { name: "Wedding", date: "[Date]", time: "[Time]", place: "[Place]", dress: "Traditional",
    start: "", end: "" },   // e.g. start: "2027-02-14T19:00:00+05:30"
];

/* ============ Helpers ============ */
const isSet = v => typeof v === "string" && v.trim() !== "" && !/^\[.*\]$/.test(v.trim()) && !/XXXX/.test(v);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const validDate = v => isSet(v) && !isNaN(new Date(v).getTime());

/* ============ Fill text fields ============ */
const fieldMap = {
  "date-display": CONFIG.dateDisplay,
  "city": CONFIG.city,
  "venue-name": CONFIG.venueName,
  "venue-address": CONFIG.venueAddress,
  "hashtag": CONFIG.hashtag,
};
document.querySelectorAll("[data-field]").forEach(el => {
  const v = fieldMap[el.dataset.field];
  if (v) el.textContent = v;
});
document.getElementById("map-link").href = CONFIG.mapsUrl;

/* ============ Gallery ============ */
const gallery = document.getElementById("gallery");
if (CONFIG.photos.length) {
  const [hero, ...rest] = CONFIG.photos;
  document.getElementById("gallery-grid").innerHTML =
    `<figure class="gallery__lead reveal"><img src="${esc(hero.src)}" alt="${esc(hero.alt || "")}" loading="lazy" decoding="async"></figure>` +
    rest.map(p => `<figure class="reveal"><img src="${esc(p.src)}" alt="${esc(p.alt || "")}" loading="lazy" decoding="async"></figure>`).join("");
} else {
  gallery.remove();
}

/* ============ Calendar ============ */
const icsDate = iso => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const eventPlace = e => (isSet(e.place) ? e.place : "") + (isSet(CONFIG.city) ? `, ${CONFIG.city}` : "");

// Missing end time → assume 3 hours
const withEnd = e => ({ ...e, end: validDate(e.end) ? e.end : new Date(new Date(e.start).getTime() + 3 * 36e5).toISOString() });
const calendarItems = () => EVENTS.filter(e => validDate(e.start)).map(withEnd);

function googleCalUrl(e) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${e.name} — Darshini & Pavan`,
    dates: `${icsDate(e.start)}/${icsDate(e.end)}`,
    details: `${isSet(e.dress) ? `Dress code: ${e.dress}\n` : ""}${location.href.split("#")[0]}`,
    location: eventPlace(e),
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

function downloadIcs(items) {
  const icsEsc = s => String(s).replace(/[\\;,]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const now = icsDate(new Date().toISOString());
  const body = items.map((e, i) => [
    "BEGIN:VEVENT",
    `UID:darshini-pavan-${i}-${icsDate(e.start)}@invite`,
    `DTSTAMP:${now}`,
    `DTSTART:${icsDate(e.start)}`,
    `DTEND:${icsDate(e.end)}`,
    `SUMMARY:${icsEsc(`${e.name} — Darshini & Pavan`)}`,
    `LOCATION:${icsEsc(eventPlace(e))}`,
    `DESCRIPTION:${icsEsc(isSet(e.dress) ? `Dress code: ${e.dress}` : "")}`,
    "END:VEVENT",
  ].join("\r\n")).join("\r\n");
  const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Darshini & Pavan//Invite//EN\r\nCALSCALE:GREGORIAN\r\n${body}\r\nEND:VCALENDAR\r\n`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = items.length === 1 ? `${items[0].name.toLowerCase()}.ics` : "darshini-pavan-wedding.ics";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}

/* ============ Render events ============ */
const list = document.getElementById("events-list");
list.innerHTML = EVENTS.map((e, i) => {
  const meta = [e.date, e.time, e.place].map(esc).join(" · ");
  const cal = validDate(e.start)
    ? `<div class="event__cal">
         <span class="event__cal-label">Add to calendar</span>
         <a class="link" href="${esc(googleCalUrl(withEnd(e)))}" target="_blank" rel="noopener">Google</a>
         <button type="button" class="link" data-ics="${i}">Apple / Outlook</button>
       </div>`
    : "";
  return `
  <article class="event reveal">
    <h3 class="event__name">${esc(e.name)}</h3>
    <p class="event__meta">${meta}</p>
    ${isSet(e.dress) ? `<p class="event__note">Dress code: ${esc(e.dress)}</p>` : ""}
    ${cal}
  </article>`;
}).join("");

list.addEventListener("click", ev => {
  const b = ev.target.closest("[data-ics]");
  if (!b) return;
  const e = EVENTS[+b.dataset.ics];
  downloadIcs(calendarItems().filter(x => x.name === e.name));
});

const calAll = document.getElementById("cal-all");
if (calendarItems().length > 1) {
  calAll.addEventListener("click", () => downloadIcs(calendarItems()));
} else {
  calAll.remove();
}

/* ============ Countdown ============ */
const target = new Date(CONFIG.weddingDateISO).getTime();
const pad = n => String(n).padStart(2, "0");
function tick() {
  const diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5);
  const h = Math.floor((diff % 864e5) / 36e5);
  const m = Math.floor((diff % 36e5) / 6e4);
  const s = Math.floor((diff % 6e4) / 1e3);
  document.getElementById("cd-days").textContent = pad(d);
  document.getElementById("cd-hours").textContent = pad(h);
  document.getElementById("cd-mins").textContent = pad(m);
  document.getElementById("cd-secs").textContent = pad(s);
}
tick();
setInterval(tick, 1000);

/* ============ RSVP → WhatsApp ============ */
document.getElementById("rsvp-form").addEventListener("submit", e => {
  e.preventDefault();
  if (!isSet(CONFIG.rsvpWhatsApp)) {
    alert("RSVP number isn't set up yet — please check back soon.");
    return;
  }
  const f = new FormData(e.target);
  const msg =
    `RSVP — Darshini & Pavan\n` +
    `Name: ${f.get("name")}\n` +
    `Guests: ${f.get("guests")}\n` +
    `Response: ${f.get("attending")}\n` +
    (f.get("message") ? `Message: ${f.get("message")}` : "");
  window.open(`https://wa.me/${CONFIG.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`, "_blank");
});

/* ============ Background music ============ */
const musicBtn = document.getElementById("music-toggle");
if (isSet(CONFIG.musicSrc)) {
  const audio = new Audio(CONFIG.musicSrc);
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = "none";
  const label = musicBtn.querySelector("span");
  const set = playing => {
    musicBtn.setAttribute("aria-pressed", String(playing));
    label.textContent = playing ? "Music on" : "Music off";
  };
  musicBtn.addEventListener("click", () => {
    if (audio.paused) audio.play().then(() => set(true)).catch(() => set(false));
    else { audio.pause(); set(false); }
  });
  audio.addEventListener("pause", () => set(false));
  musicBtn.hidden = false;
}

/* ============ Scroll reveal ============ */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));
