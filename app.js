const KEY="athlete-reset-v1";
const initial={exercises:[{id:"bench-press",name:"Bench Press",mode:"Gym",muscle:"Chest",sets:3,reps:12,rest:90}],plans:[],history:[],weight:null,weightHistory:[],streak:0};
let data=load();data.weightHistory=data.weightHistory||[];let selectedMode="Gym",installPrompt=null,activeExercises=[],restInterval=null,restRemaining=0,restPaused=false;
function load(){try{return {...initial,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(initial)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function render(){
 $("#exerciseCount").textContent=data.exercises.length;
 $("#totalCount").textContent=data.history.length;
 $("#weekCount").innerHTML=data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length+' <small>/ 3</small>';
 $("#weekProgress").style.width=Math.min(100,data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length/3*100)+"%";
 $("#weightValue").innerHTML=(data.weight??"—")+' <small>kg</small>';
 $("#streakValue").textContent=data.streak||0;
 const muscle=$("#muscleFilter").value;
 const list=data.exercises.filter(x=>x.mode===selectedMode&&(muscle==="all"||x.muscle===muscle));
 $("#exerciseList").innerHTML=list.length?list.map(x=>`<article class="exercise-item"><div class="exercise-icon">${x.mode==="Gym"?"🏋️":"🤸"}</div><div class="exercise-info"><b>${esc(x.name)}</b><small>${esc(x.muscle)} · ${x.mode} · راحة ${x.rest||90} ثانية</small></div><span class="exercise-meta">${x.sets} × ${x.reps}</span><div class="item-actions"><button class="mini-btn" data-start="${x.id}">ابدأ</button><button class="mini-btn" data-delete="${x.id}">×</button></div></article>`).join(""):'<div class="empty-state"><span>🔎</span><b>مفيش تمارين في القسم ده لسه</b><p>اضغط «تمرين جديد» عشان تضيف أول تمرين.</p></div>';
 $("#planList").innerHTML=data.plans.map(p=>`<article class="exercise-item"><div class="exercise-icon">📋</div><div class="exercise-info"><b>${esc(p.name)}</b><small>${p.mode} · ${p.exerciseIds.length} تمارين</small></div><button class="mini-btn" data-plan="${p.id}">ابدأ الجدول</button></article>`).join("");
 $("#historyList").innerHTML=data.history.length?data.history.slice().reverse().map(h=>'<article class="exercise-item history-entry"><div class="exercise-icon">✓</div><div class="exercise-info"><b>'+esc(h.title)+'</b><small>'+new Date(h.date).toLocaleString("ar-EG")+'</small>'+((h.details||[]).map(ex=>'<small class="history-detail">'+esc(ex.name)+': '+(ex.sets||[]).map(s=>(s.weight||0)+'kg × '+(s.reps||0)).join(' / ')+'</small>').join(''))+'</div><span class="exercise-meta">'+h.count+' تمارين</span></article>').join(""):'<div class="empty-state"><span>📈</span><b>سجل رحلتك هيظهر هنا</b><p>بعد ما تكمل أول حصة تدريبية، هتلاقي تفاصيلها هنا.</p></div>';
 renderProgress();
}
function renderProgress(){
 const weightItems=(data.weightHistory||[]).slice(-8);
 $("#weightChart").innerHTML=weightItems.length?renderBars(weightItems.map(x=>({label:new Date(x.date).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}),value:Number(x.weight),unit:"kg"}))):'<p class="empty-hint">سجّل وزنك من زر «تحديث الوزن» لعرض الرسم البياني.</p>';
 const select=$("#progressExercise"),previous=select.value;
 select.innerHTML=data.exercises.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("");
 if(previous&&data.exercises.some(x=>x.id===previous))select.value=previous;
 const ex=data.exercises.find(x=>x.id===select.value);
 if(!ex){$("#strengthSummary").innerHTML='<p class="empty-hint">أضف تمرينًا لبدء متابعة القوة.</p>';$("#strengthChart").innerHTML="";return}
 const sessions=data.history.map(h=>({date:h.date,sets:(h.details||[]).filter(d=>d.id===ex.id||d.name===ex.name).flatMap(d=>d.sets||[])})).filter(x=>x.sets.length);
 const points=sessions.map(s=>({label:new Date(s.date).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}),value:Math.max(...s.sets.map(z=>Number(z.weight)||0)),unit:"kg"})).slice(-8);
 const best=points.length?Math.max(...points.map(x=>x.value)):0;
 $("#strengthSummary").innerHTML='<div class="strength-stat"><span>أفضل وزن مسجل</span><strong>'+(best?best+" kg":"—")+'</strong><small>'+sessions.length+' حصص مسجلة لهذا التمرين</small></div>';
 $("#strengthChart").innerHTML=points.length?renderBars(points):'<p class="empty-hint">سجّل حصة لهذا التمرين مع إدخال الأوزان حتى يظهر تطور القوة.</p>';
}
function renderBars(points){
 const max=Math.max(1,...points.map(p=>p.value));
 return '<div class="bar-chart">'+points.map(p=>'<div class="bar-column"><strong>'+p.value+' '+p.unit+'</strong><div class="bar-track"><i style="height:'+Math.max(5,p.value/max*100)+'%"></i></div><small>'+p.label+'</small></div>').join('')+'</div>';
}
function openSession(title,exercises){
 if(!exercises.length)return toast("الجدول ده مفيهوش تمارين");
 activeExercises=exercises;
 $("#sessionTitle").textContent=title;
 $("#restTimer").hidden=true;
 $("#sessionExercises").innerHTML=exercises.map((x,i)=>`<div class="session-row"><b>${esc(x.name)} · ${x.sets} مجموعات</b><div class="set-list">${Array.from({length:x.sets},(_,j)=>`<div class="set-line"><span>Set ${j+1}</span><label>الوزن kg<input type="number" min="0" step=".5" name="weight-${i}-${j}" placeholder="0"></label><label>التكرارات<input type="number" min="0" name="reps-${i}-${j}" value="${x.reps}"></label><button type="button" class="mini-btn rest-btn" data-rest="${x.rest||90}">راحة ${x.rest||90}s</button></div>`).join("")}</div></div>`).join("");
 $("#workoutForm").dataset.ids=exercises.map(x=>x.id).join(",");
 $("#workoutDialog").showModal()
}
function updateRestDisplay(){
 $("#restValue").textContent=restRemaining+"s";
 $("#pauseRest").textContent=restPaused?"استكمال":"إيقاف مؤقت";
}
function finishRestTimer(){
 clearInterval(restInterval);restInterval=null;restRemaining=0;restPaused=false;
 $("#restValue").textContent="انتهت الراحة";
 $("#pauseRest").disabled=true;$("#pauseRest").textContent="انتهت";
 if(navigator.vibrate)navigator.vibrate([250,120,250]);
 try{const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){const ctx=new Ctx();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=880;gain.gain.value=.12;osc.start();osc.stop(ctx.currentTime+.35);osc.onended=()=>ctx.close()}}catch(e){}
 toast("انتهت الراحة! يلا على المجموعة التالية 💪");
}
function startRestTimer(seconds){
 clearInterval(restInterval);restRemaining=seconds;restPaused=false;
 const box=$("#restTimer");box.hidden=false;$("#pauseRest").disabled=false;updateRestDisplay();
 restInterval=setInterval(()=>{if(restPaused)return;restRemaining--;updateRestDisplay();if(restRemaining<=0)finishRestTimer()},1000);
}
function pauseOrResumeRest(){
 if(!restInterval||restRemaining<=0)return;
 restPaused=!restPaused;updateRestDisplay();
}
function skipRestTimer(){
 if(!restInterval)return;
 clearInterval(restInterval);restInterval=null;restRemaining=0;restPaused=false;
 $("#restValue").textContent="تم تخطي الراحة";$("#pauseRest").disabled=true;
 toast("تم تخطي الراحة");
}
$("#exerciseForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.exercises.push({id:crypto.randomUUID(),name:f.get("name").trim(),mode:f.get("mode"),muscle:f.get("muscle"),sets:+f.get("sets"),reps:+f.get("reps"),rest:+f.get("rest")||90});selectedMode=f.get("mode");document.querySelectorAll(".mode-card").forEach(b=>b.classList.toggle("selected",b.dataset.mode===selectedMode));e.currentTarget.reset();$("#exerciseDialog").close();save();toast("تم حفظ التمرين")});
$("#planForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),ids=[...$("#planExercises").selectedOptions].map(o=>o.value);data.plans.push({id:crypto.randomUUID(),name:f.get("name").trim(),mode:f.get("mode"),exerciseIds:ids});$("#planDialog").close();save();toast("تم حفظ الجدول")});
$("#workoutForm").addEventListener("submit",e=>{
 e.preventDefault();clearInterval(restInterval);restInterval=null;
 const details=activeExercises.map((x,i)=>({id:x.id,name:x.name,sets:Array.from({length:x.sets},(_,j)=>({set:j+1,weight:$('[name="weight-'+i+'-'+j+'"]').value,reps:$('[name="reps-'+i+'-'+j+'"]').value}))}));
 data.history.push({id:crypto.randomUUID(),title:$("#sessionTitle").textContent,date:new Date().toISOString(),count:activeExercises.length,details});
 $("#workoutDialog").close();save();toast("عاش! تم تسجيل الحصة 💪")
});
$("#addExerciseBtn").onclick=()=>$("#exerciseDialog").showModal();
$("#createPlanBtn").onclick=()=>{const opts=data.exercises.filter(x=>x.mode===$("#planForm [name=mode]").value);$("#planExercises").innerHTML=opts.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("");$("#planDialog").showModal()};
$("#planForm [name=mode]").onchange=()=>{$("#planExercises").innerHTML=data.exercises.filter(x=>x.mode===$("#planForm [name=mode]").value).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")};
$("#weightBtn").onclick=()=>{const v=prompt("اكتب وزنك الحالي بالكيلو:");if(v!==null&&Number(v)>0){data.weight=Number(v);data.weightHistory=data.weightHistory||[];data.weightHistory.push({weight:Number(v),date:new Date().toISOString()});save();toast("تم تسجيل وزنك")}};
$("#muscleFilter").onchange=render;
document.querySelectorAll(".mode-card").forEach(b=>b.onclick=()=>{selectedMode=b.dataset.mode;document.querySelectorAll(".mode-card").forEach(x=>x.classList.toggle("selected",x===b));render()});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));["library","plans","history","progress"].forEach(t=>$("#"+t+"View").hidden=t!==b.dataset.tab);if(b.dataset.tab==="progress")renderProgress()});
$("#progressExercise").onchange=renderProgress;
// Bottom navigation is delegated early so it keeps working even if a later screen renderer fails.
document.addEventListener("click",e=>{
 const link=e.target.closest("[data-nav]");
 if(!link)return;
 e.preventDefault();
 const target=link.dataset.nav;
 document.querySelectorAll(".nav-item").forEach(item=>item.classList.toggle("active",item===link));
 if(target==="home"){window.scrollTo({top:0,behavior:"smooth"});return}
 const tab=target==="training"?"library":target==="history"?"history":"progress";
 document.querySelectorAll(".tab").forEach(item=>item.classList.toggle("active",item.dataset.tab===tab));
 ["library","plans","history","progress"].forEach(name=>{const panel=$("#"+name+"View");if(panel)panel.hidden=name!==tab});
 if(tab==="progress"){try{renderProgress()}catch(err){console.error("Progress view:",err)}}
 const panel=$("#workoutPanel");
 if(panel)panel.scrollIntoView({behavior:"smooth",block:"start"});
},true);

document.addEventListener("click",e=>{const d=e.target.closest("[data-delete]");if(d&&confirm("تحذف التمرين؟")){data.exercises=data.exercises.filter(x=>x.id!==d.dataset.delete);save()}const s=e.target.closest("[data-start]");if(s){const x=data.exercises.find(x=>x.id===s.dataset.start);openSession(x.name,[x])}const p=e.target.closest("[data-plan]");if(p){const plan=data.plans.find(x=>x.id===p.dataset.plan);openSession(plan.name,plan.exerciseIds.map(id=>data.exercises.find(x=>x.id===id)).filter(Boolean))}if(e.target.matches("[data-rest]"))startRestTimer(+e.target.dataset.rest);if(e.target.id==="pauseRest")pauseOrResumeRest();if(e.target.id==="skipRest")skipRestTimer();if(e.target.matches("[data-close]"))e.target.closest("dialog").close()});
$("#todayDate").textContent=new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"short"});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true}else toast("من قائمة المتصفح اختار إضافة إلى الشاشة الرئيسية")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=7").catch(()=>{}));
render();