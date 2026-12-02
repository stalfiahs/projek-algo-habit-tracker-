const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const fmt=k=>{const[y,m,d]=k.split('-');return+d+' '+BLN[m-1].slice(0,3)+' '+y};

let S={habits:[],logs:{},notes:[]};
try{const r=localStorage.getItem('habit-tracker-v1');if(r){S=Object.assign(S,JSON.parse(r))}else{S.habits=['Minum air 8 gelas','Olahraga','Bangun pagi'].map(n=>({id:uid(),name:n}))}}catch(e){}
const save=()=>{try{localStorage.setItem('habit-tracker-v1',JSON.stringify(S))}catch(e){}};

const today=()=>key(new Date());
const done=(id,k)=>!!(S.logs[id]&&S.logs[id][k]);
function toggle(id,k){const L=S.logs[id]=S.logs[id]||{};if(L[k])delete L[k];else L[k]=1;save();render()}
function streak(id){const d=new Date();if(!done(id,key(d)))d.setDate(d.getDate()-1);let n=0;while(done(id,key(d))){n++;d.setDate(d.getDate()-1)}return n}
function addHabit(name){name=name.trim();if(!name)return;S.habits.push({id:uid(),name});save();render()}

let cal=new Date(),calH='all',per='w';
cal.setDate(1);

