async function loadSiteContent() {
  const response = await fetch("/api/media");
  if (!response.ok) throw new Error("media api unavailable");
  const data = await response.json();
  return data.items || [];
}
function addCard(container, html) {
  const node = document.createElement("div");
  node.className = "media-card";
  node.innerHTML = html;
  container.appendChild(node);
}
function renderList(id, type, items, renderer, emptyText) {
  const root = document.getElementById(id);
  root.replaceChildren();
  const filtered = items.filter(item => item.type === type);
  if (!filtered.length) {
    const p=document.createElement("p");p.className="empty";p.textContent=emptyText;root.append(p);return;
  }
  filtered.forEach(item => addCard(root, renderer(item)));
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
async function renderMedia() {
  const items = await loadSiteContent();
  renderList("track-list","audio",items,item =>
    `<h3>${escapeHtml(item.title)}</h3><audio controls preload="none" src="${item.url}"></audio><a class="download" href="${item.url}" download>دانلود آهنگ</a>`,
    "هنوز آهنگی اضافه نشده است."
  );
  renderList("image-list","images",items,item =>
    `<h3>${escapeHtml(item.title)}</h3><img loading="lazy" src="${item.url}" alt="${escapeHtml(item.title)}">`,
    "هنوز تصویری اضافه نشده است."
  );
  renderList("video-list","video",items,item =>
    `<h3>${escapeHtml(item.title)}</h3><video controls preload="metadata" src="${item.url}"></video>`,
    "هنوز ویدئویی اضافه نشده است."
  );
}
document.getElementById("year").textContent = new Date().getFullYear();
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle.addEventListener("click", () => {
  nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", nav.classList.contains("open") ? "true" : "false");
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
renderMedia().catch(() => {
  document.querySelectorAll(".media-grid").forEach(root => {
    const p=document.createElement("p");p.className="empty";p.textContent="سرویس رسانه موقتاً در دسترس نیست.";root.replaceChildren(p);
  });
});
