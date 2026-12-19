const KEY="athlete-reset-v1";
const initial={exercises:[{id:"bench-press",name:"Bench Press",mode:"Gym",muscle:"Chest",sets:3,reps:12,rest:90}],plans:[],history:[],weight:null,weightHistory:[],streak:0};
let data=load();data.weightHistory=data.weightHistory||[];let selectedMode="Gym",installPrompt=null,activeExercises=[],restInterval=null,restRemaining=0,restPaused=false;
function load(){try{return {...initial,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(initial)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
const homeCatalog=[
{id:"push-up",name:"Push-Up",muscle:"Chest",sets:3,reps:10,rest:60,kind:"floor",how:"ضع يديك أوسع قليلًا من الكتفين، حافظ على جسمك في خط مستقيم، وانزل حتى يقترب صدرك من الأرض ثم ادفع لأعلى.",tip:"لو صعب، ابدأ بضغط على الركبتين."},
{id:"wide-push-up",name:"Wide Push-Up",muscle:"Chest",sets:3,reps:8,rest:60,kind:"floor",how:"افتح يديك أوسع من Push-Up العادي، وانزل بتحكم ثم ادفع لأعلى دون قفل المرفق بعنف.",tip:"لا تبالغ في اتساع اليدين."},
{id:"incline-push-up",name:"Incline Push-Up",muscle:"Chest",sets:3,reps:12,rest:60,kind:"incline",how:"ضع يديك على سطح ثابت مرتفع، واجعل جسمك مستقيمًا، ثم قرّب صدرك من السطح وادفع.",tip:"كلما ارتفع السطح أصبح التمرين أسهل."},
{id:"superman",name:"Superman",muscle:"Back",sets:3,reps:12,rest:45,kind:"floor",how:"استلقِ على بطنك، ارفع الذراعين والصدر والساقين قليلًا، اثبت لحظة ثم انزل ببطء.",tip:"ارفع مدى صغيرًا دون ضغط على أسفل الظهر."},
{id:"bird-dog",name:"Bird Dog",muscle:"Back",sets:3,reps:10,rest:45,kind:"floor",how:"على اليدين والركبتين، مد الذراع اليمنى والساق اليسرى، اثبت ثم بدّل الجهة مع ثبات الجذع.",tip:"10 تكرارات لكل جانب."},
{id:"reverse-snow-angel",name:"Reverse Snow Angel",muscle:"Back",sets:3,reps:12,rest:45,kind:"floor",how:"استلقِ على بطنك وارفع الذراعين قليلًا، حرّكهما ببطء من جانب الجسم إلى أعلى الرأس ثم ارجع.",tip:"حافظ على الرقبة في وضع محايد."},
{id:"pike-push-up",name:"Pike Push-Up",muscle:"Shoulders",sets:3,reps:8,rest:60,kind:"pike",how:"ابدأ بوضع يشبه حرف V مقلوبًا، اثنِ المرفقين وأنزل الرأس باتجاه الأرض ثم ادفع لأعلى.",tip:"اثنِ الركبتين قليلًا إذا احتجت."},
{id:"arm-circles",name:"Arm Circles",muscle:"Shoulders",sets:3,reps:20,rest:30,kind:"stand",how:"افرد الذراعين جانبًا واصنع دوائر صغيرة متحكمًا فيها، ثم اعكس الاتجاه.",tip:"20 دائرة في كل اتجاه."},
{id:"wall-slide",name:"Wall Slides",muscle:"Shoulders",sets:3,reps:12,rest:40,kind:"stand",how:"قف وظهرك للحائط، ارفع الذراعين على شكل W ثم حرّكهما لأعلى ولأسفل مع الحفاظ على التحكم.",tip:"لا تجبر الكتفين على مدى مؤلم."},
{id:"close-push-up",name:"Close-Grip Push-Up",muscle:"Arms",sets:3,reps:8,rest:60,kind:"floor",how:"اتخذ وضع الضغط واجعل اليدين أقرب من عرض الكتفين، انزل بتحكم ثم ادفع.",tip:"يمكن أداءه على الركبتين كبداية."},
{id:"chair-dip",name:"Chair Dip",muscle:"Arms",sets:2,reps:8,rest:60,kind:"dip",how:"استخدم كرسيًا ثابتًا ملاصقًا للحائط، ضع اليدين على الحافة وانزل قليلًا بثني المرفقين ثم ادفع.",tip:"لا تنزل بعمق إذا شعرت بألم في الكتف."},
{id:"towel-curl",name:"Towel Biceps Curl",muscle:"Arms",sets:3,reps:12,rest:45,kind:"stand",how:"قف على منتصف منشفة ثابتة وامسك طرفيها، اسحب اليدين لأعلى مع مقاومة القدمين.",tip:"حافظ على المرفقين بجانب الجسم."},
{id:"bodyweight-squat",name:"Bodyweight Squat",muscle:"Legs",sets:3,reps:12,rest:60,kind:"squat",how:"افتح القدمين بعرض الكتفين، ادفع الحوض للخلف وانزل بقدر مريح ثم ادفع الأرض للوقوف.",tip:"اجعل الركبتين في اتجاه أصابع القدم."},
{id:"reverse-lunge",name:"Reverse Lunge",muscle:"Legs",sets:3,reps:10,rest:60,kind:"lunge",how:"ارجع خطوة للخلف، اثنِ الركبتين حتى مستوى مريح، ثم ادفع بالقدم الأمامية للعودة.",tip:"10 تكرارات لكل رجل."},
{id:"glute-bridge",name:"Glute Bridge",muscle:"Glutes",sets:3,reps:15,rest:45,kind:"bridge",how:"استلقِ على ظهرك مع ثني الركبتين، ارفع الحوض حتى يصبح الجذع والفخذان في خط واحد ثم انزل.",tip:"اضغط عضلات المؤخرة في أعلى الحركة."},
{id:"donkey-kick",name:"Donkey Kick",muscle:"Glutes",sets:3,reps:12,rest:45,kind:"floor",how:"على اليدين والركبتين، ادفع قدمًا لأعلى مع ثني الركبة دون تقويس أسفل الظهر.",tip:"12 تكرارًا لكل رجل."},
{id:"fire-hydrant",name:"Fire Hydrant",muscle:"Glutes",sets:3,reps:12,rest:45,kind:"floor",how:"من وضع اليدين والركبتين، ارفع الركبة إلى الجانب مع ثبات الحوض ثم أعدها ببطء.",tip:"12 تكرارًا لكل جانب."},
{id:"calf-raise",name:"Standing Calf Raise",muscle:"Calves",sets:3,reps:18,rest:40,kind:"stand",how:"قف مستقيمًا وارفع الكعبين حتى تقف على مشط القدم، اثبت لحظة ثم انزل ببطء.",tip:"استخدم الحائط للتوازن."},
{id:"single-leg-calf",name:"Single-Leg Calf Raise",muscle:"Calves",sets:2,reps:12,rest:45,kind:"stand",how:"قف على قدم واحدة قرب حائط، ارفع الكعب ثم انزل بتحكم وبدّل القدم.",tip:"12 تكرارًا لكل قدم."},
{id:"plank",name:"Plank",muscle:"Abs",sets:3,reps:30,rest:45,kind:"plank",how:"استند على الساعدين وأطراف القدمين، حافظ على الجسم مستقيمًا وشد البطن.",tip:"30 ثانية كبداية؛ التكرارات هنا بالثواني."},
{id:"crunch",name:"Crunch",muscle:"Abs",sets:3,reps:15,rest:40,kind:"floor",how:"استلقِ مع ثني الركبتين، ارفع الكتفين قليلًا باتجاه الحوض ثم انزل ببطء.",tip:"لا تسحب الرقبة بيديك."},
{id:"dead-bug",name:"Dead Bug",muscle:"Abs",sets:3,reps:10,rest:40,kind:"floor",how:"استلقِ وارفع الذراعين والركبتين، مد الذراع والساق العكسية ببطء مع تثبيت أسفل الظهر.",tip:"10 تكرارات لكل جانب."},
{id:"wrist-curl",name:"Wrist Curl",muscle:"Forearms",sets:3,reps:15,rest:35,kind:"stand",how:"اجلس وضع الساعد على الفخذ وراحة اليد لأعلى، ارفع زجاجة ماء خفيفة بالرسغ ثم انزل ببطء.",tip:"حرّك الرسغ فقط واستخدم وزنًا خفيفًا."},
{id:"reverse-wrist-curl",name:"Reverse Wrist Curl",muscle:"Forearms",sets:3,reps:12,rest:35,kind:"stand",how:"اسند الساعد على الفخذ وراحة اليد لأسفل، ارفع ظهر اليد لأعلى ثم انزل بتحكم باستخدام زجاجة خفيفة.",tip:"توقف إذا شعرت بألم في الرسغ."},
{id:"mountain-climber",name:"Mountain Climbers",muscle:"Full Body",sets:3,reps:20,rest:45,kind:"plank",how:"ابدأ بوضع الضغط، قرّب ركبة نحو الصدر بالتبادل مع ثبات الكتفين.",tip:"20 حركة إجمالًا وبسرعة مناسبة."},
{id:"burpee",name:"Burpee (Step-back)",muscle:"Full Body",sets:2,reps:8,rest:75,kind:"squat",how:"انزل للقرفصاء، ضع يديك على الأرض وارجع بالقدمين واحدة تلو الأخرى، ثم عد للوقوف.",tip:"ابدأ بدون قفزة لتقليل الحمل."},
{id:"wall-sit",name:"Wall Sit",muscle:"Legs",sets:3,reps:20,rest:60,kind:"squat",how:"اسند ظهرك للحائط وانزل حتى زاوية مريحة للركبتين، اثبت ثم قف.",tip:"المدة بالثواني وليست عدد تكرارات."}
];
function homeIllustration(kind){
 const poses={
 floor:'<circle cx="25" cy="35" r="9"/><path d="M34 42 L78 52 L112 52 M50 46 L37 70 L18 70 M76 51 L90 70 L110 70"/>',
 incline:'<circle cx="25" cy="35" r="9"/><path d="M34 42 L78 52 L112 52 M50 46 L37 70 L18 70 M76 51 L90 70 L110 70"/>',
 pike:'<circle cx="50" cy="22" r="9"/><path d="M50 31 L78 55 L110 70 M78 55 L45 68 L18 70 M50 31 L32 55 L18 70"/>',
 squat:'<circle cx="70" cy="15" r="9"/><path d="M70 24 L70 48 L48 58 L42 72 M70 48 L92 58 L102 72 M70 34 L45 42 M70 34 L95 42"/>',
 lunge:'<circle cx="70" cy="12" r="9"/><path d="M70 21 L70 45 L50 57 L32 72 M70 45 L95 54 L112 70 M70 30 L48 40 M70 30 L92 40"/>',
 bridge:'<circle cx="26" cy="52" r="8"/><path d="M34 54 L68 40 L92 52 L112 70 M68 40 L55 70 M92 52 L95 70"/>',
 plank:'<circle cx="22" cy="39" r="8"/><path d="M30 44 L75 52 L112 52 M50 48 L40 70 L22 70 M80 52 L92 70 L112 70"/>',
 dip:'<circle cx="58" cy="20" r="8"/><path d="M58 28 L58 50 L38 58 L38 70 M58 50 L78 58 L78 70 M58 34 L32 45 L18 45 M58 34 L83 45 L98 45"/>',
 stand:'<circle cx="70" cy="13" r="9"/><path d="M70 22 L70 52 M70 30 L45 43 L35 57 M70 30 L95 43 L105 57 M70 52 L52 72 M70 52 L88 72"/>'
 };
 const shape=poses[kind]||poses.stand;
 return '<svg class="home-exercise-art" viewBox="0 0 130 86" role="img" aria-label="رسم توضيحي لوضعية التمرين"><path class="art-ground" d="M8 74H122"/><g class="art-person" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+shape+'</g><path class="art-arrow" d="M105 17l9 0 -4 -5 M114 17l-4 5"/></svg>';
}
function renderHomeLibrary(){
 const host=$("#homeLibrary");if(!host)return;
 const muscle=$("#muscleFilter").value;
 const items=homeCatalog.filter(x=>muscle==="all"||x.muscle===muscle);
 host.hidden=selectedMode!=="Home";
 host.innerHTML=selectedMode!=="Home"?"":'<div class="home-library-head"><div><b>مكتبة التمارين المنزلية</b><small>تمارين وزن الجسم — اختر العضلة وابدأ</small></div><span>'+items.length+' تمرين</span></div><div class="home-exercise-grid">'+items.map(x=>'<article class="home-exercise-card">'+homeIllustration(x.kind)+'<div class="home-exercise-copy"><span class="home-muscle">'+x.muscle+'</span><b>'+x.name+'</b><p>'+x.how+'</p><small>مقترح: '+x.sets+' مجموعات × '+x.reps+(x.muscle==="Abs"&&["plank","wall-sit"].includes(x.id)?" ثانية":" تكرار")+'</small><em>'+x.tip+'</em><button class="primary-btn home-add-btn" data-home-add="'+x.id+'">＋ أضف لتماريني</button></div></article>').join("")+'</div>';
}

function render(){
 $("#exerciseCount").textContent=data.exercises.length;
 $("#totalCount").textContent=data.history.length;
 $("#weekCount").innerHTML=data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length+' <small>/ 3</small>';
 $("#weekProgress").style.width=Math.min(100,data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length/3*100)+"%";
 $("#weightValue").innerHTML=(data.weight??"—")+' <small>kg</small>';
 $("#streakValue").textContent=data.streak||0;
 const muscle=$("#muscleFilter").value;
 renderHomeLibrary();
 $("#exerciseList").previousElementSibling?.classList.toggle("personal-library-label",selectedMode==="Home");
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

document.addEventListener("click",e=>{const add=e.target.closest("[data-home-add]");if(add){const x=homeCatalog.find(v=>v.id===add.dataset.homeAdd);if(x&&!data.exercises.some(v=>v.id==="home-"+x.id)){data.exercises.push({id:"home-"+x.id,name:x.name,mode:"Home",muscle:x.muscle,sets:x.sets,reps:x.reps,rest:x.rest,how:x.how});save();toast("تمت إضافة التمرين لقائمتك")}else if(x)toast("التمرين موجود بالفعل في قائمتك")}const d=e.target.closest("[data-delete]");if(d&&confirm("تحذف التمرين؟")){data.exercises=data.exercises.filter(x=>x.id!==d.dataset.delete);save()}const s=e.target.closest("[data-start]");if(s){const x=data.exercises.find(x=>x.id===s.dataset.start);openSession(x.name,[x])}const p=e.target.closest("[data-plan]");if(p){const plan=data.plans.find(x=>x.id===p.dataset.plan);openSession(plan.name,plan.exerciseIds.map(id=>data.exercises.find(x=>x.id===id)).filter(Boolean))}if(e.target.matches("[data-rest]"))startRestTimer(+e.target.dataset.rest);if(e.target.id==="pauseRest")pauseOrResumeRest();if(e.target.id==="skipRest")skipRestTimer();if(e.target.matches("[data-close]"))e.target.closest("dialog").close()});
$("#todayDate").textContent=new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"short"});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true}else toast("من قائمة المتصفح اختار إضافة إلى الشاشة الرئيسية")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=9").catch(()=>{}));
render();