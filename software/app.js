if(/[?&]embed/.test(location.search))document.documentElement.classList.add('embed');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const COL=['#0f9d7a','#2563eb','#e8590c','#7c3aed','#d6336c','#0891b2','#ca8a04','#475569'];
const av=(n,i)=>`<span class="av" style="background:${COL[i%COL.length]}">${esc(n.split(' ').map(w=>w[0]).join('').slice(0,2))}</span>`;
function shell(o){document.body.insertAdjacentHTML('afterbegin',`<div class="rib"><span>Concept UI by Shubham Kumar Chandrabansi · all names and numbers are sample data</span><a href="../../index.html#work">Back to portfolio</a></div>`);
 $('#side').innerHTML=`<div class="brand"><i>${o.glyph}</i>${o.name}</div>`+o.nav.map((n,i)=>`<a href="#" class="${i==0?'on':''}">${n[0]}${n[1]?`<b>${n[1]}</b>`:''}</a>`).join('')+`<div class="me">${av('Sam Rivera',3)}<span>Sam Rivera<br>Owner</span></div>`;}
function demoMarks(me){
 const M=['Calls','CRM','Scheduling','Automation','Billing','Reports','AI agents','Client portal'];
 document.body.insertAdjacentHTML('beforeend',`<div class="wm" aria-hidden="true"><span>Preview module</span></div>
 <aside class="mod" id="mod"><button class="x" type="button" aria-label="Hide note">×</button><div class="t"><i></i>Preview module · demo data</div>
 <p>You're looking at one module. The full platform links it with the rest, built around how your business runs.</p>
 <div class="stack">${M.map(m=>`<span class="${m===me?'on':''}">${m}</span>`).join('')}</div>
 <a href="../../index.html#contact" target="_top">Ask about the full build →</a></aside>`);
 document.querySelector('#mod .x').addEventListener('click',()=>document.getElementById('mod').remove());}
