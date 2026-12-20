const KEY="athlete-reset-v1";
const initial={exercises:[],plans:[],history:[],weight:null,weightHistory:[],streak:0};
let data=load();data.weightHistory=data.weightHistory||[];let weekOffset=0,selectedWeekDate=localDateKey(new Date());data.homeImages=data.homeImages||{};data.gymImages=data.gymImages||{};let selectedMode="Gym",installPrompt=null,activeExercises=[],restInterval=null,restRemaining=0,restPaused=false;
function localDateKey(d){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return `${y}-${m}-${day}`}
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
const gymCatalog=[
{id:"gym-bench-press",name:"Bench Press",muscle:"Chest",sets:3,reps:10,rest:90,how:"استلقِ على المقعد وثبّت القدمين. أنزل البار بتحكم إلى منتصف الصدر ثم ادفعه لأعلى دون ارتداد."},
{id:"gym-incline-db-press",name:"Incline Dumbbell Press",muscle:"Chest",sets:3,reps:10,rest:90,how:"اضبط المقعد على ميل خفيف، ابدأ بالدمبل بجانب أعلى الصدر وادفعهما لأعلى ثم انزل ببطء."},
{id:"gym-chest-fly",name:"Dumbbell Chest Fly",muscle:"Chest",sets:3,reps:12,rest:60,how:"على المقعد، افتح الذراعين بانثناء بسيط في المرفقين ثم اجمعهما فوق الصدر بتحكم."},
{id:"gym-cable-fly",name:"Cable Chest Fly",muscle:"Chest",sets:3,reps:12,rest:60,how:"قف بين الكابلين وخذ خطوة للأمام، اجمع اليدين أمام الصدر ثم ارجع ببطء."},
{id:"gym-lat-pulldown",name:"Lat Pulldown",muscle:"Back",sets:3,reps:10,rest:75,how:"اسحب المقبض إلى أعلى الصدر مع توجيه المرفقين لأسفل، ثم اتركه يصعد بتحكم."},
{id:"gym-seated-row",name:"Seated Cable Row",muscle:"Back",sets:3,reps:10,rest:75,how:"اجلس وظهرك محايد، اسحب المقبض نحو أسفل البطن واجمع لوحي الكتف ثم ارجع ببطء."},
{id:"gym-one-arm-row",name:"One-Arm Dumbbell Row",muscle:"Back",sets:3,reps:10,rest:60,how:"اسند يدًا وركبة على المقعد، اسحب الدمبل باتجاه الحوض مع ثبات الجذع."},
{id:"gym-back-extension",name:"Back Extension",muscle:"Back",sets:2,reps:12,rest:60,how:"على جهاز الظهر، انحنِ من مفصل الورك ثم ارفع الجذع حتى الاستقامة فقط دون المبالغة في التقوس."},
{id:"gym-shoulder-press",name:"Shoulder Press",muscle:"Shoulders",sets:3,reps:10,rest:75,how:"اجلس مع دعم الظهر، ادفع الدمبل لأعلى فوق الكتفين ثم انزل حتى مستوى مريح."},
{id:"gym-lateral-raise",name:"Lateral Raise",muscle:"Shoulders",sets:3,reps:12,rest:60,how:"ارفع الدمبلين جانبًا حتى مستوى الكتف مع ثني بسيط للمرفقين، ثم انزل ببطء."},
{id:"gym-rear-delt-fly",name:"Rear Delt Fly",muscle:"Shoulders",sets:3,reps:12,rest:60,how:"انحنِ للأمام بظهر محايد وافتح الذراعين جانبًا مع تركيز الحركة على خلف الكتف."},
{id:"gym-face-pull",name:"Face Pull",muscle:"Shoulders",sets:3,reps:12,rest:60,how:"اسحب الحبل باتجاه الوجه مع فتح اليدين للخارج ورفع المرفقين، ثم ارجع بتحكم."},
{id:"gym-barbell-curl",name:"Barbell Curl",muscle:"Arms",sets:3,reps:10,rest:60,how:"اثبت المرفقين بجانب الجسم وارفع البار بثني الكوع، ثم انزل ببطء دون تأرجح."},
{id:"gym-hammer-curl",name:"Hammer Curl",muscle:"Arms",sets:3,reps:10,rest:60,how:"امسك الدمبلين والكفان متقابلان، ارفع الوزن دون تحريك المرفقين ثم انزل بتحكم."},
{id:"gym-triceps-pushdown",name:"Triceps Pushdown",muscle:"Arms",sets:3,reps:12,rest:60,how:"ثبّت المرفقين بجانب الجسم وادفع المقبض لأسفل حتى امتداد الذراع ثم ارجع ببطء."},
{id:"gym-overhead-extension",name:"Overhead Triceps Extension",muscle:"Arms",sets:3,reps:10,rest:60,how:"ارفع دمبل فوق الرأس، اثنِ المرفقين خلف الرأس ثم مد الذراعين مع ثباتهما."},
{id:"gym-squat",name:"Barbell Squat",muscle:"Legs",sets:3,reps:8,rest:120,how:"ضع البار بأمان على أعلى الظهر، انزل بثني الورك والركبتين مع ثبات القدمين ثم اصعد."},
{id:"gym-leg-press",name:"Leg Press",muscle:"Legs",sets:3,reps:12,rest:90,how:"ضع القدمين على المنصة، انزل حتى مدى مريح مع عدم رفع الحوض ثم ادفع دون قفل الركبتين."},
{id:"gym-leg-extension",name:"Leg Extension",muscle:"Legs",sets:3,reps:12,rest:60,how:"اضبط الجهاز، مد الركبتين حتى قرب الاستقامة ثم انزل ببطء."},
{id:"gym-leg-curl",name:"Leg Curl",muscle:"Legs",sets:3,reps:12,rest:60,how:"اثنِ الركبتين لسحب الوسادة ثم أعد الساقين ببطء دون ترك الأوزان تسقط."},
{id:"gym-calf-raise",name:"Standing Calf Raise",muscle:"Calves",sets:3,reps:15,rest:45,how:"انزل بالكعبين لمدى مريح ثم ارفع نفسك على مشط القدم واثبت لحظة."},
{id:"gym-seated-calf",name:"Seated Calf Raise",muscle:"Calves",sets:3,reps:15,rest:45,how:"مع ثبات مقدمة القدم، ارفع الكعبين لأعلى ثم انزل ببطء لتمديد السمانة."},
{id:"gym-crunch-machine",name:"Cable Crunch",muscle:"Abs",sets:3,reps:12,rest:45,how:"اركع أمام الكابل واسحب الجذع لأسفل بتقريب الأضلاع من الحوض دون سحب بالذراعين."},
{id:"gym-hanging-knee",name:"Hanging Knee Raise",muscle:"Abs",sets:3,reps:10,rest:60,how:"تعلق بثبات وارفع الركبتين نحو الصدر دون تأرجح، ثم انزل ببطء."},
{id:"gym-plank",name:"Weighted Plank",muscle:"Abs",sets:3,reps:30,rest:45,how:"اتخذ وضع البلانك مع شد البطن والحوض في خط واحد. ابدأ دون وزن حتى تتقن الوضع."},
{id:"gym-hip-thrust",name:"Barbell Hip Thrust",muscle:"Glutes",sets:3,reps:10,rest:75,how:"اسند أعلى الظهر على المقعد وضع البار على الحوض، ارفع الحوض حتى استقامة الجذع ثم انزل."},
{id:"gym-cable-kickback",name:"Cable Glute Kickback",muscle:"Glutes",sets:3,reps:12,rest:60,how:"ثبت الكاحل بالكابل وادفع الساق للخلف مع ثبات الحوض ثم عد ببطء."},
{id:"gym-adductor",name:"Hip Adductor Machine",muscle:"Legs",sets:2,reps:15,rest:45,how:"اضبط الجهاز وقرّب الفخذين للداخل بتحكم ثم افتحهما ببطء إلى مدى مريح."},
{id:"gym-abductor",name:"Hip Abductor Machine",muscle:"Glutes",sets:2,reps:15,rest:45,how:"ادفع الركبتين للخارج ضد المقاومة مع ثبات الجذع ثم عد ببطء."},
{id:"gym-shrug",name:"Dumbbell Shrug",muscle:"Shoulders",sets:3,reps:12,rest:60,how:"امسك الدمبلين وارفع الكتفين لأعلى دون تدويرهما، ثم اخفضهما بتحكم."},
{id:"gym-deadlift",name:"Romanian Deadlift",muscle:"Legs",sets:3,reps:8,rest:120,how:"امسك البار أمام الفخذين وادفع الورك للخلف مع ظهر محايد، انزل حتى شد خلف الفخذ ثم قف."}
];

