"use strict";

const prayerNames = ["فجر", "ظہر", "عصر", "مغرب", "عشاء", "نمازِ جمعہ"];
const sections = {
  morning: ["سورۃ یٰسین", "صبح کے اذکار", "قرآن پاک کی تلاوت"],
  night: ["سورۃ الملک", "سورۃ الواقعہ", "رات کے اذکار", "سونے کی دعائیں"],
  friday: ["سورۃ الکہف"],
  extra: ["استغفار", "صدقہ", "والدین کی خدمت", "اخلاق اور زبان کی حفاظت", "درود شریف"]
};
const dayNames = ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"];

function createPrayer(name) {
  const div = document.createElement("div");
  div.className = "check-item";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.dataset.name = name;
  check.dataset.type = "prayer";
  const span = document.createElement("span");
  span.textContent = name;
  const select = document.createElement("select");
  select.innerHTML = '<option value="باجماعت">باجماعت</option><option value="اکیلے">اکیلے</option><option value="قضا">قضا</option><option value="ادا نہیں ہوئی">ادا نہیں ہوئی</option>';
  select.dataset.status = name;
  div.append(check, span, select);
  return div;
}

function createItem(name) {
  const label = document.createElement("label");
  label.className = "check-item";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.dataset.name = name;
  check.dataset.type = "routine";
  const span = document.createElement("span");
  span.textContent = name;
  label.append(check, span);
  return label;
}

prayerNames.forEach(name => {
  document.querySelector("#prayers").appendChild(createPrayer(name));
});

Object.keys(sections).forEach(section => {
  sections[section].forEach(name => {
    document.getElementById(section).appendChild(createItem(name));
  });
});

// تاریخ کو مقامی وقت کے مطابق YYYY-MM-DD میں تبدیل کریں۔
function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateDate() {
  const value = document.getElementById("date").value;
  if (!value) return;
  const date = new Date(value + "T12:00:00");
  const day = date.getDay();
  document.getElementById("weekday").value = dayNames[day];
  document.getElementById("friday").style.display = day === 5 ? "block" : "none";
  const jummaCheckbox = document.querySelector('[data-name="نمازِ جمعہ"]');
  jummaCheckbox.parentElement.style.display = day === 5 ? "flex" : "none";
  loadData();
  updateRating();
}

function saveData() {
  const date = document.getElementById("date").value;
  if (!date) return;
  const data = {};
  document.querySelectorAll('input[type="checkbox"]').forEach(c => {
    if (c.dataset.name) data[c.dataset.name] = c.checked;
  });
  document.querySelectorAll("select").forEach(s => {
    if (s.dataset.status) data["status_" + s.dataset.status] = s.value;
  });
  data.notes = document.getElementById("notes").value;
  data.dayNumber = document.getElementById("day").value;
  const allHistory = JSON.parse(localStorage.getItem("roznamcha") || "{}");
  allHistory[date] = data;
  localStorage.setItem("roznamcha", JSON.stringify(allHistory));
}

function loadData() {
  const date = document.getElementById("date").value;
  const allHistory = JSON.parse(localStorage.getItem("roznamcha") || "{}");
  const data = allHistory[date];
  if (!data) {
    document.querySelectorAll('input[type="checkbox"]').forEach(c => c.checked = false);
    document.querySelectorAll("select").forEach(s => s.value = "باجماعت");
    document.getElementById("notes").value = "";
    return;
  }
  document.querySelectorAll('input[type="checkbox"]').forEach(c => {
    if (c.dataset.name && data[c.dataset.name] !== undefined) c.checked = data[c.dataset.name];
  });
  document.querySelectorAll("select").forEach(s => {
    if (s.dataset.status && data["status_" + s.dataset.status]) {
      s.value = data["status_" + s.dataset.status];
    }
  });
  document.getElementById("notes").value = data.notes || "";
  document.getElementById("day").value = data.dayNumber || "1";
}

document.getElementById("date").addEventListener("change", updateDate);

function addCustom() {
  const input = document.getElementById("customText");
  const value = input.value.trim();
  if (!value) return;
  const item = createItem(value);
  document.getElementById("custom").appendChild(item);
  input.value = "";
  updateRating();
  saveData();
}

function getData() {
  const checks = [...document.querySelectorAll(
    '#prayers input[type="checkbox"], #morning input[type="checkbox"], #night input[type="checkbox"], #friday input[type="checkbox"], #extra input[type="checkbox"], #custom input[type="checkbox"]'
  )];
  const day = document.getElementById("weekday").value;
  const filtered = checks.filter(c => {
    if (day !== "جمعہ" && (c.dataset.name === "سورۃ الکہف" || c.dataset.name === "نمازِ جمعہ")) return false;
    return true;
  });
  const done = filtered.filter(c => c.checked).length;
  const total = filtered.length;
  return { checks: filtered, done, total, percent: total ? Math.round(done / total * 100) : 0 };
}

