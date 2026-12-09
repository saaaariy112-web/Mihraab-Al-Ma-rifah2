
function getAllHidayatEntries() {
    return Array.isArray(maalimTadabburHidayat) ? maalimTadabburHidayat : [];
}

// توليد أسئلة الهدايات من كتاب «معالم التدبر: هدايات القرآن الكريم»
function buildHidayatQuizQuestions(juzFilter = null) {
    const all = getAllHidayatEntries();
    const source = juzFilter ? all.filter(item => item.juz === juzFilter) : all;
    const list = source.length > 0 ? source : all;
    const questions = [];

    list.forEach(item => {
        questions.push(randomizeQuestionOptions({
            category: 'hidayat',
            juz: item.juz,
            tag: `معالم التدبر • الجزء ${item.juz} (سورة ${item.surahName})`,
            question: item.checkQuestion,
            verse: item.verse,
            options: item.checkOptions,
            answer: item.checkAnswer,
            explanation: `${item.hidayatList[0]} — المصدر: ${item.source}.`
        }));

        if (item.gharib && item.gharib.length > 0) {
            const targetWord = item.gharib[0];
            const otherWords = all
                .flatMap(x => x.gharib || [])
                .filter(g => g.word !== targetWord.word)
                .map(g => g.meaning);
            const distractors = shuffleArray([...new Set(otherWords)]).slice(0, 3);
            if (distractors.length === 3) {
                questions.push(randomizeQuestionOptions({
                    category: 'hidayat',
                    juz: item.juz,
                    tag: `معالم التدبر (بيان الغريب) • سورة ${item.surahName}`,
                    question: `ما معنى قوله تعالى: ﴿ ${targetWord.word} ﴾ في سورة ${item.surahName} كما ورد في كتاب «معالم التدبر»؟`,
                    verse: item.verse,
                    options: [targetWord.meaning, ...distractors],
                    answer: 0,
                    explanation: `بيان الغريب في «معالم التدبر»: (${targetWord.word}) معناها: ${targetWord.meaning}.`
                }));
            }
        }
    });

    return shuffleArray(questions);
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

function buildMeaningsForJuz(juzNum, count = 15) {
    const direct = verifiedQuestionsBank.filter(q => q.category === 'meanings' && q.juz === juzNum);
    const allMeanings = verifiedQuestionsBank.filter(q => q.category === 'meanings');
    const juzInfo = juzData.find(j => j.num === juzNum) || juzData[0];
    const pool = [...direct];
    let idx = 0;
    while (pool.length < count) {
        const base = allMeanings[idx % allMeanings.length];
        pool.push({
            ...base,
            juz: juzNum,
            tag: `معاني الكلمات • الجزء ${juzNum} (${juzInfo.desc})`
        });
        idx++;
    }
    return shuffleArray(pool).slice(0, count).map(randomizeQuestionOptions);
}

function buildMutashabihatForJuz(juzNum, count = 15) {
    const direct = verifiedQuestionsBank.filter(q => q.category === 'mutashabihat' && q.juz === juzNum);
    const allMut = verifiedQuestionsBank.filter(q => q.category === 'mutashabihat');
    const juzInfo = juzData.find(j => j.num === juzNum) || juzData[0];
    const pool = [...direct];
    let idx = 0;
    while (pool.length < count) {
        const base = allMut[idx % allMut.length];
        pool.push({
            ...base,
            juz: juzNum,
            tag: `متشابهات القرآن • الجزء ${juzNum} (${juzInfo.desc})`
        });
        idx++;
    }
    return shuffleArray(pool).slice(0, count).map(randomizeQuestionOptions);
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

    const asbabBase = verifiedQuestionsBank.filter(q => q.category === 'asbab');
    for (let i = 0; i < 30; i++) {
        const q = randomizeQuestionOptions(asbabBase[i % asbabBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'asbab',
            grandSectionLabel: 'أسباب النزول',
            tag: 'الاختبار الجامع • أسباب النزول'
        });
    }

    const storiesBase = verifiedQuestionsBank.filter(q => q.category === 'stories');
    for (let i = 0; i < 30; i++) {
        const q = randomizeQuestionOptions(storiesBase[i % storiesBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'stories',
            grandSectionLabel: 'قصص القرآن',
            tag: 'الاختبار الجامع • قصص القرآن'
        });
    }

    const tajweedBase = verifiedQuestionsBank.filter(q => q.category === 'tajweed');
    for (let i = 0; i < 60; i++) {
        const q = randomizeQuestionOptions(tajweedBase[i % tajweedBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'tajweed',
            grandSectionLabel: 'أحكام التجويد',
            tag: 'الاختبار الجامع • أحكام التجويد'
        });
    }

    const meaningsBase = verifiedQuestionsBank.filter(q => q.category === 'meanings');
    for (let i = 0; i < 50; i++) {
        const q = randomizeQuestionOptions(meaningsBase[i % meaningsBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'meanings',
            grandSectionLabel: 'معاني الكلمات',
            tag: 'الاختبار الجامع • معاني الكلمات'
        });
    }

    const parablesBase = verifiedQuestionsBank.filter(q => q.category === 'parables');
    for (let i = 0; i < 30; i++) {
        const q = randomizeQuestionOptions(parablesBase[i % parablesBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'parables',
            grandSectionLabel: 'الأمثال القرآنية',
            tag: 'الاختبار الجامع • الأمثال القرآنية'
        });
    }

    const mutBase = verifiedQuestionsBank.filter(q => q.category === 'mutashabihat');
    for (let i = 0; i < 55; i++) {
        const q = randomizeQuestionOptions(mutBase[i % mutBase.length]);
        grandPool.push({
            ...q,
            grandSection: 'mutashabihat',
            grandSectionLabel: 'متشابهات القرآن',
            tag: 'الاختبار الجامع • متشابهات القرآن'
        });
    }

    return shuffleArray(grandPool);
}

// ============================================================
// أسئلة السور بحسب عدد الآيات (من نص المصحف: 12-quran-text.js)
//  - الفاتحة + من الأعلى (87) إلى الناس (114): سؤال لكل آية
//  - بقية السور (من البقرة إلى الطارق): سؤال لكل 5 آيات، والباقي الأقل من 5 يأخذ سؤالاً
// ============================================================
function isPerAyahSurah(s) {
    return s.num === 1 || s.num >= 87;
}

function getSurahQuestionCount(s) {
    return isPerAyahSurah(s) ? s.ayahs : Math.ceil(s.ayahs / 5);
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
function getAyahWords(text) {
    const words = [];
    String(text).split(/\s+/).filter(Boolean).forEach(tok => {
        if (/^[ۖ-ۜ۞۩]+$/.test(tok)) {
            if (words.length) words[words.length - 1] += ' ' + tok;
        } else {
            words.push(tok);
        }
    });
    return words;
}

// آيات مرشحة لتكون خيارات خاطئة: من السورة نفسها أولاً ثم من السور المجاورة (كلها من نص المصحف)
function collectCandidateAyahs(s, excludeNums) {
    const out = [];
    quranText[s.num].forEach((t, i) => {
        if (!excludeNums.includes(i + 1)) out.push(getAyahWords(t));
    });
    for (let d = 1; new Set(out.map(w => w.join(' '))).size < 40 && d <= 8; d++) {
        [s.num - d, s.num + d].forEach(num => {
            if (quranText[num]) quranText[num].forEach(t => out.push(getAyahWords(t)));
        });
    }
    return out.filter(w => w.length >= 2);
}

function pickByClosestLength(cands, targetLen, mapFn, forbidden, need) {
    // إزالة المكرر أولاً (بعض السور فيها آيات متطابقة كالرحمن والمرسلات)
    const seen = new Set(forbidden);
    const uniq = [];
    shuffleArray(cands).forEach(w => {
        const txt = mapFn(w);
        if (!seen.has(txt)) { seen.add(txt); uniq.push({ w, txt }); }
    });
    uniq.sort((a, b) => Math.abs(a.w.length - targetLen) - Math.abs(b.w.length - targetLen));
    return shuffleArray(uniq.slice(0, 14)).slice(0, need).map(x => x.txt);
}

function makeAyahQuestion(s, n, st, en) {
    const text = quranText[s.num][n - 1];
    const words = getAyahWords(text);
    const range = st === en ? `الآية ${st}` : `الآيات ${st}–${en}`;
    const base = {
        category: 'ayahs', surah: s.num, juz: s.juz,
        tag: `إكمال الآيات • سورة ${s.name} • ${range}`,
        explanation: `الآية رقم (${n}) من سورة ${s.name}: ﴿ ${text} ﴾.`
    };

    if (words.length >= 5) {
        // أكمل الآية
        const split = Math.min(Math.max(3, Math.ceil(words.length / 2)), words.length - 2);
        const start = Math.max(0, split - 12);
        const ansWords = words.slice(split, split + 8);
        const suffix = split + 8 < words.length ? ' …' : '';
        const answer = ansWords.join(' ') + suffix;
        const prompt = (start > 0 ? '… ' : '') + words.slice(start, split).join(' ');
        // لو تكرر نفس المطلع في آية أخرى من السورة نضيف رقم الآية لإزالة اللبس
        const promptKey = words.slice(start, split).join(' ');
        const ambiguous = quranText[s.num].some((t, i) => i !== n - 1 && getAyahWords(t).slice(start, split).join(' ') === promptKey);
        const distractors = pickByClosestLength(
            collectCandidateAyahs(s, [n]), words.length,
            w => w.slice(-ansWords.length).join(' ') + suffix, [answer], 3
        );
        if (distractors.length === 3) {
            return randomizeQuestionOptions({
                ...base,
                question: `أكمل قوله تعالى في سورة ${s.name}${ambiguous ? ` (الآية رقم ${n})` : ''}:`,
                verse: `﴿ ${prompt} ... ﴾`,
                options: [answer, ...distractors], answer: 0
            });
        }
    }

    if (n > 1) {
        // ما الآية التي تلي؟
        const prevWords = getAyahWords(quranText[s.num][n - 2]);
        const prevShown = (prevWords.length > 20 ? '… ' : '') + prevWords.slice(-20).join(' ');
        const full = words.join(' ');
        const distractors = pickByClosestLength(
            collectCandidateAyahs(s, [n, n - 1]), words.length, w => w.join(' '), [full], 3
        );
        const prevText = quranText[s.num][n - 2];
        const ambiguousNext = quranText[s.num].filter(x => x === prevText).length > 1;
        return randomizeQuestionOptions({
            ...base,
            question: `ما الآية التي تأتي بعد قوله تعالى في سورة ${s.name}${ambiguousNext ? ` (الآية رقم ${n})` : ''}؟`,
            verse: `﴿ ${prevShown} ﴾`,
            options: [full, ...distractors], answer: 0
        });
    }

    // أول آية في السورة
    const full = words.join(' ');
    const distractors = pickByClosestLength(
        collectCandidateAyahs(s, [n]), words.length, w => w.join(' '), [full], 3
    );
    return randomizeQuestionOptions({
        ...base,
        question: `ما أول آية في سورة ${s.name}؟`,
        verse: `﴿ سُورَةُ ${s.name} ﴾`,
        options: [full, ...distractors], answer: 0
    });
}

function buildSurahBlockQuestions(s, count) {
    const size = isPerAyahSurah(s) ? 1 : 5;
    const blocks = [];
    for (let st = 1; st <= s.ayahs; st += size) blocks.push([st, Math.min(st + size - 1, s.ayahs)]);

    let chosen = blocks;
    if (count < blocks.length) {
        chosen = shuffleArray(blocks).slice(0, count).sort((a, b) => a[0] - b[0]);
    }

    const used = new Set();
    return chosen.map(([st, en]) => pickBlockQuestion(s, st, en, used));
}

// سؤال واحد لمقطع الآيات من st إلى en، مع تجنب تكرار نفس السؤال
function pickBlockQuestion(s, st, en, used) {
    const nums = shuffleArray(Array.from({ length: en - st + 1 }, (_, i) => st + i));
    let first = null, result = null;
    for (const n of nums) {
        const cand = makeAyahQuestion(s, n, st, en);
        const key = cand.question + '|' + cand.verse;
        if (!first) first = cand;
        if (!used.has(key)) { result = cand; break; }
    }
    result = result || first;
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
function getJuzUnits(juzNum, size = 5) {
    const units = [];
    getJuzRanges(juzNum).forEach(r => {
        for (let st = r.from; st <= r.to; st += size) {
            units.push({ s: r.s, st, en: Math.min(st + size - 1, r.to) });
        }
    });
    return units;
}

function buildJuzRangeQuestions(juzNum, count) {
    const totalAyahs = getJuzRanges(juzNum).reduce((sum, r) => sum + (r.to - r.from + 1), 0);
    const units = getJuzUnits(juzNum, Math.max(1, Math.min(5, Math.floor(totalAyahs / count))));
    const k = Math.min(count, units.length);
    const used = new Set();
    const out = [];
    for (let i = 0; i < k; i++) {
        // نقسم الجزء إلى k شرائح متساوية ونأخذ مقطعاً عشوائياً من كل شريحة: تغطية كاملة وتنوّع في كل مرة
        const lo = Math.floor(i * units.length / k);
        const hi = Math.max(lo + 1, Math.floor((i + 1) * units.length / k));
        const u = units[lo + Math.floor(Math.random() * (hi - lo))];
        const q = pickBlockQuestion(u.s, u.st, u.en, used);
        const range = u.st === u.en ? `الآية ${u.st}` : `الآيات ${u.st}–${u.en}`;
        out.push({ ...q, juz: juzNum, tag: `الجزء ${juzNum} • سورة ${u.s.name} • ${range}` });
    }
    return shuffleArray(out);
}

// المرحلة التراكمية: نوزّع عدد الأسئلة بالتساوي على أجزائها، ولكل جزء أسئلته من آياته فقط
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
