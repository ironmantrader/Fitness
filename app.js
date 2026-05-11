(function() {
  if (!window.React || !window.ReactDOM) {
    document.getElementById('app').innerHTML = '<div class="inner" style="color:#d63384;padding:2rem;text-align:center">Failed to load libraries. Please check connection and refresh.</div>';
    return;
  }

const { useState, useEffect, useMemo, useRef } = React;
const h = React.createElement;

// localStorage wrapper
const saveData = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { console.warn('Save failed:', e); } };
const loadData = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch(e) { return null; } };

const DW = {
  monday: { name: 'Chest + Triceps + Core', icon: '🔥', exercises: [
    { name: 'Barbell Bench Press', sets: '4 × 6-8', start: '40-42.5 kg', main: true },
    { name: 'Incline DB Press 30°', sets: '3 × 8-10', start: 'DB 14-16 kg', main: false },
    { name: 'Chest Press Machine', sets: '3 × 10-12', start: '37.5 kg', main: false },
    { name: 'Cable Fly low-to-high', sets: '3 × 12-15', start: 'Light-mid', main: false },
    { name: 'Close-Grip Bench Press', sets: '3 × 8-10', start: '25-27.5 kg', main: false },
    { name: 'Triceps Rope Pushdown', sets: '3 × 12-15', start: 'Mid', main: false },
    { name: 'Overhead Tricep Extension', sets: '3 × 12-15', start: 'Mid', main: false },
    { name: 'Cable Crunch', sets: '3 × 15', start: 'Mid', main: false },
    { name: 'Pallof Press', sets: '3 × 10/side', start: 'Light-mid', main: false },
  ]},
  tuesday: { name: 'Legs (Foot-Protected)', icon: '🦵', exercises: [
    { name: 'Leg Press 45° sled', sets: '4 × 8-10', start: '25-30 kg', main: true },
    { name: 'Hack Squat Machine', sets: '3 × 10-12', start: 'Mid-heavy', main: false },
    { name: 'Romanian Deadlift DB', sets: '3 × 10-12', start: 'DB 14-18 kg', main: false },
    { name: 'Leg Curl', sets: '4 × 10-12', start: '50 kg', main: false },
    { name: 'Leg Extension', sets: '4 × 12-15', start: '50 kg', main: false },
    { name: 'Hip Abduction', sets: '3 × 15', start: '35 kg', main: false },
    { name: 'Glute Bridge / Hip Thrust', sets: '3 × 12-15', start: 'Mid-heavy', main: false },
    { name: 'Standing Calf Raise', sets: '4 × 12-15', start: 'Mid', main: false },
    { name: 'Recovery Walk', sets: '20-30 min', start: 'Zone 1-2', main: false },
  ]},
  wednesday: { name: 'REST FULL', icon: '🌙', exercises: [] },
  thursday: { name: 'Shoulders + Triceps', icon: '⚡', exercises: [
    { name: 'Seated DB Shoulder Press', sets: '4 × 6-8', start: 'DB 14-16 kg', main: true },
    { name: 'Machine Shoulder Press', sets: '3 × 10-12', start: '32.5 kg', main: false },
    { name: 'Lateral Raise DB', sets: '4 × 12-15', start: 'DB 6-8 kg', main: false },
    { name: 'Cable Lateral Raise', sets: '3 × 12-15', start: 'Light', main: false },
    { name: 'Rear Delt Fly Machine', sets: '4 × 12-15', start: '17.5 kg', main: false },
    { name: 'Face Pull Cable', sets: '3 × 15', start: 'Light-mid', main: false },
    { name: 'Triceps Dip', sets: '3 × 8-12', start: 'BW', main: false },
    { name: 'Triceps Kickback', sets: '3 × 12', start: 'DB 7-8 kg', main: false },
  ]},
  friday: { name: 'Back + Biceps + Core', icon: '💪', exercises: [
    { name: 'Lat Pulldown wide grip', sets: '4 × 8-10', start: '26-28 kg', main: true },
    { name: 'Barbell Row', sets: '4 × 8-10', start: 'Mid-heavy', main: true },
    { name: 'Seated Cable Row', sets: '3 × 10-12', start: '26-28 kg', main: false },
    { name: 'Single-Arm DB Row', sets: '3 × 10/side', start: 'DB 16-20 kg', main: false },
    { name: 'Pull-up / Assisted', sets: '3 × max', start: 'BW', main: false },
    { name: 'Dumbbell Curl', sets: '3 × 10-12', start: 'DB 7-8 kg', main: false },
    { name: 'Hammer Curl', sets: '3 × 10-12', start: 'DB 7-8 kg', main: false },
    { name: 'Side Plank', sets: '3 × 30-45s/side', start: 'BW', main: false },
    { name: 'Hanging Knee Raise', sets: '3 × 12-15', start: 'BW', main: false },
  ]},
  saturday: { name: 'Long Cardio (Bike)', icon: '🚴', exercises: [
    { name: 'Week 1: Bike Z2 + 4×3min', sets: '60 min', start: 'HR 60-70% + Z4', main: false },
    { name: 'Week 2: Bike Z2 long', sets: '90 min', start: 'HR 60-70%', main: false },
    { name: 'Week 3: Bike Z2 + 6×1min', sets: '75 min', start: 'HR 60-70% + max', main: false },
    { name: 'Week 4 Deload: Easy bike', sets: '45 min', start: 'HR 50-65%', main: false },
  ]},
  sunday: { name: 'REST FULL', icon: '🌙', exercises: [] },
};

const DM = [
  { time: '06:30', name: 'Pre-Workout', kcal: 250, items: ['กล้วยสุก 1 ลูก', 'Whey 1 scoop (30g) ผสมน้ำ 250ml'], tip: 'ทำเสร็จใน 1 นาที, ย่อยทันเทรน 07:00' },
  { time: '09:30', name: 'Breakfast', kcal: 615, items: ['ข้าวสวย 150g', 'อกไก่ผัด/นึ่ง 80g', 'ไข่ดาว 2 ฟอง', 'ผัดผัก + น้ำมันมะกอก 1 ช้อนชา', 'ผลไม้ 1 ส่วน'], tip: 'Meal prep ทำคืนก่อน อุ่นที่ออฟฟิศ' },
  { time: '12:00', name: 'Lunch', kcal: 700, items: ['ข้าวสวย 150g', 'อกไก่/ปลา/หมูสันใน 130g', 'ไข่ต้ม 1 ฟอง', 'ผัก + น้ำมันมะกอก 1 ช้อนโต๊ะ', 'ผลไม้ 1 ส่วน'], tip: 'หมุนเวียนเนื้อ' },
  { time: '17:00', name: 'Dinner ⭐ Last Meal', kcal: 785, items: ['ข้าวสวย 150g', 'เต้าหู้แข็ง 80g', 'ไข่ดาว 1 ฟอง', 'ผัด + น้ำมันมะกอก 1 ช้อนโต๊ะ', 'Whey 1 scoop + นมจืด 250ml'], tip: 'Casein-like effect — protein ป้อนกล้ามข้ามคืน 14 ชม.' },
];

const DS = [
  { category: 'Protein', items: [
    { name: 'อกไก่', qty: '1 kg', price: '150-200', store: 'Tops', done: false },
    { name: 'ปลานิล/แซลมอน', qty: '500g', price: '200-350', store: 'Tops', done: false },
    { name: 'หมูสันใน', qty: '300g', price: '120-150', store: 'ตลาด', done: false },
    { name: 'ไข่ไก่', qty: '1 แผง', price: '120-140', store: '7-11', done: false },
    { name: 'เต้าหู้แข็ง', qty: '7 ก้อนเล็ก', price: '70-100', store: 'Tops', done: false },
    { name: 'นมจืด UHT', qty: '10 กล่อง', price: '180-220', store: 'Tops', done: false },
  ]},
  { category: 'Carbs', items: [
    { name: 'ข้าวสาร', qty: '3 kg', price: '100-150', store: 'Tops', done: false },
    { name: 'กล้วยน้ำว้า', qty: '14 ลูก', price: '50-70', store: 'ตลาด', done: false },
    { name: 'ผลไม้รวม', qty: '14 ส่วน', price: '200-300', store: 'Tops', done: false },
  ]},
  { category: 'Vegetables', items: [
    { name: 'บรอกโคลี', qty: '500g', price: '60-80', store: 'Tops', done: false },
    { name: 'คะน้า/ผักโขม', qty: '500g', price: '40-60', store: 'ตลาด', done: false },
    { name: 'แตงกวา/มะเขือเทศ', qty: 'ตามชอบ', price: '80-120', store: 'ตลาด', done: false },
  ]},
  { category: 'Fats', items: [
    { name: 'น้ำมันมะกอก', qty: '500ml', price: '250-400', store: 'Tops', done: false },
    { name: 'ถั่วอัลมอนด์', qty: '250g', price: '150-200', store: 'Tops', done: false },
    { name: 'อะโวคาโด', qty: '3-4 ลูก', price: '120-180', store: 'Tops', done: false },
  ]},
  { category: 'Supplements', items: [
    { name: 'Creatine', qty: '1 กระปุก', price: '300-500', store: 'Online', done: false },
    { name: 'Vitamin D3', qty: '1 ขวด', price: '200-400', store: 'Watsons', done: false },
    { name: 'Omega-3', qty: '1 ขวด', price: '300-500', store: 'Watsons', done: false },
  ]},
];