function updateRating() {
  const data = getData();
  const stars = data.percent >= 90 ? 5 : data.percent >= 70 ? 4 : data.percent >= 50 ? 3 : data.percent >= 30 ? 2 : data.percent > 0 ? 1 : 0;
  document.getElementById("percentage").textContent = data.percent + "%";
  document.getElementById("progressBar").style.width = data.percent + "%";
  document.getElementById("stars").textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
  const messages = ["اپنے معمولات کا آغاز کریں۔", "اچھی شروعات!", "ماشاءاللہ، اچھی کوشش!", "بہت خوب، جاری رکھیں!", "ماشاءاللہ، بہت عمدہ!", "ماشاءاللہ، بہترین تکمیل!"];
  document.getElementById("ratingText").textContent = messages[stars];
  return { ...data, stars };
}

document.addEventListener("change", event => {
  if (event.target.matches('input[type="checkbox"], select, textarea, input')) {
    updateRating();
    saveData();
  }
});

function generateReport() {
  const data = updateRating();
  const dateValue = document.getElementById("date").value;
  const date = dateValue ? new Date(dateValue + "T12:00:00") : new Date();
  const formattedDate = new Intl.DateTimeFormat("ur-PK", { day: "numeric", month: "long", year: "numeric" }).format(date);
  const day = document.getElementById("weekday").value;
  const dayNumber = document.getElementById("day").value;
  const lines = [`*🟠 روزانہ دینی معمول — دن ${dayNumber}*`, `📅 تاریخ: ${formattedDate}`, `📆 دن: ${day}`, "", "*🟠 فرائض / نمازیں*"];
  prayerNames.forEach(name => {
    const checkbox = document.querySelector(`#prayers input[data-name="${name}"]`);
    if (name === "نمازِ جمعہ" && day !== "جمعہ") return;
    const status = document.querySelector(`select[data-status="${name}"]`).value;
    lines.push(`${checkbox.checked ? "✅" : "❌"} ${name} — ${status}`);
  });
  lines.push("", "*📖 تلاوت اور معمولات*");
  data.checks.forEach(check => {
    if (check.dataset.type === "routine") lines.push(`${check.checked ? "✅" : "❌"} ${check.dataset.name}`);
  });
  lines.push("", "*⭐ آج کی کارکردگی*", `درجہ بندی: ${"★".repeat(data.stars)}${"☆".repeat(5 - data.stars)}`, `مکمل معمولات: ${data.done}/${data.total}`, `کارکردگی: ${data.percent}%`);
  const notes = document.getElementById("notes").value.trim();
  if (notes) lines.push("", "*📝 آج کا نوٹ*", notes);
  lines.push("", "اللہ تعالیٰ ہماری عبادات قبول فرمائے۔ آمین 🤲");
  document.getElementById("output").value = lines.join("\n");
}

async function copyReport() {
  const output = document.getElementById("output");
  if (!output.value) generateReport();
  try {
    await navigator.clipboard.writeText(output.value);
    alert("رپورٹ کاپی ہو گئی ہے۔ اب واٹس ایپ میں پیسٹ کریں۔");
  } catch {
    output.focus();
    output.select();
    document.execCommand("copy");
    alert("رپورٹ منتخب کر دی گئی ہے۔");
  }
}

function resetForm() {
  if (!confirm("کیا آپ فارم صاف کرنا چاہتے ہیں؟")) return;
  document.querySelectorAll('input[type="checkbox"]').forEach(c => c.checked = false);
  document.getElementById("notes").value = "";
  document.getElementById("output").value = "";
  updateRating();
  saveData();
}

// نئی اپڈیٹس
function openWhatsNew() {
  document.getElementById("whatsNewModal").style.display = "flex";
  document.getElementById("bellDot").style.display = "none";
  localStorage.setItem("seenWhatsNew", "3.0");
}
function closeWhatsNew() {
  document.getElementById("whatsNewModal").style.display = "none";
}
function sendSuggestion() {
  const suggestion = document.getElementById("suggestText").value.trim();
  const name = document.getElementById("suggestName").value.trim();
  if (!suggestion) {
    alert("پہلے اپنی تجویز لکھیں۔");
    return;
  }
  const message = encodeURIComponent(`*New Suggestion - Roznamcha App*\n\nNaam: ${name || "Anonymous"}\nSuggestion: ${suggestion}`);
  window.open(`https://wa.me/923354405110?text=${message}`, "_blank", "noopener");
  document.getElementById("suggestText").value = "";
  closeWhatsNew();
}

