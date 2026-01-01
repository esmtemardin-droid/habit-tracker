// تاریخ شمسی
function getJalaliDateFull(d = new Date()) {
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "full" }).format(d);
}
function getJalaliDayKey(d = new Date()) {
  return d.toLocaleDateString("fa-IR");
}

document.getElementById("today").innerText = getJalaliDateFull();

// حالت دارک/لایت
const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
}
themeToggle.onclick = () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  themeToggle.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("theme", isLight ? "light" : "dark");
};

// پارالاکس
const bgLayer = document.querySelector(".bg-layer");
document.addEventListener("mousemove", (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 20;
  const y = (e.clientY / window.innerHeight - 0.5) * 20;
  bgLayer.style.transform = `translate(${x}px, ${y}px)`;
});

// صدا
const tickSound = document.getElementById("tickSound");
function playTick() {
  tickSound.currentTime = 0;
  tickSound.play().catch(() => {});
}

// امتیاز و لول
let xp = parseInt(localStorage.getItem("xp") || "0", 10);
function levelFromXp(xp) {
  return Math.floor(xp / 100) + 1;
}
function updateLevelUI() {
  const level = levelFromXp(xp);
  document.getElementById("levelLabel").innerText = `Level ${level}`;
  document.getElementById("xpLabel").innerText = `${xp} XP`;
}
updateLevelUI();

// پیام‌های انگیزشی هوشمند
function smartMotivation() {
  const todayKey = getJalaliDayKey();
  const tasks = JSON.parse(localStorage.getItem(todayKey) || "[]");
  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;

  let msg;
  if (total === 0) {
    msg = "امروز هنوز شروع نکردی؛ یک تسک کوچک اضافه کن.";
  } else {
    const ratio = done / total;
    if (ratio === 0) msg = "همه‌چیز آماده‌ست؛ فقط شروع کن.";
    else if (ratio < 0.5) msg = "نصف راه هم یک پیروزیه؛ ادامه بده.";
    else if (ratio < 1) msg = "نزدیک تمومی؛ چند قدم دیگه تا کامل شدن.";
    else msg = "امروز رو کامل فتح کردی؛ عالی بود.";
  }
  document.getElementById("motivation").innerText = msg;
}

// تسک‌ها
const todayKey = getJalaliDayKey();
let tasks = JSON.parse(localStorage.getItem(todayKey) || "[]");

function save() {
  localStorage.setItem(todayKey, JSON.stringify(tasks));
  render();
  updateChart();
  smartMotivation();
}

function addTask() {
  const input = document.getElementById("taskInput");
  if (!input.value.trim()) return;
  tasks.push({ title: input.value.trim(), done: false });
  input.value = "";
  save();
}

function toggleTask(i) {
  const before = tasks[i].done;
  tasks[i].done = !tasks[i].done;
  if (!before && tasks[i].done) {
    xp += 10;
    localStorage.setItem("xp", xp.toString());
    updateLevelUI();
    playTick();
  }
  save();
}

function deleteTask(i) {
  tasks.splice(i, 1);
  save();
}

function render() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";
  tasks.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";
    li.innerHTML = `
      <span>${t.title}</span>
      <div>
        <button onclick="toggleTask(${i})">✔</button>
        <button onclick="deleteTask(${i})">🗑</button>
      </div>
    `;
    list.appendChild(li);
  });
}

// نمودار ۷ روز اخیر
let chart;
function updateChart() {
  const labels = [];
  const doneData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getJalaliDayKey(d);
    const dayTasks = JSON.parse(localStorage.getItem(key) || "[]");
    labels.push(new Intl.DateTimeFormat("fa-IR", { weekday: "short" }).format(d));
    doneData.push(dayTasks.filter(t => t.done).length);
  }
  const ctx = document.getElementById("progressChart");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "تسک‌های انجام‌شده",
        data: doneData,
        backgroundColor: "#3b82f6",
        borderRadius: 8
      }]
    },
    options: {
      scales: { y: { beginAtZero: true } }
    }
  });
}

// تقویم ماهانه شمسی
let calendarDate = new Date();
function buildCalendar() {
  const grid = document.getElementById("calendarGrid");
  const title = document.getElementById("calendarTitle");
  grid.innerHTML = "";

  const formatterMonth = new Intl.DateTimeFormat("fa-IR", { month: "long", year: "numeric" });
  title.innerText = formatterMonth.format(calendarDate);

  const dayNames = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
  dayNames.forEach(d => {
    const div = document.createElement("div");
    div.className = "day-name";
    div.innerText = d;
    grid.appendChild(div);
  });

  const firstDay = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
  const firstWeekday = (firstDay.getDay() + 1) % 7; // تطبیق با ش/ی/...
  for (let i = 0; i < firstWeekday; i++) {
    const empty = document.createElement("div");
    grid.appendChild(empty);
  }

  const nextMonth = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0);
  const daysInMonth = nextMonth.getDate();

  const todayKeyStr = getJalaliDayKey();
  for (let d = 1; d <= daysInMonth; d++) {
    const cellDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), d);
    const key = getJalaliDayKey(cellDate);
    const dayTasks = JSON.parse(localStorage.getItem(key) || "[]");
    const doneCount = dayTasks.filter(t => t.done).length;

    const div = document.createElement("div");
    div.className = "day-cell";
    if (key === todayKeyStr) div.classList.add("today");
    if (doneCount > 0) div.classList.add("active-day");
    div.innerText = d;
    grid.appendChild(div);
  }
}

function changeMonth(delta) {
  calendarDate.setMonth(calendarDate.getMonth() + delta);
  buildCalendar();
}

// شروع
render();
updateChart();
smartMotivation();
buildCalendar();