const DF = [
  { name: 'ข้าวสวย 150g', kcal: 195, p: 4, c: 42, f: 0 },
  { name: 'อกไก่ย่าง 100g', kcal: 165, p: 30, c: 0, f: 4 },
  { name: 'ไข่ดาว 1 ฟอง', kcal: 90, p: 6, c: 0, f: 7 },
  { name: 'ไข่ต้ม 1 ฟอง', kcal: 70, p: 6, c: 0, f: 5 },
  { name: 'Whey 1 scoop', kcal: 120, p: 30, c: 2, f: 1 },
  { name: 'นมจืด 250ml', kcal: 130, p: 8, c: 12, f: 5 },
  { name: 'กล้วย 1 ลูก', kcal: 105, p: 1, c: 27, f: 0 },
  { name: 'เต้าหู้แข็ง 80g', kcal: 115, p: 14, c: 2, f: 7 },
  { name: 'ปลานิล 100g', kcal: 130, p: 26, c: 0, f: 3 },
  { name: 'น้ำมันมะกอก 1 tbsp', kcal: 120, p: 0, c: 0, f: 14 },
  { name: 'อะโวคาโด 30g', kcal: 50, p: 1, c: 3, f: 4 },
  { name: 'ผัดผัก 1 จาน', kcal: 80, p: 3, c: 10, f: 4 },
];

function parseLog(s) {
  if (!s) return null;
  const wm = s.match(/([\d.]+)\s*kg/i);
  if (!wm) return null;
  const rm = s.match(/[×x]\s*([\d,\s-]+)/);
  let reps = [];
  if (rm) reps = rm[1].split(',').map(r => parseInt(r.trim().split('-')[0])).filter(n => !isNaN(n));
  return { weight: parseFloat(wm[1]), reps, totalReps: reps.reduce((a,b)=>a+b,0) };
}

function Card({ title, subtitle, children, action }) {
  return h('div', { className: 'card' },
    (title || action) && h('div', { className: 'card-head' },
      h('div', { style: { flex: 1, minWidth: 0 } },
        title && h('div', { className: 'card-title' }, title),
        subtitle && h('div', { className: 'card-sub' }, subtitle)
      ),
      action
    ),
    children
  );
}

function Stat({ label, value, sublabel, variant }) {
  return h('div', { className: `stat ${variant || ''}` },
    h('div', { className: 'stat-lbl' }, label),
    h('div', { className: 'stat-val' }, value),
    sublabel && h('div', { className: 'stat-sub' }, sublabel)
  );
}

function App() {
  const [tab, setTab] = useState('dashboard');
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState({ name: 'IRONMAN TRADER', age: 44, height: 168, weight: 74, goal: 'Recomp', activityFactor: 1.6, proteinRatio: 2.4, fatPct: 30, wheyScoop: 30 });
  const [workoutPlan, setWorkoutPlan] = useState(DW);
  const [mealPlan, setMealPlan] = useState(DM);
  const [shopping, setShopping] = useState(DS);
  const [favorites, setFavorites] = useState(DF);
  const [workoutLogs, setWorkoutLogs] = useState({});
  const [macroLogs, setMacroLogs] = useState({});
  const [bodyMetrics, setBodyMetrics] = useState([]);

  useEffect(() => {
    try {
      const p = loadData('it_profile'); if (p) setProfile(p);
      const wp = loadData('it_workout_plan'); if (wp) setWorkoutPlan(wp);
      const mp = loadData('it_meal_plan'); if (mp) setMealPlan(mp);
      const sh = loadData('it_shopping'); if (sh) setShopping(sh);
      const fv = loadData('it_favorites'); if (fv) setFavorites(fv);
      const w = loadData('it_workouts'); if (w) setWorkoutLogs(w);
      const m = loadData('it_macros'); if (m) setMacroLogs(m);
      const b = loadData('it_body'); if (b) setBodyMetrics(b);
    } catch(e) { console.warn('Load error:', e); }
    setLoaded(true);
  }, []);

  useEffect(() => { if (loaded) saveData('it_profile', profile); }, [profile, loaded]);
  useEffect(() => { if (loaded) saveData('it_workout_plan', workoutPlan); }, [workoutPlan, loaded]);
  useEffect(() => { if (loaded) saveData('it_meal_plan', mealPlan); }, [mealPlan, loaded]);
  useEffect(() => { if (loaded) saveData('it_shopping', shopping); }, [shopping, loaded]);
  useEffect(() => { if (loaded) saveData('it_favorites', favorites); }, [favorites, loaded]);
  useEffect(() => { if (loaded) saveData('it_workouts', workoutLogs); }, [workoutLogs, loaded]);
  useEffect(() => { if (loaded) saveData('it_macros', macroLogs); }, [macroLogs, loaded]);
  useEffect(() => { if (loaded) saveData('it_body', bodyMetrics); }, [bodyMetrics, loaded]);

  const calc = useMemo(() => {
    const bmi = profile.weight / Math.pow(profile.height/100, 2);
    const bmr = 10*profile.weight + 6.25*profile.height - 5*profile.age + 5;
    const tdee = bmr * profile.activityFactor;
    const targetKcal = Math.round(tdee - 170);
    const proteinG = Math.round(profile.weight * profile.proteinRatio);
    const fatG = Math.round((targetKcal * profile.fatPct/100)/9);
    const carbG = Math.round((targetKcal - proteinG*4 - fatG*9)/4);
    const bmiStatus = bmi<18.5?'Underweight':bmi<25?'Normal':bmi<30?'Overweight':'Obese';
    return { bmi, bmr, tdee, targetKcal, proteinG, fatG, carbG, bmiStatus };
  }, [profile]);

  if (!loaded) return h('div', { className: 'loading' }, h('div', { className: 'spinner' }), h('div', null, 'Loading...'));

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'workout', label: '🏋️ Workout' },
    { id: 'macros', label: '🍎 Macros' },
    { id: 'body', label: '📏 Body' },
    { id: 'plan', label: '📅 Plan' },
    { id: 'shopping', label: '🛒 Shopping' },
    { id: 'analytics', label: '📈 Analytics' },
    { id: 'settings', label: '⚙️ Settings' },
  ];

  return h('div', null,
    h('div', { className: 'header' },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', position: 'relative', zIndex: 1 } },
        h('div', null,
          h('div', { className: 'tagline' }, h('span', { className: 'pulse' }), 'Hybrid Hypertrophy OS'),
          h('div', { className: 'name' }, profile.name),
          h('div', { className: 'quote' }, '"หยุดให้เป็น เย็นให้พอ รอให้ได้"')
        ),
        h('div', { style: { textAlign: 'right' } },
          h('div', { className: 'kcal-num' }, calc.targetKcal),
          h('div', { className: 'kcal-lbl' }, 'kcal / day target')
        )
      )
    ),
    h('div', { className: 'tabs' },
      tabs.map(t => h('button', { key: t.id, onClick: () => setTab(t.id), className: `tab ${tab === t.id ? 'active' : ''}` }, t.label))
    ),
    tab === 'dashboard' && h(Dashboard, { profile, calc, setTab, workoutPlan, workoutLogs, macroLogs }),
    tab === 'workout' && h(WorkoutView, { plan: workoutPlan, setPlan: setWorkoutPlan, logs: workoutLogs, setLogs: setWorkoutLogs }),
    tab === 'macros' && h(MacroView, { logs: macroLogs, setLogs: setMacroLogs, targets: calc, mealPlan, favorites, setFavorites }),
    tab === 'body' && h(BodyView, { metrics: bodyMetrics, setMetrics: setBodyMetrics, height: profile.height }),
    tab === 'plan' && h(PlanView, { meals: mealPlan, setMeals: setMealPlan }),
    tab === 'shopping' && h(ShoppingView, { shopping, setShopping }),
    tab === 'analytics' && h(AnalyticsView, { workoutLogs, macroLogs, bodyMetrics, targets: calc, workoutPlan }),
    tab === 'settings' && h(SettingsView, { profile, setProfile, calc, workoutLogs, macroLogs, bodyMetrics, favorites,
      resetWorkoutPlan: () => setWorkoutPlan(DW),
      resetMealPlan: () => setMealPlan(DM),
      resetShopping: () => setShopping(DS),
      resetFavorites: () => setFavorites(DF)
    })
  );
}

