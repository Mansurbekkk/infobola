// InfoBola prototipi mantiqi
{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const st={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let xp=st.get('ib-xp',0),name=st.get('ib-name','Sardor');
/* Telegram Mini App: ichida ochilsa ismni Telegram profilidan olamiz va ekranni yoyamiz */
const TG=window.Telegram&&window.Telegram.WebApp;
if(TG&&TG.initData){try{TG.ready();TG.expand();const u=TG.initDataUnsafe&&TG.initDataUnsafe.user;if(u&&u.first_name&&!st.get('ib-name',null)){name=String(u.first_name).slice(0,30)}}catch(e){}}const got=new Set(st.get('ib-ev',[])),done=new Set(st.get('ib-done',[]));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
function award(key,n,why){if(key&&got.has(key))return;if(key){got.add(key);st.set('ib-ev',[...got])}xp+=n;st.set('ib-xp',xp);toast(`+${n} XP · ${why}`);hud()}
function hud(){const lv=Math.floor(xp/100)+1,p=xp%100;$('#hxp').textContent=xp+' XP';$('#hlv').textContent=lv+'-daraja';$('#hst').textContent='🔥 '+(done.size>=5?5:4)+' kun';
 $('#sxp').textContent=xp;$('#slv').textContent=lv+'-daraja';$('#snext').textContent=100-p;$('#sbar').style.width=p+'%';$('#pbar').style.width=p+'%';$('#plv').textContent=lv+'-daraja';
 $('#hello').textContent='Salom, '+name+'!';$('#pname').textContent=name;badges();board()}
function mark(s){done.add(s);st.set('ib-done',[...done]);document.querySelectorAll('#steps button').forEach(b=>b.classList.toggle('done',done.has(b.dataset.s)));if(done.size===5)award('topic',15,'Mavzu yakunlandi')}
const views=['kirish','oquvchi','mavzu','profil','oqituvchi','fikr'];
function route(){if(typeof renderReq==='function'){renderReq();checkMe()}const v=views.includes(location.hash.slice(1))?location.hash.slice(1):'kirish';views.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));window.scrollTo(0,0)}
addEventListener('hashchange',route);
/* kirish */
document.querySelectorAll('.role').forEach(b=>b.onclick=()=>{document.querySelectorAll('.role').forEach(x=>x.classList.toggle('on',x===b));$('#stForm').hidden=b.dataset.role!=='st';$('#teForm').hidden=b.dataset.role!=='te'});
$('#joinF').onsubmit=e=>{e.preventDefault();const c=$('#jcode').value.trim().toUpperCase(),n=$('#jname').value.trim(),f=$('#jfb');f.className='fb show';
 if(c.length!==6){f.innerHTML='Sinf kodi 6 ta belgidan iborat boʻlishi kerak. Prototip uchun: <b>BOLA5A</b>';return}
 if(!n){f.textContent='Ismingizni yozing.';return}
 if(c!=='BOLA5A'){f.textContent='Bunday sinf topilmadi. Kodni oʻqituvchingizdan qayta soʻrang.';return}
 name=n;st.set('ib-name',name);hud();
 const reqsS=st.get('ib-reqs',[]),d=new Date(),id=Date.now();
 reqsS.push({id,name:n,time:'bugun, '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),status:'pending'});
 st.set('ib-reqs',reqsS);st.set('ib-me',id);checkMe()};
/* oʻquvchi soʻrovi holatini kuzatish */
function checkMe(){const id=st.get('ib-me',null);if(id==null)return;const r=st.get('ib-reqs',[]).find(x=>x.id===id),f=$('#jfb');if(!r)return;
 $('#stForm').hidden=false;document.querySelectorAll('.role').forEach(x=>x.classList.toggle('on',x.dataset.role==='st'));f.className='fb show';
 if(r.status==='pending')f.innerHTML='⏳ <b>Soʻrov yuborildi.</b> Oʻqituvchi tasdiqlashini kuting — tasdiqlangach, bu sahifa oʻzi yangilanadi.<span class="hint">Holat: tasdiqlash kutilmoqda</span>';
 else if(r.status==='approved'){f.innerHTML='✅ <b>Tasdiqlandi!</b> Siz 5-A sinfiga qoʻshildingiz.<br><a class="btn sm" href="#oquvchi" style="margin-top:8px">Kabinetga oʻtish</a>';if(!checkMe.done){checkMe.done=true;toast('Oʻqituvchi soʻrovingizni tasdiqladi!')}}
 else f.innerHTML='❌ Oʻqituvchi soʻrovni rad etdi. Sinf kodini tekshirib, qayta yuboring.'}
