
function getAllHidayatEntries() {
    const base = Array.isArray(maalimTadabburHidayat) ? maalimTadabburHidayat : [];
    const book = (typeof hidayatBookCards !== 'undefined' && Array.isArray(hidayatBookCards)) ? hidayatBookCards : [];
    // بطاقات كل جزء متجاورة: البطاقات السابقة ثم المنقولة من الكتاب
    return [...base, ...book].map((e, i) => ({ e, i })).sort((x, y) => (x.e.juz - y.e.juz) || (x.i - y.i)).map(x => x.e);
}

// توليد أسئلة الهدايات (الإصدار 1.33): سؤال التحقق، وسؤال لكل كلمة من بيان الغريب، وسؤال لكل هداية في البطاقة.
// المشتِّتات تُختار من بطاقات أخرى بأطوال قريبة من طول الإجابة الصحيحة حتى لا تُعرف الإجابة بطولها.
function pickNearLength(pool, target, n) {
    const L = target.length;
    const ranked = shuffleArray(pool).sort((a, b) => Math.abs(a.length - L) - Math.abs(b.length - L));
    return shuffleArray(ranked.slice(0, Math.max(n * 3, 6))).slice(0, n);
}

function hidayatRef(item) {
    return `سورة ${item.surahName}، ${String(item.ayahNum).includes('-') ? 'الآيات' : 'الآية'} ${String(item.ayahNum).replace('-', '–')}`;
}

function buildHidayatQuestionPool(juzFilter = null) {
    const all = getAllHidayatEntries();
    const list = juzFilter ? all.filter(item => item.juz === juzFilter) : all; // لا تُستعار هدايات جزء لجزء آخر
    const allGharib = all.flatMap(x => (x.gharib || []).map(g => ({ ...g, surah: x.surahName })));
    const out = [];
    list.forEach(item => {
        const src = item.source;
        const label = item.fromBook ? 'هدايات القرآن الكريم' : 'هدايات (إعداد المنصة)';
        // 1) سؤال التحقق من البطاقة
        let checkOpts = item.checkOptions.slice(), checkAns = item.checkAnswer;
        const correct = checkOpts[checkAns];
        const longest = Math.max(...checkOpts.filter((_, j) => j !== checkAns).map(x => x.length));
        if (correct.length > longest * 1.3 && /الهدايات/.test(item.checkQuestion)) {
            // أسئلة «أي هذه الهدايات»: تُستبدل المشتتات بهدايات من أجزاء أخرى أقرب طولًا
            const pool = all.filter(x => x.juz !== item.juz).flatMap(x => x.hidayatList);
            checkOpts = [correct, ...pickNearLength(pool, correct, 3)]; checkAns = 0;
        }
        out.push({ kind: 'check', q: randomizeQuestionOptions({
            category: 'hidayat', juz: item.juz,
            tag: `${label} • الجزء ${item.juz} (سورة ${item.surahName})`,
            question: item.checkQuestion, verse: item.verse,
            options: checkOpts, answer: checkAns,
            explanation: `${item.hidayatList[0]} — المصدر: ${src}.`
        }) });
        // 2) بيان الغريب: سؤال لكل كلمة
        const seen = new Set();
        (item.gharib || []).forEach(g => {
            if (!g.word || !g.meaning || seen.has(g.word)) return;
            // لا يُسأل عن معاني الحروف المقطعة في أوائل السور؛ فالله أعلم بمراده بها
            if (/^(الم|المص|الر|المر|كهيعص|طه|طسم|طس|يس|ص|حم|عسق|ق|ن)$/.test(g.word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\s]/g, '').replace(/[ٱأإآ]/g, 'ا'))) return;
            seen.add(g.word);
            const pool = [...new Set(allGharib.filter(x => x.word !== g.word && x.meaning !== g.meaning).map(x => x.meaning))];
            const distractors = pickNearLength(pool, g.meaning, 3);
            if (distractors.length < 3) return;
            out.push({ kind: 'gharib', q: randomizeQuestionOptions({
                category: 'hidayat', juz: item.juz,
                tag: `${item.fromBook ? 'هدايات القرآن الكريم (بيان الغريب)' : 'بيان الغريب (إعداد المنصة)'} • سورة ${item.surahName}`,
                question: `ما معنى قوله تعالى: ﴿ ${g.word} ﴾ في ${hidayatRef(item)}${item.fromBook ? ' كما ورد في كتاب «هدايات القرآن الكريم»' : ''}؟`,
                verse: item.verse,
                options: [g.meaning, ...distractors], answer: 0,
                explanation: `${item.fromBook ? 'بيان الغريب في «هدايات القرآن الكريم» (ص ' + item.bookPage + ')' : 'بيان الغريب'}: (${g.word}) معناها: ${g.meaning}`
            }) });
        });
        // 3) نسبة الهداية إلى آيتها: سؤال لكل هداية لم تُستعمل في سؤال التحقق
        item.hidayatList.forEach(h => {
            if (h === correct) return;
            const pool = all.filter(x => x.juz !== item.juz && x.surahName !== item.surahName).flatMap(x => x.hidayatList);
            const distractors = pickNearLength(pool, h, 3);
            if (distractors.length < 3) return;
            out.push({ kind: 'hidaya', q: randomizeQuestionOptions({
                category: 'hidayat', juz: item.juz,
                tag: `${label} • الجزء ${item.juz} (سورة ${item.surahName})`,
                question: `أيُّ هذه الهدايات من هدايات ${hidayatRef(item)}${item.fromBook ? ' كما في كتاب «هدايات القرآن الكريم»' : ''}؟`,
                verse: item.verse,
                options: [h, ...distractors], answer: 0,
                explanation: `${h} — المصدر: ${src}.`
            }) });
        });
    });
    return out;
}