function Dashboard({ profile, calc, setTab, workoutPlan, workoutLogs, macroLogs }) {
  const today = new Date().getDay();
  const dayKeys = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const todayWO = workoutPlan[dayKeys[today]];
  const week = useMemo(() => {
    const now = new Date(); const mon = new Date(now);
    mon.setDate(mon.getDate() - ((mon.getDay()+6)%7)); mon.setHours(0,0,0,0);
    return {
      wo: Object.values(workoutLogs).filter(l => new Date(l.date) >= mon).length,
      m: Object.keys(macroLogs).filter(d => new Date(d) >= mon).length
    };
  }, [workoutLogs, macroLogs]);

  return h('div', null,
    h('div', { className: 'stats-grid cols-4' },
      h(Stat, { label: 'Weight', value: `${profile.weight}`, sublabel: 'kg' }),
      h(Stat, { label: 'BMI', value: calc.bmi.toFixed(1), sublabel: calc.bmiStatus, variant: calc.bmi < 25 ? 'emerald' : '' }),
      h(Stat, { label: 'BMR', value: Math.round(calc.bmr), sublabel: 'kcal/day' }),
      h(Stat, { label: 'TDEE', value: Math.round(calc.tdee), sublabel: 'kcal/day', variant: 'gold' })
    ),
    h(Card, { title: 'This week', subtitle: 'Performance summary' },
      h('div', { className: 'stats-grid cols-2' },
        h(Stat, { label: 'Workouts', value: `${week.wo}`, sublabel: 'sessions', variant: week.wo >= 3 ? 'emerald' : '' }),
        h(Stat, { label: 'Macro Days', value: `${week.m}`, sublabel: 'tracked', variant: week.m >= 5 ? 'emerald' : '' })
      ),
      h('button', { onClick: () => setTab('analytics'), className: 'btn', style: { marginTop: '10px' } }, '📈 View Analytics →')
    ),
    h(Card, { title: 'Daily macro target', subtitle: `${profile.goal} • ${profile.activityFactor}× • −170 kcal` },
      h('div', { className: 'stats-grid cols-3' },
        h('div', { className: 'macro-pill' },
          h('div', { className: 'stat-lbl', style: { marginBottom: '5px' } }, 'Protein'),
          h('div', { className: 'macro-num p' }, `${calc.proteinG}g`),
          h('div', { className: 'stat-sub' }, `${profile.proteinRatio} g/kg`)
        ),
        h('div', { className: 'macro-pill' },
          h('div', { className: 'stat-lbl', style: { marginBottom: '5px' } }, 'Carb'),
          h('div', { className: 'macro-num c' }, `${calc.carbG}g`),
          h('div', { className: 'stat-sub' }, `${Math.round(calc.carbG*4/calc.targetKcal*100)}%`)
        ),
        h('div', { className: 'macro-pill' },
          h('div', { className: 'stat-lbl', style: { marginBottom: '5px' } }, 'Fat'),
          h('div', { className: 'macro-num f' }, `${calc.fatG}g`),
          h('div', { className: 'stat-sub' }, `${profile.fatPct}%`)
        )
      )
    ),
    h(Card, { title: `Today — ${todayWO.name}`, subtitle: todayWO.exercises.length === 0 ? 'Full rest day' : `${todayWO.exercises.length} exercises • 60-75 min` },
      h('button', { onClick: () => setTab('workout'), className: 'btn primary full' }, '→ Open workout')
    )
  );
}

function WorkoutView({ plan, setPlan, logs, setLogs }) {
  const [day, setDay] = useState(['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][new Date().getDay()]);
  const [editMode, setEditMode] = useState(false);
  const [logging, setLogging] = useState(false);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [entries, setEntries] = useState({});
  const wo = plan[day];
  const dateKey = `${logDate}_${day}`;
  const existing = logs[dateKey] || {};

  const suggestions = useMemo(() => {
    const sug = {};
    wo.exercises.forEach(ex => {
      const exLogs = Object.values(logs).filter(l => l.day === day && l[ex.name]).sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
      const parsed = exLogs.map(l => parseLog(l[ex.name])).filter(p => p);
      if (parsed.length === 0) return;
      const latest = parsed[0];
      const sm = ex.sets.match(/(\d+)\s*[×x]\s*\d*\s*-?\s*(\d+)?/);
      const ts = sm ? parseInt(sm[1]) : 3;
      const rm = sm && sm[2] ? parseInt(sm[2]) : 10;
      const hitTop = latest.reps.length >= ts && latest.reps.every(r => r >= rm);
      if (hitTop) sug[ex.name] = { msg: `🎯 ครั้งก่อน ${latest.reps.join(',')} → ขึ้น ${(latest.weight+2.5).toFixed(1)}kg`, color: 'success' };
      else if (latest.reps.length >= ts && latest.reps[latest.reps.length-1] >= rm-2) sug[ex.name] = { msg: `⚡ ใกล้แล้ว`, color: 'info' };
      else if (parsed.length >= 2 && parsed[0].weight === parsed[1].weight) sug[ex.name] = { msg: `⚠️ Plateau ${latest.weight}kg`, color: 'warning' };
      else sug[ex.name] = { msg: `📈 Continue ${latest.weight}kg`, color: 'tertiary' };
    });
    return sug;
  }, [logs, day, wo.exercises]);

  const updateEx = (i, f, v) => { const n = [...wo.exercises]; n[i] = { ...n[i], [f]: v }; setPlan({ ...plan, [day]: { ...wo, exercises: n } }); };
  const addEx = () => setPlan({ ...plan, [day]: { ...wo, exercises: [...wo.exercises, { name: 'New Exercise', sets: '3 × 10', start: 'Mid', main: false }] } });
  const removeEx = (i) => setPlan({ ...plan, [day]: { ...wo, exercises: wo.exercises.filter((_,idx) => idx !== i) } });
  const moveEx = (i, dir) => { const n = [...wo.exercises]; const t = i+dir; if (t<0||t>=n.length) return; [n[i],n[t]]=[n[t],n[i]]; setPlan({...plan, [day]:{...wo, exercises:n}}); };
  const save = () => { setLogs({ ...logs, [dateKey]: { ...existing, ...entries, date: logDate, day } }); setLogging(false); setEntries({}); };

  return h('div', null,
    h('div', { className: 'tabs', style: { position: 'static', marginBottom: '12px' } },
      Object.entries(plan).map(([k, w]) => h('button', { key: k, onClick: () => { setDay(k); setEditMode(false); setLogging(false); }, className: `tab ${day === k ? 'active' : ''}` },
        w.icon, ' ', k.slice(0,3).toUpperCase()))
    ),
    h(Card, {
      title: editMode ? '✏️ Edit Mode' : wo.name,
      subtitle: editMode ? 'Add / remove / reorder' : day.charAt(0).toUpperCase() + day.slice(1),
      action: !editMode 
        ? h('button', { onClick: () => setEditMode(true), className: 'btn sm' }, '✏️ Edit')
        : h('button', { onClick: () => setEditMode(false), className: 'btn primary sm' }, '✓ Done')
    },
      editMode && h('div', { style: { marginBottom: '12px' } },
        h('div', { className: 'label' }, 'Day name / Focus'),
        h('input', { className: 'input', type: 'text', value: wo.name, onChange: e => setPlan({ ...plan, [day]: { ...wo, name: e.target.value } }) })
      ),
      wo.exercises.length === 0 && !editMode 
        ? h('div', { style: { textAlign: 'center', padding: '2rem' } },
            h('div', { style: { fontSize: '40px', marginBottom: '8px' } }, '🌙'),
            h('div', { style: { fontSize: '15px', color: '#1a1a2e', fontWeight: 600 } }, 'Full rest day'),
            h('div', { style: { fontSize: '12px', marginTop: '4px', color: '#6a6a7e' } }, 'นอน 8+ ชม. + ยืดเหยียด')
          )
        : h('div', null,
            wo.exercises.map((ex, i) => editMode
              ? h(ExEditor, { key: i, ex, idx: i, total: wo.exercises.length, onUpdate: (f, v) => updateEx(i, f, v), onRemove: () => removeEx(i), onMove: (d) => moveEx(i, d) })
              : h('div', { key: i, className: `exercise ${ex.main ? 'main' : ''}` },
                  h('div', { style: { flex: 1, minWidth: 0 } },
                    h('div', { className: `ex-name ${ex.main ? 'main' : ''}` }, ex.name),
                    ex.main && h('div', { className: 'ex-main-badge' }, '⭐ Main lift'),
                    suggestions[ex.name] && h('div', { className: `suggest ${suggestions[ex.name].color}` }, suggestions[ex.name].msg)
                  ),
                  h('div', { style: { textAlign: 'right', flexShrink: 0 } },
                    h('div', { className: 'ex-sets' }, ex.sets),
                    h('div', { className: 'ex-start' }, ex.start)
                  )
                )
            ),
            editMode && h('button', { onClick: addEx, className: 'btn full', style: { marginTop: '10px' } }, '+ Add exercise'),
            !editMode && !logging && wo.exercises.length > 0 && h('button', { onClick: () => setLogging(true), className: 'btn primary full', style: { marginTop: '12px' } }, '⚡ LOG WORKOUT')
          )
    ),
    logging && !editMode && h(Card, { title: 'Log workout', subtitle: wo.name },
      h('div', { style: { marginBottom: '10px' } },
        h('div', { className: 'label' }, 'Date'),
        h('input', { className: 'input', type: 'date', value: logDate, onChange: e => setLogDate(e.target.value) })
      ),
      wo.exercises.map((ex, i) => h('div', { key: i, style: { marginBottom: '10px' } },
        h('div', { className: 'label', style: { color: ex.main ? '#b8973c' : '#6a6a7e' } }, ex.name, ex.main && ' ⭐'),
        h('input', { className: 'input mono', type: 'text', placeholder: 'e.g. 42.5kg × 8,8,7,6', value: entries[ex.name] || existing[ex.name] || '', onChange: e => setEntries({...entries, [ex.name]: e.target.value}) })
      )),
      h('div', { style: { marginBottom: '10px' } },
        h('div', { className: 'label' }, 'Notes'),
        h('textarea', { className: 'textarea', rows: 2, value: entries.notes || existing.notes || '', onChange: e => setEntries({...entries, notes: e.target.value}), placeholder: 'วันนี้รู้สึก...' })
      ),
      h('div', { style: { display: 'flex', gap: '8px' } },
        h('button', { onClick: save, className: 'btn emerald', style: { flex: 1, justifyContent: 'center' } }, '💾 Save'),
        h('button', { onClick: () => setLogging(false), className: 'btn' }, 'Cancel')
      )
    ),
    !editMode && Object.keys(logs).length > 0 && h(Card, { title: 'History', subtitle: `${Object.keys(logs).length} sessions` },
      h('div', { style: { maxHeight: '300px', overflowY: 'auto' } },
        Object.entries(logs).sort((a,b) => b[0].localeCompare(a[0])).slice(0, 10).map(([k, log]) => h('div', { key: k, style: { padding: '10px 0', borderBottom: '1px solid #e0e0e8' } },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: '4px' } },
            h('span', { style: { fontWeight: 600, fontSize: '12px', color: '#1a1a2e' } }, log.date),
            h('span', { style: { color: '#6a6a7e', fontSize: '11px', textTransform: 'capitalize' } }, log.day)
          ),
          h('div', { style: { fontSize: '11px', color: '#4a4a5e', fontFamily: 'JetBrains Mono, monospace' } },
            Object.entries(log).filter(([k,v]) => !['date','day','notes'].includes(k) && v).map(([k,v]) => h('div', { key: k }, `${k}: `, h('span', { style: { color: '#b8973c' } }, v))),
            log.notes && h('div', { style: { fontStyle: 'italic', marginTop: '4px', color: '#6a6a7e', fontFamily: 'Outfit' } }, `"${log.notes}"`)
          )
        ))
      )
    )
  );
}

