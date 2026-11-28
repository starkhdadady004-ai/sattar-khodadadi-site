const $ = id => document.getElementById(id);
let token = "";
const statusBox = $("admin-status");
function message(text, bad=false){ if(statusBox){statusBox.textContent=text;statusBox.className=bad?"error":"success";} }
async function api(path, options={}) {
  const response=await fetch(path,{...options,headers:{...(options.headers||{}),...(token?{Authorization:"Bearer "+token}:{})}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error || "خطا در ارتباط با سرور");
  return data;
}
function setTypeAccept(){
 const type=$("media-type").value;
 $("media-file").accept=type==="audio"?"audio/*":type==="images"?"image/*":"video/*";
}
$("media-type").addEventListener("change",setTypeAccept);
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();
 try{
  const result=await api("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:$("password").value})});
  token=result.token;$("login-box").hidden=true;$("dashboard").hidden=false;
  $("password").value="";message("با موفقیت وارد شدید.");await loadItems();
 }catch(err){$("password").value="";alert(err.message);}
});
async function loadItems(){
 try{
  const {items}=await api("/api/media");
  const root=$("managed-list");root.replaceChildren();
  if(!items.length){root.textContent="هنوز محتوایی منتشر نشده است.";return;}
  for(const item of items){
   const row=document.createElement("div");row.className="managed-item";
   const label=document.createElement("span");label.textContent=item.title+" ("+item.type+")";
   const del=document.createElement("button");del.type="button";del.textContent="حذف";
   del.addEventListener("click",async()=>{
    if(!confirm("این فایل از سایت حذف شود؟"))return;
    try{await api("/api/admin/delete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:item.key})});await loadItems();message("فایل حذف شد.");}catch(err){message(err.message,true);}
   });
   row.append(label,del);root.append(row);
  }
 }catch(err){message(err.message,true);}
}
$("upload-form").addEventListener("submit",async e=>{
 e.preventDefault();const file=$("media-file").files[0];if(!file)return;
 const data=new FormData();data.append("title",$("media-title").value);data.append("type",$("media-type").value);data.append("file",file);
 const button=e.currentTarget.querySelector("button");button.disabled=true;button.textContent="در حال آپلود...";
 try{await api("/api/admin/upload",{method:"POST",body:data});$("upload-form").reset();setTypeAccept();message("آپلود با موفقیت انجام شد و محتوا منتشر شد.");await loadItems();}
 catch(err){message(err.message,true);}
 finally{button.disabled=false;button.textContent="آپلود و انتشار در سایت";}
});
$("logout").addEventListener("click",()=>{token="";$("dashboard").hidden=true;$("login-box").hidden=false;message("");});
setTypeAccept();