// اختبار الجزء: حتى 15 سؤالًا موزعة بالتناوب على أنواع الأسئلة؛ والكل: سؤال من كل جزء
function buildHidayatQuizQuestions(juzFilter = null, count = null) {
    const pool = buildHidayatQuestionPool(juzFilter);
    if (!juzFilter) {
        const byJuz = {};
        shuffleArray(pool).forEach(x => { (byJuz[x.q.juz] = byJuz[x.q.juz] || []).push(x.q); });
        const picked = [];
        Object.keys(byJuz).forEach(j => picked.push(byJuz[j][0]));
        return shuffleArray(picked);
    }
    const max = count || 15;
    const groups = { check: [], gharib: [], hidaya: [] };
    shuffleArray(pool).forEach(x => groups[x.kind].push(x.q));
    const order = ['check', 'hidaya', 'gharib'];
    const out = [];
    for (let i = 0; out.length < max && order.some(k => groups[k].length); i++) {
        const k = order[i % 3];
        if (groups[k].length) out.push(groups[k].shift());
    }
    return shuffleArray(out);
}

// 5. مولدات الأسئلة الديناميكية لبقية الأقسام
function getSurahByNum(num) {
    return allSurahs.find(s => s.num === num) || allSurahs[0];
}

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildSurahDynamicQuestions(surahObj, targetCount) {
    // عند توفر نص المصحف: أسئلة تغطي السورة كلها بحسب عدد آياتها
    if (hasQuranTextFor(surahObj)) {
        return buildSurahBlockQuestions(surahObj, targetCount);
    }
    const pool = [];
    const direct = verifiedQuestionsBank.filter(q => q.surah === surahObj.num);
    direct.forEach(q => pool.push(randomizeQuestionOptions(q)));

    const catalogEntries = surahVersesCatalog[surahObj.num] || [];
    catalogEntries.forEach(item => {
        pool.push(randomizeQuestionOptions({
            category: 'ayahs',
            surah: surahObj.num,
            juz: surahObj.juz,
            tag: `إكمال الآيات • سورة ${surahObj.name}`,
            question: `أكمل قوله تعالى في سورة ${surahObj.name}: ${item.prompt}`,
            verse: item.prompt,
            options: [item.ans, ...item.d],
            answer: 0,
            explanation: `التكملة الصحيحة للآية في سورة ${surahObj.name} هي: ﴿ ${item.ans} ﴾.`
        }));
    });

    const surahHidayat = getAllHidayatEntries().filter(h => h.surahName === surahObj.name);
    surahHidayat.forEach(h => {
        pool.push(randomizeQuestionOptions({
            category: 'hidayat',
            surah: surahObj.num,
            juz: surahObj.juz,
            tag: `معالم التدبر • سورة ${surahObj.name}`,
            question: h.checkQuestion,
            verse: h.verse,
            options: h.checkOptions,
            answer: h.checkAnswer,
            explanation: `${h.hidayatList[0]} (${h.source})`
        }));
    });

    const otherSurahs = shuffleArray(allSurahs.filter(s => s.num !== surahObj.num));
    const prevSurah = surahObj.num > 1 ? getSurahByNum(surahObj.num - 1) : null;
    const nextSurah = surahObj.num < 114 ? getSurahByNum(surahObj.num + 1) : null;

    const identityTemplates = [
        () => {
            const wrongAyahs = [surahObj.ayahs + 5, Math.max(3, surahObj.ayahs - 4), surahObj.ayahs + 12];
            return {
                category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                tag: `هوية السورة • سورة ${surahObj.name}`,
                question: `كم عدد آيات سورة (${surahObj.name}) في المصحف الشريف؟`,
                verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                options: [`${surahObj.ayahs} آية`, `${wrongAyahs[0]} آية`, `${wrongAyahs[1]} آية`, `${wrongAyahs[2]} آية`],
                answer: 0,
                explanation: `سورة ${surahObj.name} ترتيبها رقم (${surahObj.num}) في المصحف، وعدد آياتها ${surahObj.ayahs} آية.`
            };
        },
        () => {
            const wrongType = surahObj.type === 'مكية' ? 'مدنية' : 'مكية';
            return {
                category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                tag: `هوية السورة • سورة ${surahObj.name}`,
                question: `ما نوع سورة (${surahObj.name}) من حيث النزول المكي والمدني؟`,
                verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                options: [`سورة ${surahObj.type}`, `سورة ${wrongType}`, 'سورة مشتركة النزول بالتساوي', 'سورة من قصار المفصل المكية قطعاً'],
                answer: 0,
                explanation: `سورة ${surahObj.name} هي سورة ${surahObj.type} وتقع في الجزء (${surahObj.juz}).`
            };
        },
        () => {
            const wrongJuz1 = surahObj.juz === 30 ? 29 : surahObj.juz + 1;
            const wrongJuz2 = surahObj.juz === 1 ? 2 : surahObj.juz - 1;
            const wrongJuz3 = surahObj.juz === 14 ? 16 : 14;
            return {
                category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                tag: `ترتيب المصحف • سورة ${surahObj.name}`,
                question: `في أي جزء من أجزاء القرآن الكريم تبدأ سورة (${surahObj.name})؟`,
                verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                options: [`الجزء (${surahObj.juz})`, `الجزء (${wrongJuz1})`, `الجزء (${wrongJuz2})`, `الجزء (${wrongJuz3})`],
                answer: 0,
                explanation: `تبدأ سورة ${surahObj.name} في الجزء رقم (${surahObj.juz}) من القرآن الكريم.`
            };
        },
        () => {
            const w1 = otherSurahs[0] ? otherSurahs[0].num : 2;
            const w2 = otherSurahs[1] ? otherSurahs[1].num : 3;
            const w3 = otherSurahs[2] ? otherSurahs[2].num : 4;
            return {
                category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                tag: `ترتيب المصحف • سورة ${surahObj.name}`,
                question: `ما هو ترتيب سورة (${surahObj.name}) بين سور المصحف الشريف الـ 114؟`,
                verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                options: [`السورة رقم (${surahObj.num})`, `السورة رقم (${w1})`, `السورة رقم (${w2})`, `السورة رقم (${w3})`],
                answer: 0,
                explanation: `ترتيب سورة ${surahObj.name} في المصحف الشريف هو (${surahObj.num}).`
            };
        },
        () => {
            if (nextSurah) {
                const d1 = otherSurahs[3] ? otherSurahs[3].name : 'الأنفال';
                const d2 = otherSurahs[4] ? otherSurahs[4].name : 'يونس';
                const d3 = otherSurahs[5] ? otherSurahs[5].name : 'الرعد';
                return {
                    category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                    tag: `ترتيب السور • سورة ${surahObj.name}`,
                    question: `ما السورة التي تلي سورة (${surahObj.name}) مباشرة في ترتيب المصحف الشريف؟`,
                    verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                    options: [`سورة ${nextSurah.name}`, `سورة ${d1}`, `سورة ${d2}`, `سورة ${d3}`],
                    answer: 0,
                    explanation: `تلي سورة ${surahObj.name} (رقم ${surahObj.num}) سورة ${nextSurah.name} (رقم ${nextSurah.num}).`
                };
            }
            return {
                category: 'surah_info', surah: surahObj.num, juz: surahObj.juz,
                tag: `ترتيب السور • سورة ${surahObj.name}`,
                question: `ما السورة التي تسبق سورة (${surahObj.name}) مباشرة في ترتيب المصحف الشريف؟`,
                verse: `﴿ سُورَةُ ${surahObj.name} ﴾`,
                options: [`سورة ${prevSurah.name}`, 'سورة الإخلاص', 'سورة الكوثر', 'سورة العصر'],
                answer: 0,
                explanation: `تسبق سورة ${surahObj.name} سورة ${prevSurah.name} مباشرة في ترتيب المصحف.`
            };
        }
    ];

    identityTemplates.forEach(fn => {
        if (pool.length < targetCount) {
            pool.push(randomizeQuestionOptions(fn()));
        }
    });

    const uniqueQuestions = [];
    const seenTexts = new Set();
    for (const q of pool) {
        if (!seenTexts.has(q.question)) {
            seenTexts.add(q.question);
            uniqueQuestions.push(q);
        }
    }

    return uniqueQuestions.slice(0, targetCount);
}