function ExEditor({ ex, idx, total, onUpdate, onRemove, onMove }) {
  return h('div', { className: 'card', style: { padding: '12px', marginBottom: '8px' } },
    h('div', { style: { display: 'flex', gap: '4px', marginBottom: '8px', alignItems: 'center' } },
      h('button', { onClick: () => onMove(-1), disabled: idx === 0, className: 'btn sm' }, '↑'),
      h('button', { onClick: () => onMove(1), disabled: idx === total - 1, className: 'btn sm' }, '↓'),
      h('div', { style: { flex: 1 } }),
      h('label', { style: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#b8973c', cursor: 'pointer', fontWeight: 600 } },
        h('input', { type: 'checkbox', checked: ex.main, onChange: e => onUpdate('main', e.target.checked) }), 'Main ⭐'
      ),
      h('button', { onClick: onRemove, className: 'btn danger sm' }, '🗑')
    ),
    h('div', { style: { marginBottom: '8px' } },
      h('div', { className: 'label' }, 'Name'),
      h('input', { className: 'input', type: 'text', value: ex.name, onChange: e => onUpdate('name', e.target.value) })
    ),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' } },
      h('div', null,
        h('div', { className: 'label' }, 'Sets × Reps'),
        h('input', { className: 'input mono', type: 'text', value: ex.sets, onChange: e => onUpdate('sets', e.target.value) })
      ),
      h('div', null,
        h('div', { className: 'label' }, 'Start weight'),
        h('input', { className: 'input mono', type: 'text', value: ex.start, onChange: e => onUpdate('start', e.target.value) })
      )
    )
  );
}

function MacroView({ logs, setLogs, targets, mealPlan, favorites, setFavorites }) {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [showFavBank, setShowFavBank] = useState(null);
  const [showFavMgr, setShowFavMgr] = useState(false);

  const empty = useMemo(() => {
    const o = {};
    mealPlan.forEach(m => { o[m.name] = { kcal: 0, p: 0, c: 0, f: 0, items: '' }; });
    return o;
  }, [mealPlan]);

  const meals = logs[date] || empty;
  const update = (m, f, v) => { const val = f === 'items' ? v : (Number(v) || 0); setLogs({ ...logs, [date]: { ...meals, [m]: { ...meals[m], [f]: val } } }); };
  const addFav = (mn, fav) => {
    const cur = meals[mn] || { kcal: 0, p: 0, c: 0, f: 0, items: '' };
    const items = cur.items ? `${cur.items}, ${fav.name}` : fav.name;
    setLogs({ ...logs, [date]: { ...meals, [mn]: { kcal: (cur.kcal||0)+fav.kcal, p: (cur.p||0)+fav.p, c: (cur.c||0)+fav.c, f: (cur.f||0)+fav.f, items } } });
    setShowFavBank(null);
  };
  const useTemplate = () => {
    const tpl = {};
    mealPlan.forEach(m => { tpl[m.name] = { kcal: m.kcal || 0, p: 0, c: 0, f: 0, items: m.items.join(', ') }; });
    setLogs({ ...logs, [date]: tpl });
  };
  const total = Object.values(meals).reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }), { kcal: 0, p: 0, c: 0, f: 0 });

  return h('div', null,
    h(Card, {
      title: 'Daily macro log',
      subtitle: 'Track what you actually eat',
      action: h('button', { onClick: () => setShowFavMgr(!showFavMgr), className: 'btn sm' }, '⭐ Favs')
    },
      h('div', { style: { display: 'flex', gap: '8px', alignItems: 'flex-end', marginBottom: '12px' } },
        h('div', { style: { flex: 1 } },
          h('div', { className: 'label' }, 'Date'),
          h('input', { className: 'input', type: 'date', value: date, onChange: e => setDate(e.target.value) })
        ),
        h('button', { onClick: useTemplate, className: 'btn' }, 'Use template')
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '14px' } },
        h(ProgMacro, { label: 'kcal', value: total.kcal, target: targets.targetKcal, color: '#C9A84C' }),
        h(ProgMacro, { label: 'P', value: total.p, target: targets.proteinG, unit: 'g', color: '#C9A84C' }),
        h(ProgMacro, { label: 'C', value: total.c, target: targets.carbG, unit: 'g', color: '#0088cc' }),
        h(ProgMacro, { label: 'F', value: total.f, target: targets.fatG, unit: 'g', color: '#d63384' })
      ),
      Object.entries(meals).map(([name, m]) => h('div', { key: name, className: 'meal-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
          h('div', { style: { fontSize: '13px', fontWeight: 700, color: '#1a1a2e' } }, name),
          h('button', { onClick: () => setShowFavBank(showFavBank === name ? null : name), className: 'btn sm' }, '+ Add')
        ),
        showFavBank === name && h('div', { style: { marginBottom: '8px', padding: '10px', background: '#fff8e8', border: '1px solid #C9A84C', borderRadius: '8px' } },
          h('div', { className: 'label', style: { color: '#b8973c' } }, 'Tap to add'),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px' } },
            favorites.map((fav, i) => h('button', { key: i, onClick: () => addFav(name, fav), className: 'btn sm' }, fav.name))
          )
        ),
        h('textarea', { className: 'textarea', rows: 1, placeholder: 'What did you eat?', value: m.items || '', onChange: e => update(name, 'items', e.target.value), style: { marginBottom: '6px', fontSize: '12px' } }),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px' } },
          ['kcal','p','c','f'].map(f => h('div', { key: f },
            h('div', { className: 'label' }, f === 'kcal' ? 'kcal' : `${f.toUpperCase()}g`),
            h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: m[f] || '', onChange: e => update(name, f, e.target.value), style: { fontSize: '13px', padding: '7px 8px' } })
          ))
        )
      ))
    ),
    showFavMgr && h(FavMgr, { favorites, setFavorites })
  );
}