/* oquvchi: reyting */
function board(){const rows=D.board.map(r=>[r[0],r[1]]).concat([[name+' (siz)',xp]]).sort((a,b)=>b[1]-a[1]);
 $('#lb').innerHTML='<tr><th>#</th><th>Oʻquvchi</th><th class="num">XP</th></tr>'+rows.map((r,i)=>`<tr${r[0].includes('(siz)')?' style="background:color-mix(in srgb,var(--yel) 30%,transparent)"':''}><td>${i+1}</td><td>${esc(r[0])}</td><td class="num">${r[1]}</td></tr>`).join('')}
function badges(){const b=[['7','7 kunlik seriya',false],['100','Birinchi 100%',got.has('quiz100')],['▶','Video koʻrildi',got.has('video')],['🛡','Parol ustasi',got.has('sort')],['★','2-daraja',xp>=100]];
 $('#bdg').innerHTML=b.map(([i,t,g])=>`<div class="badge${g?' got':''}"><i>${i}</i>${esc(t)}</div>`).join('')}
/* steps */
function step(s){document.querySelectorAll('.sv').forEach(x=>x.style.display=x.id==='s-'+s?'block':'none');document.querySelectorAll('#steps button').forEach(b=>b.classList.toggle('on',b.dataset.s===s))}
$('#steps').onclick=e=>{const b=e.target.closest('button');if(b)step(b.dataset.s)};
$('#vid').addEventListener('ended',()=>{award('video',10,'Video oxirigacha koʻrildi');mark('video')});
$('#vdone').onclick=()=>{mark('video');step('xulosa')};
$('#sum').innerHTML=D.summary.map(t=>`<li>${esc(t)}</li>`).join('');
$('#tq').innerHTML=D.tutor.map((t,i)=>`<button class="btn ghost sm" data-t="${i}">${esc(t[0])}</button>`).join('');
const aiHist=[];
function addMsg(cls,t){const d=document.createElement('div');d.className='msg '+cls;d.textContent=t;$('#chat').appendChild(d);d.scrollIntoView({block:'nearest'});return d}
$('#tq').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=D.tutor[b.dataset.t];addMsg('me',t[0]);addMsg('ai',t[1]);aiHist.push({role:'user',content:t[0]},{role:'assistant',content:t[1]})};
$('#aiform').onsubmit=async e=>{e.preventDefault();const q=$('#aiq').value.trim();if(!q)return;
 $('#aiq').value='';addMsg('me',q);aiHist.push({role:'user',content:q});
 const w=addMsg('ai wait','Bola oʻylayapti…');$('#aisend').disabled=true;
 try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:aiHist.slice(-10)})});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.reply)throw new Error((j.error||'javob yoʻq')+' [HTTP '+r.status+']');
  w.textContent=j.reply;w.classList.remove('wait');aiHist.push({role:'assistant',content:j.reply});award('ai1',5,'AI-yordamchiga birinchi savol')}
 catch(err){aiHist.pop();w.classList.remove('wait');w.textContent='Hozir AI-yordamchiga ulanib boʻlmadi. Tayyor savollardan foydalaning. (Sabab: '+err.message+')'}
 finally{$('#aisend').disabled=false;$('#aiq').focus()}};
