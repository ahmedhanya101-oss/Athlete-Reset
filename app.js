const KEY="athlete-reset-v1";
const initial={exercises:[{id:"bench-press",name:"Bench Press",mode:"Gym",muscle:"Chest",sets:3,reps:12,rest:90}],plans:[],history:[],weight:null,weightHistory:[],streak:0};
let data=load();data.weightHistory=data.weightHistory||[];data.homeImages=data.homeImages||{};data.gymImages=data.gymImages||{};let selectedMode="Gym",installPrompt=null,activeExercises=[],restInterval=null,restRemaining=0,restPaused=false;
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
const exercisePhotoPaths={"bench-press":"Barbell_Bench_Press_-_Medium_Grip/0.jpg","incline-push-up":"Incline_Push-Up/0.jpg","superman":"Superman/0.jpg","arm-circles":"Arm_Circles/0.jpg","close-push-up":"Close-Grip_Push-Up_off_of_a_Dumbbell/0.jpg","bodyweight-squat":"Bodyweight_Squat/0.jpg","calf-raise":"Rocking_Standing_Calf_Raise/0.jpg","plank":"Plank/0.jpg","dead-bug":"Dead_Bug/0.jpg","mountain-climber":"Mountain_Climbers/0.jpg","gym-bench-press":"Barbell_Bench_Press_-_Medium_Grip/0.jpg","gym-incline-db-press":"Incline_Dumbbell_Press/0.jpg","gym-lat-pulldown":"Wide-Grip_Lat_Pulldown/0.jpg","gym-seated-row":"Seated_Cable_Rows/0.jpg","gym-one-arm-row":"One-Arm_Dumbbell_Row/0.jpg","gym-back-extension":"Hyperextensions_Back_Extensions/0.jpg","gym-shoulder-press":"Dumbbell_Shoulder_Press/0.jpg","gym-face-pull":"Face_Pull/0.jpg","gym-barbell-curl":"Barbell_Curl/0.jpg","gym-hammer-curl":"Alternate_Hammer_Curl/0.jpg","gym-triceps-pushdown":"Triceps_Pushdown/0.jpg","gym-overhead-extension":"Cable_Rope_Overhead_Triceps_Extension/0.jpg","gym-squat":"Barbell_Squat/0.jpg","gym-leg-press":"Leg_Press/0.jpg","gym-leg-extension":"Leg_Extensions/0.jpg","gym-seated-calf":"Seated_Calf_Raise/0.jpg","gym-crunch-machine":"Cable_Crunch/0.jpg","gym-plank":"Plank/0.jpg","gym-hip-thrust":"Barbell_Hip_Thrust/0.jpg","gym-cable-kickback":"Glute_Kickback/0.jpg","gym-adductor":"Adductor/0.jpg","gym-shrug":"Dumbbell_Shrug/0.jpg","gym-deadlift":"Romanian_Deadlift/0.jpg","hip-circles":"Hip_Circles_prone/0.jpg","inchworm":"Inchworm/0.jpg","ankle-circles":"Ankle_Circles/0.jpg","wrist-circles":"Wrist_Circles/0.jpg","cross-body-shoulder":"Shoulder_Stretch/0.jpg","triceps-stretch":"Overhead_Triceps/0.jpg","lat-stretch":"Childs_Pose/0.jpg","hamstring-stretch":"Hamstring_Stretch/0.jpg","quad-stretch":"Quad_Stretch/0.jpg","hip-flexor-stretch":"Kneeling_Hip_Flexor/0.jpg","butterfly-stretch":"Butterfly/0.jpg","adductor-rockback":"Adductor/0.jpg","overhead-lat-stretch":"Overhead_Lat/0.jpg","seated-glute-stretch":"Seated_Glute/0.jpg","push-up":"Pushups_Close_and_Wide_Hand_Positions/0.jpg","wide-push-up":"Push-Up_Wide/0.jpg","bird-dog":"Superman/0.jpg","reverse-snow-angel":"Shoulder_Stretch/0.jpg","pike-push-up":"Handstand_Push-Ups/0.jpg","wall-slide":"Shoulder_Stretch/0.jpg","chair-dip":"Bench_Dips/0.jpg","towel-curl":"Standing_Towel_Triceps_Extension/0.jpg","reverse-lunge":"Bodyweight_Walking_Lunge/0.jpg","glute-bridge":"Butt_Lift_Bridge/0.jpg","donkey-kick":"Glute_Kickback/0.jpg","fire-hydrant":"Side_Leg_Raises/0.jpg","single-leg-calf":"Calf_Raise_On_A_Dumbbell/0.jpg","crunch":"Crunches/0.jpg","wrist-curl":"Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg","reverse-wrist-curl":"Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg","burpee":"Freehand_Jump_Squat/0.jpg","wall-sit":"Chair_Squat/0.jpg","gym-chest-fly":"Dumbbell_Flyes/0.jpg","gym-cable-fly":"Cable_Crossover/0.jpg","gym-lateral-raise":"Side_Lateral_Raise/0.jpg","gym-rear-delt-fly":"Dumbbell_Lying_Rear_Lateral_Raise/0.jpg","gym-leg-curl":"Lying_Leg_Curls/0.jpg","gym-calf-raise":"Standing_Dumbbell_Calf_Raise/0.jpg","gym-hanging-knee":"Hanging_Leg_Raise/0.jpg","gym-abductor":"Thigh_Abductor/0.jpg","march":"Walking_Treadmill/0.jpg","shoulder-rolls":"Shoulder_Circles/0.jpg","leg-swings":"Standing_Hamstring_and_Calf_Stretch/0.jpg","cat-cow":"Cat_Stretch/0.jpg","thoracic-rotation":"Spinal_Stretch/0.jpg","wall-slides":"Shoulder_Stretch/0.jpg","glute-bridge-warmup":"Butt_Lift_Bridge/0.jpg","high-knees":"Fast_Skipping/0.jpg","chest-stretch":"Chest_And_Front_Of_Shoulder_Stretch/0.jpg","calf-stretch":"Calf_Stretch_Hands_Against_Wall/0.jpg","glute-stretch":"Seated_Glute/0.jpg","cobra-stretch":"Childs_Pose/0.jpg","lying-spinal-twist":"Spinal_Stretch/0.jpg","side-body-stretch":"Dumbbell_Side_Bend/0.jpg","neck-side-stretch":"Side_Neck_Stretch/0.jpg","wrist-flexor-stretch":"Wrist_Circles/0.jpg","wrist-extensor-stretch":"Wrist_Circles/0.jpg","standing-calf-soleus":"Calf_Stretch_Elbows_Against_Wall/0.jpg"};
const exercisePhoto=(id)=>exercisePhotoPaths[id]?'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'+exercisePhotoPaths[id]:'';

