// 10. مشغلات الاختبارات حسب القسم
function startSurahQuiz(surahNum) {
    const s = getSurahByNum(surahNum);
    const count = getSurahQuizSize(s);
    const qs = buildSurahDynamicQuestions(s, count);
    launchQuiz(`اختبار سورة ${s.name}`, qs, { type: 'surah', surahNum });
}

function startJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildJuzQuestions(juzNum, 50);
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
    const pool = takeUnique(filtered, targetLen);
    launchQuiz(`${title} (${pool.length} ${pool.length > 10 ? 'سؤالاً' : 'أسئلة'})`, pool, { type: 'asbab', levelId });
}

function startTajweedQuiz(level) {
    const allTajweed = verifiedQuestionsBank.filter(q => q.category === 'tajweed');
    let pool = [];
    let title = 'الاختبار النهائي الشامل للتجويد';
    if (level === 'all') {
        pool = takeUnique(allTajweed, 60);
        title += ` (${pool.length} سؤالاً)`;
    } else {
        const lvlList = allTajweed.filter(q => q.level === level);
        const source = lvlList.length > 0 ? lvlList : allTajweed;
        pool = takeUnique(source, 30);
        const names = { beginner: 'المبتدئ', intermediate: 'المتوسط', advanced: 'المتقدم' };
        title = `اختبار التجويد • المستوى ${names[level] || level}`;
    }
    launchQuiz(title, shuffleArray(pool), { type: 'tajweed', level });
}

function startMeaningsJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildMeaningsForJuz(juzNum, 15);
    if (!qs.length) { showToast(`معاني كلمات ${j.name}: لا توجد بعدُ أسئلة موثقة لهذا الجزء`, '📝', 3500); return; }
    launchQuiz(`معاني كلمات ${j.name}`, qs, { type: 'meanings_juz', juzNum });
}

function startMutashabihatJuzQuiz(juzNum) {
    const j = juzData.find(x => x.num === juzNum) || juzData[0];
    const qs = buildMutashabihatForJuz(juzNum, 15);
    if (!qs.length) { showToast(`متشابهات ${j.name}: لا توجد بعدُ أسئلة موثقة لهذا الجزء`, '📝', 3500); return; }
    launchQuiz(`متشابهات ${j.name}`, qs, { type: 'mutashabihat_juz', juzNum });
}

function startMutashabihatAllQuiz() {
    const pool = pickSpreadByJuz(getVerifiedMutashabihat(), 30).map(randomizeQuestionOptions);
    launchQuiz('الاختبار الشامل لجميع متشابهات القرآن', shuffleArray(pool), { type: 'mutashabihat_all' });
}

function startSpecialQuiz(specialKey) {
    if (specialKey === 'grand_all') {
        const qs = buildGrandAllQuestions();
        launchQuiz('الاختبار الجامع الشامل لكل القرآن الكريم (600 سؤال)', qs, { type: 'special', specialKey });
        return;
    }
    const catMap = {
        parables: { cat: 'parables', title: 'اختبار الأمثال في القرآن الكريم' },
        stories: { cat: 'stories', title: 'اختبار القصص في القرآن الكريم' }
    };
    const cfg = catMap[specialKey] || { cat: 'stories', title: 'اختبار علوم القرآن' };
    const base = verifiedQuestionsBank.filter(q => q.category === cfg.cat);
    const pool = takeUnique(base, 30);
    launchQuiz(`${cfg.title} (${pool.length} ${pool.length > 10 ? 'سؤالاً' : 'أسئلة'})`, pool, { type: 'special', specialKey });
}