function FavMgr({ favorites, setFavorites }) {
  const [nf, setNf] = useState({ name: '', kcal: 0, p: 0, c: 0, f: 0 });
  const add = () => { if (!nf.name) return; setFavorites([...favorites, { ...nf, kcal: +nf.kcal, p: +nf.p, c: +nf.c, f: +nf.f }]); setNf({ name: '', kcal: 0, p: 0, c: 0, f: 0 }); };
  const upd = (i, f, v) => { const n = [...favorites]; n[i] = { ...n[i], [f]: f === 'name' ? v : (+v || 0) }; setFavorites(n); };
  const rm = (i) => setFavorites(favorites.filter((_, idx) => idx !== i));

  return h(Card, { title: 'Manage favorites', subtitle: 'Food bank' },
    h('div', { style: { padding: '10px', background: '#fff8e8', border: '1px solid #C9A84C', borderRadius: '8px', marginBottom: '12px' } },
      h('div', { className: 'label', style: { color: '#b8973c' } }, 'Add new item'),
      h('input', { className: 'input', type: 'text', placeholder: 'e.g. ข้าว 150g', value: nf.name, onChange: e => setNf({...nf, name: e.target.value}), style: { marginBottom: '6px' } }),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '4px', alignItems: 'end' } },
        ['kcal','p','c','f'].map(f => h('div', { key: f },
          h('div', { style: { fontSize: '9px', color: '#6a6a7e', textTransform: 'uppercase', marginBottom: '4px', fontWeight: 700 } }, f === 'kcal' ? 'kcal' : `${f.toUpperCase()}g`),
          h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: nf[f], onChange: e => setNf({...nf, [f]: e.target.value}), style: { fontSize: '12px', padding: '6px' } })
        )),
        h('button', { onClick: add, className: 'btn primary' }, '+')
      )
    ),
    h('div', { style: { maxHeight: '350px', overflowY: 'auto' } },
      favorites.map((fav, i) => h('div', { key: i, style: { padding: '8px 0', borderBottom: '1px solid #e0e0e8' } },
        h('div', { style: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: '3px', alignItems: 'center' } },
          h('input', { className: 'input', type: 'text', value: fav.name, onChange: e => upd(i, 'name', e.target.value), style: { fontSize: '11px', padding: '6px' } }),
          h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: fav.kcal, onChange: e => upd(i, 'kcal', e.target.value), style: { fontSize: '11px', textAlign: 'center', padding: '6px' } }),
          h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: fav.p, onChange: e => upd(i, 'p', e.target.value), style: { fontSize: '11px', textAlign: 'center', padding: '6px' } }),
          h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: fav.c, onChange: e => upd(i, 'c', e.target.value), style: { fontSize: '11px', textAlign: 'center', padding: '6px' } }),
          h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: fav.f, onChange: e => upd(i, 'f', e.target.value), style: { fontSize: '11px', textAlign: 'center', padding: '6px' } }),
          h('button', { onClick: () => rm(i), className: 'btn danger sm' }, '×')
        )
      ))
    )
  );
}

function ProgMacro({ label, value, target, unit = '', color }) {
  const pct = Math.min(100, (value / target) * 100);
  const over = value > target * 1.1;
  return h('div', { style: { textAlign: 'center' } },
    h('div', { className: 'label' }, label),
    h('div', { className: 'progress-track', style: { marginBottom: '5px' } },
      h('div', { className: 'progress-fill', style: { width: `${pct}%`, background: over ? '#d63384' : color } })
    ),
    h('div', { className: 'mono', style: { fontSize: '11px' } },
      h('span', { style: { fontWeight: 700, color: '#1a1a2e' } }, Math.round(value)),
      h('span', { style: { color: '#8a8a9e' } }, `/${target}${unit}`)
    )
  );
}

function BodyView({ metrics, setMetrics, height }) {
  const [entry, setEntry] = useState({ date: new Date().toISOString().split('T')[0], weight: '', waist: '', hip: '', arm: '' });
  const add = () => {
    if (!entry.weight) return;
    const bmi = (+entry.weight / Math.pow(height/100, 2)).toFixed(1);
    setMetrics([...metrics, { ...entry, bmi }]);
    setEntry({ date: new Date().toISOString().split('T')[0], weight: '', waist: '', hip: '', arm: '' });
  };
  const remove = (i) => setMetrics(metrics.filter((_, idx) => idx !== i));

  return h('div', null,
    h(Card, { title: 'Body metrics', subtitle: 'Weigh-in weekly' },
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', marginBottom: '12px' } },
        [{f:'date',l:'Date',t:'date'},{f:'weight',l:'Weight (kg)',t:'number'},{f:'waist',l:'Waist (cm)',t:'number'},{f:'hip',l:'Hip (cm)',t:'number'},{f:'arm',l:'Arm (cm)',t:'number'}].map(({f,l,t}) => h('div', { key: f },
          h('div', { className: 'label' }, l),
          h('input', { className: 'input mono', type: t, inputMode: t === 'number' ? 'decimal' : undefined, step: '0.1', value: entry[f], onChange: e => setEntry({...entry, [f]: e.target.value}) })
        ))
      ),
      h('button', { onClick: add, className: 'btn primary full' }, '+ Add entry')
    ),
    metrics.length > 0 && h(Card, { title: 'History', subtitle: `${metrics.length} entries` },
      h('div', { style: { maxHeight: '350px', overflowY: 'auto' } },
        [...metrics].reverse().map((m, i) => h('div', { key: i, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #e0e0e8' } },
          h('div', null,
            h('div', { style: { fontSize: '13px', fontWeight: 600, color: '#1a1a2e' } }, m.date),
            h('div', { className: 'mono', style: { fontSize: '11px', color: '#6a6a7e', marginTop: '2px' } },
              `${m.weight}kg`, m.bmi && ` · BMI ${m.bmi}`, m.waist && ` · เอว ${m.waist}cm`, m.arm && ` · แขน ${m.arm}cm`)
          ),
          h('button', { onClick: () => remove(metrics.length - 1 - i), className: 'btn danger sm' }, '×')
        ))
      )
    )
  );
}

function PlanView({ meals, setMeals }) {
  const [editMode, setEditMode] = useState(false);
  const upM = (i, f, v) => { const n = [...meals]; n[i] = { ...n[i], [f]: v }; setMeals(n); };
  const upI = (mi, ii, v) => { const n = [...meals]; const items = [...n[mi].items]; items[ii] = v; n[mi] = {...n[mi], items}; setMeals(n); };
  const addI = (mi) => { const n = [...meals]; n[mi] = {...n[mi], items: [...n[mi].items, 'รายการใหม่']}; setMeals(n); };
  const rmI = (mi, ii) => { const n = [...meals]; n[mi] = {...n[mi], items: n[mi].items.filter((_,i)=>i!==ii)}; setMeals(n); };
  const mvI = (mi, ii, dir) => { const n = [...meals]; const items = [...n[mi].items]; const t = ii+dir; if (t<0||t>=items.length) return; [items[ii],items[t]]=[items[t],items[ii]]; n[mi]={...n[mi],items}; setMeals(n); };
  const addM = () => setMeals([...meals, {time:'00:00', name:'มื้อใหม่', kcal:0, items:['รายการใหม่'], tip:''}]);
  const rmM = (i) => setMeals(meals.filter((_,idx)=>idx!==i));
  const mvM = (i, dir) => { const n=[...meals]; const t=i+dir; if(t<0||t>=n.length) return; [n[i],n[t]]=[n[t],n[i]]; setMeals(n); };

  return h(Card, {
    title: editMode ? '✏️ Edit Meals' : 'Meal plan',
    subtitle: editMode ? 'Add / remove / edit' : 'Daily nutrition reference',
    action: !editMode
      ? h('button', { onClick: () => setEditMode(true), className: 'btn sm' }, '✏️ Edit')
      : h('button', { onClick: () => setEditMode(false), className: 'btn primary sm' }, '✓ Done')
  },
    meals.map((m, i) => editMode
      ? h(MealEd, { key: i, meal: m, idx: i, total: meals.length, onUpdate: (f,v) => upM(i, f, v), onUpdateItem: (ii,v) => upI(i, ii, v), onAddItem: () => addI(i), onRemoveItem: (ii) => rmI(i, ii), onMoveItem: (ii,d) => mvI(i, ii, d), onRemove: () => rmM(i), onMove: (d) => mvM(i, d) })
      : h('div', { key: i, className: 'meal-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px' } },
            h('div', null,
              h('div', { style: { fontSize: '14px', fontWeight: 700, color: '#1a1a2e' } }, m.name),
              h('div', { className: 'mono', style: { fontSize: '11px', color: '#b8973c', marginTop: '2px', fontWeight: 600 } }, m.time)
            ),
            h('div', { className: 'mono', style: { fontSize: '18px', fontWeight: 700, color: '#b8973c' } }, `${m.kcal}`, h('span', { style: { fontSize: '9px', color: '#8a8a9e', marginLeft: '4px' } }, 'kcal'))
          ),
          m.items.length > 0 && h('ul', { style: { margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#1a1a2e', lineHeight: 1.8 } },
            m.items.map((item, j) => h('li', { key: j }, item))
          ),
          m.tip && h('div', { style: { fontSize: '11px', color: '#007a5c', fontStyle: 'italic', marginTop: '10px', padding: '8px 10px', background: '#e8faf3', border: '1px solid #00c896', borderRadius: '6px' } }, '💡 ', m.tip)
        )
    ),
    editMode && h('button', { onClick: addM, className: 'btn full', style: { marginTop: '10px' } }, '+ Add meal')
  );
}

