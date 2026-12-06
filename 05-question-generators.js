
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

function buildJuzQuestions(juzNum, count = 30) {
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

