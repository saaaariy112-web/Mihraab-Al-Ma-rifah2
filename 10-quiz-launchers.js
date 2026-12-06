// 10. مشغلات الاختبارات حسب القسم
function startSurahQuiz(surahNum) {
    const s = getSurahByNum(surahNum);
    const count = Math.min(12, Math.max(5, Math.ceil(s.ayahs / 15)));
    const qs = buildSurahDynamicQuestions(s, count);
    launchQuiz(`اختبار سورة ${s.name}`, qs, { type: 'surah', surahNum });
}

function startJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildJuzQuestions(juzNum, 30);
    launchQuiz(`اختبار ${j.name}`, qs, { type: 'juz', juzNum });
}

function startCumulativeQuiz(levelId) {
    const lvl = cumulativeLevels.find(x => x.id === levelId) || cumulativeLevels[0];
    const qs = buildCumulativeQuestions(lvl);
    launchQuiz(`${lvl.title} (${lvl.qCount} سؤالاً)`, qs, { type: 'cumulative', levelId });
}

function startAsbabQuiz(levelId) {
    const allAsbab = verifiedQuestionsBank.filter(q => q.category === 'asbab');
    let filtered = allAsbab;
    let title = 'الاختبار الشامل لأسباب النزول';
    if (levelId !== 'all') {
        const lvlNum = parseInt(levelId, 10);
        filtered = allAsbab.filter(q => q.level === lvlNum);
        if (filtered.length === 0) filtered = allAsbab;
        title = `أسباب النزول • المستوى ${lvlNum}`;
    }
    const targetLen = levelId === 'all' ? 30 : 10;
    const pool = [];
    while (pool.length < targetLen) {
        pool.push(randomizeQuestionOptions(filtered[pool.length % filtered.length]));
    }
    launchQuiz(title, shuffleArray(pool).slice(0, targetLen), { type: 'asbab', levelId });
}

function startTajweedQuiz(level) {
    const allTajweed = verifiedQuestionsBank.filter(q => q.category === 'tajweed');
    let pool = [];
    let title = 'الاختبار النهائي الشامل للتجويد';
    if (level === 'all') {
        while (pool.length < 50) {
            pool.push(randomizeQuestionOptions(allTajweed[pool.length % allTajweed.length]));
        }
    } else {
        const lvlList = allTajweed.filter(q => q.level === level);
        const source = lvlList.length > 0 ? lvlList : allTajweed;
        while (pool.length < 15) {
            pool.push(randomizeQuestionOptions(source[pool.length % source.length]));
        }
        const names = { beginner: 'المبتدئ', intermediate: 'المتوسط', advanced: 'المتقدم' };
        title = `اختبار التجويد • المستوى ${names[level] || level}`;
    }
    launchQuiz(title, shuffleArray(pool), { type: 'tajweed', level });
}

function startMeaningsJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildMeaningsForJuz(juzNum, 15);
    launchQuiz(`معاني كلمات ${j.name}`, qs, { type: 'meanings_juz', juzNum });
}

function startMutashabihatJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildMutashabihatForJuz(juzNum, 15);
    launchQuiz(`متشابهات ${j.name}`, qs, { type: 'mutashabihat_juz', juzNum });
}

function startMutashabihatAllQuiz() {
    const base = verifiedQuestionsBank.filter(q => q.category === 'mutashabihat');
    const pool = [];
    while (pool.length < 30) {
        pool.push(randomizeQuestionOptions(base[pool.length % base.length]));
    }
    launchQuiz('الاختبار الشامل لجميع متشابهات القرآن', shuffleArray(pool), { type: 'mutashabihat_all' });
}

function startSpecialQuiz(specialKey) {
    if (specialKey === 'grand_all') {
        const qs = buildGrandAllQuestions();
        launchQuiz('الاختبار الجامع الشامل لكل القرآن الكريم (600 سؤال)', qs, { type: 'special', specialKey });
        return;
    }
    const catMap = {
        parables: { cat: 'parables', title: 'اختبار الأمثال في القرآن الكريم (30 سؤالاً)' },
        stories: { cat: 'stories', title: 'اختبار القصص في القرآن الكريم (30 سؤالاً)' }
    };
    const cfg = catMap[specialKey] || { cat: 'stories', title: 'اختبار علوم القرآن' };
    const base = verifiedQuestionsBank.filter(q => q.category === cfg.cat);
    const pool = [];
    while (pool.length < 30) {
        pool.push(randomizeQuestionOptions(base[pool.length % base.length]));
    }
    launchQuiz(cfg.title, shuffleArray(pool), { type: 'special', specialKey });
}