// مسلسل دن
function updateStreak() {
  const history = JSON.parse(localStorage.getItem("roznamcha") || "{}");
  let streak = 0;
  const todayKey = localDateKey();
  let checkDate = new Date();
  if (!hasCompletedSomething(history[todayKey])) checkDate.setDate(checkDate.getDate() - 1);

  while (streak <= 365) {
    const key = localDateKey(checkDate);
    if (hasCompletedSomething(history[key])) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  const message = streak === 0 ? "🔥 مسلسل دن: 0 — آج سے آغاز کریں!" :
    streak === 1 ? "🔥 ماشاءاللہ! ایک دن کا سلسلہ!" :
    `🔥 ماشاءاللہ! مسلسل ${streak} دن سے معمول جاری ہے!`;
  document.getElementById("streakBox").textContent = message;
}
function hasCompletedSomething(dayData) {
  return !!dayData && Object.keys(dayData).some(key => typeof dayData[key] === "boolean" && dayData[key] === true);
}

// ہفتہ وار رپورٹ
function generateWeeklyReport() {
  const history = JSON.parse(localStorage.getItem("roznamcha") || "{}");
  const lines = ["*📊 ہفتہ وار رپورٹ — روزانہ دینی معمول*", ""];
  let totalDone = 0;
  let totalAll = 0;
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = localDateKey(date);
    const dayName = dayNames[date.getDay()];
    const dayData = history[key];
    if (!dayData) {
      lines.push(`❌ ${dayName} (${key}) — کوئی ریکارڈ نہیں`);
      continue;
    }
    const prayerCount = dayName === "جمعہ" ? 6 : 5;
    const routineKeys = Object.keys(dayData).filter(k =>
      typeof dayData[k] === "boolean" && !prayerNames.includes(k)
    );
    const done = prayerNames.filter(name => name !== "نمازِ جمعہ" || dayName === "جمعہ")
      .filter(name => dayData[name] === true).length +
      routineKeys.filter(k => dayData[k] === true).length;
    const total = prayerCount + routineKeys.length;
    const percent = total ? Math.round(done / total * 100) : 0;
    totalDone += done;
    totalAll += total;
    const emoji = percent >= 80 ? "🌟" : percent >= 50 ? "👍" : "💪";
    lines.push(`${emoji} ${dayName} — ${done}/${total} (${percent}%)`);
  }
  const weekPercent = totalAll ? Math.round(totalDone / totalAll * 100) : 0;
  lines.push("", `*⭐ اس ہفتے کی کارکردگی: ${weekPercent}%*`, `*مجموعی: ${totalDone}/${totalAll}*`, "", "اللہ ہماری عبادت قبول فرمائے۔ آمین 🤲");
  document.getElementById("output").value = lines.join("\n");
  document.getElementById("output").scrollIntoView({ behavior: "smooth" });
}

// ---------------- حدیث کا آن لائن نظام ----------------
// یہ مفت اوپن ڈیٹا API ہے۔ عربی، اردو اور انگریزی کے الگ ایڈیشن ہیں۔
const HADITH_API_BASE = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";
const HADITH_EDITIONS = {
  arabic: "ara-bukhari",
  urdu: "urd-bukhari",
  english: "eng-bukhari"
};
const HADITH_CACHE_KEY = "roznamchaHadithCacheV3";
const HADITH_HOUR_KEY = "roznamchaHadithHourV3";
const HADITH_BOOK_NAME = "صحیح البخاری";

function getCurrentHourSlot() {
  return Math.floor(Date.now() / 3600000);
}

async function fetchHadithEdition(edition, number) {
  const urls = [
    `${HADITH_API_BASE}/${edition}/${number}.min.json`,
    `${HADITH_API_BASE}/${edition}/${number}.json`
  ];
  let lastError;
  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const item = payload.hadith || payload.hadiths?.[0] || payload.data?.hadith || payload.data || payload;
      const text = typeof item === "string" ? item : (item.text || item.hadithText || item.hadith);
      if (!text || typeof text !== "string") throw new Error("حدیث کا متن دستیاب نہیں");
      return { text, item, metadata: payload.metadata || payload.data?.metadata || {} };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("حدیث حاصل نہیں ہو سکی");
}

function extractReference(result, fallbackNumber) {
  const item = result.item || {};
  const ref = item.reference || {};
  const hadithNumber = ref.hadith || item.hadithnumber || item.hadithNumber || fallbackNumber;
  const bookNumber = ref.book;
  const meta = result.metadata || {};
  const bookName = meta.name || meta.book || HADITH_BOOK_NAME;
  return `${HADITH_BOOK_NAME} — حدیث نمبر ${hadithNumber}${bookNumber ? `، کتاب نمبر ${bookNumber}` : ""}`;
}