$('#xdone').onclick=()=>{mark('xulosa');step('topshiriq')};
/* saralash */
let sel=null,sortFirst=null;
function init1(){$('#pool').innerHTML=shuffle(D.sort.map((_,i)=>i)).map(i=>`<button class="chip" draggable="true" data-i="${i}">${esc(D.sort[i][0])}</button>`).join('');$('#zones').innerHTML=D.zones.map(z=>`<div class="zone" tabindex="0" data-z="${esc(z)}"><b>${z==='Kuchli'?'💪 Kuchli':'⚠ Kuchsiz'}</b></div>`).join('');$('#f1').className='fb';sel=null}
function place(ch,z){ch.classList.remove('sel','good','bad');z.appendChild(ch);sel=null}
document.addEventListener('click',e=>{const ch=e.target.closest('#s-topshiriq .chip');if(ch){if(sel&&sel!==ch&&sel.parentElement!==ch.parentElement){place(sel,ch.parentElement);return}if(sel===ch){ch.classList.remove('sel');sel=null}else{sel&&sel.classList.remove('sel');sel=ch;ch.classList.add('sel')}return}const z=e.target.closest('#s-topshiriq .zone, #pool');if(z&&sel)place(sel,z)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('zone')&&sel)place(sel,e.target)});
document.addEventListener('dragstart',e=>{const ch=e.target.closest('#s-topshiriq .chip');if(ch){sel=ch;e.dataTransfer.setData('text/plain',ch.dataset.i)}});
document.addEventListener('dragover',e=>{const z=e.target.closest('#s-topshiriq .zone, #pool');if(z){e.preventDefault();z.classList.add('over')}});
document.addEventListener('dragleave',e=>{const z=e.target.closest('#s-topshiriq .zone, #pool');z&&z.classList.remove('over')});
document.addEventListener('drop',e=>{const z=e.target.closest('#s-topshiriq .zone, #pool');if(z&&sel){e.preventDefault();z.classList.remove('over');place(sel,z)}});
$('#c1').onclick=()=>{const chips=[...document.querySelectorAll('#zones .chip')],f=$('#f1');f.className='fb show';
 if(chips.length<D.sort.length){f.textContent='Avval barcha parollarni guruhlarga joylashtiring.';return}
 let ok=0,bad=null;chips.forEach(ch=>{const g=D.sort[ch.dataset.i][1]===ch.parentElement.dataset.z;ch.classList.toggle('good',g);ch.classList.toggle('bad',!g);if(g)ok++;else bad=bad||ch});
 if(sortFirst===null)sortFirst=ok;
 if(ok===D.sort.length){f.innerHTML='<b>Ajoyib!</b> Hammasi toʻgʻri.';award('sort',20,'Topshiriq bajarildi');chk2()}
 else{const it=D.sort[bad.dataset.i];f.innerHTML=`<b>${ok} ta toʻgʻri.</b> Qizil hoshiyali parollarni boshqa guruhga koʻchiring.<span class="hint">Maslahat: «${esc(it[0])}» — ${esc(it[1]==='Kuchsiz'?'bu parolni begona oson taxmin qila oladimi? Unda ism, oddiy raqam yoki soʻz bormi?':'uzunligi, harf, raqam va belgilar aralashganiga qarang.')}</span>`}};
$('#r1').onclick=init1;
/* juftini top */
let mSel=null,mOk=0;
function init2(){$('#mL').innerHTML=D.match.map((m,i)=>`<button data-i="${i}">${esc(m[0])}</button>`).join('');$('#mR').innerHTML=shuffle(D.match.map((_,i)=>i)).map(i=>`<button data-i="${i}">${esc(D.match[i][1])}</button>`).join('')}
$('#mL').onclick=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('ok'))return;document.querySelectorAll('#mL button').forEach(x=>x.classList.remove('sel'));mSel=b;b.classList.add('sel')};
$('#mR').onclick=e=>{const b=e.target.closest('button');if(!b||!mSel||b.classList.contains('ok'))return;const f=$('#f2');f.className='fb show';
 if(b.dataset.i===mSel.dataset.i){b.classList.add('ok');mSel.classList.add('ok');mSel.classList.remove('sel');mSel=null;mOk++;f.textContent=mOk===D.match.length?'Barcha juftlar topildi!':'Toʻgʻri!';if(mOk===D.match.length){award('match',10,'Juftlar topildi');chk2()}}
 else{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),600);f.textContent='Bu juft emas — yana urinib koʻring.'}};
function chk2(){if(got.has('sort')&&got.has('match'))mark('topshiriq')}
/* quiz */
let qi=0,firstOk=0,tried=false;
function showQ(){const q=D.tests[qi];tried=false;$('#f3').className='fb';$('#nx').hidden=true;$('#qbar').style.width=(qi/D.tests.length*100)+'%';
 $('#qbox').innerHTML=`<div class="note">${qi+1} / ${D.tests.length}</div><p class="q">${esc(q.q)}</p><div class="opts">${q.o.map((o,k)=>`<button class="opt" data-k="${k}">${'ABCD'[k]}) ${esc(o)}</button>`).join('')}</div>`}