function renderPrepLibraries(){
 const ensurePrepHost=(id,title,subtitle,icon)=>{
  if($("#"+id))return;
  const section=document.createElement("section");
  section.className="prep-section";
  section.innerHTML='<div class="prep-section-title"><span>'+icon+'</span><div><b>'+title+'</b><small>'+subtitle+'</small></div></div><div id="'+id+'"></div>';
  const anchor=$("#homeLibrary")||$("#gymLibrary")||$("#exerciseList");
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(section,anchor);
 };
 ensurePrepHost("warmupLibrary","Warm-up","تسخين قبل بداية الحصة","🔥");
 ensurePrepHost("stretchLibrary","Post-Workout Stretching","استطالة وتهدئة بعد الحصة","🧘");
 const renderCards=(hostId,title,subtitle,catalog,bucket,kind)=>{const host=$("#"+hostId);if(!host)return;host.innerHTML='<div class="home-library-head"><div><b>'+title+'</b><small>'+subtitle+'</small></div><span>'+catalog.length+' تمارين</span></div><div class="home-exercise-grid">'+catalog.map(x=>{const image=(data[bucket]||{})[x.id];const imageBox=image?'<img class="home-exercise-art personal-exercise-image" src="'+image+'" alt="صورة '+esc(x.name)+'" loading="lazy">' :homeIllustration({...x,muscle:x.area||"Full Body"});return '<article class="home-exercise-card">'+imageBox+'<div class="home-exercise-copy"><span class="home-muscle">'+x.area+'</span><b>'+x.name+'</b><p>'+x.how+'</p><small>المدة المقترحة: '+x.duration+'</small><div class="exercise-image-actions"><label class="image-upload-label" for="'+kind+'-image-'+x.id+'">'+(image?'تغيير الصورة':'＋ أضف صورة من جهازك')+'</label><input class="home-image-input" id="'+kind+'-image-'+x.id+'" type="file" accept="image/*" data-routine-image="'+bucket+':'+x.id+'">'+(image?'<button type="button" class="image-remove-btn" data-routine-image-remove="'+bucket+':'+x.id+'">حذف الصورة</button>':'')+'</div></div></article>'}).join("")+'</div>'};
 renderCards("warmupLibrary","تمارين التسخين قبل التمرين","حوالي 8–10 دقائق — نفس المكتبة للبيت والجيم",warmupCatalog,"warmupImages","warmup");
 renderCards("stretchLibrary","تمارين الاستطالة بعد التمرين","حوالي 8–12 دقيقة — نفس المكتبة للبيت والجيم، دون نط أو ألم",stretchCatalog,"stretchImages","stretch");
}