function renderHadith(hadith, statusText = "") {
  const box = document.getElementById("hadeesBox");
  box.replaceChildren();

  const heading = document.createElement("div");
  heading.className = "hadees-heading";
  heading.textContent = "📖 آج کی حدیث";
  box.appendChild(heading);

  const sections = [
    { title: "عربی متن", text: hadith.arabic.text, className: "hadees-arabic", dir: "rtl" },
    { title: "اردو ترجمہ", text: hadith.urdu.text, className: "hadees-urdu", dir: "rtl" },
    { title: "English Translation", text: hadith.english.text, className: "hadees-english", dir: "ltr" }
  ];

  sections.forEach(section => {
    const title = document.createElement("div");
    title.className = "hadees-language";
    title.textContent = section.title;
    const content = document.createElement("div");
    content.className = section.className;
    content.dir = section.dir;
    content.textContent = section.text;
    const reference = document.createElement("span");
    reference.className = "hadees-reference";
    reference.textContent = `حوالہ: ${hadith.reference}`;
    box.append(title, content, reference);
  });

  if (statusText) {
    const status = document.createElement("div");
    status.className = "hadees-status";
    status.textContent = statusText;
    box.appendChild(status);
  }
}

function renderHadithError() {
  const box = document.getElementById("hadeesBox");
  box.textContent = "📖 اس وقت حدیث انٹرنیٹ سے حاصل نہیں ہو سکی۔ براہِ کرم انٹرنیٹ کنکشن چیک کریں۔";
}

async function loadOnlineHadith(forceRefresh = false) {
  const box = document.getElementById("hadeesBox");
  const currentSlot = getCurrentHourSlot();
  const saved = JSON.parse(localStorage.getItem(HADITH_CACHE_KEY) || "null");
  const savedSlot = Number(localStorage.getItem(HADITH_HOUR_KEY));

  if (!forceRefresh && saved && savedSlot === currentSlot) {
    renderHadith(saved, "اگلی خودکار تبدیلی تقریباً ایک گھنٹے بعد ہوگی۔");
    return;
  }

  box.textContent = "📖 مستند حدیث انٹرنیٹ سے حاصل کی جا رہی ہے...";
  // صحیح بخاری کے 7563 معروف مسلسل نمبروں میں سے ہر گھنٹے الگ نمبر منتخب ہوتا ہے۔
  // اگر کسی ایڈیشن میں کوئی نمبر موجود نہ ہو تو اگلے نمبر آزمائے جاتے ہیں۔
  const firstNumber = (currentSlot % 7563) + 1;

  for (let attempt = 0; attempt < 12; attempt++) {
    const number = ((firstNumber - 1 + attempt) % 7563) + 1;
    try {
      const [arabic, urdu, english] = await Promise.all([
        fetchHadithEdition(HADITH_EDITIONS.arabic, number),
        fetchHadithEdition(HADITH_EDITIONS.urdu, number),
        fetchHadithEdition(HADITH_EDITIONS.english, number)
      ]);

      const hadith = {
        number,
        arabic,
        urdu,
        english,
        reference: extractReference(english, number),
        loadedAt: Date.now()
      };
      // تینوں زبانوں کا متن ملنے پر ہی محفوظ اور ظاہر کیا جائے گا۔
      localStorage.setItem(HADITH_CACHE_KEY, JSON.stringify(hadith));
      localStorage.setItem(HADITH_HOUR_KEY, String(currentSlot));
      renderHadith(hadith, "ماخذ: Hadith API — صحیح البخاری۔ اگلی خودکار تبدیلی تقریباً ایک گھنٹے بعد ہوگی۔");
      return;
    } catch (error) {
      console.warn("Hadith fetch attempt failed:", number, error);
    }
  }

  if (saved) {
    renderHadith(saved, "انٹرنیٹ سے نئی حدیث نہیں ملی؛ آخری محفوظ حدیث دکھائی جا رہی ہے۔");
  } else {
    renderHadithError();
  }
}

function scheduleHadithRefresh() {
  const refresh = () => {
    const remaining = 3600000 - (Date.now() % 3600000);
    window.setTimeout(() => {
      loadOnlineHadith(true);
      scheduleHadithRefresh();
    }, remaining + 1000);
  };
  refresh();
}

// آغاز
document.getElementById("date").value = localDateKey();
updateDate();
updateRating();
updateStreak();

if (localStorage.getItem("seenWhatsNew") === "3.0") {
  document.getElementById("bellDot").style.display = "none";
}
loadOnlineHadith();
scheduleHadithRefresh();