$('#qbox').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const q=D.tests[qi],k=+b.dataset.k,f=$('#f3');f.className='fb show';
 if(k===q.a){if(!tried){firstOk++;award(null,5,'Toʻgʻri javob')}else award(null,2,'Toʻgʻri javob (2-urinish)');b.classList.add('good');document.querySelectorAll('#qbox .opt').forEach(x=>x.disabled=true);f.innerHTML='<b>Toʻgʻri!</b>';$('#nx').hidden=false;$('#nx').textContent=qi<D.tests.length-1?'Keyingi savol':'Natija'}
 else{tried=true;b.classList.add('bad');b.disabled=true;f.innerHTML=`<b>Hali emas.</b><span class="hint">${esc(q.h||'Video va xulosani eslang.')} Qayta urinib koʻring.</span>`}};
$('#nx').onclick=()=>{qi++;if(qi<D.tests.length)showQ();else{$('#qbar').style.width='100%';if(firstOk===D.tests.length)got.add('quiz100');mark('quiz');$('#qbox').innerHTML=`<p class="q">Quiz yakunlandi: birinchi urinishda ${firstOk} / ${D.tests.length} toʻgʻri.</p><button class="btn ora" id="toGame">Omad charxiga!</button>`;$('#nx').hidden=true;$('#f3').className='fb';$('#toGame').onclick=()=>step('oyin')}};
/* omad charxi */
const sect=[5,10,15,5,10,15];const cols=['#5b3fbf','#ff8a3d','#1f8a52','#7b5ce0','#ffd166','#d63c3c'];let rot=0,spinning=false,gcur=null;
(function draw(){let h='';sect.forEach((v,i)=>{const a0=(i*60-90)*Math.PI/180,a1=((i+1)*60-90)*Math.PI/180,am=((i+.5)*60-90)*Math.PI/180;
 h+=`<path d="M0 0 L${95*Math.cos(a0)} ${95*Math.sin(a0)} A95 95 0 0 1 ${95*Math.cos(a1)} ${95*Math.sin(a1)} Z" fill="${cols[i]}"/><text x="${60*Math.cos(am)}" y="${60*Math.sin(am)+6}" text-anchor="middle" font-family="Baloo 2,Nunito,sans-serif" font-weight="800" font-size="18" fill="${i===4?'#231e3c':'#fff'}">${v} XP</text>`});
 $('#wh').innerHTML=h+'<circle r="14" fill="#fff" stroke="#231e3c" stroke-width="3"/>'})();
$('#spin').onclick=()=>{if(spinning)return;spinning=true;$('#f4').className='fb';$('#gq').innerHTML='';const k=Math.floor(Math.random()*6);
 rot+=360*4+(360-(k*60+30))-(rot%360);const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#wh').style.transform=`rotate(${rot}deg)`;
 setTimeout(()=>{spinning=false;const q=D.tests[Math.floor(Math.random()*D.tests.length)];gcur={q,v:sect[k]};
  $('#gq').innerHTML=`<p class="q">${sect[k]} XP uchun savol: ${esc(q.q)}</p><div class="opts">${q.o.map((o,j)=>`<button class="opt" data-k="${j}">${'ABCD'[j]}) ${esc(o)}</button>`).join('')}</div>`},reduce?50:2700)};
$('#gq').onclick=e=>{const b=e.target.closest('.opt');if(!b||!gcur||b.disabled)return;const ok=+b.dataset.k===gcur.q.a,f=$('#f4');f.className='fb show';document.querySelectorAll('#gq .opt').forEach(x=>{x.disabled=true;if(+x.dataset.k===gcur.q.a)x.classList.add('good')});
 if(ok){award(null,gcur.v,'Oʻyinda gʻalaba');f.innerHTML='<b>Gʻalaba!</b> Yana aylantirishingiz mumkin.';mark('oyin')}else{b.classList.add('bad');f.innerHTML='<b>Bu safar omad kelmadi.</b> Toʻgʻri javob yashil bilan belgilandi — yana aylantiring!'}gcur=null};
