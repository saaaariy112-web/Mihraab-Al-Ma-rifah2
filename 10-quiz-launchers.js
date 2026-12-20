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

// يوزّع أسئلة اختبار المستوى على أنبيائه بنسبة ما لكل نبي من أسئلة (ولكل نبي سؤال واحد على الأقل)
function pickStoriesByProphet(list, count) {
    const groups = {};
    list.forEach(q => { const k = q.prophet || 'أخرى'; (groups[k] = groups[k] || []).push(q); });
    const keys = Object.keys(groups);
    if (list.length <= count) return takeUnique(list, list.length);
    const alloc = {};
    keys.forEach(k => { alloc[k] = Math.max(1, Math.floor(count * groups[k].length / list.length)); });
    let used = keys.reduce((a, k) => a + alloc[k], 0);
    const byRemainder = keys.slice().sort((a, b) => (count * groups[b].length / list.length % 1) - (count * groups[a].length / list.length % 1));
    for (let i = 0; used < count; i = (i + 1) % keys.length) { const k = byRemainder[i]; if (alloc[k] < groups[k].length) { alloc[k]++; used++; } }
    for (let i = 0; used > count; i = (i + 1) % keys.length) { const k = byRemainder[byRemainder.length - 1 - i]; if (alloc[k] > 1) { alloc[k]--; used--; } }
    const out = [];
    keys.forEach(k => out.push(...takeUnique(groups[k], alloc[k])));
    return shuffleArray(out);
}

// قصص القرآن: ستة مستويات (25 سؤالاً لكل مستوى موزعة على أنبيائه)، والشامل 30 سؤالاً موزعة على المستويات بالتساوي
function startStoriesQuiz(levelId) {
    const all = verifiedQuestionsBank.filter(q => q.category === 'stories');
    const lvl = STORIES_LEVELS.find(l => String(l.id) === String(levelId));
    let pool, title;
    if (lvl) {
        pool = pickStoriesByProphet(all.filter(q => q.level === lvl.id), 25);
        title = `قصص القرآن • المستوى ${lvl.id}: ${lvl.short}`;
    } else {
        const per = Math.floor(30 / STORIES_LEVELS.length);
        pool = [];
        STORIES_LEVELS.forEach(l => pool.push(...takeUnique(all.filter(q => q.level === l.id), per)));
        pool = shuffleArray(pool);
        title = 'الاختبار الشامل لقصص القرآن';
    }
    launchQuiz(`${title} (${pool.length} ${pool.length > 10 ? 'سؤالاً' : 'أسئلة'})`, pool, { type: 'stories', levelId: lvl ? lvl.id : 'all' });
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
        // الاختبار الشامل متوازن: 20 سؤالاً من كل مستوى، موزعة على أبواب التجويد قدر الإمكان
        ['beginner', 'intermediate', 'advanced'].forEach(lv => {
            const byRule = {};
            shuffleArray(allTajweed.filter(q => q.level === lv)).forEach(q => { (byRule[q.rule] = byRule[q.rule] || []).push(q); });
            const rules = shuffleArray(Object.keys(byRule)); const picked = [];
            while (picked.length < 20 && rules.some(r => byRule[r].length)) rules.forEach(r => { if (picked.length < 20 && byRule[r].length) picked.push(byRule[r].shift()); });
            pool.push(...picked.map(q => randomizeQuestionOptions(q)));
        });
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
    if (specialKey === 'stories') { startStoriesQuiz('all'); return; }
    const catMap = {
        parables: { cat: 'parables', title: 'اختبار الأمثال في القرآن الكريم' },
        stories: { cat: 'stories', title: 'اختبار القصص في القرآن الكريم' }
    };
    const cfg = catMap[specialKey] || { cat: 'stories', title: 'اختبار علوم القرآن' };
    const base = verifiedQuestionsBank.filter(q => q.category === cfg.cat);
    const pool = takeUnique(base, 30);
    launchQuiz(`${cfg.title} (${pool.length} ${pool.length > 10 ? 'سؤالاً' : 'أسئلة'})`, pool, { type: 'special', specialKey });
}