function MealEd({ meal, idx, total, onUpdate, onUpdateItem, onAddItem, onRemoveItem, onMoveItem, onRemove, onMove }) {
  return h('div', { className: 'card', style: { padding: '12px' } },
    h('div', { style: { display: 'flex', gap: '4px', marginBottom: '10px', alignItems: 'center' } },
      h('button', { onClick: () => onMove(-1), disabled: idx === 0, className: 'btn sm' }, '↑'),
      h('button', { onClick: () => onMove(1), disabled: idx === total - 1, className: 'btn sm' }, '↓'),
      h('div', { style: { flex: 1, fontSize: '10px', color: '#8a8a9e', textTransform: 'uppercase', paddingLeft: '8px', fontWeight: 700 } }, `Meal ${idx + 1}`),
      h('button', { onClick: onRemove, className: 'btn danger sm' }, '🗑')
    ),
    h('div', { style: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '6px', marginBottom: '10px' } },
      h('div', null, h('div', { className: 'label' }, 'Name'), h('input', { className: 'input', type: 'text', value: meal.name, onChange: e => onUpdate('name', e.target.value) })),
      h('div', null, h('div', { className: 'label' }, 'Time'), h('input', { className: 'input mono', type: 'time', value: meal.time, onChange: e => onUpdate('time', e.target.value) })),
      h('div', null, h('div', { className: 'label' }, 'kcal'), h('input', { className: 'input mono', type: 'number', inputMode: 'numeric', value: meal.kcal, onChange: e => onUpdate('kcal', +e.target.value || 0) }))
    ),
    h('div', { className: 'label' }, 'Items'),
    meal.items.map((item, j) => h('div', { key: j, style: { display: 'flex', gap: '4px', alignItems: 'center', marginBottom: '4px' } },
      h('button', { onClick: () => onMoveItem(j, -1), disabled: j === 0, className: 'btn sm' }, '↑'),
      h('button', { onClick: () => onMoveItem(j, 1), disabled: j === meal.items.length - 1, className: 'btn sm' }, '↓'),
      h('input', { className: 'input', type: 'text', value: item, onChange: e => onUpdateItem(j, e.target.value), style: { flex: 1 } }),
      h('button', { onClick: () => onRemoveItem(j), className: 'btn danger sm' }, '×')
    )),
    h('button', { onClick: onAddItem, className: 'btn full', style: { marginTop: '4px', padding: '6px', fontSize: '11px' } }, '+ Add item'),
    h('div', { style: { marginTop: '10px' } },
      h('div', { className: 'label' }, 'Tip (optional)'),
      h('textarea', { className: 'textarea', rows: 2, value: meal.tip || '', onChange: e => onUpdate('tip', e.target.value) })
    )
  );
}

function ShoppingView({ shopping, setShopping }) {
  const [editMode, setEditMode] = useState(false);
  const tog = (ci, ii) => { const n=[...shopping]; n[ci]={...n[ci], items:n[ci].items.map((it,i)=>i===ii?{...it,done:!it.done}:it)}; setShopping(n); };
  const reset = () => setShopping(shopping.map(c => ({...c, items: c.items.map(it => ({...it, done: false}))})));
  const upI = (ci, ii, f, v) => { const n=[...shopping]; n[ci]={...n[ci], items:n[ci].items.map((it,i)=>i===ii?{...it,[f]:v}:it)}; setShopping(n); };
  const addI = (ci) => { const n=[...shopping]; n[ci]={...n[ci], items:[...n[ci].items, {name:'รายการใหม่', qty:'1', price:'', store:'', done:false}]}; setShopping(n); };
  const rmI = (ci, ii) => { const n=[...shopping]; n[ci]={...n[ci], items:n[ci].items.filter((_,i)=>i!==ii)}; setShopping(n); };
  const upC = (ci, name) => { const n=[...shopping]; n[ci]={...n[ci], category:name}; setShopping(n); };
  const addC = () => setShopping([...shopping, {category:'หมวดใหม่', items:[]}]);
  const rmC = (ci) => setShopping(shopping.filter((_,i)=>i!==ci));

  const total = shopping.reduce((a, c) => a + c.items.length, 0);
  const done = shopping.reduce((a, c) => a + c.items.filter(it => it.done).length, 0);

  return h(Card, {
    title: editMode ? '✏️ Edit Shopping' : 'Shopping list',
    subtitle: `${done}/${total} items completed`,
    action: h('div', { style: { display: 'flex', gap: '4px' } },
      !editMode && done > 0 && h('button', { onClick: reset, className: 'btn sm' }, '↻'),
      !editMode
        ? h('button', { onClick: () => setEditMode(true), className: 'btn sm' }, '✏️')
        : h('button', { onClick: () => setEditMode(false), className: 'btn primary sm' }, '✓')
    )
  },
    !editMode && h('div', { className: 'progress-track', style: { marginBottom: '12px' } },
      h('div', { className: 'progress-fill', style: { width: total > 0 ? `${(done/total)*100}%` : '0%', background: '#00c896' } })
    ),
    shopping.map((cat, ci) => h('div', { key: ci, style: { marginBottom: '12px' } },
      editMode
        ? h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px' } },
            h('input', { className: 'input', type: 'text', value: cat.category, onChange: e => upC(ci, e.target.value), style: { flex: 1, fontWeight: 700 } }),
            h('button', { onClick: () => rmC(ci), className: 'btn danger sm' }, '🗑')
          )
        : h('div', { className: 'cat-title' }, cat.category),
      cat.items.map((item, ii) => editMode
        ? h('div', { key: ii, style: { padding: '8px', marginBottom: '4px', background: '#f8f8fb', borderRadius: '8px', border: '1px solid #e0e0e8' } },
            h('div', { style: { display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr auto', gap: '3px', alignItems: 'center' } },
              h('input', { className: 'input', type: 'text', value: item.name, onChange: e => upI(ci, ii, 'name', e.target.value), style: { fontSize: '11px', padding: '6px' } }),
              h('input', { className: 'input', type: 'text', value: item.qty || '', onChange: e => upI(ci, ii, 'qty', e.target.value), style: { fontSize: '11px', padding: '6px' } }),
              h('input', { className: 'input', type: 'text', value: item.price || '', onChange: e => upI(ci, ii, 'price', e.target.value), style: { fontSize: '11px', padding: '6px' } }),
              h('input', { className: 'input', type: 'text', value: item.store || '', onChange: e => upI(ci, ii, 'store', e.target.value), style: { fontSize: '11px', padding: '6px' } }),
              h('button', { onClick: () => rmI(ci, ii), className: 'btn danger sm' }, '×')
            )
          )
        : h('label', { key: ii, className: `checkbox-row ${item.done ? 'done' : ''}` },
            h('input', { type: 'checkbox', checked: item.done, onChange: () => tog(ci, ii) }),
            h('div', { style: { flex: 1, minWidth: 0 } },
              h('div', { className: 'ex-name', style: { fontSize: '13px' } }, item.name),
              h('div', { style: { fontSize: '10px', color: '#6a6a7e', marginTop: '2px' } },
                item.qty && `${item.qty}`, item.price && ` · ${item.price}฿`, item.store && ` · ${item.store}`
              )
            )
          )
      ),
      editMode && h('button', { onClick: () => addI(ci), className: 'btn full', style: { marginTop: '4px', padding: '6px', fontSize: '11px' } }, '+ Add item')
    )),
    editMode && h('button', { onClick: addC, className: 'btn full', style: { marginTop: '8px' } }, '+ Add category')
  );
}

const ct = { text: '#4a4a5e', grid: '#e8e8f0', gold: '#C9A84C', emerald: '#00c896' };

function AnalyticsView({ workoutLogs, macroLogs, bodyMetrics, targets, workoutPlan }) {
  return h('div', null,
    h(WeightChart, { bodyMetrics }),
    h(PRChart, { workoutLogs, workoutPlan }),
    h(MacroChart, { macroLogs, targets }),
    h(WeekSum, { workoutLogs, macroLogs, workoutPlan })
  );
}

function WeightChart({ bodyMetrics }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (!ref.current || bodyMetrics.length === 0 || !window.Chart) return;
    if (chartRef.current) chartRef.current.destroy();
    const sorted = [...bodyMetrics].sort((a,b) => a.date.localeCompare(b.date));
    chartRef.current = new Chart(ref.current, {
      type: 'line',
      data: { labels: sorted.map(m => m.date), datasets: [
        { label: 'Weight (kg)', data: sorted.map(m => +m.weight), borderColor: ct.gold, backgroundColor: 'rgba(201,168,76,0.2)', fill: true, tension: 0.3, yAxisID: 'y', pointBackgroundColor: ct.gold, pointRadius: 4 },
        { label: 'Waist (cm)', data: sorted.map(m => m.waist ? +m.waist : null), borderColor: ct.emerald, tension: 0.3, yAxisID: 'y1', spanGaps: true, pointBackgroundColor: ct.emerald, pointRadius: 4 }
      ]},
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { font: { size: 11 }, color: ct.text } } }, scales: { y: { position: 'left', ticks: { color: ct.text }, grid: { color: ct.grid } }, y1: { position: 'right', ticks: { color: ct.text }, grid: { display: false } }, x: { ticks: { color: ct.text, font: { size: 9 } }, grid: { color: ct.grid } } } }
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [bodyMetrics]);

  return h(Card, { title: 'Weight & waist', subtitle: bodyMetrics.length === 0 ? 'No data yet' : `${bodyMetrics.length} entries` },
    bodyMetrics.length === 0
      ? h('div', { style: { padding: '2rem', textAlign: 'center', color: '#8a8a9e', fontSize: '13px' } }, 'Chart renders with 2+ entries')
      : h('div', { style: { height: '220px' } }, h('canvas', { ref }))
  );
}

