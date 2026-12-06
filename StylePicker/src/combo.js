const NEUTRAL=["black","white","gray","cream"];
export function scoreCombo(A,B,rules){
  const W=rules.scoring.combo,parts={};
  const shared=A.styles.filter(s=>B.styles.includes(s));
  parts.sharedStyle=shared.length*W.sharedStyle;
  parts.sameColorFamily=A.colorFamilies[0]===B.colorFamilies[0]?W.sameColorFamily:0;
  parts.neutralAnchor=(NEUTRAL.includes(A.colorFamilies[0])||NEUTRAL.includes(B.colorFamilies[0]))?W.neutralAnchor:0;
  parts.genderCompatible=(A.gender===B.gender||A.gender==="unisex"||B.gender==="unisex")?W.genderCompatible:0;
  const occ=A.occasions.filter(o=>B.occasions.includes(o));
  parts.sharedOccasion=occ.length*W.sharedOccasion;
  const total=Object.values(parts).reduce((a,b)=>a+b,0);
  return {total,parts,sharedStyles:shared,sharedOccasions:occ};
}