function homeIllustration(ex){
 const key=((ex.id||"")+" "+(ex.name||"")+" "+(ex.how||"")).toLowerCase();
 let kind=ex.kind||"stand";
 if(/push|press|fly|dip|plank|mountain|burpee|inchworm/.test(key))kind="floor";
 if(/squat|leg.press|leg extension|leg curl|deadlift|romanian|lunge|calf|hip thrust|glute bridge/.test(key))kind="squat";
 if(/row|pulldown|face.pull|curl|kickback|shrug/.test(key))kind="row";
 if(/arm.circle|wall.slide|shoulder.roll|neck|wrist|stretch|rotation|march|high.knee|leg.swing/.test(key))kind="stand";
 if(/bird.dog|donkey|fire.hydrant|cat.cow|adductor.rockback/.test(key))kind="floor";
 if(/bridge|hip.thrust/.test(key))kind="bridge";
 if(/lunge/.test(key))kind="lunge";
 if(/plank|mountain|inchworm/.test(key))kind="plank";
 if(/dip/.test(key))kind="dip";
 if(/pike/.test(key))kind="pike";
 if(/incline.push/.test(key))kind="incline";
 const poses={
 floor:[["M18 53 L43 61 L76 61 L103 61","M43 61 L31 82 L16 82","M76 61 L89 81 L108 81","M18 53 L8 49"],["M18 48 L43 56 L76 56 L103 56","M43 56 L31 82 L16 82","M76 56 L89 81 L108 81","M18 48 L8 44"]],
 incline:[["M18 53 L43 61 L76 61 L103 61","M43 61 L31 82 L16 82","M76 61 L89 81 L108 81"],["M18 48 L43 56 L76 56 L103 56","M43 56 L31 82 L16 82","M76 56 L89 81 L108 81"]],
 pike:[["M18 78 L43 55 L73 34 L101 68","M43 55 L25 82","M73 34 L91 24"],["M18 78 L43 55 L73 34 L101 68","M43 55 L25 82","M73 34 L91 24"]],
 squat:[["M62 27 L62 51 L45 64 L34 84","M62 51 L80 64 L94 84","M62 37 L39 47 L30 60","M62 37 L85 47 L94 60"],["M62 27 L57 48 L39 63 L34 84","M57 48 L83 63 L98 84","M60 36 L39 46 L30 59","M60 36 L84 46 L95 59"]],
 lunge:[["M62 27 L62 49 L44 61 L26 83","M62 49 L86 58 L105 80","M62 36 L39 46 L31 58","M62 36 L84 46 L93 58"],["M62 27 L57 48 L39 63 L25 83","M57 48 L88 59 L107 80","M60 36 L38 46 L30 58","M60 36 L85 46 L95 58"]],
 bridge:[["M15 70 L39 70 L62 52 L83 57 L107 80","M62 52 L56 81","M83 57 L91 81"],["M15 70 L39 70 L62 40 L83 51 L107 80","M62 40 L56 81","M83 51 L91 81"]],
 plank:[["M18 54 L43 62 L76 62 L103 62","M43 62 L33 83 L16 83","M76 62 L89 82 L108 82"],["M18 54 L43 62 L76 62 L103 62","M43 62 L33 83 L16 83","M76 62 L89 82 L108 82"]],
 dip:[["M58 28 L58 51 L39 64 L39 83","M58 51 L79 64 L79 83","M58 37 L32 47 L18 47","M58 37 L84 47 L100 47"],["M58 28 L58 45 L39 59 L39 83","M58 45 L79 59 L79 83","M58 37 L32 47 L18 47","M58 37 L84 47 L100 47"]],
 row:[["M62 28 L55 53 L39 63 L30 82","M55 53 L78 63 L94 82","M58 37 L39 45 L28 55","M58 37 L79 43 L91 53"],["M62 28 L55 53 L39 63 L30 82","M55 53 L78 63 L94 82","M58 37 L44 52 L57 57","M58 37 L73 52 L59 57"]],
 stand:[["M62 27 L62 54 L48 82","M62 54 L77 82","M62 37 L39 49 L30 62","M62 37 L85 49 L94 62"],["M62 27 L62 54 L48 82","M62 54 L77 82","M62 37 L31 42 L23 52","M62 37 L93 42 L101 52"]]
 };
 const frames=poses[kind]||poses.stand, muscle=ex.muscle||ex.area||"Full Body";
 const target=({Chest:[62,43],Back:[77,48],Shoulders:[62,34],Arms:[42,51],Legs:[76,72],Glutes:[78,60],Calves:[88,76],Abs:[62,53],Forearms:[39,57],"Full Body":[62,52],Hips:[76,60],"Inner Thighs":[68,72],Abdominals:[62,52],Neck:[62,22],"Side Body":[72,43],Ankles:[88,82]})[muscle]||[62,52];
 const figure=(parts,dx)=>'<g transform="translate('+dx+',0)"><circle cx="62" cy="17" r="9" class="anatomy-head"/><path d="M55 29 Q62 26 69 29 L73 51 Q62 57 51 51 Z" class="anatomy-torso"/><path d="'+parts.join(" ")+'" class="anatomy-limbs"/><g class="anatomy-joints"><circle cx="62" cy="29" r="3.5"/><circle cx="62" cy="51" r="3.5"/></g><ellipse cx="'+target[0]+'" cy="'+target[1]+'" rx="9" ry="6" class="anatomy-target"/></g>';
 const arrow=/hold|stretch|wall.sit/.test(key)?'<path class="anatomy-arrow" d="M166 62h25"/>':'<path class="anatomy-arrow" d="M166 62h26m-8 -7 8 7 -8 7"/>';
 return '<svg class="home-exercise-art detailed-art" viewBox="0 0 360 128" role="img" aria-label="رسم تشريحي توضيحي لتمرين '+esc(ex.name)+'، وضعية البداية والنهاية"><g class="anatomy-panel"><rect x="3" y="3" width="170" height="115" rx="12"/><rect x="187" y="3" width="170" height="115" rx="12"/></g>'+figure(frames[0],12)+figure(frames[1],196)+'<g class="anatomy-labels"><text x="88" y="111">START</text><text x="272" y="111">FINISH</text></g>'+arrow+'</svg>';
}
const homeImageTiles={"wide-push-up":2,"incline-push-up":4,"superman":17,"bird-dog":16,"pike-push-up":6,"close-push-up":3,"chair-dip":26,"bodyweight-squat":7,"reverse-lunge":11,"donkey-kick":15,"calf-raise":14,"single-leg-calf":14,"plank":18,"mountain-climber":20,"wall-sit":27};
function renderHomeLibrary(){
 const host=$("#homeLibrary");if(!host)return;
 const muscle=$("#muscleFilter").value;
 const items=homeCatalog.filter(x=>muscle==="all"||x.muscle===muscle);
 host.hidden=selectedMode!=="Home";
 host.innerHTML=selectedMode!=="Home"?"":'<div class="home-library-head"><div><b>مكتبة التمارين المنزلية</b><small>أضف صورتك الخاصة لكل تمرين من هاتفك</small></div><span>'+items.length+' تمرين</span></div><div class="home-exercise-grid">'+items.map(x=>{
 const image=data.homeImages[x.id];
 const imageBox=image?'<img class="home-exercise-art personal-exercise-image" src="'+image+'" alt="صورة تمرين '+esc(x.name)+'" loading="lazy">':homeIllustration(x);
 return '<article class="home-exercise-card">'+imageBox+'<div class="home-exercise-copy"><span class="home-muscle">'+x.muscle+'</span><b>'+x.name+'</b><p>'+x.how+'</p><small>مقترح: '+x.sets+' مجموعات × '+x.reps+(x.muscle==="Abs"&&["plank","wall-sit"].includes(x.id)?" ثانية":" تكرار")+'</small><em>'+x.tip+'</em><div class="exercise-image-actions"><label class="secondary-btn image-upload-label" for="home-image-'+x.id+'">'+(image?'تغيير الصورة':'＋ أضف صورة من جهازك')+'</label><input class="home-image-input" id="home-image-'+x.id+'" type="file" accept="image/*" data-home-image="'+x.id+'">'+(image?'<button type="button" class="image-remove-btn" data-home-image-remove="'+x.id+'">حذف الصورة</button>':'')+'</div><button class="primary-btn home-add-btn" data-home-add="'+x.id+'">＋ أضف لتماريني</button></div></article>';
 }).join("")+'</div>';
}
function renderGymLibrary(){
 const host=$("#gymLibrary");if(!host)return;
 const muscle=$("#muscleFilter").value;
 const items=gymCatalog.filter(x=>muscle==="all"||x.muscle===muscle);
 host.hidden=selectedMode!=="Gym";
 host.innerHTML=selectedMode!=="Gym"?"":'<div class="home-library-head"><div><b>مكتبة تمارين الجيم</b><small>تمارين بالأوزان والأجهزة — أضف صورك الخاصة</small></div><span>'+items.length+' تمرين</span></div><div class="home-exercise-grid">'+items.map(x=>{
 const image=data.gymImages[x.id];
 const imageBox=image?'<img class="home-exercise-art personal-exercise-image" src="'+image+'" alt="صورة تمرين '+esc(x.name)+'" loading="lazy">':homeIllustration(x);
 return '<article class="home-exercise-card">'+imageBox+'<div class="home-exercise-copy"><span class="home-muscle">'+x.muscle+'</span><b>'+x.name+'</b><p>'+x.how+'</p><small>مقترح: '+x.sets+' مجموعات × '+x.reps+' تكرار</small><div class="exercise-image-actions"><label class="secondary-btn image-upload-label" for="gym-image-'+x.id+'">'+(image?'تغيير الصورة':'＋ أضف صورة من جهازك')+'</label><input class="home-image-input" id="gym-image-'+x.id+'" type="file" accept="image/*" data-exercise-image="gym:'+x.id+'">'+(image?'<button type="button" class="image-remove-btn" data-exercise-image-remove="gym:'+x.id+'">حذف الصورة</button>':'')+'</div><button class="primary-btn home-add-btn" data-gym-add="'+x.id+'">＋ أضف لتماريني</button></div></article>';
 }).join("")+'</div>';
}
function render(){
 $("#exerciseCount").textContent=data.exercises.length;
 $("#totalCount").textContent=data.history.length;
 $("#weekCount").innerHTML=data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length+' <small>/ 3</small>';
 $("#weekProgress").style.width=Math.min(100,data.history.filter(x=>Date.now()-new Date(x.date).getTime()<7*86400000).length/3*100)+"%";
 $("#weightValue").innerHTML=(data.weight??"—")+' <small>kg</small>';
 $("#streakValue").textContent=data.streak||0;
 const muscle=$("#muscleFilter").value;
 try{renderPrepLibraries()}catch(err){console.error("Warm-up / stretching:",err)}
 try{renderHomeLibrary()}catch(err){console.error("Home library:",err)}
 try{renderGymLibrary()}catch(err){console.error("Gym library:",err);const host=$("#gymLibrary");if(host){host.hidden=false;host.innerHTML='<div class="empty-state"><b>تعذر تحميل مكتبة الجيم</b><p>أعد تحميل التطبيق وحاول مرة أخرى.</p></div>'}}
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
document.addEventListener("click",e=>{const gymAdd=e.target.closest("[data-gym-add]");if(gymAdd){const x=gymCatalog.find(v=>v.id===gymAdd.dataset.gymAdd);if(x&&!data.exercises.some(v=>v.id==="gym-"+x.id)){data.exercises.push({id:"gym-"+x.id,name:x.name,mode:"Gym",muscle:x.muscle,sets:x.sets,reps:x.reps,rest:x.rest,how:x.how});save();render();toast("تمت إضافة التمرين لقائمتك")}else if(x)toast("التمرين موجود بالفعل في قائمتك")}const add=e.target.closest("[data-home-add]");if(add){const x=homeCatalog.find(v=>v.id===add.dataset.homeAdd);if(x&&!data.exercises.some(v=>v.id==="home-"+x.id)){data.exercises.push({id:"home-"+x.id,name:x.name,mode:"Home",muscle:x.muscle,sets:x.sets,reps:x.reps,rest:x.rest,how:x.how});save();toast("تمت إضافة التمرين لقائمتك")}else if(x)toast("التمرين موجود بالفعل في قائمتك")}const d=e.target.closest("[data-delete]");if(d&&confirm("تحذف التمرين؟")){data.exercises=data.exercises.filter(x=>x.id!==d.dataset.delete);save()}const s=e.target.closest("[data-start]");if(s){const x=data.exercises.find(x=>x.id===s.dataset.start);openSession(x.name,[x])}const p=e.target.closest("[data-plan]");if(p){const plan=data.plans.find(x=>x.id===p.dataset.plan);openSession(plan.name,plan.exerciseIds.map(id=>data.exercises.find(x=>x.id===id)).filter(Boolean))}if(e.target.matches("[data-rest]"))startRestTimer(+e.target.dataset.rest);if(e.target.id==="pauseRest")pauseOrResumeRest();if(e.target.id==="skipRest")skipRestTimer();if(e.target.matches("[data-close]"))e.target.closest("dialog").close()});
$("#todayDate").textContent=new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"short"});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true}else toast("من قائمة المتصفح اختار إضافة إلى الشاشة الرئيسية")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=27").catch(()=>{}));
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