// 6. حالة التطبيق وإدارة المؤقت والصوت
let soundEnabled = true;
let selectedTimePerQuestion = 20;
let timerInterval = null;
let timeLeft = 20;
let autoNextTimeout = null;

let currentQuizTitle = '';
let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];
let isAnswered = false;
let lastQuizConfig = null;

document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        selectedTimePerQuestion = parseInt(btn.getAttribute('data-time'), 10);
        document.querySelectorAll('.time-btn').forEach(b => {
            b.classList.remove('border-amber-500', 'bg-amber-100', 'text-amber-950');
            b.classList.add('border-slate-200', 'bg-white', 'text-slate-700');
        });
        btn.classList.remove('border-slate-200', 'bg-white', 'text-slate-700');
        btn.classList.add('border-amber-500', 'bg-amber-100', 'text-amber-950');
        if (!isAnswered && !document.getElementById('quizScreen').classList.contains('hidden')) {
            startQuestionTimer();
        }
    });
});

function toggleSound() {
    soundEnabled = !soundEnabled;
    setIcon(document.getElementById('soundIcon'), soundEnabled ? 'sound' : 'mute');
    document.getElementById('soundText').textContent = soundEnabled ? 'الصوت مفعل' : 'الصوت مكتوم';
}

function playTone(type) {
    if (!soundEnabled || typeof Tone === 'undefined') return;
    try {
        if (Tone.context.state !== 'running') Tone.start();
        const synth = new Tone.Synth().toDestination();
        const now = Tone.now() + 0.01;
        if (type === 'correct') {
            synth.triggerAttackRelease('C5', '16n', now);
            synth.triggerAttackRelease('E5', '16n', now + 0.09);
            synth.triggerAttackRelease('G5', '8n', now + 0.18);
        } else if (type === 'wrong') {
            synth.triggerAttackRelease('E3', '8n', now);
            synth.triggerAttackRelease('C3', '4n', now + 0.13);
        } else if (type === 'finish') {
            synth.triggerAttackRelease('C5', '16n', now);
            synth.triggerAttackRelease('E5', '16n', now + 0.1);
            synth.triggerAttackRelease('G5', '16n', now + 0.2);
            synth.triggerAttackRelease('C6', '4n', now + 0.3);
        }
        setTimeout(() => {
            try { synth.dispose(); } catch (err) {}
        }, 1000);
    } catch (e) {}
}

// جرس التنبيه في آخر 5 ثوانٍ من وقت السؤال (صوت عالٍ جداً + اهتزاز في الجوال)
// يُبنى بـ Web Audio مباشرة فلا يعتمد على أي مكتبة خارجية
let mhAudioCtx = null;
function getAudioCtx() {
    try {
        if (!mhAudioCtx) mhAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (mhAudioCtx.state === 'suspended') mhAudioCtx.resume();
    } catch (e) { mhAudioCtx = null; }
    return mhAudioCtx;
}
// فتح الصوت عند أول لمسة (المتصفحات تمنع الصوت قبل تفاعل المستخدم)
['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => getAudioCtx(), { once: true, passive: true }));

function playWarningBell(secondsLeft) {
    if (!soundEnabled) return;
    try { if (navigator.vibrate) navigator.vibrate(secondsLeft <= 1 ? [250, 80, 250] : 180); } catch (e) {}
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
        const now = ctx.currentTime + 0.01;
        // ضاغط + تكبير ليصل الصوت لأعلى مستوى ممكن دون تشويش
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -6; comp.knee.value = 0; comp.ratio.value = 20; comp.attack.value = 0.001; comp.release.value = 0.1;
        const master = ctx.createGain();
        master.gain.value = 1.0;
        master.connect(comp); comp.connect(ctx.destination);
        const base = secondsLeft <= 1 ? 1568 : (secondsLeft <= 3 ? 1318 : 1175); // يرتفع الجرس كلما اقترب الوقت من النهاية
        const strikes = secondsLeft <= 2 ? 2 : 1;
        for (let k = 0; k < strikes; k++) {
            const t0 = now + k * 0.22;
            [[1, 1.0, 'triangle'], [2.76, 0.55, 'sine'], [5.4, 0.3, 'sine'], [0.5, 0.45, 'square']].forEach(([mult, amp, type]) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = type;
                o.frequency.setValueAtTime(base * mult, t0);
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(amp, t0 + 0.005);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
                o.connect(g); g.connect(master);
                o.start(t0); o.stop(t0 + 0.75);
            });
        }
    } catch (e) {}
}

function hideAllScreens() {
    const screens = ['startScreen', 'juzScreen', 'cumulativeScreen', 'asbabScreen', 'storiesScreen', 'tajweedScreen', 'surahScreen', 'meaningsScreen', 'mutashabihatScreen', 'hidayatScreen', 'libraryScreen', 'quizScreen', 'resultScreen'];
    screens.forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('headerHomeBtn').classList.remove('hidden');
    document.getElementById('headerHomeBtn').classList.add('flex');
}

function goHome() {
    stopTimer();
    if (autoNextTimeout) clearTimeout(autoNextTimeout);
    if (typeof autoNextTick !== 'undefined' && autoNextTick) clearInterval(autoNextTick);
    hideAllScreens();
    document.getElementById('startScreen').classList.remove('hidden');
    document.getElementById('headerHomeBtn').classList.add('hidden');
    document.getElementById('headerHomeBtn').classList.remove('flex');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

