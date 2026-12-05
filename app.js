const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='gradepro-data-v1';
let data=JSON.parse(localStorage.getItem(KEY)||'{"subjects":[],"grades":[]}');
const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));render();};
const average=arr=>arr.length?arr.reduce((a,b)=>a+Number(b.value),0)/arr.length:0;
const fmt=n=>n.toFixed(2).replace(/\.?0+$/,'');
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2100)}
function showPage(id){$$('.page').forEach(p=>p.classList.toggle('active',p.id===id));$$('.navbtn').forEach(b=>b.classList.toggle('active',b.dataset.page===id));window.scrollTo({top:0,behavior:'smooth'});render()}
$$('.navbtn').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$('[data-go]').forEach(b=>b.onclick=()=>showPage(b.dataset.go));
function openModal(){if(!data.subjects.length){showPage('subjects');toast('Сначала добавь предмет');return}$('#gradeSubject').innerHTML=data.subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');$('#gradeDate').value=new Date().toISOString().slice(0,10);$('#gradeModal').classList.remove('hidden')}
function closeModal(){$('#gradeModal').classList.add('hidden')}
$('#fab').onclick=$('#quickAdd').onclick=openModal;$$('[data-close]').forEach(b=>b.onclick=closeModal);
$('#gradeForm').onsubmit=e=>{e.preventDefault();data.grades.unshift({id:crypto.randomUUID(),subject:$('#gradeSubject').value,value:Number($('#gradeValue').value),type:$('#gradeType').value,date:$('#gradeDate').value,note:$('#gradeNote').value.trim()});$('#gradeNote').value='';closeModal();save();toast('Оценка сохранена')};
$('#subjectForm').onsubmit=e=>{e.preventDefault();const name=$('#subjectName').value.trim();if(!name)return;if(data.subjects.some(s=>s.name.toLowerCase()===name.toLowerCase()))return toast('Такой предмет уже есть');data.subjects.push({id:crypto.randomUUID(),name});$('#subjectName').value='';save();toast('Предмет добавлен')};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function subjectName(id){return data.subjects.find(s=>s.id===id)?.name||'Удалённый предмет'}
function gradeHTML(g){return `<div class="entry"><div class="grade-badge">${g.value}</div><div class="entry-main"><b>${esc(subjectName(g.subject))}</b><small>${esc(g.type)} · ${g.date}${g.note?' · '+esc(g.note):''}</small></div><button class="delete" data-delete-grade="${g.id}" aria-label="Удалить">×</button></div>`}
function render(){
 const avg=average(data.grades);$('#avg').textContent=data.grades.length?fmt(avg):'—';$('#count').textContent=data.grades.length;$('#subjectCount').textContent=data.subjects.length;$('#statsAvg').textContent=data.grades.length?fmt(avg):'—';$('#statsLabel').textContent=`На основе ${data.grades.length} оценок`;
 $('#recent').className='list'+(data.grades.length?'':' empty');$('#recent').innerHTML=data.grades.length?data.grades.slice(0,4).map(gradeHTML).join(''):'Пока оценок нет. Добавь первую.';
 $('#filterSubject').innerHTML='<option value="">Все предметы</option>'+data.subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
 $('#gradeSubject').innerHTML=data.subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
 const filtered=data.grades.filter(g=>(!$('#filterSubject').value||g.subject===$('#filterSubject').value)&&(!$('#filterType').value||g.type===$('#filterType').value));
 $('#gradeList').className='list'+(filtered.length?'':' empty');$('#gradeList').innerHTML=filtered.length?filtered.map(gradeHTML).join(''):'Здесь пока нет оценок по выбранным фильтрам.';
 $('#subjectList').className='subject-list'+(data.subjects.length?'':' empty');$('#subjectList').innerHTML=data.subjects.length?data.subjects.map(s=>{let gs=data.grades.filter(g=>g.subject===s.id);return `<div class="subject-card"><div><b>${esc(s.name)}</b><br><small>${gs.length} оценок · средний ${gs.length?fmt(average(gs)):'—'}</small></div><button class="delete" data-delete-subject="${s.id}">×</button></div>`}).join(''):'Добавь первый предмет.';
 const dist=[1,2,3,4,5,6,7,8,9,10];$('#distribution').innerHTML=dist.map(n=>{let c=data.grades.filter(g=>g.value===n).length,p=data.grades.length?c/data.grades.length*100:0;return `<div class="bar-row"><b>${n}</b><div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div><span>${c}</span></div>`}).join('');
 $('#subjectStats').className='list'+(data.subjects.length?'':' empty');$('#subjectStats').innerHTML=data.subjects.length?data.subjects.map(s=>{let gs=data.grades.filter(g=>g.subject===s.id);return `<div class="entry"><div class="entry-main"><b>${esc(s.name)}</b><small>${gs.length} оценок</small></div><strong>${gs.length?fmt(average(gs)):'—'}</strong></div>`}).join(''):'Пока нет данных.';
}
document.addEventListener('click',e=>{let g=e.target.closest('[data-delete-grade]');if(g&&confirm('Удалить эту оценку?')){data.grades=data.grades.filter(x=>x.id!==g.dataset.deleteGrade);save();toast('Оценка удалена')}let s=e.target.closest('[data-delete-subject]');if(s&&confirm('Удалить предмет и все его оценки?')){data.subjects=data.subjects.filter(x=>x.id!==s.dataset.deleteSubject);data.grades=data.grades.filter(x=>x.subject!==s.dataset.deleteSubject);save();toast('Предмет удалён')}});
$('#filterSubject').onchange=render;$('#filterType').onchange=render;
$('#calcGoal').onclick=()=>{let c=Number($('#goalCurrent').value),n=Number($('#goalCount').value),t=Number($('#goalTarget').value);if(!$('#goalCurrent').value||!$('#goalCount').value||!$('#goalTarget').value||n<=0)return $('#goalResult').textContent='Заполни все поля корректно.';let x=t*(n+1)-c*n;$('#goalResult').textContent=x<=1?'Цель уже достижима с оценкой 1.':x>10?'За одну оценку достичь цели невозможно.':`Нужно получить минимум ${fmt(x)}.`};
let deferredPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').classList.remove('hidden')});$('#installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null}else toast('Открой меню браузера и выбери «Установить приложение»')};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();