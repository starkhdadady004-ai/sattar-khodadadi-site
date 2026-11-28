const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64 = value => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/") + "===".slice((value.length+3)%4)), c => c.charCodeAt(0));
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}
async function validSession(request, secret) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i,"");
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = await sign(parts[0], secret);
  if (expected !== parts[1]) return false;
  try { return JSON.parse(new TextDecoder().decode(unb64(parts[0]))).exp > Date.now(); } catch { return false; }
}
const allowed = {
  audio: ["audio/mpeg","audio/mp3","audio/wav","audio/x-wav","audio/mp4","audio/aac","audio/ogg"],
  images: ["image/jpeg","image/png","image/webp","image/gif"],
  video: ["video/mp4","video/webm","video/quicktime"]
};
function safeName(name) {
  const ext = (name.match(/\.[a-z0-9]{1,8}$/i) || [""])[0].toLowerCase();
  return crypto.randomUUID() + ext;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
      if (!env.MEDIA_BUCKET) return json({error:"فضای ذخیره‌سازی هنوز در Cloudflare متصل نشده است."},503);
      if (url.pathname === "/api/media" && request.method === "GET") {
        const listed = await env.MEDIA_BUCKET.list({limit:1000});
        const items = listed.objects.map(o => ({
          key:o.key, title:o.customMetadata?.title || o.key.split("/").pop(),
          type:o.customMetadata?.type || o.key.split("/")[0],
          contentType:o.httpMetadata?.contentType || "application/octet-stream",
          uploadedAt:o.uploaded?.toISOString?.() || null,
          url:"/media/" + o.key
        }));
        return json({items});
      }
      if (url.pathname.startsWith("/media/") && request.method === "GET") {
        const key = decodeURIComponent(url.pathname.slice(7));
        const object = await env.MEDIA_BUCKET.get(key);
        if (!object) return new Response("Not found",{status:404});
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set("etag", object.httpEtag);
        headers.set("cache-control","public, max-age=3600");
        return new Response(object.body,{headers});
      }
      if (url.pathname === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_PASSWORD) return json({error:"رمز مدیریت هنوز در تنظیمات Cloudflare ثبت نشده است."},503);
        const body = await request.json().catch(()=>({}));
        if (typeof body.password !== "string" || body.password !== env.ADMIN_PASSWORD) return json({error:"رمز عبور نادرست است."},401);
        const payload = b64(enc.encode(JSON.stringify({exp:Date.now()+8*60*60*1000})));
        return json({token:payload+"."+await sign(payload,env.ADMIN_PASSWORD)});
      }
      if (url.pathname.startsWith("/api/admin/")) {
        if (!env.ADMIN_PASSWORD) return json({error:"رمز مدیریت تنظیم نشده است."},503);
        if (!await validSession(request,env.ADMIN_PASSWORD)) return json({error:"نشست معتبر نیست؛ دوباره وارد شوید."},401);
        if (url.pathname === "/api/admin/upload" && request.method === "POST") {
          const form = await request.formData();
          const file = form.get("file");
          const type = String(form.get("type") || "");
          const title = String(form.get("title") || "").trim().slice(0,120);
          if (!(file instanceof File) || !title || !allowed[type]?.includes(file.type)) return json({error:"عنوان، نوع فایل یا قالب فایل معتبر نیست."},400);
          if (file.size > 100*1024*1024) return json({error:"حجم فایل نباید بیشتر از ۱۰۰ مگابایت باشد."},413);
          const key = type + "/" + safeName(file.name);
          await env.MEDIA_BUCKET.put(key,file.stream(),{
            httpMetadata:{contentType:file.type},
            customMetadata:{title,type}
          });
          return json({ok:true,key});
        }
        if (url.pathname === "/api/admin/delete" && request.method === "POST") {
          const body = await request.json().catch(()=>({}));
          if (typeof body.key !== "string" || !/^(audio|images|video)\/[a-f0-9-]+\.[a-z0-9]{1,8}$/i.test(body.key)) return json({error:"شناسه فایل معتبر نیست."},400);
          await env.MEDIA_BUCKET.delete(body.key);
          return json({ok:true});
        }
      }
      return json({error:"مسیر درخواست پیدا نشد."},404);
    }
    return env.ASSETS.fetch(request);
  }
};