function randomizeQuestionOptions(q) {
    const correctText = q.options[q.answer];
    const shuffled = shuffleArray(q.options);
    return {
        ...q,
        options: shuffled,
        answer: shuffled.indexOf(correctText)
    };
}

function buildJuzQuestions(juzNum, count = 50) {
    if (quranTextReady()) return buildJuzRangeQuestions(juzNum, count);
    const juzInfo = juzData.find(j => j.num === juzNum) || juzData[0];
    const direct = verifiedQuestionsBank.filter(q => q.juz === juzNum && (q.category === 'ayahs' || !q.category));
    const pool = [...direct];

    const juzSurahs = juzInfo.surahs.map(sNum => getSurahByNum(sNum));
    let i = 0;
    while (pool.length < count) {
        const s = juzSurahs[i % juzSurahs.length];
        const generated = buildSurahDynamicQuestions(s, 4);
        const pick = generated[i % generated.length];
        pool.push({
            ...pick,
            tag: `الجزء ${juzNum} • سورة ${s.name}`
        });
        i++;
    }
    return shuffleArray(pool).slice(0, count);
}

function buildCumulativeQuestions(levelObj) {
    if (quranTextReady()) return buildCumulativeRangeQuestions(levelObj);
    const total = levelObj.qCount;
    const pool = [];
    const juzList = levelObj.juzList;
    let idx = 0;
    while (pool.length < total) {
        const jNum = juzList[idx % juzList.length];
        const jQuestions = buildJuzQuestions(jNum, 5);
        pool.push({
            ...jQuestions[idx % jQuestions.length],
            tag: `${levelObj.title} • الجزء ${jNum}`
        });
        idx++;
    }
    return shuffleArray(pool).slice(0, total);
}

