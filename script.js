/*
  راهنمای افزودن محتوا:
  آهنگ: { title: "نام آهنگ", file: "assets/audio/song.mp3", description: "توضیح کوتاه" }
  عکس: { src: "assets/images/photo.jpg", caption: "عنوان عکس" }
  ویدئو: { src: "assets/video/clip.mp4", caption: "عنوان ویدئو" }
  لینک ارتباطی: { label: "اینستاگرام", url: "https://..." }
*/
const SITE_CONTENT = {
  tracks: [
    // نمونه: { title: "نام آهنگ", file: "assets/audio/song.mp3", description: "موسیقی بختیاری" },
  ],
  photos: [
    // نمونه: { src: "assets/images/photo-1.jpg", caption: "تصویر هنری" },
  ],
  videos: [
    // نمونه: { src: "assets/video/clip-1.mp4", caption: "اجرای زنده" },
  ],
  contacts: [
    // نمونه: { label: "اینستاگرام", url: "https://instagram.com/your-account" },
    // نمونه: { label: "تلگرام", url: "https://t.me/your-account" },
    // نمونه: { label: "تماس", url: "tel:+989..." },
  ]
};

const $ = (selector) => document.querySelector(selector);

function renderTracks() {
  const target = $("#trackList");
  if (!target) return;
  if (!SITE_CONTENT.tracks.length) {
    target.innerHTML = '<div class="empty-state">به‌زودی آهنگ‌های ستار خدادادی در این بخش قرار می‌گیرند.</div>';
    return;
  }
  target.innerHTML = SITE_CONTENT.tracks.map((track, index) => `
    <article class="track">
      <span class="track-number">${String(index + 1).padStart(2, "0")}</span>
      <div><h3>${escapeHTML(track.title)}</h3><p>${escapeHTML(track.description || "موسیقی بختیاری")}</p>
      <audio controls preload="none"><source src="${safeURL(track.file)}" type="audio/mpeg">مرورگر شما از پخش صوت پشتیبانی نمی‌کند.</audio></div>
      <a class="download-link" href="${safeURL(track.file)}" download>دانلود آهنگ</a>
    </article>`).join("");
}

function renderPhotos() {
  const target = $("#photoGallery");
  if (!target) return;
  target.innerHTML = SITE_CONTENT.photos.length
    ? SITE_CONTENT.photos.map(photo => `<figure class="gallery-card"><img loading="lazy" src="${safeURL(photo.src)}" alt="${escapeHTML(photo.caption || "تصویر ستار خدادادی")}"><figcaption><p>${escapeHTML(photo.caption || "")}</p></figcaption></figure>`).join("")
    : '<div class="empty-state gallery-empty">تصاویر گالری پس از بارگذاری در این بخش نمایش داده می‌شوند.</div>';
}

function renderVideos() {
  const target = $("#videoGallery");
  if (!target) return;
  target.innerHTML = SITE_CONTENT.videos.length
    ? SITE_CONTENT.videos.map(video => `<div class="video-card"><video controls preload="metadata"><source src="${safeURL(video.src)}" type="video/mp4">مرورگر شما از پخش ویدئو پشتیبانی نمی‌کند.</video><p>${escapeHTML(video.caption || "ویدئو")}</p></div>`).join("")
    : '<div class="empty-state gallery-empty">ویدئوها پس از بارگذاری در این بخش نمایش داده می‌شوند.</div>';
}

function renderContacts() {
  const target = $("#contactLinks");
  if (!target) return;
  target.innerHTML = SITE_CONTENT.contacts.length
    ? SITE_CONTENT.contacts.map(item => `<a class="contact-link" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.label)}</a>`).join("")
    : '<p class="empty-state">نشانی شبکه‌های اجتماعی و راه‌های تماس پس از ثبت لینک‌های واقعی نمایش داده می‌شوند.</p>';
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function safeURL(value) {
  const url = String(value || "");
  if (/^(https?:\/\/|assets\/|tel:|mailto:)/i.test(url)) return escapeHTML(url);
  return "#";
}

const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "بستن فهرست" : "باز کردن فهرست");
  });
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

renderTracks();
renderPhotos();
renderVideos();
renderContacts();
