const STORAGE = 'pomodoro.settings.v1';
durations.work = +saved.work; durations.break = +saved.break;
workMin.value = Math.round(durations.work / 60);
breakMin.value = Math.round(durations.break / 60);

catch { }
remaining = durations[mode];


function fmt(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}


function update() {
    timeEl.textContent = fmt(remaining);
    modeEl.textContent = mode === 'work' ? 'Pomodoro' : 'Mola';
    // title
    const icon = !running ? '⏸️' : (mode === 'work' ? '🍅' : '☕');
    document.title = `${icon} ${fmt(remaining)} — ${mode === 'work' ? 'Pomodoro' : 'Mola'}`;
    // ring
    const total = durations[mode];
    const circumference = 2 * Math.PI * 54; // 339.292
    const frac = 1 - (remaining / total);
    progressEl.style.strokeDasharray = circumference.toFixed(3);
    progressEl.style.strokeDashoffset = (circumference * frac).toFixed(3);
}


function beep() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 880; // A5
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    o.start(); o.stop(ctx.currentTime + 0.26);
}


function showToast(msg) { toast.textContent = msg; toast.hidden = false; setTimeout(() => toast.hidden = true, 1500); }


function switchMode(next) {
    mode = next || (mode === 'work' ? 'break' : 'work');
    remaining = durations[mode];
    showToast(mode === 'work' ? 'Yeni Pomodoro!' : 'Mola zamanı!');
    beep();
    update();
}


function start() {
    if (running) return; running = true; startPauseBtn.textContent = 'Duraklat'; startPauseBtn.setAttribute('aria-pressed', 'true');
    tick = setInterval(() => {
        remaining -= 1; if (remaining <= 0) { switchMode(); }
        update();
    }, 1000);
}
function pause() { if (!running) return; running = false; startPauseBtn.textContent = 'Başlat'; startPauseBtn.setAttribute('aria-pressed', 'false'); clearInterval(tick); tick = null; update(); }
function reset() { pause(); remaining = durations[mode]; update(); }
function skip() { switchMode(); if (!running) update(); }


startPauseBtn.addEventListener('click', () => running ? pause() : start());
resetBtn.addEventListener('click', reset);
skipBtn.addEventListener('click', skip);


// Keyboard: Space = start/pause, R = reset, S = skip
window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); running ? pause() : start(); }
    if (e.key.toLowerCase() === 'r') { reset(); }
    if (e.key.toLowerCase() === 's') { skip(); }
});


// Settings (stretch)
settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const w = Math.max(1, Math.min(120, parseInt(workMin.value || '25', 10))) * 60;
    const b = Math.max(1, Math.min(60, parseInt(breakMin.value || '5', 10))) * 60;
    durations.work = w; durations.break = b;
    localStorage.setItem(STORAGE, JSON.stringify({ work: w, break: b }));
    if (!running) { remaining = durations[mode]; }
    update(); showToast('Ayarlar kaydedildi');
});


update();