// ============================================================
// معاني الكلمات والمتشابهات الموثقة (الإصدار 1.4)
//  - لا يُستعمل في اختبار أي جزء إلا ما ثبت أنه من آيات ذلك الجزء
//  - لا تكرار ولا نقل لأسئلة جزء إلى جزء آخر
//  - المصادر: 03-data-questions-bank.js + 13-data-mutashabihat.js + 14-data-meanings.js
// ============================================================
function refLabelText(ref, ctx) {
    const parts = String(ref).split('/').map(x => x.split(':').map(Number));
    const [s, a1] = parts[0];
    const aEnd = parts[parts.length - 1][1] + (ctx ? 1 : 0);
    const name = (getSurahByNum(s) || {}).name || '';
    return aEnd > a1 ? `سورة ${name}، الآيات ${a1}–${aEnd}` : `سورة ${name}، الآية ${a1}`;
}

function ayahTextForRef(ref, ctx) {
    if (typeof quranText === 'undefined') return '';
    const parts = String(ref).split('/').map(x => x.split(':').map(Number));
    const texts = parts.map(([s, a]) => (quranText[s] || [])[a - 1]).filter(Boolean);
    if (ctx) {
        const [s, a] = parts[parts.length - 1];
        const next = (quranText[s] || [])[a];
        if (next) texts.push(next);
    }
    return texts.join(' * ');
}

let _verifiedMutashabihatCache = null;
function getVerifiedMutashabihat() {
    if (_verifiedMutashabihatCache) return _verifiedMutashabihatCache;
    const bank = verifiedQuestionsBank.filter(q => q.category === 'mutashabihat');
    const generated = (typeof mutashabihatVerified !== 'undefined' ? mutashabihatVerified : []).map(q => {
        const label = refLabelText(q.ref, q.ctx);
        const others = q.similarRefs.map((r, i) => `${refLabelText(r, q.ctx)}: ${q.options[i + 1]}`).join(' — ');
        return {
            category: 'mutashabihat',
            juz: q.juz,
            ref: q.ref,
            tag: `متشابهات القرآن • الجزء ${q.juz} • ${label}`,
            question: q.question,
            verse: '', // لا تُعرض الآية قبل الإجابة لأنها تكشف الجواب؛ تظهر في التعليق بعدها
            options: q.options,
            answer: q.answer,
            explanation: (q.explanation || `الصواب في ${label}: ${q.options[q.answer]}. وأما الصيغ الأخرى فمواضعها: ${others}.`) + (q.verse ? ` والآية: ${q.verse}` : ''),
            source: MUTASHABIHAT_SOURCE
        };
    });
    _verifiedMutashabihatCache = [...bank, ...generated];
    return _verifiedMutashabihatCache;
}

function getVerifiedMeanings() {
    const bank = verifiedQuestionsBank.filter(q => q.category === 'meanings');
    const generated = typeof meaningsVerified !== 'undefined' ? meaningsVerified : [];
    return [...bank, ...generated];
}

function getMeaningsCountForJuz(juzNum) {
    return getVerifiedMeanings().filter(q => q.juz === juzNum).length;
}

function getMutashabihatCountForJuz(juzNum) {
    return getVerifiedMutashabihat().filter(q => q.juz === juzNum).length;
}

function buildMeaningsForJuz(juzNum, count = 15) {
    const pool = getVerifiedMeanings().filter(q => q.juz === juzNum);
    return shuffleArray(pool).slice(0, count).map(randomizeQuestionOptions);
}

function buildMutashabihatForJuz(juzNum, count = 15) {
    const pool = getVerifiedMutashabihat().filter(q => q.juz === juzNum);
    return shuffleArray(pool).slice(0, count).map(randomizeQuestionOptions);
}

// سحب عدد من الأسئلة دون تكرار، موزعة على الأجزاء قدر الإمكان
function pickSpreadByJuz(pool, count) {
    const byJuz = {};
    shuffleArray(pool).forEach(q => { (byJuz[q.juz] = byJuz[q.juz] || []).push(q); });
    const keys = shuffleArray(Object.keys(byJuz));
    const out = [];
    let round = 0;
    while (out.length < count && keys.some(k => byJuz[k].length > round)) {
        keys.forEach(k => { if (out.length < count && byJuz[k][round]) out.push(byJuz[k][round]); });
        round++;
    }
    return out;
}

