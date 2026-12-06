import {suggestStyles} from "./suggest.js";
import {scoreCombo} from "./combo.js";
import {load,save,toCsv,validateImport} from "./store.js";
import {log} from "./log.js";
const $=id=>document.getElementById(id);
let rules,state=load(),selected=new Set(),suggested=[],occ=new Set();

async function init(){
  const res=await fetch("data/rules.json"); if(!res.ok) throw new Error("rules.json failed: "+res.status);
  rules=await res.json(); $("ver").textContent="rules v"+rules.version;
  fill("slot",rules.slots); fill("pat",Object.keys(rules.patterns)); fill("gen",rules.genderReads);
  rules.occasions.forEach(o=>$("occ").append(chip(o,()=>occ.has(o),()=>toggle(occ,o))));
  ["c1","c2","c3","use2","use3","pat"].forEach(i=>$(i).addEventListener("change",refreshSuggestions));
  $("save").onclick=saveItem; $("clear").onclick=()=>{$("name").value="";$("gid").value="";refreshSuggestions();};
  $("exp").onclick=()=>download("wardrobe_tags.json",JSON.stringify(state,null,2),"application/json");
  $("expc").onclick=()=>download("wardrobe_tags.csv",toCsv(state.items),"text/csv");
  $("imp").onchange=importFile; $("test").onclick=runCombo;
  refreshSuggestions(); renderTable(); log("info","App ready");
}
const fill=(id,arr)=>arr.forEach(v=>$(id).add(new Option(v)));
const toggle=(set,v)=>set.has(v)?set.delete(v):set.add(v);
function chip(text,isOn,onClick){
  const c=document.createElement("span"); c.className="chip"+(isOn()?" on":""); c.textContent=text;
  c.onclick=()=>{onClick();c.classList.toggle("on",isOn());}; return c;
}
const colors=()=>[$("c1").value,...($("use2").checked?[$("c2").value]:[]),...($("use3").checked?[$("c3").value]:[])];
function refreshSuggestions(){
  try{
    const r=suggestStyles(colors(),$("pat").value,rules,state.corrections);
    suggested=r.ranked; selected=new Set(r.ranked.slice(0,rules.scoring.preselect));
    $("why").textContent="Colors read as: "+r.notes.join(", "); renderChips();
  }catch(e){log("error","Suggest failed: "+e.message);}
}
function renderChips(){
  const box=$("sug"); box.innerHTML="";
  rules.styles.forEach(s=>box.append(chip(s+(suggested.includes(s)?" *":""),()=>selected.has(s),()=>toggle(selected,s))));
}
function saveItem(){
  const cs=colors(), r=suggestStyles(cs,$("pat").value,rules,state.corrections);
  const item={name:$("name").value||"Untitled",id:$("gid").value,slot:$("slot").value,colors:cs,colorFamilies:r.families,
    pattern:$("pat").value,gender:$("gen").value,occasions:[...occ],styles:[...selected]};
  suggested.forEach(s=>{if(!selected.has(s)) state.corrections[s]=(state.corrections[s]||0)-1;});
  [...selected].forEach(s=>{if(!suggested.includes(s)) state.corrections[s]=(state.corrections[s]||0)+1;});
  state.items.push(item); save(state); renderTable(); log("info","Saved item",{name:item.name});
}
function renderTable(){
  const t=$("tbl"); t.innerHTML="<tr><th>Item</th><th>Colors</th><th>Pattern</th><th>Styles</th><th>Gender</th><th></th></tr>";
  state.items.forEach((it,i)=>{
    const r=t.insertRow();
    r.innerHTML=`<td></td><td>${it.colors.map(c=>`<span class="sw" style="background:${c}"></span>`).join(" ")}</td><td></td><td></td><td></td><td><button class="alt">x</button></td>`;
    r.cells[0].textContent=`${it.name} ${it.id?"("+it.id+")":""}`; r.cells[2].textContent=it.pattern;
    r.cells[3].textContent=it.styles.join(", "); r.cells[4].textContent=it.gender;
    r.querySelector("button").onclick=()=>{state.items.splice(i,1);save(state);renderTable();};
  });
  for(const k of ["a","b"]){$(k).innerHTML="";state.items.forEach((it,i)=>$(k).add(new Option(it.name,i)));}
  $("log").textContent=Object.keys(state.corrections).length?JSON.stringify(state.corrections):"No corrections yet.";
}
function runCombo(){
  const A=state.items[$("a").value],B=state.items[$("b").value]; if(!A||!B) return;
  const r=scoreCombo(A,B,rules);
  $("combo").textContent=`Score ${r.total}. Shared styles: ${r.sharedStyles.join(", ")||"none"}. Parts: ${JSON.stringify(r.parts)}`;
}
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();}
async function importFile(e){
  try{state=validateImport(JSON.parse(await e.target.files[0].text()));save(state);renderTable();log("info","Imported",{items:state.items.length});}
  catch(err){log("error","Import failed: "+err.message);}
}
init().catch(e=>log("error","Init failed: "+e.message));