function PRChart({ workoutLogs, workoutPlan }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  const mainLifts = useMemo(() => { const l = new Set(); Object.values(workoutPlan).forEach(d => d.exercises.forEach(e => e.main && l.add(e.name))); return Array.from(l); }, [workoutPlan]);
  const [sel, setSel] = useState(mainLifts[0] || '');
  useEffect(() => { if (!sel && mainLifts.length > 0) setSel(mainLifts[0]); }, [mainLifts]);

  useEffect(() => {
    if (!ref.current || !sel || !window.Chart) return;
    const liftLogs = Object.values(workoutLogs).filter(l => l[sel]).map(l => ({ date: l.date, p: parseLog(l[sel]) })).filter(l => l.p).sort((a,b) => a.date.localeCompare(b.date));
    if (chartRef.current) chartRef.current.destroy();
    if (liftLogs.length === 0) return;
    chartRef.current = new Chart(ref.current, {
      type: 'line',
      data: { labels: liftLogs.map(l => l.date), datasets: [{ label: `${sel} (kg)`, data: liftLogs.map(l => l.p.weight), borderColor: ct.gold, backgroundColor: 'rgba(201,168,76,0.25)', fill: true, tension: 0.3, pointRadius: 5, pointBackgroundColor: ct.gold }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { font: { size: 11 }, color: ct.text } } }, scales: { y: { ticks: { color: ct.text }, grid: { color: ct.grid } }, x: { ticks: { color: ct.text, font: { size: 9 } }, grid: { color: ct.grid } } } }
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [workoutLogs, sel]);

  if (mainLifts.length === 0) return h(Card, { title: 'Main lift PR', subtitle: 'No main lifts' }, h('div', { style: { padding: '1.5rem', textAlign: 'center', color: '#8a8a9e', fontSize: '13px' } }, 'Mark "Main lift" in Workout tab'));
  const cnt = Object.values(workoutLogs).filter(l => l[sel]).length;
  return h(Card, { title: 'Main lift PR', subtitle: `${cnt} sessions` },
    h('div', { style: { display: 'flex', gap: '4px', overflowX: 'auto', marginBottom: '10px', paddingBottom: '4px' } },
      mainLifts.map(l => h('button', { key: l, onClick: () => setSel(l), className: `tab ${sel === l ? 'active' : ''}`, style: { padding: '5px 10px', fontSize: '10px' } }, l))
    ),
    cnt === 0 ? h('div', { style: { padding: '2rem', textAlign: 'center', color: '#8a8a9e', fontSize: '13px' } }, 'No data yet')
              : h('div', { style: { height: '220px' } }, h('canvas', { ref }))
  );
}

function MacroChart({ macroLogs, targets }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (!ref.current || !window.Chart) return;
    const dates = Object.keys(macroLogs).sort().slice(-14);
    if (dates.length === 0) return;
    if (chartRef.current) chartRef.current.destroy();
    const data = dates.map(d => { const ms = macroLogs[d]; const t = Object.values(ms).reduce((a,m)=>({kcal:a.kcal+(m.kcal||0), p:a.p+(m.p||0)}),{kcal:0,p:0}); return { date: d, kcalPct: (t.kcal/targets.targetKcal)*100, protein: t.p }; });
    chartRef.current = new Chart(ref.current, {
      type: 'bar',
      data: { labels: data.map(d => d.date.slice(5)), datasets: [
        { label: 'kcal %', data: data.map(d => +d.kcalPct.toFixed(0)), backgroundColor: ct.gold, borderRadius: 4, yAxisID: 'y' },
        { label: 'Protein (g)', data: data.map(d => d.protein), type: 'line', borderColor: ct.emerald, backgroundColor: ct.emerald, yAxisID: 'y1', tension: 0.3, pointRadius: 4 }
      ]},
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { font: { size: 11 }, color: ct.text } } }, scales: { y: { position: 'left', suggestedMax: 120, ticks: { color: ct.text }, grid: { color: ct.grid } }, y1: { position: 'right', grid: { display: false }, ticks: { color: ct.text }, suggestedMax: targets.proteinG*1.2 }, x: { ticks: { color: ct.text, font: { size: 9 } }, grid: { display: false } } } }
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [macroLogs, targets]);
  const dates = Object.keys(macroLogs);
  return h(Card, { title: 'Macro adherence (14d)', subtitle: dates.length === 0 ? 'No data yet' : `${Math.min(dates.length, 14)} days` },
    dates.length === 0 ? h('div', { style: { padding: '2rem', textAlign: 'center', color: '#8a8a9e', fontSize: '13px' } }, 'Log macros to see adherence')
                       : h('div', { style: { height: '220px' } }, h('canvas', { ref }))
  );
}

function WeekSum({ workoutLogs, macroLogs, workoutPlan }) {
  const sum = useMemo(() => {
    const now = new Date(); const mon = new Date(now); mon.setDate(mon.getDate() - ((mon.getDay()+6)%7)); mon.setHours(0,0,0,0);
    const dk = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    return Array.from({length:7}, (_,i) => {
      const d = new Date(mon); d.setDate(d.getDate()+i);
      const ds = d.toISOString().split('T')[0]; const dayKey = dk[i]; const wo = workoutPlan[dayKey];
      const wl = Object.values(workoutLogs).some(l => l.date === ds && l.day === dayKey);
      const md = macroLogs[ds];
      const mt = md ? Object.values(md).reduce((a,m)=>({kcal:a.kcal+(m.kcal||0)}),{kcal:0}) : null;
      return { date: ds, dayName: dayKey, focus: wo.name, woReq: wo.exercises.length > 0, woLogged: wl, mt };
    });
  }, [workoutLogs, macroLogs, workoutPlan]);
  const wr = sum.filter(d => d.woReq).length;
  const wd = sum.filter(d => d.woLogged).length;
  const md = sum.filter(d => d.mt).length;

  return h(Card, { title: 'Week-by-week', subtitle: 'This week since Monday' },
    h('div', { className: 'stats-grid cols-3' },
      h(Stat, { label: 'Workouts', value: `${wd}/${wr}`, sublabel: 'done', variant: wd >= wr ? 'emerald' : '' }),
      h(Stat, { label: 'Macro Days', value: `${md}/7`, sublabel: 'logged', variant: md >= 5 ? 'emerald' : '' }),
      h(Stat, { label: 'Adherence', value: `${Math.round((wd/Math.max(wr,1) + md/7)/2 * 100)}%`, sublabel: 'overall', variant: 'gold' })
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } },
      sum.map((d, i) => h('div', { key: i, style: { padding: '10px 12px', background: '#f8f8fb', border: '1px solid #e0e0e8', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' } },
        h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { style: { fontSize: '12px', fontWeight: 600, color: '#1a1a2e', textTransform: 'capitalize' } }, `${d.dayName.slice(0,3)} ${d.date.slice(5)}`),
          h('div', { style: { fontSize: '11px', color: '#6a6a7e' } }, d.focus)
        ),
        h('div', { style: { display: 'flex', gap: '5px', alignItems: 'center', flexShrink: 0 } },
          d.woReq && h('span', { style: { fontSize: '10px', padding: '3px 7px', background: d.woLogged ? '#e8faf3' : '#f0f0f5', color: d.woLogged ? '#007a5c' : '#8a8a9e', borderRadius: '4px', fontWeight: 700 } }, d.woLogged ? '✓' : 'WO'),
          d.mt && h('span', { className: 'mono', style: { fontSize: '10px', padding: '3px 7px', background: '#fff8e8', color: '#b8973c', borderRadius: '4px', fontWeight: 700 } }, `${Math.round(d.mt.kcal)}`)
        )
      ))
    )
  );
}

