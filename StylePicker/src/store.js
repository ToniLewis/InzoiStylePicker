const KEY="zoiWardrobe.v2";
export function load(){
  try{return JSON.parse(localStorage.getItem(KEY))||{items:[],corrections:{}};}
  catch(e){console.error("Store load failed",e);return {items:[],corrections:{}};}
}
export function save(state){localStorage.setItem(KEY,JSON.stringify(state));}
export function toCsv(items){
  const esc=v=>`"${String(v).replace(/"/g,'""')}"`;
  const head="id,name,slot,colors,pattern,gender,occasions,styles";
  return [head,...items.map(i=>[i.id,i.name,i.slot,i.colors.join("|"),i.pattern,i.gender,i.occasions.join("|"),i.styles.join("|")].map(esc).join(","))].join("\n");
}
export function validateImport(d){
  if(!d||!Array.isArray(d.items)) throw new Error("Import needs an 'items' array.");
  d.items.forEach((it,n)=>{
    for(const f of ["name","slot","colors","pattern","gender","occasions","styles"])
      if(!(f in it)) throw new Error(`Item ${n} is missing '${f}'.`);
  });
  return {items:d.items,corrections:d.corrections||{}};
}
