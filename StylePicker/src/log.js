const lines=[];
export function log(level,msg,data){
  const t=new Date().toLocaleTimeString();
  lines.push(`${t} [${level}] ${msg}${data?" "+JSON.stringify(data):""}`);
  const el=document.getElementById("debug"); if(el) el.textContent=lines.slice(-60).join("\n");
  (console[level]||console.log)(msg,data);
}
window.addEventListener("error",e=>log("error",e.message));
window.addEventListener("unhandledrejection",e=>log("error","Promise: "+e.reason));