// توزيع أسئلة الاختبار الجامع (600) بلا تكرار: كل قسم بقدر ما فيه من أسئلة موثقة فعلاً
function getGrandPlan() {
    const n = c => verifiedQuestionsBank.filter(q => q.category === c).length;
    const plan = {
        ayahs: 345,
        asbab: Math.min(30, n('asbab')),
        stories: Math.min(30, n('stories')),
        tajweed: Math.min(60, n('tajweed')),
        meanings: Math.min(50, getVerifiedMeanings().length),
        parables: Math.min(30, n('parables'))
    };
    const used = Object.values(plan).reduce((a, b) => a + b, 0);
    plan.mutashabihat = Math.min(getVerifiedMutashabihat().length, 600 - used);
    return plan;
}

// تحديث أرقام لوحة الاختبار الجامع في الصفحة الرئيسية بحسب التوزيع الفعلي
function fillGrandPlanLabels() {
    const plan = getGrandPlan();
    document.querySelectorAll('[data-grand]').forEach(el => {
        const k = el.getAttribute('data-grand');
        if (plan[k] != null) el.textContent = `${plan[k]} سؤالاً`;
    });
}

function buildGrandAllQuestions() {
    const grandPool = [];

    const allSurahQuestionsPool = [];
    allSurahs.forEach(surah => {
        const sQs = buildSurahDynamicQuestions(surah, 5);
        sQs.forEach(q => {
            allSurahQuestionsPool.push({
                ...q,
                grandSection: 'ayahs',
                grandSectionLabel: 'الآيات والسور (114 سورة)',
                tag: `الاختبار الجامع • ${q.tag}`
            });
        });
    });
    const selectedSurahQuestions = shuffleArray(allSurahQuestionsPool).slice(0, 345);
    grandPool.push(...selectedSurahQuestions);

    // كل سؤال من البنك يدخل مرة واحدة فقط (بلا تكرار)، والباقي حتى 600 يُكمَّل من المتشابهات الموثقة
    const plan = getGrandPlan();
    const addSection = (list, key, label) => {
        list.forEach(item => {
            const q = randomizeQuestionOptions(item);
            grandPool.push({ ...q, grandSection: key, grandSectionLabel: label, tag: `الاختبار الجامع • ${label}` });
        });
    };
    const byCat = c => shuffleArray(verifiedQuestionsBank.filter(q => q.category === c));
    addSection(byCat('asbab').slice(0, plan.asbab), 'asbab', 'أسباب النزول');
    addSection(byCat('stories').slice(0, plan.stories), 'stories', 'قصص القرآن');
    addSection(byCat('tajweed').slice(0, plan.tajweed), 'tajweed', 'أحكام التجويد');
    addSection(pickSpreadByJuz(getVerifiedMeanings(), plan.meanings), 'meanings', 'معاني الكلمات');
    addSection(byCat('parables').slice(0, plan.parables), 'parables', 'الأمثال القرآنية');
    addSection(pickSpreadByJuz(getVerifiedMutashabihat(), plan.mutashabihat), 'mutashabihat', 'متشابهات القرآن');

    return shuffleArray(grandPool);
}

// ============================================================
// أسئلة السور (الإصدار 1.4) — من نص المصحف: 12-quran-text.js
//  - نوع السؤال واحد فقط: «أكمل الآيات»
//  - جزء عمّ (من النبأ 78 إلى الناس 114): سؤال لكل 3 آيات
//  - بقية السور: سؤال لكل 5 آيات، والباقي الأقل يأخذ سؤالاً
//  - الخيارات كلها مقاطع قرآنية حقيقية مكتملة المعنى (تنتهي بنهاية آية أو تبدأ بعد علامة وقف)،
//    والخيار الصحيح يتنقل بين المواضع الأربعة
// ============================================================
function getSurahBlockSize(s) {
    return s.num >= 78 ? 3 : 5;
}

function getSurahQuestionCount(s) {
    return Math.ceil(s.ayahs / getSurahBlockSize(s));
}

function hasQuranTextFor(s) {
    return typeof quranText !== 'undefined' &&
        Array.isArray(quranText[s.num]) &&
        quranText[s.num].length === s.ayahs;
}

// عدد أسئلة اختبار السورة الذي يظهر ويُطلب فعلياً
function getSurahQuizSize(s) {
    if (hasQuranTextFor(s)) return getSurahQuestionCount(s);
    return Math.min(12, Math.max(5, Math.ceil(s.ayahs / 15)));
}

// تقسيم الآية إلى كلمات (وإلصاق علامات الوقف المنفصلة بالكلمة السابقة)
const WAQF_RE = /^[ۖ-ۜ۞۩]+$/;
function getAyahWords(text) {
    const words = [];
    String(text).split(/\s+/).filter(Boolean).forEach(tok => {
        if (WAQF_RE.test(tok)) {
            if (words.length) words[words.length - 1] += ' ' + tok;
        } else {
            words.push(tok);
        }
    });
    return words;
}

