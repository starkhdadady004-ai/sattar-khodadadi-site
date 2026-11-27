// برای اضافه‌کردن آهنگ، فایل MP3 را در assets/audio بگذارید و یک مورد به tracks اضافه کنید.
const SITE_CONTENT = {
  tracks: [
    // نمونه: { title: "نام آهنگ", file: "assets/audio/song.mp3" }
  ],
  images: [
    // نمونه: { title: "عنوان عکس", file: "assets/images/photo.jpg" }
  ],
  videos: [
    // نمونه: { title: "عنوان ویدئو", file: "assets/video/clip.mp4" }
  ],
  links: [
    // نمونه: { title: "اینستاگرام", url: "https://instagram.com/yourpage" }
  ]
};

function addCard(container, html) {
  const node = document.createElement("div");
  node.className = "media-card";
  node.innerHTML = html;
  container.appendChild(node);
}
function renderList(id, items, renderer, emptyText) {
  const root = document.getElementById(id);
  root.innerHTML = "";
  if (!items.length) {
    root.innerHTML = `<p class="empty">${emptyText}</p>`;
    return;
  }
  items.forEach(item => addCard(root, renderer(item)));
}
renderList("track-list", SITE_CONTENT.tracks, item =>
  `<h3>${item.title}</h3><audio controls preload="none" src="${item.file}"></audio><a class="download" href="${item.file}" download>دانلود آهنگ</a>`,
  "هنوز آهنگی اضافه نشده است."
);
renderList("image-list", SITE_CONTENT.images, item =>
  `<h3>${item.title}</h3><img loading="lazy" src="${item.file}" alt="${item.title}">`,
  "هنوز تصویری اضافه نشده است."
);
renderList("video-list", SITE_CONTENT.videos, item =>
  `<h3>${item.title}</h3><video controls preload="metadata" src="${item.file}"></video>`,
  "هنوز ویدئویی اضافه نشده است."
);
const social = document.getElementById("social-links");
social.innerHTML = "";
if (SITE_CONTENT.links.length) {
  SITE_CONTENT.links.forEach(item => {
    const a = document.createElement("a");
    a.href = item.url; a.textContent = item.title; a.target = "_blank"; a.rel = "noopener noreferrer";
    social.appendChild(a);
  });
} else {
  social.innerHTML = '<p class="empty">راه‌های ارتباطی به‌زودی اضافه می‌شوند.</p>';
}
document.getElementById("year").textContent = new Date().getFullYear();
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => {
  nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", nav.classList.contains("open") ? "true" : "false");
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