const warmupCatalog=[
{id:"march",name:"March in Place",area:"Full Body",duration:"60 ثانية",how:"امشِ في مكانك مع رفع الركبتين بالتبادل وتحريك الذراعين بشكل طبيعي. ابدأ بهدوء ثم زد السرعة تدريجيًا."},
{id:"arm-circles",name:"Arm Circles",area:"Shoulders",duration:"30 ثانية لكل اتجاه",how:"افرد الذراعين إلى الجانبين واصنع دوائر صغيرة ثم أكبر تدريجيًا، وبعدها اعكس الاتجاه."},
{id:"shoulder-rolls",name:"Shoulder Rolls",area:"Shoulders",duration:"30 ثانية",how:"ارفع الكتفين ولفهما للخلف ثم للأمام بحركة مريحة ومنتظمة."},
{id:"hip-circles",name:"Hip Circles",area:"Hips",duration:"30 ثانية لكل اتجاه",how:"ضع يديك على الحوض وحرّك الحوض في دوائر واسعة ومتحكم فيها دون ألم."},
{id:"leg-swings",name:"Leg Swings",area:"Legs",duration:"10 لكل رجل",how:"استند إلى حائط، وأرجح الساق للأمام والخلف بمدى مريح مع ثبات الجذع."},
{id:"bodyweight-squat",name:"Bodyweight Squat",area:"Legs",duration:"10 تكرارات",how:"نفّذ 10 قرفصاءات بوزن الجسم ببطء وتحكم، مع توجيه الركبتين نحو اتجاه أصابع القدم."},
{id:"inchworm",name:"Inchworm Walkout",area:"Full Body",duration:"5 تكرارات",how:"انحنِ وضع اليدين على الأرض وامشِ بهما للأمام حتى وضع بلانك مرتفع، ثم ارجع بهما نحو القدمين بهدوء."},
 {id:"cat-cow",name:"Cat-Cow",area:"Back",duration:"8–10 تكرارات",how:"على اليدين والركبتين، قوّس الظهر لأعلى ثم اخفضه بلطف مع رفع الصدر، بحركة متزامنة مع التنفس."},
 {id:"thoracic-rotation",name:"Standing Thoracic Rotation",area:"Back",duration:"8 لكل جانب",how:"قف والقدمان بعرض الحوض، ضع اليدين أمام الصدر ولف الجزء العلوي يمينًا ويسارًا دون تحريك الحوض كثيرًا."},
 {id:"wall-slides",name:"Wall Slides",area:"Shoulders",duration:"10 تكرارات",how:"اسند ظهرك وذراعيك إلى الحائط وحرك الذراعين لأعلى ولأسفل ببطء ضمن مدى مريح."},
 {id:"ankle-circles",name:"Ankle Circles",area:"Ankles",duration:"10 دوائر لكل اتجاه",how:"ارفع قدمًا قليلًا ولف الكاحل في دوائر هادئة، ثم بدّل القدم."},
 {id:"glute-bridge-warmup",name:"Glute Bridge",area:"Glutes",duration:"10–12 تكرارًا",how:"استلقِ مع ثني الركبتين والقدمين على الأرض، ارفع الحوض حتى استقامة الجذع ثم انزل بتحكم."},
 {id:"reverse-lunge",name:"Reverse Lunge",area:"Legs",duration:"6 لكل رجل",how:"خذ خطوة للخلف وانزل بمدى مريح مع ثبات الجذع، ثم ادفع بالأمام للعودة وبدّل الرجل."},
 {id:"high-knees",name:"Low-Impact High Knees",area:"Full Body",duration:"30–40 ثانية",how:"ارفع الركبتين بالتبادل بوتيرة نشيطة دون قفز، ويمكنك زيادة السرعة تدريجيًا."},
 {id:"wrist-circles",name:"Wrist Circles",area:"Arms",duration:"20 ثانية لكل اتجاه",how:"مد الذراعين أمامك ولف الرسغين ببطء في دوائر صغيرة ثم اعكس الاتجاه."}
];
const stretchCatalog=[
{id:"chest-stretch",name:"Doorway Chest Stretch",area:"Chest",duration:"20–30 ثانية لكل جانب",how:"ضع الساعد على إطار باب بزاوية مريحة، وتقدم بالجسم قليلًا حتى تشعر بتمدد خفيف في الصدر. لا تدفع الكتف للألم."},
{id:"cross-body-shoulder",name:"Cross-Body Shoulder Stretch",area:"Shoulders",duration:"20–30 ثانية لكل جانب",how:"اسحب ذراعًا مفرودة بلطف أمام الصدر بالذراع الأخرى، مع إبقاء الكتف منخفضًا."},
{id:"triceps-stretch",name:"Overhead Triceps Stretch",area:"Arms",duration:"20–30 ثانية لكل جانب",how:"ارفع ذراعًا واثنِ الكوع خلف الرأس، وساعده باليد الأخرى برفق دون ضغط قوي."},
{id:"lat-stretch",name:"Child's Pose Lat Stretch",area:"Back",duration:"20–30 ثانية",how:"من وضع الركوع، مد الذراعين للأمام واجلس بالحوض للخلف، وتنفس بهدوء مع إطالة الظهر."},
{id:"hamstring-stretch",name:"Standing Hamstring Stretch",area:"Legs",duration:"20–30 ثانية لكل رجل",how:"ضع كعب قدم أمامك مع ثني بسيط للركبة، وادفع الحوض للخلف مع ظهر محايد حتى تشعر بتمدد خلف الفخذ."},
{id:"quad-stretch",name:"Standing Quad Stretch",area:"Legs",duration:"20–30 ثانية لكل رجل",how:"قف مستندًا إلى حائط، أمسك الكاحل خلفك وقرّب الكعب برفق نحو المؤخرة مع ضم الركبتين."},
{id:"calf-stretch",name:"Wall Calf Stretch",area:"Calves",duration:"20–30 ثانية لكل رجل",how:"ضع يديك على الحائط وأرجع قدمًا للخلف مع بقاء كعبها على الأرض واثنِ الركبة الأمامية."},
{id:"glute-stretch",name:"Figure-Four Glute Stretch",area:"Glutes",duration:"20–30 ثانية لكل جانب",how:"استلقِ على ظهرك وضع كاحلًا فوق الركبة الأخرى، واسحب الفخذ السفلي نحوك بلطف."},
 {id:"hip-flexor-stretch",name:"Half-Kneeling Hip Flexor Stretch",area:"Hips",duration:"20–30 ثانية لكل جانب",how:"انزل على ركبة واحدة والقدم الأخرى أمامك، شد عضلات البطن وحرّك الحوض للأمام قليلًا دون تقويس أسفل الظهر."},
 {id:"butterfly-stretch",name:"Butterfly Stretch",area:"Inner Thighs",duration:"20–30 ثانية",how:"اجلس واجمع باطني القدمين معًا، واترك الركبتين تهبطان برفق دون الضغط عليهما."},
 {id:"adductor-rockback",name:"Adductor Rockback",area:"Inner Thighs",duration:"8 تكرارات لكل جانب",how:"من وضع اليدين والركبتين، مد ساقًا للجانب وارجع بالحوض للخلف ثم للأمام ببطء ضمن مدى مريح."},
 {id:"cobra-stretch",name:"Cobra Stretch",area:"Abdominals",duration:"15–20 ثانية",how:"استلقِ على البطن وارفع الصدر برفق بالاستناد على اليدين، مع إبقاء الحوض مرتاحًا وتجنب ضغط أسفل الظهر."},
 {id:"lying-spinal-twist",name:"Supine Spinal Twist",area:"Back",duration:"20–30 ثانية لكل جانب",how:"استلقِ على ظهرك وافتح الذراعين، وأنزل الركبتين المثنيتين إلى جانب واحد مع إبقاء الكتفين قريبين من الأرض."},
 {id:"side-body-stretch",name:"Standing Side Stretch",area:"Side Body",duration:"20 ثانية لكل جانب",how:"قف وارفع ذراعًا فوق الرأس وامِل بالجذع للجانب الآخر برفق دون الانحناء للأمام."},
 {id:"neck-side-stretch",name:"Gentle Neck Side Stretch",area:"Neck",duration:"15–20 ثانية لكل جانب",how:"اجلس أو قف باستقامة وأمل الأذن نحو الكتف برفق، دون سحب الرأس باليد أو تدويره بقوة."},
 {id:"wrist-flexor-stretch",name:"Wrist Flexor Stretch",area:"Forearms",duration:"15–20 ثانية لكل جانب",how:"مد ذراعًا أمامك والكف للأعلى، واسحب الأصابع للخلف برفق باليد الأخرى."},
 {id:"wrist-extensor-stretch",name:"Wrist Extensor Stretch",area:"Forearms",duration:"15–20 ثانية لكل جانب",how:"مد ذراعًا أمامك والكف للأسفل، واثنِ الرسغ برفق بمساعدة اليد الأخرى."},
 {id:"overhead-lat-stretch",name:"Overhead Lat Stretch",area:"Back",duration:"20–30 ثانية لكل جانب",how:"ارفع ذراعًا فوق الرأس وامِل بالجذع للجانب المقابل مع إبقاء الحوض ثابتًا."},
 {id:"seated-glute-stretch",name:"Seated Glute Stretch",area:"Glutes",duration:"20–30 ثانية لكل جانب",how:"اجلس وضع كاحلًا فوق الركبة الأخرى، ومل بالجذع للأمام بظهر مستقيم حتى تشعر بتمدد خفيف."},
 {id:"standing-calf-soleus",name:"Bent-Knee Calf Stretch",area:"Calves",duration:"20–30 ثانية لكل رجل",how:"قف أمام الحائط وقدّم إحدى القدمين، اثنِ الركبة الخلفية قليلًا مع بقاء الكعب على الأرض لتمديد أسفل السمانة."}
];