function renderDash(){
  const t=today(),n=S.habits.length,c=S.habits.filter(h=>done(h.id,t)).length;
  const best=Math.max(0,...S.habits.map(h=>streak(h.id)));
  $('#heroStreak').textContent=best+' hari';
  $('#heroToday').textContent=n?'Hari ini selesai '+c+' dari '+n+' kebiasaan':'Belum ada kebiasaan';
  $('#heroBar').style.width=(n?c/n*100:0)+'%';
  $('#list').innerHTML=n?S.habits.map(h=>{const d=done(h.id,t),s=streak(h.id);
    return '<div class="row'+(d?' is-done':'')+'"><button class="chk'+(d?' done':'')+'" data-t="'+h.id+'" aria-label="Tandai '+esc(h.name)+'" aria-pressed="'+d+'">✓</button><span class="nm">'+esc(h.name)+'</span><span class="streak">🔥 '+s+' hari</span></div>'}).join(''):'<div class="empty">Belum ada kebiasaan. Tambahkan yang pertama di bawah.</div>';
  if(calH!=='all'&&!S.habits.some(h=>h.id===calH))calH='all';
  $('#calHabit').innerHTML='<option value="all">Semua kebiasaan</option>'+S.habits.map(h=>'<option value="'+h.id+'"'+(h.id===calH?' selected':'')+'>'+esc(h.name)+'</option>').join('');
  const y=cal.getFullYear(),m=cal.getMonth(),days=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;
  $('#calTitle').textContent=BLN[m]+' '+y;
  let h=['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(x=>'<div class="hd">'+x+'</div>').join('')+'<div></div>'.repeat(off);
  for(let d=1;d<=days;d++){
    const k=key(new Date(y,m,d));let cls='';
    if(calH==='all'){const x=S.habits.filter(q=>done(q.id,k)).length;cls=!x?'':(x===n?' full':' part')}
    else cls=done(calH,k)?' full':'';
    h+='<button class="day'+cls+(k===t?' today':'')+(k>t?' fut':'')+'" data-k="'+k+'">'+d+'</button>';
  }
  $('#cal').innerHTML=h;
}

function periodDays(){
  const out=[],now=new Date();
  if(per==='w'){for(let i=6;i>=0;i--){const d=new Date();d.setDate(now.getDate()-i);out.push(d)}}
  else{for(let d=1;d<=now.getDate();d++)out.push(new Date(now.getFullYear(),now.getMonth(),d))}
  return out;
}
function renderStats(){
  const ds=periodDays(),ks=ds.map(key),n=S.habits.length,label=per==='w'?'minggu':'bulan';
  $('#pw').className=per==='w'?'on':'';$('#pm').className=per==='m'?'on':'';
  const total=ks.length*n,got=S.habits.reduce((a,h)=>a+ks.filter(k=>done(h.id,k)).length,0);
  $('#stSum').textContent=n?'Keseluruhan kamu berhasil '+(total?Math.round(got/total*100):0)+'% '+label+' ini ('+got+' dari '+total+' centang).':'Belum ada kebiasaan untuk dihitung.';
  $('#cols').innerHTML=ds.map((d,i)=>{const x=n?S.habits.filter(h=>done(h.id,ks[i])).length:0;
    return '<div class="col" title="'+fmt(ks[i])+': '+x+' selesai"><b style="height:'+(n?x/n*100:0)+'%"></b><em>'+(per==='w'?HARI[d.getDay()].slice(0,3):d.getDate())+'</em></div>'}).join('');
  $('#stats').innerHTML=n?S.habits.map(h=>{const c=ks.filter(k=>done(h.id,k)).length,p=Math.round(c/ks.length*100);
    return '<div class="st"><strong>'+esc(h.name)+'</strong><div class="bar"><span style="width:'+p+'%"></span></div><p>Kamu berhasil '+p+'% menjalankan kebiasaan '+esc(h.name)+' '+label+' ini ('+c+' dari '+ks.length+' hari).</p></div>'}).join(''):'<div class="empty">Belum ada data.</div>';
}

function renderManage(){
  $('#manage').innerHTML=S.habits.length?S.habits.map(h=>'<div class="mrow" data-id="'+h.id+'"><input type="text" value="'+esc(h.name)+'" maxlength="60" aria-label="Nama kebiasaan"><button data-a="save">Simpan</button><button class="warn" data-a="del">Hapus</button></div>').join(''):'<div class="empty">Belum ada kebiasaan.</div>';
}
function renderNotes(){
  const L=[...S.notes].reverse();
  $('#notes').innerHTML=L.length?L.map(x=>'<div class="note"><small><span>'+fmt(x.d)+'</span><button class="warn" data-n="'+x.id+'">Hapus</button></small><p>'+esc(x.t)+'</p></div>').join(''):'<div class="empty">Belum ada catatan.</div>';
}
function render(){renderDash();renderStats();renderManage();renderNotes()}

$('#list').onclick=e=>{const b=e.target.closest('[data-t]');if(b)toggle(b.dataset.t,today())};
$('#cal').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&calH!=='all'&&b.dataset.k<=today())toggle(calH,b.dataset.k)};
$('#calHabit').onchange=e=>{calH=e.target.value;renderDash()};
$('#prev').onclick=()=>{cal.setMonth(cal.getMonth()-1);renderDash()};
$('#next').onclick=()=>{cal.setMonth(cal.getMonth()+1);renderDash()};
$('#pw').onclick=()=>{per='w';renderStats()};
$('#pm').onclick=()=>{per='m';renderStats()};
[['#addDash'],['#addSet']].forEach(([s])=>{$(s).onsubmit=e=>{e.preventDefault();const i=$(s+' input');addHabit(i.value);i.value=''}});
$('#manage').onclick=e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const row=b.closest('.mrow'),id=row.dataset.id;
  if(b.dataset.a==='save'){const v=row.querySelector('input').value.trim();if(v){S.habits.find(h=>h.id===id).name=v;save();render()}}
  else if(b.dataset.armed){S.habits=S.habits.filter(h=>h.id!==id);delete S.logs[id];save();render()}
  else{b.dataset.armed=1;b.textContent='Yakin hapus?';setTimeout(()=>{b.textContent='Hapus';delete b.dataset.armed},3000)}
};
$('#noteForm').onsubmit=e=>{e.preventDefault();const v=$('#noteText').value.trim();if(!v)return;S.notes.push({id:uid(),d:today(),t:v});$('#noteText').value='';save();renderNotes()};
$('#notes').onclick=e=>{const b=e.target.closest('[data-n]');if(b){S.notes=S.notes.filter(x=>x.id!==b.dataset.n);save();renderNotes()}};

const VIEWS=['dashboard','statistik','pengaturan','catatan'];
function show(){
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'dashboard';
  VIEWS.forEach(n=>{$('#'+n).classList.toggle('on',n===v)});
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));
  window.scrollTo(0,0);
}
addEventListener('hashchange',show);
const now=new Date();
$('#tgl').textContent=HARI[now.getDay()]+', '+now.getDate()+' '+BLN[now.getMonth()]+' '+now.getFullYear();
render();show();