/* oqituvchi */
let reqs=D.reqs.map((r,i)=>({id:'s'+i,name:r[0],time:r[1],status:'pending',sample:true}));
function allReqs(){return st.get('ib-reqs',[]).filter(r=>r.status==='pending').reverse().concat(reqs.filter(r=>r.status==='pending'))}
function renderReq(){const list=allReqs();const approved=st.get('ib-reqs',[]).filter(r=>r.status==='approved').length+reqs.filter(r=>r.status==='approved').length;$('#tcount').textContent=26+approved;
 $('#req').innerHTML=list.length?'<tr><th>Oʻquvchi</th><th>Soʻrov vaqti</th><th></th></tr>'+list.map(r=>`<tr${r.sample?'':' style="background:color-mix(in srgb,var(--yel) 30%,transparent)"'}><td>${esc(r.name)}${r.sample?'':' <b style="color:var(--ora)">· yangi</b>'}</td><td>${esc(r.time)}</td><td class="num"><button class="btn sm" data-a="${esc(r.id)}">Tasdiqlash</button> <button class="btn ghost sm" data-r="${esc(r.id)}">Rad etish</button></td></tr>`).join(''):'<tr><td>Yangi soʻrovlar yoʻq.</td></tr>'}
function setStatus(id,status){const sv=st.get('ib-reqs',[]);const r=sv.find(x=>String(x.id)===id);if(r){r.status=status;st.set('ib-reqs',sv)}else{const q=reqs.find(x=>x.id===id);if(q)q.status=status}}
$('#req').onclick=e=>{const a=e.target.closest('[data-a]'),r=e.target.closest('[data-r]');if(a){setStatus(a.dataset.a,'approved');toast('Oʻquvchi sinfga qoʻshildi')}else if(r){setStatus(r.dataset.r,'rejected');toast('Soʻrov rad etildi')}else return;renderReq()};
/* boshqa oynada oʻzgarish boʻlsa — darhol yangilash */
addEventListener('storage',e=>{if(e.key==='ib-reqs'){renderReq();checkMe()}});
setInterval(()=>{renderReq();checkMe()},2500);
$('#rep').innerHTML='<tr><th>Mavzu</th><th>Oʻzlashtirish</th><th class="num">%</th></tr>'+D.rep.map(r=>`<tr><td>${esc(r[0])}</td><td><div class="mini"><i style="width:${r[1]}%;background:${r[1]<60?'var(--bad)':r[1]<75?'var(--ora)':'var(--ok)'}"></i></div></td><td class="num">${r[1]}%</td></tr>`).join('');
$('#aigen').onclick=()=>{$('#aiout').innerHTML='<div class="note">Qoralama (tahrirlash mumkin):</div>'+D.ai.map((q,i)=>`<div class="card" style="margin-top:8px;box-shadow:none;border:2px solid var(--line)"><b>${i+1}. ${esc(q[0])}</b><div class="note">Toʻgʻri javob: ${esc(q[1])}</div></div>`).join('')+'<button class="btn sm" style="margin-top:10px" id="pub">Nashr qilish</button>';$('#pub').onclick=()=>toast('Test sinfga yuborildi')};
/* fikr-mulohaza */
$('#fbQ').innerHTML=D.survey.map((q,i)=>`<div class="lk"><div>${i+1}. ${esc(q)}</div><div class="sc" role="radiogroup" aria-label="${i+1}-savol bahosi">${[1,2,3,4,5].map(v=>`<label><input type="radio" name="q${i}" value="${v}"><span>${v}</span></label>`).join('')}</div></div>`).join('');
const enc=t=>encodeURIComponent(String(t).trim()),dec=t=>{try{return decodeURIComponent(t)}catch(e){return t}};
function parseCode(line){const p=line.trim().split(';');if(p[0]!=='IBFIKR1'||p.length<7)return null;const sc=p[3].split(',').map(Number);if(sc.length!==D.survey.length||sc.some(v=>!(v>=1&&v<=5)))return null;return{name:dec(p[1])||'Anonim',role:dec(p[2]),sc,a:[dec(p[4]),dec(p[5]),dec(p[6])],code:line.trim()}}
$('#fbF').onsubmit=e=>{e.preventDefault();const sc=D.survey.map((_,i)=>{const r=document.querySelector(`input[name="q${i}"]:checked`);return r?+r.value:0});const m=$('#fbMsg');
 const miss=sc.map((v,i)=>v?0:i+1).filter(Boolean);if(miss.length){m.className='fb show';m.textContent='Quyidagi savollarga baho bering: '+miss.join(', ');return}
 m.className='fb';const code=['IBFIKR1',enc($('#fbName').value),enc($('#fbRole').value),sc.join(','),enc($('#fbA1').value),enc($('#fbA2').value),enc($('#fbA3').value)].join(';');
 $('#fbCode').textContent=code;$('#fbOut').hidden=false;
 const base=location.href.split('#')[0];$('#fbTg').href='https://t.me/share/url?url='+encodeURIComponent(base)+'&text='+encodeURIComponent('InfoBola fikr-mulohaza:\n'+code);
 const list=st.get('ib-fb',[]);if(!list.includes(code)){list.push(code);st.set('ib-fb',list)}renderFb();$('#fbOut').scrollIntoView({block:'nearest'})};