// تطبيع لمقارنة النصوص (بلا تشكيل ولا علامات)
function normQ(t) {
    return String(t).replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
        .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/[^ء-ي ]/g, ' ').replace(/\s+/g, ' ').trim();
}
const hasWaqf = w => /[ۖ-ۜ]/.test(w);

// مخزن المقاطع القرآنية المكتملة: نهايات الآيات بعد علامة وقف، والآيات القصيرة كاملة، وما بين علامتي وقف
let _phrasePool = null;
function getPhrasePool() {
    if (_phrasePool) return _phrasePool;
    _phrasePool = [];
    for (let sn = 1; sn <= 114; sn++) {
        (quranText[sn] || []).forEach((t, i) => {
            const w = getAyahWords(t);
            const cuts = [0];
            w.forEach((x, k) => { if (hasWaqf(x) && k < w.length - 1) cuts.push(k + 1); });
            cuts.push(w.length);
            for (let c = 0; c < cuts.length - 1; c++) {
                const seg = w.slice(cuts[c], cuts[c + 1]);
                if (seg.length >= 2 && seg.length <= 9) {
                    const txt = seg.join(' ').replace(/\s*[ۖ-ۜ]\s*$/, '');
                    _phrasePool.push({ s: sn, a: i + 1, n: seg.length, txt, key: normQ(txt), rhyme: normQ(seg[seg.length - 1]).slice(-1), atEnd: cuts[c + 1] === w.length });
                }
            }
        });
    }
    return _phrasePool;
}

// اختيار 3 خيارات خاطئة لها معنى: مقاطع قرآنية حقيقية قريبة الطول، من السورة نفسها وما جاورها أولاً، وبالفاصلة نفسها إن أمكن
let _phraseByLen = null;
function pickPhraseDistractors(s, answerTxt, nWords, atEnd, excludeKeys) {
    if (!_phraseByLen) {
        _phraseByLen = {};
        getPhrasePool().forEach(p => { (_phraseByLen[p.n] = _phraseByLen[p.n] || []).push(p); });
    }
    const pool = [];
    for (let L = nWords - 2; L <= nWords + 2; L++) if (_phraseByLen[L]) pool.push(..._phraseByLen[L]);
    const ak = normQ(answerTxt);
    const rhyme = ak.slice(-1);
    const bad = new Set([ak, ...excludeKeys]);
    const scored = [];
    pool.forEach(p => {
        if (bad.has(p.key) || ak.includes(p.key) || p.key.includes(ak)) return;
        const lenDiff = Math.abs(p.n - nWords);
        if (lenDiff > 2) return;
        const dist = Math.abs(p.s - s.num);
        let score = lenDiff * 3 + Math.min(dist, 20) * 0.6;
        if (p.rhyme !== rhyme) score += 4;
        if (atEnd && !p.atEnd) score += 3;
        scored.push({ p, score: score + Math.random() * 2.5 });
    });
    scored.sort((x, y) => x.score - y.score);
    const out = [];
    const seen = new Set();
    for (const x of scored) {
        if (out.length === 3) break;
        if (seen.has(x.p.key)) continue;
        seen.add(x.p.key);
        out.push(x.p.txt);
    }
    return out;
}

