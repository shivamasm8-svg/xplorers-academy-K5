/* Xplorers LMS sync core: record-level diff + op merge. Shared by the browser (sync.js) and the school server (server/server.js). */
(function(root){
const COLS=['users','classes','assignments','attempts','messages','customQuizzes'];
const J=x=>JSON.stringify(x);
const clone=x=>x==null?x:JSON.parse(J(x));
const primArr=a=>Array.isArray(a)&&a.every(v=>v===null||typeof v!=='object');

// Diff two documents into a list of ops. Field-level patches; arrays of primitives (e.g. class.studentIds) become add/remove so concurrent joins merge.
function diff(a,b){
  const ops=[];a=a||{};b=b||{};
  COLS.forEach(c=>{
    const A=new Map((a[c]||[]).map(r=>[r.id,r])),B=new Map((b[c]||[]).map(r=>[r.id,r]));
    B.forEach((r,id)=>{const o=A.get(id);
      if(!o){ops.push({op:'put',c,rec:clone(r)});return}
      if(J(o)===J(r))return;
      const set={},arr={};let n=0;
      new Set([...Object.keys(o),...Object.keys(r)]).forEach(k=>{
        if(k==='id'||J(o[k])===J(r[k]))return;
        if(primArr(o[k])&&primArr(r[k])){const add=r[k].filter(v=>!o[k].includes(v)),rem=o[k].filter(v=>!r[k].includes(v));arr[k]={add,rem};n++}
        else{set[k]=r[k]===undefined?null:clone(r[k]);n++}
      });
      if(n)ops.push({op:'patch',c,id,set,arr});
    });
    A.forEach((r,id)=>{if(!B.has(id))ops.push({op:'del',c,id})});
  });
  const pa=a.paperScores||{},pb=b.paperScores||{};
  new Set([...Object.keys(pa),...Object.keys(pb)]).forEach(k=>{if(pa[k]!==pb[k])ops.push({op:'map',c:'paperScores',k,v:pb[k]==null?null:pb[k]})});
  return ops;
}

// Apply ops to a document in place (last-write-wins per field, set-merge for primitive arrays). Returns the doc.
function apply(doc,ops){
  (ops||[]).forEach(o=>{
    if(o.op==='init'){if(!doc||!doc.users||!doc.users.length){doc=clone(o.doc)}return}
    if(!doc)return;
    if(o.op==='map'){doc.paperScores=doc.paperScores||{};if(o.v==null)delete doc.paperScores[o.k];else doc.paperScores[o.k]=o.v;return}
    if(!COLS.includes(o.c))return;
    const L=doc[o.c]=doc[o.c]||[];
    if(o.op==='put'){const i=L.findIndex(r=>r.id===o.rec.id);if(i<0)L.push(clone(o.rec));else L[i]=clone(o.rec);return}
    const i=L.findIndex(r=>r.id===o.id);if(i<0)return;
    if(o.op==='del'){L.splice(i,1);return}
    if(o.op==='patch'){const r=L[i];
      Object.keys(o.set||{}).forEach(k=>{if(o.set[k]===null)delete r[k];else r[k]=clone(o.set[k])});
      Object.keys(o.arr||{}).forEach(k=>{const cur=Array.isArray(r[k])?r[k]:[];const x=o.arr[k];r[k]=cur.filter(v=>!x.rem.includes(v)).concat(x.add.filter(v=>!cur.includes(v)))});
    }
  });
  return doc;
}

const api={COLS,diff,apply,clone};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.XPSyncCore=api;
})(this);
