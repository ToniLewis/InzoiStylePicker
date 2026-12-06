export function hexToHsl(hex){
  if(!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new Error("Bad hex color: "+hex);
  const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
  let h=0,s=0;
  if(d){
    s=d/(1-Math.abs(2*l-1));
    if(mx===r)h=((g-b)/d)%6; else if(mx===g)h=(b-r)/d+2; else h=(r-g)/d+4;
    h*=60; if(h<0)h+=360;
  }
  return {h,s:s*100,l:l*100};
}
const inR=(v,lo,hi)=>(lo===undefined||v>=lo)&&(hi===undefined||v<=hi);
export function colorBucket(hex,T){
  const {h,s,l}=hexToHsl(hex);
  if(l<T.blackMaxL) return "black";
  if(l>T.whiteMinL&&s<T.whiteMaxS) return "white";
  if(s<T.grayMaxS) return "gray";
  const c=T.cream; if(inR(h,c.hMin,c.hMax)&&inR(s,c.sMin,c.sMax)&&l>c.lMin) return "cream";
  const p=T.pastel; if(inR(s,p.sMin,p.sMax)&&inR(l,p.lMin,p.lMax)) return "pastel";
  const b=T.bright; if(s>b.sMin&&inR(l,b.lMin,b.lMax)) return "bright";
  const j=T.jewel; if(s>j.sMin&&inR(l,j.lMin,j.lMax)) return "jewel";
  const e=T.earth; if(inR(h,e.hMin,e.hMax)&&inR(s,e.sMin,e.sMax)&&inR(l,e.lMin,e.lMax)) return "earth";
  return "muted";
}
export function hueName(hex,names){
  const {h,s,l}=hexToHsl(hex);
  if(s<12) return l<30?"black":l>85?"white":"gray";
  return names.find(n=>h<n.max).name;
}
