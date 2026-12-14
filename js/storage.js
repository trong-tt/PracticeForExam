// All records are scoped to student ID. Transactions serialize concurrent writes.
const Store = (()=>{
 let db;
 const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 async function open(){if(db)return db;let r=indexedDB.open('PracticeGrade3V4',1);r.onupgradeneeded=()=>r.result.createObjectStore('profiles',{keyPath:'id'});db=await req(r);return db}
 async function read(id){let d=await open();return (await req(d.transaction('profiles').objectStore('profiles').get(id)))||{id,sessions:[],stats:{}}}
 function apply(p,x){let old=p.sessions.find(y=>y.id===x.id); // retained sessions can be edited; expired ones cannot reappear
 if(!old && x.answers.length && !x.imported)throw Error('Phiên luyện đã hết hạn; hãy bắt đầu lượt mới.');
 function adjust(a,delta){let v=p.stats[a.id]??={subject:x.subject,right:0,wrong:0,manual:0,last:a};v[a.ok===true?'right':a.ok===false?'wrong':'manual']+=delta;if(delta>0&&(!v.last||a.time>=v.last.time))v.last=a;else if(delta>0&&v.last.time===a.time)v.last=a;}
 if(old)old.answers.forEach(a=>adjust(a,-1));x.answers.forEach(a=>adjust(a,1));p.sessions=p.sessions.filter(y=>y.id!==x.id);p.sessions.push(x);p.sessions.sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id));let n=0;p.sessions=p.sessions.slice().reverse().filter(y=>y.subject!==x.subject||++n<=5).reverse();return p;
 }
 async function change(id,fn){let d=await open();return new Promise((resolve,reject)=>{let t=d.transaction('profiles','readwrite'),s=t.objectStore('profiles'),r=s.get(id),p;r.onsuccess=()=>{try{p=fn(r.result||{id,sessions:[],stats:{}});s.put(p)}catch(e){t.abort();reject(e)}};t.oncomplete=()=>resolve(p);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Giao dịch bị hủy'))})}
 return {read,save:(id,x)=>change(id,p=>apply(p,structuredClone(x))),restore:(id,p)=>change(id,()=>p)};
})();