function SettingsView({ profile, setProfile, calc, workoutLogs, macroLogs, bodyMetrics, favorites, resetWorkoutPlan, resetMealPlan, resetShopping, resetFavorites }) {
  const [temp, setTemp] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [resets, setResets] = useState({});

  const exportData = () => {
    const data = {
      version: '1.0',
      exported: new Date().toISOString(),
      profile: loadData('it_profile'),
      workout_plan: loadData('it_workout_plan'),
      meal_plan: loadData('it_meal_plan'),
      shopping: loadData('it_shopping'),
      favorites: loadData('it_favorites'),
      workouts: loadData('it_workouts'),
      macros: loadData('it_macros'),
      body: loadData('it_body')
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `ironman-trader-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (confirm('นี่จะแทนที่ข้อมูลทั้งหมดในเครื่อง คุณแน่ใจไหม?')) {
          if (data.profile) saveData('it_profile', data.profile);
          if (data.workout_plan) saveData('it_workout_plan', data.workout_plan);
          if (data.meal_plan) saveData('it_meal_plan', data.meal_plan);
          if (data.shopping) saveData('it_shopping', data.shopping);
          if (data.favorites) saveData('it_favorites', data.favorites);
          if (data.workouts) saveData('it_workouts', data.workouts);
          if (data.macros) saveData('it_macros', data.macros);
          if (data.body) saveData('it_body', data.body);
          alert('Import สำเร็จ — refresh หน้าเว็บเพื่อโหลดข้อมูลใหม่');
          location.reload();
        }
      } catch(err) { alert('ไฟล์ไม่ถูกต้อง: ' + err.message); }
    };
    reader.readAsText(file);
  };

  if (editing) {
    return h(Card, { title: 'Edit profile' },
      [{key:'name',label:'Name',type:'text'},{key:'age',label:'Age',type:'number'},{key:'height',label:'Height (cm)',type:'number'},{key:'weight',label:'Weight (kg)',type:'number',step:'0.1'},{key:'proteinRatio',label:'Protein (g/kg)',type:'number',step:'0.1'},{key:'fatPct',label:'Fat %',type:'number'},{key:'wheyScoop',label:'Whey/scoop (g)',type:'number'}].map(f => h('div', { key: f.key, style: { marginBottom: '10px' } },
        h('div', { className: 'label' }, f.label),
        h('input', { className: 'input', type: f.type, inputMode: f.type === 'number' ? 'decimal' : undefined, step: f.step, value: temp[f.key], onChange: e => setTemp({...temp, [f.key]: f.type === 'number' ? +e.target.value : e.target.value}) })
      )),
      h('div', { style: { marginBottom: '10px' } },
        h('div', { className: 'label' }, 'Goal'),
        h('select', { className: 'select', value: temp.goal, onChange: e => setTemp({...temp, goal: e.target.value}) },
          ['Cut','Recomp','Maintain','Lean Bulk'].map(g => h('option', { key: g, value: g }, g))
        )
      ),
      h('div', { style: { marginBottom: '12px' } },
        h('div', { className: 'label' }, 'Activity Factor'),
        h('select', { className: 'select', value: temp.activityFactor, onChange: e => setTemp({...temp, activityFactor: +e.target.value}) },
          [{v:1.2,l:'1.2 — Sedentary'},{v:1.375,l:'1.375 — Light'},{v:1.55,l:'1.55 — Moderate'},{v:1.6,l:'1.6 — 5d + cardio'},{v:1.725,l:'1.725 — Heavy'},{v:1.9,l:'1.9 — Athlete'}].map(o => h('option', { key: o.v, value: o.v }, o.l))
        )
      ),
      h('div', { style: { display: 'flex', gap: '8px' } },
        h('button', { onClick: () => { setProfile(temp); setEditing(false); }, className: 'btn primary', style: { flex: 1, justifyContent: 'center' } }, '✓ Save'),
        h('button', { onClick: () => { setTemp(profile); setEditing(false); }, className: 'btn' }, 'Cancel')
      )
    );
  }

  const resetList = [
    { k: 'wo', l: 'Reset workout plan', w: 'Logs preserved', fn: resetWorkoutPlan },
    { k: 'mp', l: 'Reset meal plan', w: 'Macro log preserved', fn: resetMealPlan },
    { k: 'sh', l: 'Reset shopping list', w: 'Items back to default', fn: resetShopping },
    { k: 'fv', l: 'Reset food favorites', w: 'Bank back to default', fn: resetFavorites },
  ];

  return h('div', null,
    h(Card, { title: 'Profile' },
      [['Name',profile.name],['Age',`${profile.age}`],['Height',`${profile.height} cm`],['Weight',`${profile.weight} kg`],['Goal',profile.goal],['Activity',profile.activityFactor],['Protein',`${profile.proteinRatio} g/kg`],['Fat',`${profile.fatPct}%`],['Whey/scoop',`${profile.wheyScoop} g`]].map(([k,v],i) => h('div', { key: i, style: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < 8 ? '1px solid #e0e0e8' : 'none', fontSize: '13px' } },
        h('span', { style: { color: '#6a6a7e' } }, k),
        h('span', { className: 'mono', style: { fontWeight: 700, color: '#1a1a2e' } }, v)
      )),
      h('button', { onClick: () => { setTemp(profile); setEditing(true); }, className: 'btn full', style: { marginTop: '10px' } }, '✏️ Edit')
    ),
    h(Card, { title: 'Auto-calculated' },
      h('div', { className: 'stats-grid cols-2' },
        h(Stat, { label: 'BMI', value: calc.bmi.toFixed(1), sublabel: calc.bmiStatus, variant: calc.bmi < 25 ? 'emerald' : '' }),
        h(Stat, { label: 'BMR', value: Math.round(calc.bmr), sublabel: 'kcal/day' }),
        h(Stat, { label: 'TDEE', value: Math.round(calc.tdee), sublabel: 'kcal/day' }),
        h(Stat, { label: 'Target', value: calc.targetKcal, sublabel: 'kcal', variant: 'gold' })
      ),
      h('div', { className: 'stats-grid cols-3', style: { marginTop: '10px' } },
        h(Stat, { label: 'Protein', value: `${calc.proteinG}g`, sublabel: `${profile.proteinRatio} g/kg`, variant: 'gold' }),
        h(Stat, { label: 'Carb', value: `${calc.carbG}g`, sublabel: `${Math.round(calc.carbG*4/calc.targetKcal*100)}%` }),
        h(Stat, { label: 'Fat', value: `${calc.fatG}g`, sublabel: `${profile.fatPct}%` })
      )
    ),
    h(Card, { title: 'Backup & Restore', subtitle: 'Export ข้อมูลออกเก็บไว้ / Import กลับเข้ามา' },
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        h('button', { onClick: exportData, className: 'btn full' }, '📥 Export ข้อมูลทั้งหมด (JSON)'),
        h('label', { className: 'btn full', style: { cursor: 'pointer' } }, '📤 Import ข้อมูลจากไฟล์',
          h('input', { type: 'file', accept: '.json', onChange: importData, style: { display: 'none' } })
        )
      ),
      h('div', { style: { marginTop: '8px', fontSize: '11px', color: '#6a6a7e', lineHeight: 1.5 } }, '💡 Export เป็นประจำเก็บไว้ใน Google Drive เพื่อความปลอดภัย')
    ),
    h(Card, { title: 'Reset plans' },
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        resetList.map(it => !resets[it.k]
          ? h('button', { key: it.k, onClick: () => setResets({...resets, [it.k]: true}), className: 'btn danger', style: { justifyContent: 'flex-start' } }, '↻ ', it.l)
          : h('div', { key: it.k },
              h('div', { style: { fontSize: '11px', color: '#6a6a7e', marginBottom: '6px' } }, '⚠️ ', it.w),
              h('div', { style: { display: 'flex', gap: '8px' } },
                h('button', { onClick: () => { it.fn(); setResets({...resets, [it.k]: false}); }, className: 'btn', style: { background: '#d63384', color: '#fff', border: '1px solid #d63384', fontWeight: 700 } }, 'Confirm'),
                h('button', { onClick: () => setResets({...resets, [it.k]: false}), className: 'btn' }, 'Cancel')
              )
            )
        )
      )
    ),
    h('div', { style: { padding: '12px', background: '#e8faf3', border: '1px solid #00c896', borderRadius: '8px', fontSize: '11px', color: '#007a5c', display: 'flex', alignItems: 'center', gap: '8px' } }, '💾 All data auto-saved to your device')
  );
}

document.getElementById('app').innerHTML = '<div class="inner" id="rr"></div>';
ReactDOM.createRoot(document.getElementById('rr')).render(h(App));

})();