// Real exercise demonstration photos from free-exercise-db. Personal-use selection; image rights are not independently verified.
const exercisePhotoPaths={"bench-press":"Barbell_Bench_Press_-_Medium_Grip/0.jpg","incline-push-up":"Incline_Push-Up/0.jpg","superman":"Superman/0.jpg","arm-circles":"Arm_Circles/0.jpg","close-push-up":"Close-Grip_Push-Up_off_of_a_Dumbbell/0.jpg","bodyweight-squat":"Bodyweight_Squat/0.jpg","calf-raise":"Rocking_Standing_Calf_Raise/0.jpg","plank":"Plank/0.jpg","dead-bug":"Dead_Bug/0.jpg","mountain-climber":"Mountain_Climbers/0.jpg","gym-bench-press":"Barbell_Bench_Press_-_Medium_Grip/0.jpg","gym-incline-db-press":"Incline_Dumbbell_Press/0.jpg","gym-lat-pulldown":"Wide-Grip_Lat_Pulldown/0.jpg","gym-seated-row":"Seated_Cable_Rows/0.jpg","gym-one-arm-row":"One-Arm_Dumbbell_Row/0.jpg","gym-back-extension":"Hyperextensions_Back_Extensions/0.jpg","gym-shoulder-press":"Dumbbell_Shoulder_Press/0.jpg","gym-face-pull":"Face_Pull/0.jpg","gym-barbell-curl":"Barbell_Curl/0.jpg","gym-hammer-curl":"Alternate_Hammer_Curl/0.jpg","gym-triceps-pushdown":"Triceps_Pushdown/0.jpg","gym-overhead-extension":"Cable_Rope_Overhead_Triceps_Extension/0.jpg","gym-squat":"Barbell_Squat/0.jpg","gym-leg-press":"Leg_Press/0.jpg","gym-leg-extension":"Leg_Extensions/0.jpg","gym-seated-calf":"Seated_Calf_Raise/0.jpg","gym-crunch-machine":"Cable_Crunch/0.jpg","gym-plank":"Plank/0.jpg","gym-hip-thrust":"Barbell_Hip_Thrust/0.jpg","gym-cable-kickback":"Glute_Kickback/0.jpg","gym-adductor":"Adductor/0.jpg","gym-shrug":"Dumbbell_Shrug/0.jpg","gym-deadlift":"Romanian_Deadlift/0.jpg","hip-circles":"Standing_Hip_Circles/0.jpg","inchworm":"Inchworm/0.jpg","ankle-circles":"Ankle_Circles/0.jpg","wrist-circles":"Wrist_Circles/0.jpg","triceps-stretch":"Overhead_Triceps/0.jpg","lat-stretch":"Childs_Pose/0.jpg","hamstring-stretch":"Hamstring_Stretch/0.jpg","quad-stretch":"Quad_Stretch/0.jpg","hip-flexor-stretch":"Kneeling_Hip_Flexor/0.jpg","butterfly-stretch":"Butterfly/0.jpg","adductor-rockback":"Adductor_Groin/0.jpg","overhead-lat-stretch":"Overhead_Lat/0.jpg","seated-glute-stretch":"Seated_Glute/0.jpg","push-up":"Pushups_Close_and_Wide_Hand_Positions/0.jpg","wide-push-up":"Push-Up_Wide/0.jpg","bird-dog":"Superman/0.jpg","reverse-snow-angel":"Shoulder_Stretch/0.jpg","pike-push-up":"Handstand_Push-Ups/0.jpg","wall-slide":"Shoulder_Stretch/0.jpg","chair-dip":"Bench_Dips/0.jpg","towel-curl":"Standing_Towel_Triceps_Extension/0.jpg","glute-bridge":"Butt_Lift_Bridge/0.jpg","donkey-kick":"Glute_Kickback/0.jpg","fire-hydrant":"Side_Leg_Raises/0.jpg","single-leg-calf":"Calf_Raise_On_A_Dumbbell/0.jpg","crunch":"Crunches/0.jpg","wrist-curl":"Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg","reverse-wrist-curl":"Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg","burpee":"Freehand_Jump_Squat/0.jpg","wall-sit":"Chair_Squat/0.jpg","gym-chest-fly":"Dumbbell_Flyes/0.jpg","gym-cable-fly":"Cable_Crossover/0.jpg","gym-lateral-raise":"Side_Lateral_Raise/0.jpg","gym-rear-delt-fly":"Dumbbell_Lying_Rear_Lateral_Raise/0.jpg","gym-leg-curl":"Lying_Leg_Curls/0.jpg","gym-calf-raise":"Standing_Dumbbell_Calf_Raise/0.jpg","gym-hanging-knee":"Hanging_Leg_Raise/0.jpg","gym-abductor":"Thigh_Abductor/0.jpg","shoulder-rolls":"Shoulder_Circles/0.jpg","cat-cow":"Cat_Stretch/0.jpg","glute-bridge-warmup":"Butt_Lift_Bridge/0.jpg","chest-stretch":"Chest_And_Front_Of_Shoulder_Stretch/0.jpg","calf-stretch":"Calf_Stretch_Hands_Against_Wall/0.jpg","glute-stretch":"Seated_Glute/0.jpg","neck-side-stretch":"Side_Neck_Stretch/0.jpg","standing-calf-soleus":"Calf_Stretch_Elbows_Against_Wall/0.jpg"};
const exercisePhoto=(id)=>exercisePhotoPaths[id]?'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'+exercisePhotoPaths[id]:'';
function exerciseImageMarkup(id,name){const src=exercisePhoto(id);return src?'<img class="home-exercise-art exercise-reference-photo" src="'+src+'" alt="صورة توضيحية لتمرين '+esc(name)+'" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">':'<div class="exercise-photo-unavailable">لا تتوفر صورة لهذا التمرين حاليًا</div>';}