$('#fbCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('#fbCode').textContent);toast('Nusxalandi')}catch(e){toast('Kodni belgilab, qoʻlda nusxalang')}};
$('#fbAdd').onclick=()=>{const lines=$('#fbIn').value.split(/\n+/).map(x=>x.trim()).filter(Boolean),m=$('#fbInMsg');m.className='fb show';let ok=0,bad=0;const list=st.get('ib-fb',[]);
 lines.forEach(l=>{const i=l.indexOf('IBFIKR1');if(i<0)return;const c=l.slice(i).split(/\s/)[0];if(parseCode(c)){if(!list.includes(c))list.push(c);ok++}else bad++});st.set('ib-fb',list);m.textContent=`Qoʻshildi: ${ok}`+(bad?`, oʻqib boʻlmadi: ${bad}`:'');$('#fbIn').value='';renderFb()};
$('#fbClr').onclick=()=>{st.set('ib-fb',[]);renderFb();toast('Javoblar oʻchirildi')};
function fbStats(){const rs=st.get('ib-fb',[]).map(parseCode).filter(Boolean);const avg=D.survey.map((_,i)=>rs.length?rs.reduce((a,r)=>a+r.sc[i],0)/rs.length:0);return{rs,avg,all:rs.length?avg.reduce((a,b)=>a+b,0)/avg.length:0}}
const f1=x=>x.toFixed(1).replace('.',',');
function renderFb(){const {rs,avg,all}=fbStats();if(!rs.length){$('#fbRes').innerHTML='<p class="note">Hali javoblar yoʻq.</p>';return}
 $('#fbRes').innerHTML=`<p><b>Javoblar soni: ${rs.length}</b> · umumiy oʻrtacha baho: <b>${f1(all)} / 5</b></p><table><tr><th>Fikr</th>${rs.map((r,i)=>`<th class="num">${esc(r.name)}</th>`).join('')}<th class="num">Oʻrtacha</th></tr>${D.survey.map((q,i)=>`<tr><td>${i+1}. ${esc(q)}</td>${rs.map(r=>`<td class="num">${r.sc[i]}</td>`).join('')}<td class="num"><b>${f1(avg[i])}</b></td></tr>`).join('')}</table>`+
 rs.map(r=>`<div class="card" style="box-shadow:none;border:2px solid var(--line);margin-top:10px"><b>${esc(r.name)}</b> <span class="note">(${esc(r.role)})</span><div><b>Yoqdi:</b> ${esc(r.a[0]||'—')}</div><div><b>Kamchilik:</b> ${esc(r.a[1]||'—')}</div><div><b>Taklif:</b> ${esc(r.a[2]||'—')}</div></div>`).join('')}
$('#fbSum').onclick=async()=>{const {rs,avg,all}=fbStats();if(!rs.length){toast('Avval javoblarni qoʻshing');return}
 const t='InfoBola test sinovi natijalari\nJavoblar soni: '+rs.length+'; umumiy oʻrtacha: '+f1(all)+'/5\n'+D.survey.map((q,i)=>`${i+1}. ${q} — ${rs.map(r=>r.sc[i]).join(', ')} (oʻrtacha ${f1(avg[i])})`).join('\n')+'\n\n'+rs.map(r=>`${r.name} (${r.role})\nYoqdi: ${r.a[0]||'—'}\nKamchilik: ${r.a[1]||'—'}\nTaklif: ${r.a[2]||'—'}`).join('\n\n');
 try{await navigator.clipboard.writeText(t);toast('Natija nusxalandi')}catch(e){$('#fbIn').value=t;toast('Natija maydonga chiqarildi — qoʻlda nusxalang')}};
window.IB={D};
init1();init2();showQ();renderReq();checkMe();renderFb();hud();step('video');route();
}
