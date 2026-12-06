import {colorBucket,hueName} from "./color.js";
export function suggestStyles(colors,pattern,rules,corrections={}){
  const sc={},notes=[],fams=colors.map(c=>colorBucket(c,rules.bucketThresholds));
  colors.forEach((c,i)=>{
    const fam=fams[i]; notes.push(`${hueName(c,rules.hueNames)} (${fam})`);
    const w=i===0?rules.scoring.primaryColorWeight:1;
    for(const [k,v] of Object.entries(rules.buckets[fam]||{})) sc[k]=(sc[k]||0)+v*w;
  });
  for(const [k,v] of Object.entries(rules.patterns[pattern]||{})) sc[k]=(sc[k]||0)+v;
  for(const rule of rules.combos) if(rule.if.every(f=>fams.includes(f)))
    for(const [k,v] of Object.entries(rule.add)) sc[k]=(sc[k]||0)+v;
  for(const k in sc) sc[k]+=(corrections[k]||0)*rules.scoring.correctionWeight;
  const ranked=Object.entries(sc).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  return {ranked:ranked.slice(0,rules.scoring.topSuggestions),families:fams,notes};
}