function renderPrepLibraries(){ /* Built-in exercise libraries removed. */ }
function renderHomeLibrary(){ /* User-managed exercises only. */ }
function renderGymLibrary(){ /* User-managed exercises only. */ }
function render(){
 $("#exerciseCount").textContent=data.exercises.length;
 $("#totalCount").textContent=data.history.length;
 $("#weekCount").innerHTML=data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length+' <small>/ 3</small>';
 $("#weekProgress").style.width=Math.min(100,data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length/3*100)+"%";
 $("#weightValue").innerHTML=(data.weight??"—")+' <small>kg</small>';
 $("#streakValue").textContent=data.streak||0;
 const muscleSelect=$("#muscleFilter"),previousMuscle=muscleSelect.value;
 const muscles=[...new Set(data.exercises.map(x=>(x.muscle||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
 muscleSelect.innerHTML='<option value="all">كل العضلات</option>'+muscles.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join("");
 muscleSelect.value=muscles.includes(previousMuscle)?previousMuscle:"all";
 const muscle=muscleSelect.value;
 try{renderPrepLibraries()}catch(err){console.error("Warm-up / stretching:",err)}
 try{renderHomeLibrary()}catch(err){console.error("Home library:",err)}
 try{renderGymLibrary()}catch(err){console.error("Gym library:",err);const host=$("#gymLibrary");if(host){host.hidden=false;host.innerHTML='<div class="empty-state"><b>تعذر تحميل مكتبة الجيم</b><p>أعد تحميل التطبيق وحاول مرة أخرى.</p></div>'}}
 $("#exerciseList").previousElementSibling?.classList.toggle("personal-library-label",selectedMode==="Home");
 const list=data.exercises.filter(x=>x.mode===selectedMode&&(muscle==="all"||x.muscle===muscle));
 $("#exerciseList").innerHTML=list.length?list.map(x=>`<article class="exercise-item personal-exercise-row">${x.image?`<img class="exercise-thumb" src="${x.image}" alt="صورة ${esc(x.name)}">`:'<div class="exercise-icon">＋</div>'}<div class="exercise-info"><b>${esc(x.name)}</b><small>${esc(x.muscle)} · ${x.mode} · راحة ${x.rest||90} ثانية</small></div><span class="exercise-meta">${x.sets} × ${x.reps}</span><div class="item-actions"><button class="mini-btn" data-start="${x.id}">ابدأ</button><button class="mini-btn" data-edit-exercise="${x.id}">تعديل</button><button class="mini-btn" data-delete="${x.id}">حذف</button></div></article>`).join(""):'<div class="empty-state"><span>🏋️</span><b>لسه مفيش تمارين مضافة</b><p>ابدأ بإضافة تمارينك بنفسك، وارفع صورة توضح أداء كل تمرين.</p></div>';
 $("#planList").innerHTML=data.plans.length?data.plans.map(p=>`<article class="exercise-item"><div class="exercise-icon">📋</div><div class="exercise-info"><b>${esc(p.name)}</b><small>${p.mode} · ${esc(p.day||"بدون يوم محدد")} · ${(p.exerciseIds||[]).length} تمارين</small></div><div class="item-actions"><button class="mini-btn" data-plan="${p.id}">ابدأ الجدول</button><button class="mini-btn" data-edit-plan="${p.id}">تعديل</button><button class="mini-btn" data-delete-plan="${p.id}">حذف</button></div></article>`).join(""):'<div class="empty-state"><span>📅</span><b>مفيش جداول لسه</b><p>أنشئ جدولًا وحدد اليوم والتمارين المناسبة له.</p></div>';
 $("#historyList").innerHTML=data.history.length?data.history.slice().reverse().map(h=>{const sets=(h.details||[]).flatMap(x=>x.sets||[]),done=sets.filter(x=>x.done!==false),volume=done.reduce((n,x)=>n+(Number(x.weight)||0)*(Number(x.reps)||0),0);return '<article class="exercise-item history-entry"><div class="exercise-icon">✓</div><div class="exercise-info"><b>'+esc(h.title)+'</b><small>'+new Date(h.date).toLocaleString("ar-EG")+'</small><small class="history-detail">'+done.length+' مجموعة مكتملة · حجم التدريب '+Math.round(volume).toLocaleString("en-US")+' kg</small>'+((h.details||[]).map(ex=>'<small class="history-detail">'+esc(ex.name)+': '+(ex.sets||[]).map(s=>(s.weight||0)+'kg × '+(s.reps||0)+(s.done===false?" (لم تكتمل)":"")).join(' / ')+'</small>').join(''))+'</div><span class="exercise-meta">'+h.count+' تمارين</span></article>'}).join(""):'<div class="empty-state"><span>📈</span><b>سجل رحلتك هيظهر هنا</b><p>بعد ما تكمل أول حصة تدريبية، هتلاقي تفاصيلها هنا.</p></div>';
 renderProgress();
 renderWeeklySchedule();
}

function renderWeeklySchedule(){
 const host=$("#weeklySchedule");if(!host)return;
 const names=["السبت","الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
 const base=new Date();base.setHours(12,0,0,0);
 const dow=(base.getDay()+1)%7;base.setDate(base.getDate()-dow+weekOffset*7);
 const days=names.map((name,i)=>{const date=new Date(base);date.setDate(base.getDate()+i);const key=localDateKey(date);const plans=data.plans.filter(p=>p.day===name);const done=plans.filter(p=>data.history.some(x=>x.title===p.name&&localDateKey(new Date(x.date))===key));return {name,date,key,plans,done}});
 if(!days.some(d=>d.key===selectedWeekDate))selectedWeekDate=days[0].key;
 const selected=days.find(d=>d.key===selectedWeekDate)||days[0];
 $("#weekRange").textContent=days[0].date.toLocaleDateString("ar-EG",{day:"numeric",month:"short"})+" — "+days[6].date.toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"});
 $("#weekDays").innerHTML=days.map(d=>`<button type="button" class="week-day ${d.key===selected.key?"selected":""} ${d.key===localDateKey(new Date())?"today":""}" data-week-day="${d.key}"><b>${d.name}</b><strong>${d.date.getDate()}</strong><small>${d.plans.length?d.done.length+"/"+d.plans.length+" مكتمل":"راحة"}</small></button>`).join("");
 $("#weekDayDetails").innerHTML=selected.plans.length?selected.plans.map(p=>{const complete=data.history.some(x=>x.title===p.name&&localDateKey(new Date(x.date))===selected.key);return `<article class="week-plan-card"><div class="week-plan-status">${complete?"✓":"○"}</div><div class="week-plan-copy"><b>${esc(p.name)}</b><small>${p.mode} · ${(p.exerciseIds||[]).length} تمارين</small></div><button type="button" class="mini-btn" data-week-plan="${p.id}">${complete?"إعادة الحصة":"ابدأ الحصة"}</button></article>`}).join(""):'<div class="empty-state week-rest"><span>🌿</span><b>يوم راحة</b><p>لا يوجد جدول محدد لهذا اليوم. الراحة جزء من التطور.</p></div>';
}

function renderProgress(){
 const weightItems=(data.weightHistory||[]).slice(-8);
 $("#weightChart").innerHTML=weightItems.length?renderBars(weightItems.map(x=>({label:new Date(x.date).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}),value:Number(x.weight),unit:"kg"}))):'<p class="empty-hint">سجّل وزنك من زر «تحديث الوزن» لعرض الرسم البياني.</p>';
 const select=$("#progressExercise"),previous=select.value;
 select.innerHTML=data.exercises.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("");
 if(previous&&data.exercises.some(x=>x.id===previous))select.value=previous;
 const ex=data.exercises.find(x=>x.id===select.value);
 if(!ex){$("#strengthSummary").innerHTML='<p class="empty-hint">أضف تمرينًا لبدء متابعة القوة.</p>';$("#strengthChart").innerHTML="";return}
 const sessions=data.history.map(h=>({date:h.date,sets:(h.details||[]).filter(d=>d.id===ex.id||d.name===ex.name).flatMap(d=>d.sets||[]).filter(z=>z.done!==false)})).filter(x=>x.sets.length);
 const points=sessions.map(s=>({label:new Date(s.date).toLocaleDateString("ar-EG",{day:"numeric",month:"short"}),value:Math.max(...s.sets.map(z=>Number(z.weight)||0)),unit:"kg"})).slice(-8);
 const best=points.length?Math.max(...points.map(x=>x.value)):0;
 const totalVolume=sessions.reduce((n,s)=>n+s.sets.reduce((m,z)=>m+(Number(z.weight)||0)*(Number(z.reps)||0),0),0),bestReps=points.length?Math.max(...sessions.flatMap(s=>s.sets.map(z=>Number(z.reps)||0))):0;
 $("#strengthSummary").innerHTML='<div class="strength-stat"><span>أفضل وزن مسجل</span><strong>'+(best?best+" kg":"—")+'</strong><small>'+sessions.length+' حصص · أعلى تكرارات في مجموعة '+bestReps+'</small></div><div class="strength-stat"><span>إجمالي حجم التدريب</span><strong>'+Math.round(totalVolume).toLocaleString("en-US")+' kg</strong><small>مجموع الوزن × التكرارات للمجموعات المكتملة</small></div>';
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
 $("#sessionExercises").innerHTML=exercises.map((x,i)=>`<div class="session-row"><b>${esc(x.name)} · ${x.sets} مجموعات</b><div class="set-list">${Array.from({length:x.sets},(_,j)=>`<div class="set-line"><span>Set ${j+1}</span><label class="set-done-label"><input type="checkbox" name="done-${i}-${j}" checked> تمت</label><label>الوزن kg<input type="number" min="0" step=".5" name="weight-${i}-${j}" placeholder="0"></label><label>التكرارات<input type="number" min="0" name="reps-${i}-${j}" value="${x.reps}"></label><button type="button" class="mini-btn rest-btn" data-rest="${x.rest||90}">راحة ${x.rest||90}s</button></div>`).join("")}</div></div>`).join("");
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
$("#exerciseForm").addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f),id=f.dataset.editId||crypto.randomUUID(),old=data.exercises.find(x=>x.id===id),item={...(old||{}),id,name:fd.get("name").trim(),mode:fd.get("mode"),muscle:fd.get("muscle").trim(),sets:+fd.get("sets"),reps:+fd.get("reps"),rest:+fd.get("rest")||90};const file=f.elements.image.files[0];const done=()=>{const i=data.exercises.findIndex(x=>x.id===id);if(i>=0)data.exercises[i]=item;else data.exercises.push(item);selectedMode=item.mode;document.querySelectorAll(".mode-card").forEach(b=>b.classList.toggle("selected",b.dataset.mode===selectedMode));delete f.dataset.editId;f.reset();$("#exerciseDialog h2").textContent="إضافة تمرين";$("#exerciseDialog").close();save();toast("تم حفظ التمرين")};if(f.elements.removeImage?.checked)delete item.image;if(file){if(!file.type.startsWith("image/")||file.size>12*1024*1024){toast("اختار صورة صالحة أقل من 12 ميجابايت");return}const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const scale=Math.min(1,960/im.width,640/im.height),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext("2d").drawImage(im,0,0,c.width,c.height);item.image=c.toDataURL("image/jpeg",.78);done()};im.onerror=()=>toast("تعذر قراءة الصورة");im.src=rd.result};rd.readAsDataURL(file)}else done()});
$("#planForm").addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f),id=f.dataset.editId||crypto.randomUUID(),p={id,name:fd.get("name").trim(),mode:fd.get("mode"),day:fd.get("day"),exerciseIds:selectedPlanExerciseIds()};const i=data.plans.findIndex(x=>x.id===id);if(i>=0)data.plans[i]=p;else data.plans.push(p);delete f.dataset.editId;f.reset();$("#planDialog h2").textContent="إنشاء جدول";$("#planDialog").close();save();toast("تم حفظ الجدول")});
$("#workoutForm").addEventListener("submit",e=>{
 e.preventDefault();clearInterval(restInterval);restInterval=null;
 const details=activeExercises.map((x,i)=>({id:x.id,name:x.name,sets:Array.from({length:x.sets},(_,j)=>({set:j+1,done:$(`[name="done-${i}-${j}"]`).checked,weight:$('[name="weight-'+i+'-'+j+'"]').value,reps:$('[name="reps-'+i+'-'+j+'"]').value}))}));
 data.history.push({id:crypto.randomUUID(),title:$("#sessionTitle").textContent,date:new Date().toISOString(),count:activeExercises.length,details});
 $("#workoutDialog").close();save();toast("عاش! تم تسجيل الحصة 💪")
});
$("#addExerciseBtn").onclick=()=>{delete $("#exerciseForm").dataset.editId;$("#exerciseForm").reset();$("#exerciseDialog h2").textContent="إضافة تمرين";$("#exerciseDialog").showModal()};
if($("#weekPrev"))$("#weekPrev").onclick=()=>{weekOffset--;selectedWeekDate="";renderWeeklySchedule()};
if($("#weekNext"))$("#weekNext").onclick=()=>{weekOffset++;selectedWeekDate="";renderWeeklySchedule()};
if($("#weekToday"))$("#weekToday").onclick=()=>{weekOffset=0;selectedWeekDate=localDateKey(new Date());renderWeeklySchedule()};
$("#createPlanBtn").onclick=()=>{const f=$("#planForm");delete f.dataset.editId;f.reset();$("#planDialog h2").textContent="إنشاء جدول";renderPlanExerciseChoices();$("#planDialog").showModal()};
function renderPlanExerciseChoices(selected=[]){const mode=$("#planForm [name=mode]").value,items=data.exercises.filter(x=>x.mode===mode),host=$("#planExercises");host.innerHTML=items.length?items.map(x=>`<label class="plan-exercise-choice"><input type="checkbox" name="planExercise" value="${x.id}" ${selected.includes(x.id)?"checked":""}><span>${esc(x.name)}</span><small>${esc(x.muscle)}</small></label>`).join(""):'<p class="muted plan-no-exercises">أضف تمارين من نفس المكان أولًا.</p>'}
 function selectedPlanExerciseIds(){return [...document.querySelectorAll('input[name="planExercise"]:checked')].map(x=>x.value)}
 $("#planForm [name=mode]").onchange=()=>renderPlanExerciseChoices();