// بناء سؤال «أكمل الآيات» من الآية n (وقد يستعين بالآية التي تليها إن كانت الآية قصيرة)
function makeAyahQuestion(s, n, st, en, lo = 1, hi = s.ayahs) {
    const ayahs = quranText[s.num];
    const words = getAyahWords(ayahs[n - 1]);
    const range = st === en ? `الآية ${st}` : `الآيات ${st}–${en}`;
    const base = {
        category: 'ayahs', surah: s.num, juz: s.juz,
        tag: `أكمل الآيات • سورة ${s.name} • ${range}`
    };
    let prompt, answer, ansAyah = n, atEnd = true, nAns;

    if (words.length >= 4) {
        // داخل الآية: الجواب يبدأ بعد علامة وقف إن وُجدت، وإلا آخر 2–7 كلمات من الآية
        // نختار موضع القطع بحيث يبدأ الجواب بداية طبيعية: بعد علامة وقف، أو بحرف عطف، ولا ينتهي المطلع بحرف جر أو أداة
        const STOP = new Set(['من', 'في', 'علي', 'الي', 'عن', 'ما', 'لا', 'ان', 'الذي', 'الذين', 'التي', 'يا', 'قد', 'لم', 'لن', 'ثم', 'او', 'ام', 'بل', 'اذا', 'اذ', 'كما', 'حتي', 'لما', 'ولا', 'وما', 'فلا', 'ومن', 'فمن', 'لمن', 'بما', 'مما', 'عما', 'لقد', 'وان', 'فان', 'كان', 'ذلك', 'هو', 'هم', 'قال', 'قالوا']);
        const START_OK = new Set(['اذ', 'اذا', 'ان', 'الا', 'ثم', 'حتي', 'كما', 'لعلكم', 'لعلهم', 'لكن', 'بل', 'قل', 'قال', 'قالوا', 'اولئك', 'ذلك', 'كذلك', 'لهم', 'لكم']);
        let split = -1, best = 1e9;
        for (let k = 1; k <= words.length - 2; k++) {
            const rem = words.length - k;
            if (rem > 8) continue;
            const lastPrompt = normQ(words[k - 1]);
            const firstAns = normQ(words[k]);
            let sc = Math.abs(rem - 4) * 0.7;
            if (hasWaqf(words[k - 1])) sc -= 10;
            if (/^[وف]/.test(firstAns) && firstAns.length > 2) sc -= 6;
            if (START_OK.has(firstAns)) sc -= 5;
            if (STOP.has(lastPrompt)) sc += 20;
            if (k < 3) sc += 4;
            if (sc < best) { best = sc; split = k; }
        }
        if (split < 0) split = Math.max(Math.ceil(words.length / 2), words.length - 7);
        const ans = words.slice(split);
        const pre = words.slice(Math.max(0, split - 12), split);
        prompt = (split > 12 ? '… ' : '') + pre.join(' ').replace(/\s*[ۖ-ۜ]\s*$/, '');
        answer = ans.join(' ');
        nAns = ans.length;
    } else {
        // آية قصيرة: نعرضها ونسأل عن الآية التي تليها (أو نعرض السابقة ونسأل عنها)
        const nextOk = n + 1 <= Math.min(ayahs.length, hi) && getAyahWords(ayahs[n]).length <= 9;
        if (nextOk) {
            ansAyah = n + 1;
            prompt = words.join(' ');
            answer = getAyahWords(ayahs[n]).join(' ');
        } else if (n - 1 >= Math.max(1, lo) && words.length >= 2) {
            prompt = getAyahWords(ayahs[n - 2]).slice(-10).join(' ');
            answer = words.join(' ');
        } else {
            return null;
        }
        nAns = getAyahWords(answer).length;
        if (nAns < 2) return null;
    }

    const promptKey = normQ(prompt.replace('…', ''));
    // إذا تكرر المطلع في موضع آخر من السورة نذكر رقم الآية حتى لا يصح خيار آخر
    const ambiguous = ayahs.some((t, i) => i !== n - 1 && normQ(t).includes(promptKey));
    const distractors = pickPhraseDistractors(s, answer, nAns, atEnd, []);
    if (distractors.length < 3) return null;
    return {
        ...base,
        question: `أكمل الآيات من سورة ${s.name}${ambiguous ? ` (الآية ${n})` : ''}:`,
        verse: `﴿ ${prompt} ... ﴾`,
        options: [answer, ...distractors], answer: 0,
        explanation: `الآية رقم (${ansAyah}) من سورة ${s.name}: ﴿ ${ayahs[ansAyah - 1]} ﴾.`
    };
}

// توزيع موضع الإجابة الصحيحة على الخيارات الأربعة بالتساوي تقريباً
function balanceAnswerPositions(qs) {
    let cycle = [];
    return qs.map(q => {
        if (!q || !q.options) return q;
        const correct = q.options[q.answer];
        const others = shuffleArray(q.options.filter((_, i) => i !== q.answer));
        if (!cycle.length) cycle = shuffleArray([0, 1, 2, 3].slice(0, q.options.length));
        const pos = Math.min(cycle.pop(), others.length);
        const opts = [...others.slice(0, pos), correct, ...others.slice(pos)];
        return { ...q, options: opts, answer: pos };
    });
}

function buildSurahBlockQuestions(s, count) {
    const size = getSurahBlockSize(s);
    const blocks = [];
    for (let st = 1; st <= s.ayahs; st += size) blocks.push([st, Math.min(st + size - 1, s.ayahs)]);

    let chosen = blocks;
    if (count < blocks.length) {
        chosen = shuffleArray(blocks).slice(0, count).sort((a, b) => a[0] - b[0]);
    }

    const used = new Set();
    return balanceAnswerPositions(chosen.map(([st, en]) => pickBlockQuestion(s, st, en, used)).filter(Boolean));
}

// سؤال واحد لمقطع الآيات من st إلى en، مع تجنب تكرار نفس السؤال
function pickBlockQuestion(s, st, en, used, lo = 1, hi = s.ayahs) {
    const nums = shuffleArray(Array.from({ length: en - st + 1 }, (_, i) => st + i));
    // نجرب أولاً آيات المقطع، ثم ما جاوره من السورة إذا كانت آيات المقطع قصيرة جداً
    for (let d = 1; d <= 3; d++) { if (st - d >= lo) nums.push(st - d); if (en + d <= hi) nums.push(en + d); }
    let first = null, result = null;
    for (const n of nums) {
        const cand = makeAyahQuestion(s, n, st, en, lo, hi);
        if (!cand) continue;
        const key = cand.question + '|' + cand.verse;
        if (!first) first = cand;
        if (!used.has(key)) { result = cand; break; }
    }
    result = result || first;
    if (!result) return null;
    used.add(result.question + '|' + result.verse);
    return result;
}

// ============================================================
// اختبار الأجزاء والاختبار التراكمي: أسئلة كل جزء من آياته هو فقط
// (بداية كل جزء: [رقم السورة، رقم الآية]، ونهايته قبل بداية الجزء التالي)
// ============================================================
const JUZ_STARTS = [
    [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
    [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
    [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]
];

function quranTextReady() {
    if (typeof quranText === 'undefined') return false;
    if (quranTextReady._ok === undefined) {
        quranTextReady._ok = allSurahs.every(s => hasQuranTextFor(s));
    }
    return quranTextReady._ok;
}

// نطاقات الجزء: قائمة {s: السورة, from: أول آية, to: آخر آية}
function getJuzRanges(juzNum) {
    const [s1, a1] = JUZ_STARTS[juzNum - 1];
    const [s2, a2] = juzNum < 30 ? JUZ_STARTS[juzNum] : [115, 1];
    const ranges = [];
    for (let s = s1; s <= 114 && (s < s2 || (s === s2 && a2 > 1)); s++) {
        const sur = getSurahByNum(s);
        const from = s === s1 ? a1 : 1;
        const to = s === s2 ? a2 - 1 : sur.ayahs;
        if (to >= from) ranges.push({ s: sur, from, to });
    }
    return ranges;
}

// مقاطع داخل الجزء (الأصل 5 آيات، ويصغر المقطع في الأجزاء القصيرة ليكفي عدد الأسئلة المطلوب)
// مقاطع الجزء بحسب قاعدة السور نفسها: 3 آيات في جزء عمّ، و5 آيات في غيره
function getJuzUnits(juzNum) {
    const units = [];
    getJuzRanges(juzNum).forEach(r => {
        const size = getSurahBlockSize(r.s);
        for (let st = r.from; st <= r.to; st += size) {
            units.push({ s: r.s, st, en: Math.min(st + size - 1, r.to), lo: r.from, hi: r.to });
        }
    });
    return units;
}

// أسئلة الجزء: عدد ثابت، مأخوذ من مقاطع القاعدة نفسها، موزع على الجزء كله
function buildJuzRangeQuestions(juzNum, count) {
    const units = getJuzUnits(juzNum);
    let picks = [];
    if (count <= units.length) {
        // نقسم الجزء إلى شرائح متساوية ونأخذ مقطعاً عشوائياً من كل شريحة: تغطية كاملة وتنوّع في كل مرة
        for (let i = 0; i < count; i++) {
            const lo = Math.floor(i * units.length / count);
            const hi = Math.max(lo + 1, Math.floor((i + 1) * units.length / count));
            picks.push(units[lo + Math.floor(Math.random() * (hi - lo))]);
        }
    } else {
        // الجزء أقصر من العدد المطلوب: كل مقطع مرة، ثم سؤال ثانٍ (من آية أخرى) من مقاطع مختارة
        picks = [...units];
        let extra = shuffleArray(units);
        while (picks.length < count) {
            if (!extra.length) extra = shuffleArray(units);
            picks.push(extra.pop());
        }
    }
    const used = new Set();
    const seenKeys = new Set();
    const out = [];
    // الآيات المتطابقة لفظاً في مواضع مختلفة قد تُنتج السؤال نفسه مرتين؛ فنمنع تكرار السؤال ونعوّضه من مقطع آخر
    const tryAdd = u => {
        for (let t = 0; t < 3; t++) {
            const q = pickBlockQuestion(u.s, u.st, u.en, used, u.lo, u.hi);
            if (!q) return false;
            const key = q.question + '|' + (q.verse || '') + '|' + q.options[q.answer];
            if (seenKeys.has(key)) continue;
            seenKeys.add(key);
            const range = u.st === u.en ? `الآية ${u.st}` : `الآيات ${u.st}–${u.en}`;
            out.push({ ...q, juz: juzNum, tag: `الجزء ${juzNum} • سورة ${u.s.name} • ${range}` });
            return true;
        }
        return false;
    };
    picks.forEach(u => tryAdd(u));
    let spare = shuffleArray(units), guard = 0;
    while (out.length < count && spare.length && guard++ < units.length * 2) tryAdd(spare.pop());
    return balanceAnswerPositions(shuffleArray(out));
}

function buildCumulativeRangeQuestions(levelObj) {
    const total = levelObj.qCount;
    const list = levelObj.juzList;
    const base = Math.floor(total / list.length);
    const alloc = list.map(() => base);
    shuffleArray(list.map((_, i) => i)).slice(0, total - base * list.length).forEach(i => alloc[i]++);
    const pool = [];
    list.forEach((j, i) => {
        buildJuzRangeQuestions(j, alloc[i]).forEach(q => pool.push({ ...q, tag: `${levelObj.title} • الجزء ${j}` }));
    });
    return shuffleArray(pool).slice(0, total);
}


// يأخذ حتى n سؤالاً مختلفاً من القائمة بلا تكرار، ويخلط خياراتها
function takeUnique(list, n) {
    return shuffleArray(list).slice(0, n).map(q => randomizeQuestionOptions(q));
}