$("#weightBtn").onclick=()=>{const v=prompt("اكتب وزنك الحالي بالكيلو:");if(v!==null&&Number(v)>0){data.weight=Number(v);data.weightHistory=data.weightHistory||[];data.weightHistory.push({weight:Number(v),date:new Date().toISOString()});save();toast("تم تسجيل وزنك")}};
$("#muscleFilter").onchange=render;
document.querySelectorAll(".mode-card").forEach(b=>b.onclick=()=>{selectedMode=b.dataset.mode;document.querySelectorAll(".mode-card").forEach(x=>x.classList.toggle("selected",x===b));if(selectedMode==="Gym"){const host=$("#gymLibrary");if(host)host.hidden=false}render()});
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

document.addEventListener("change",e=>{
 const input=e.target.closest("[data-home-image],[data-exercise-image],[data-routine-image]");
 if(!input||!input.files||!input.files[0])return;
 const file=input.files[0];
 if(!file.type.startsWith("image/")){toast("اختار ملف صورة صالح");return}
 if(file.size>12*1024*1024){toast("حجم الصورة كبير؛ اختار صورة أقل من 12 ميجابايت");input.value="";return}
 const reader=new FileReader();
 reader.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const maxW=960,maxH=640,scale=Math.min(1,maxW/img.width,maxH/img.height);
   const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const dataUrl=canvas.toDataURL("image/jpeg",0.78);
   const routine=input.dataset.routineImage;
   const [mode,id]=routine?routine.split(":"):(input.dataset.exerciseImage?input.dataset.exerciseImage.split(":"):["home",input.dataset.homeImage]);
   const bucket=routine?mode:(mode==="gym"?"gymImages":"homeImages");data[bucket]=data[bucket]||{};data[bucket][id]=dataUrl;
   try{save();toast("تم حفظ صورة التمرين على جهازك")}catch(err){delete data[bucket][id];toast("مساحة التخزين غير كافية؛ جرّب صورة أصغر")}
  };
  img.onerror=()=>toast("تعذر قراءة الصورة");
  img.src=reader.result;
 };
 reader.onerror=()=>toast("تعذر فتح الصورة");
 reader.readAsDataURL(file);
});
document.addEventListener("click",e=>{
 const remove=e.target.closest("[data-home-image-remove],[data-exercise-image-remove],[data-routine-image-remove]");
 if(remove&&confirm("تحذف الصورة الخاصة بهذا التمرين؟")){if(remove.dataset.routineImageRemove){const [bucket,id]=remove.dataset.routineImageRemove.split(":");delete (data[bucket]||{})[id]}else if(remove.dataset.exerciseImageRemove){const [mode,id]=remove.dataset.exerciseImageRemove.split(":");delete (mode==="gym"?data.gymImages:data.homeImages)[id]}else delete data.homeImages[remove.dataset.homeImageRemove];save();render();toast("تم حذف الصورة")}
});
document.addEventListener("click",e=>{const wd=e.target.closest("[data-week-day]");if(wd){selectedWeekDate=wd.dataset.weekDay;renderWeeklySchedule()}const wp=e.target.closest("[data-week-plan]");if(wp){const plan=data.plans.find(x=>x.id===wp.dataset.weekPlan);if(plan)openSession(plan.name,(plan.exerciseIds||[]).map(id=>data.exercises.find(x=>x.id===id)).filter(Boolean))}const d=e.target.closest("[data-delete]");if(d&&confirm("تحذف التمرين؟")){data.exercises=data.exercises.filter(x=>x.id!==d.dataset.delete);data.plans.forEach(p=>p.exerciseIds=(p.exerciseIds||[]).filter(id=>id!==d.dataset.delete));save()}const edit=e.target.closest("[data-edit-exercise]");if(edit){const x=data.exercises.find(v=>v.id===edit.dataset.editExercise);if(x){const f=$("#exerciseForm");f.dataset.editId=x.id;f.elements.name.value=x.name;f.elements.mode.value=x.mode;f.elements.muscle.value=x.muscle;f.elements.sets.value=x.sets;f.elements.reps.value=x.reps;f.elements.rest.value=x.rest||90;if(f.elements.removeImage)f.elements.removeImage.checked=false;$("#exerciseDialog h2").textContent="تعديل التمرين";$("#exerciseDialog").showModal()}}const s=e.target.closest("[data-start]");if(s){const x=data.exercises.find(x=>x.id===s.dataset.start);if(x)openSession(x.name,[x])}const p=e.target.closest("[data-plan]");if(p){const plan=data.plans.find(x=>x.id===p.dataset.plan);if(plan)openSession(plan.name,(plan.exerciseIds||[]).map(id=>data.exercises.find(x=>x.id===id)).filter(Boolean))}const ep=e.target.closest("[data-edit-plan]");if(ep){const p=data.plans.find(x=>x.id===ep.dataset.editPlan);if(p){const f=$("#planForm");f.dataset.editId=p.id;f.elements.name.value=p.name;f.elements.mode.value=p.mode;f.elements.day.value=p.day||"";renderPlanExerciseChoices(p.exerciseIds||[]);$("#planDialog h2").textContent="تعديل الجدول";$("#planDialog").showModal()}}const dp=e.target.closest("[data-delete-plan]");if(dp&&confirm("تحذف الجدول؟")){data.plans=data.plans.filter(p=>p.id!==dp.dataset.deletePlan);save()}if(e.target.matches("[data-rest]"))startRestTimer(+e.target.dataset.rest);if(e.target.id==="pauseRest")pauseOrResumeRest();if(e.target.id==="skipRest")skipRestTimer();if(e.target.matches("[data-close]"))e.target.closest("dialog").close()});
$("#todayDate").textContent=new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"short"});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true}else toast("من قائمة المتصفح اختار إضافة إلى الشاشة الرئيسية")};
if("serviceWorker" in navigator){
 let refreshing=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(refreshing)return;refreshing=true;window.location.reload()});
 window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=37",{updateViaCache:"none"}).then(reg=>reg.update()).catch(err=>console.error("Service worker update:",err)));
}
// Independent collapsible controls for the warm-up and stretching sections.
["warmupSection","stretchSection"].forEach(id=>{
 const section=document.getElementById(id);
 if(!section)return;
 const key="athlete-reset-"+id+"-open";
 try{
  const saved=localStorage.getItem(key);
  if(saved==="true")section.open=true;
  else if(saved==="false")section.open=false;
 }catch(error){}
 section.addEventListener("toggle",()=>{
  try{localStorage.setItem(key,section.open?"true":"false")}catch(error){}
 });
});
render();