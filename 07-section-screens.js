// 7. شاشات اختيار الأقسام الفرعية
function openSurahSelector() {
    hideAllScreens();
    document.getElementById('surahScreen').classList.remove('hidden');
    renderSurahGrid(allSurahs);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderSurahGrid(list) {
    const grid = document.getElementById('surahGrid');
    grid.innerHTML = list.map(s => {
        const qCount = getSurahQuizSize(s);
        return `
            <div class="mh-surah">
                <span class="mh-num">${s.num}</span>
                <button type="button" class="flex-1 min-w-0 text-right" onclick="startSurahQuiz(${s.num})">
                    <div class="mh-surah-name">سورة ${s.name}</div>
                    <div class="mh-surah-meta">${s.ayahs} آية • ${qCount} ${qCount > 10 || qCount < 3 ? 'سؤالاً' : 'أسئلة'}</div>
                </button>
                <button type="button" class="mh-pdf" aria-label="تحميل PDF لسورة ${s.name}" onclick="downloadSurahPDF(${s.num})">${ico('download')}</button>
            </div>
        `;
    }).join('');
}

function filterSurahs() {
    const q = document.getElementById('surahSearchInput').value.trim();
    if (!q) {
        renderSurahGrid(allSurahs);
        return;
    }
    const filtered = allSurahs.filter(s => s.name.includes(q) || String(s.num) === q);
    renderSurahGrid(filtered);
}

function openJuzSelector() {
    hideAllScreens();
    document.getElementById('juzScreen').classList.remove('hidden');
    const grid = document.getElementById('juzGrid');
    grid.innerHTML = juzData.map(j => `
        <div class="mh-surah">
            <span class="mh-num">${j.num}</span>
            <button type="button" class="flex-1 min-w-0 text-right" onclick="startJuzQuiz(${j.num})">
                <div class="mh-surah-name mh-sans">${j.name}</div>
                <div class="mh-surah-meta">${j.desc} • 50 سؤالاً</div>
            </button>
            <button type="button" class="mh-pdf" aria-label="تحميل PDF لـ${j.name}" onclick="downloadJuzPDF(${j.num})">${ico('download')}</button>
        </div>
    `).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// بطاقة موحّدة لمستويات الأقسام (التصميم الاحترافي)
function mhCard({ num, iconName, chip, title, desc, start, pdf, pdfLabel, tone = 'green', off = false }) {
    const badge = num != null ? `<span class="mh-num">${num}</span>` : `<span class="mh-lvl-ic">${ico(iconName || 'star')}</span>`;
    return `
        <div class="mh-lvl mh-t-${tone}${off ? ' mh-lvl-off' : ''}">
            <div class="mh-lvl-top">${badge}<span class="mh-lvl-chip">${chip}</span></div>
            <button type="button" class="mh-lvl-body" onclick="${start}">
                <h4>${title}</h4>
                ${desc ? `<p>${desc}</p>` : ''}
            </button>
            <div class="mh-lvl-foot">
                <button type="button" class="mh-start" onclick="${start}">${off ? 'قيد الإعداد' : 'ابدأ الاختبار'} ${ico('arrow')}</button>
                ${pdf ? `<button type="button" class="mh-pdf" aria-label="${pdfLabel || 'تحميل PDF'}" onclick="${pdf}">${ico('download')}</button>` : ''}
            </div>
        </div>`;
}

function openCumulativeSelector() {
    hideAllScreens();
    document.getElementById('cumulativeScreen').classList.remove('hidden');
    document.getElementById('cumulativeGrid').innerHTML = cumulativeLevels.map(lvl => mhCard({
        num: lvl.id, tone: 'gold', chip: `${lvl.qCount} سؤالاً`, title: lvl.title, desc: lvl.rangeText,
        start: `startCumulativeQuiz(${lvl.id})`, pdf: `downloadCumulativePDF(${lvl.id})`, pdfLabel: `تحميل PDF لـ${lvl.title}`
    })).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// مستويات قصص القرآن ومواضع كل قصة في المصحف
const STORIES_LEVELS = [
    { id: 1, short: 'آدم ونوح وأقوام الأنبياء', title: 'المستوى الأول: آدم ونوح وأقوام الأنبياء',
      places: 'آدم وابناه: البقرة، آل عمران، المائدة، الأعراف، الحجر، الإسراء، الكهف، طه، ص • إدريس: مريم، الأنبياء • نوح: الأعراف، يونس، هود، المؤمنون، الشعراء، العنكبوت، الصافات، القمر، نوح • هود وعاد: الأعراف، هود، الشعراء، فصلت، الأحقاف، الذاريات، القمر، الحاقة، الفجر • صالح وثمود: الأعراف، هود، الحجر، الشعراء، النمل، فصلت، الذاريات، القمر، الحاقة، الفجر، الشمس • شعيب ومدين وأصحاب الأيكة: الأعراف، هود، الحجر، الشعراء، العنكبوت، ق' },
    { id: 2, short: 'إبراهيم وذريته', title: 'المستوى الثاني: إبراهيم ولوط وذرية إبراهيم',
      places: 'إبراهيم: البقرة، آل عمران، الأنعام، التوبة، هود، إبراهيم، الحجر، النحل، مريم، الأنبياء، الحج، الشعراء، العنكبوت، الصافات، الزخرف، الذاريات، الممتحنة • لوط: الأنعام، الأعراف، هود، الحجر، الأنبياء، الشعراء، النمل، العنكبوت، الصافات، الذاريات، القمر، التحريم • إسماعيل وإسحاق ويعقوب: البقرة، الأنعام، إبراهيم، مريم، الصافات، ص • يوسف: سورة يوسف، الأنعام، غافر' },
    { id: 3, short: 'موسى وبنو إسرائيل', title: 'المستوى الثالث: موسى وهارون وبنو إسرائيل',
      places: 'موسى وفرعون وبنو إسرائيل: البقرة، النساء، المائدة، الأعراف، يونس، هود، الإسراء، طه، المؤمنون، الشعراء، النمل، القصص، الصافات، غافر، الزخرف، الدخان، الذاريات، النازعات • موسى والخضر: الكهف • قارون: القصص، العنكبوت، غافر • أصحاب السبت: البقرة، الأعراف' },
    { id: 4, short: 'أنبياء بني إسرائيل بعد موسى', title: 'المستوى الرابع: من طالوت وداود إلى عيسى عليهم السلام',
      places: 'طالوت وداود وجالوت: البقرة • داود وسليمان: النساء، الأنعام، الإسراء، الأنبياء، النمل، سبأ، ص • أيوب: النساء، الأنعام، الأنبياء، ص • يونس: النساء، الأنعام، يونس، الأنبياء، الصافات، القلم • إلياس واليسع وذو الكفل: الأنعام، الأنبياء، الصافات، ص • زكريا ويحيى: آل عمران، الأنعام، مريم، الأنبياء • مريم وعيسى: البقرة، آل عمران، النساء، المائدة، مريم، المؤمنون، الزخرف، الحديد، الصف، التحريم' },
    { id: 5, short: 'قصص غير الأنبياء', title: 'المستوى الخامس: قصص الصالحين والأمم ومنهج دراسة القصص',
      places: 'أصحاب الكهف وذو القرنين: الكهف • الذي مرَّ على قرية، وهاروت وماروت: البقرة • لقمان: لقمان • سبأ: سبأ • أصحاب القرية: يس • أصحاب الجنة: القلم • أصحاب الأخدود: البروج • أصحاب الفيل: الفيل' },
    { id: 6, short: 'نبينا محمد ﷺ', title: 'المستوى السادس: سيرة نبينا محمد ﷺ في القرآن',
      places: 'بدء الوحي والدعوة: العلق، المدثر، الضحى، المسد، عبس، الجن، القمر • الإسراء والمعراج: الإسراء، النجم • الهجرة: الأنفال، التوبة • تحويل القبلة: البقرة • الغزوات: الأنفال (بدر)، آل عمران (أحد)، الأحزاب، الفتح (الحديبية)، التوبة (حنين وتبوك) • وقائع أخرى: النور، المجادلة، الأحزاب، التحريم، النصر، المائدة، الزمر، القلم' }
];

function openStoriesSelector() {
    hideAllScreens();
    document.getElementById('storiesScreen').classList.remove('hidden');
    const all = verifiedQuestionsBank.filter(q => q.category === 'stories');
    const cards = STORIES_LEVELS.map(l => {
        const n = all.filter(q => q.level === l.id).length;
        return mhCard({
            num: l.id, tone: 'plum', chip: `${Math.min(25, n)} سؤالاً من ${n}`,
            title: l.title, desc: `في كل مرة يُختار لك ${Math.min(25, n)} سؤالاً من أسئلة المستوى (${n} سؤالاً)، فتتجدد الأسئلة كلما أعدت الاختبار.<br><b>مواضعها في المصحف:</b> ${l.places}`,
            start: `startStoriesQuiz(${l.id})`, pdf: `downloadSectionPDF('stories', ${l.id})`, pdfLabel: `تحميل أسئلة ${l.short} PDF`
        });
    });
    cards.push(mhCard({
        num: null, iconName: 'layers', tone: 'plum', chip: `30 سؤالاً من ${all.length}`,
        title: 'الاختبار الشامل لقصص القرآن', desc: 'خمسة أسئلة من كل مستوى من المستويات الستة',
        start: `startStoriesQuiz('all')`, pdf: `downloadSectionPDF('stories')`, pdfLabel: 'تحميل أسئلة القصص كلها PDF'
    }));
    document.getElementById('storiesGrid').innerHTML = cards.join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAsbabSelector() {
    hideAllScreens();
    document.getElementById('asbabScreen').classList.remove('hidden');
    const levels = [
        { id: 1, title: 'المستوى الأول (الأجزاء 1 – 6)', desc: 'من سورة الفاتحة إلى سورة المائدة', count: 10 },
        { id: 2, title: 'المستوى الثاني (الأجزاء 7 – 12)', desc: 'من سورة الأنعام إلى سورة يوسف', count: 10 },
        { id: 3, title: 'المستوى الثالث (الأجزاء 13 – 18)', desc: 'من سورة الرعد إلى سورة الفرقان', count: 10 },
        { id: 4, title: 'المستوى الرابع (الأجزاء 19 – 24)', desc: 'من سورة الشعراء إلى سورة فصلت', count: 10 },
        { id: 5, title: 'المستوى الخامس (الأجزاء 25 – 30)', desc: 'من سورة الشورى إلى سورة الناس', count: 10 },
        { id: 'all', title: 'الاختبار الشامل لأسباب النزول', desc: 'يشمل جميع أجزاء القرآن الثلاثين', count: 30 }
    ];
    document.getElementById('asbabGrid').innerHTML = levels.map(l => { const n = asbabCount(l.id); return mhCard({
        num: l.id === 'all' ? null : l.id, iconName: 'layers', tone: 'plum', chip: `${n} ${n > 10 ? 'سؤالاً' : 'أسئلة'}`,
        title: l.title, desc: l.desc, start: `startAsbabQuiz('${l.id}')`, pdf: `downloadSectionPDF('asbab_all')`
    }); }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function asbabCount(id) {
    const all = verifiedQuestionsBank.filter(q => q.category === 'asbab');
    if (id === 'all') return Math.min(30, all.length);
    const lv = all.filter(q => q.level === Number(id));
    return Math.min(10, (lv.length ? lv : all).length);
}

function openTajweedSelector() {
    hideAllScreens();
    document.getElementById('tajweedScreen').classList.remove('hidden');
    const levels = [
        { id: 'beginner', title: 'المستوى المبتدئ (30 سؤالاً)', desc: 'مقدمات علم التجويد ومراتب التلاوة واللحن، الاستعاذة والبسملة، أحكام النون الساكنة والتنوين، الميم الساكنة، الغنة، اللامات السواكن، وحروف المد. (يُختار من 60 سؤالاً)' },
        { id: 'intermediate', title: 'المستوى المتوسط (30 سؤالاً)', desc: 'مخارج الحروف السبعة عشر، أقسام الإدغام، المدود واجتماعها، التفخيم والترقيق وأحكام الراء، التقاء الساكنين، هاء الكناية، والقلقلة وهمزة الوصل. (يُختار من 60 سؤالاً)' },
        { id: 'advanced', title: 'المستوى المتقدم (30 سؤالاً)', desc: 'صفات الحروف، المد اللازم وفواتح السور، خصوصيات رواية حفص، المثلان والمتجانسان والمتقاربان، الوقف والابتداء، الروم والإشمام والسكت، المقطوع والموصول والتاءات. (يُختار من 63 سؤالاً)' },
        { id: 'all', title: `الاختبار النهائي الشامل للتجويد (${Math.min(60, verifiedQuestionsBank.filter(q => q.category === 'tajweed').length)} سؤالاً)`, desc: 'عشرون سؤالاً من كل مستوى، موزعة على أبواب التجويد كلها، فيختلف في كل مرة.' }
    ];
    const tIcons = { beginner: 'seedling', intermediate: 'mic', advanced: 'medal', all: 'trophy' };
    document.getElementById('tajweedGrid').innerHTML = levels.map(l => {
        const m = l.title.match(/^(.*?)\s*\((\d+) سؤالاً\)$/);
        return mhCard({ iconName: tIcons[l.id], tone: 'blue', chip: m ? `${m[2]} سؤالاً` : 'مسار', title: m ? m[1] : l.title, desc: l.desc,
            start: `startTajweedQuiz('${l.id}')`, pdf: `downloadSectionPDF('tajweed_all')` });
    }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMeaningsSelector() {
    hideAllScreens();
    document.getElementById('meaningsScreen').classList.remove('hidden');
    document.getElementById('meaningsGrid').innerHTML = juzData.map(j => { const n = getMeaningsCountForJuz(j.num); return mhCard({
        num: j.num, tone: 'clay', off: !n, chip: n ? `${Math.min(15, n)} سؤالاً` : 'قيد الإعداد',
        title: j.name, desc: j.desc, start: `startMeaningsJuzQuiz(${j.num})`,
        pdf: n ? `downloadSectionPDF('meanings', ${j.num})` : '', pdfLabel: `تحميل PDF لمعاني ${j.name}`
    }); }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMutashabihatSelector() {
    hideAllScreens();
    document.getElementById('mutashabihatScreen').classList.remove('hidden');
    document.getElementById('mutashabihatGrid').innerHTML = juzData.map(j => { const n = getMutashabihatCountForJuz(j.num); return mhCard({
        num: j.num, tone: 'plum', off: !n, chip: n ? `${Math.min(15, n)} سؤالاً` : 'قيد الإعداد',
        title: j.name, desc: j.desc, start: `startMutashabihatJuzQuiz(${j.num})`,
        pdf: n ? `downloadSectionPDF('mutashabihat_all', ${j.num})` : '', pdfLabel: `تحميل PDF لمتشابهات ${j.name}`
    }); }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= إدارة شاشة موسوعة الهدايات القرآنية (معالم التدبر) =================
let activeHidayatJuz = 1;
let showAllHidayatMode = false;
let selectedHidayatId = null;

function openHidayatSelector(juzNum = 1) {
    hideAllScreens();
    document.getElementById('hidayatScreen').classList.remove('hidden');
    activeHidayatJuz = juzNum || 1;
    showAllHidayatMode = false;
    selectedHidayatId = null;
    renderHidayatJuzPills();
    filterHidayat();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderHidayatJuzPills() {
    const container = document.getElementById('hidayatJuzPills');
    if (!container) return;
    container.innerHTML = juzData.map(j => {
        const isActive = !showAllHidayatMode && j.num === activeHidayatJuz;
        return `
            <button type="button" onclick="selectHidayatJuz(${j.num})" class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${isActive ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs' : 'bg-white text-emerald-950 border-emerald-200 hover:bg-emerald-50'}">
                الجزء ${j.num}
            </button>
        `;
    }).join('');
}

function selectHidayatJuz(juzNum) {
    activeHidayatJuz = juzNum;
    showAllHidayatMode = false;
    selectedHidayatId = null;
    renderHidayatJuzPills();
    filterHidayat();
}

function showAllHidayatResults() {
    showAllHidayatMode = true;
    selectedHidayatId = null;
    renderHidayatJuzPills();
    filterHidayat();
}

function selectHidayatVerse(id) {
    selectedHidayatId = (selectedHidayatId === id) ? null : id;
    filterHidayat();
}

function startCurrentHidayatJuzQuiz() {
    const juzInfo = juzData.find(j => j.num === activeHidayatJuz) || juzData[0];
    const qs = buildHidayatQuizQuestions(activeHidayatJuz);
    if (!qs.length) { showToast(`هدايات ${juzInfo.name}: لا توجد بعدُ هدايات موثقة لهذا الجزء`, '📝', 3500); return; }
    launchQuiz(`اختبار هدايات التدبر • ${juzInfo.name}`, qs, { type: 'hidayat_juz', juzNum: activeHidayatJuz });
}

function startAllHidayatQuiz() {
    const qs = buildHidayatQuizQuestions(null);
    launchQuiz('الاختبار الشامل لهدايات القرآن الكريم (معالم التدبر)', qs, { type: 'hidayat_all' });
}

function filterHidayat() {
    const searchInput = document.getElementById('hidayatSearchInput');
    const topicFilter = document.getElementById('hidayatTopicFilter');
    const contextLabel = document.getElementById('hidayatActiveContextLabel');
    const container = document.getElementById('hidayatCardsContainer');
    if (!container) return;

    const query = (searchInput ? searchInput.value : '').trim();
    const topic = topicFilter ? topicFilter.value : 'all';
    const allEntries = getAllHidayatEntries();
    const juzInfo = juzData.find(j => j.num === activeHidayatJuz) || juzData[0];

    let list = allEntries.filter(item => {
        const matchesJuz = showAllHidayatMode || query.length > 0 || item.juz === activeHidayatJuz;
        const matchesTopic = topic === 'all' || hidayaMatchesTopic(item, topic);
        const gharibText = (item.gharib || []).map(g => `${g.word} ${g.meaning}`).join(' ');
        const hidayatText = (item.hidayatList || []).join(' ');
        const matchesQuery = !query ||
            item.surahName.includes(query) ||
            item.verse.includes(query) ||
            item.topic.includes(query) ||
            gharibText.includes(query) ||
            hidayatText.includes(query) ||
            item.application.includes(query);
        return matchesJuz && matchesTopic && matchesQuery;
    });

    window.__hidRenderList = list;
    if (contextLabel) {
        const topicName = { 'إيمانية': 'الإيمانية والعقدية', 'تربوية': 'التربوية والتزكوية', 'سلوكية': 'السلوكية والاجتماعية' }[topic];
        contextLabel.textContent = topicName && !query
            ? `البطاقات التي فيها هدايات ${topicName}${showAllHidayatMode ? ' في جميع الأجزاء' : ' في ' + juzInfo.name}: ${list.length} — والهدايات المقصودة مُبرَزة داخل كل بطاقة`
            : query
            ? `نتائج البحث في معالم التدبر (${list.length}) عن "${query}"`
            : (showAllHidayatMode
                ? `عرض مختارات معالم التدبر لجميع الأجزاء (${list.length} بطاقة تدريبية)`
                : `عرض هدايات: ${juzInfo.name} • ${juzInfo.desc}`);
    }

    if (list.length === 0) {
        container.innerHTML = `
            <div class="col-span-full p-8 text-center rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/30">
                <p class="font-bold text-slate-700 mb-2">${(!query && topic === 'all' && !showAllHidayatMode) ? 'لا توجد بعدُ هدايات موثقة لهذا الجزء، وهي قيد الإعداد.' : 'لم يُعثر على نتائج مطابقة لعبارة البحث.'}</p>
                <button type="button" onclick="document.getElementById('hidayatSearchInput').value=''; document.getElementById('hidayatTopicFilter').value='all'; filterHidayat();" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">إعادة ضبط البحث</button>
            </div>
        `;
        return;
    }

    container.innerHTML = list.map((item, idx) => {
        const cardId = `${item.juz}_${item.surahName}_${idx}`;
        const isSelected = selectedHidayatId === cardId || list.length <= 2 || topic !== 'all';
        const gharibHtml = (item.gharib || []).map(g => `
            <div class="flex items-start gap-1.5 text-xs text-sky-950">
                <span class="font-extrabold text-sky-800 shrink-0">• ${g.word}:</span>
                <span>${g.meaning}</span>
            </div>
        `).join('');

        const hidayatBulletsHtml = (item.hidayatList || []).map((h, i) => {
            const cats = (item.hidayatCats && item.hidayatCats[i]) || [];
            const hit = topic !== 'all' && cats.includes(topic);
            const dim = topic !== 'all' && !hit;
            const chips = cats.map(c => `<span class="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${HIDAYA_CAT_STYLE[c] || 'bg-slate-100 text-slate-700'}">${HIDAYA_CAT_LABEL[c] || c}</span>`).join(' ');
            return `
            <div class="flex items-start gap-2 text-sm text-slate-800 leading-relaxed rounded-xl ${hit ? 'bg-white ring-2 ring-emerald-500 p-2' : ''} ${dim ? 'opacity-50' : ''}">
                <span class="w-5 h-5 rounded-full bg-amber-400 text-emerald-950 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                <div class="flex-1">
                    <span>${h}</span>
                    <div class="flex flex-wrap items-center gap-1.5 mt-1">
                        ${chips}
                        <button type="button" onclick="event.stopPropagation(); shareHidayaImage(${idx}, ${i})" class="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white transition" title="مشاركة هذه الهداية صورةً">${ico('download')}<span>مشاركة كصورة</span></button>
                    </div>
                </div>
            </div>`;
        }).join('');

        return `
            <div class="rounded-2xl border-2 ${isSelected ? 'border-amber-500 bg-amber-50/20 shadow-md' : 'border-emerald-200/80 bg-white'} p-4 sm:p-5 transition-all flex flex-col justify-between text-right">
                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span class="text-xs font-extrabold bg-emerald-900 text-amber-300 px-3 py-1 rounded-full">الجزء ${item.juz} • سورة ${item.surahName} (${item.ayahNum})</span>
                        <span class="text-xs font-extrabold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">${item.topic}</span>
                    </div>

                    <button type="button" onclick="selectHidayatVerse('${cardId}')" class="w-full text-center p-4 rounded-2xl border ${isSelected ? 'border-emerald-500 bg-emerald-50/90' : 'border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-50'} transition cursor-pointer">
                        <div class="inline-block text-[11px] font-extrabold px-3 py-0.5 rounded-full mb-2 ${isSelected ? 'bg-emerald-700 text-white' : 'bg-emerald-800/10 text-emerald-900'}">
                            ${isSelected ? (item.fromBook ? '✓ الآية المختارة — من كتاب هدايات القرآن الكريم' : '✓ الآية المختارة — صياغة المنصة') : 'انقر لعرض الغريب والهدايات والتطبيق'}
                        </div>
                        <p class="font-quran text-xl sm:text-2xl text-emerald-950 leading-[2.1] font-bold">
                            ${item.verse}
                        </p>
                    </button>

                    ${isSelected ? `
                        <div class="mt-4 space-y-3 hub-panel-open">
                            ${gharibHtml ? `
                                <div class="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200">
                                    <div class="text-xs font-extrabold text-sky-900 mb-1.5 flex items-center gap-1.5">
                                        ${ico('dict')}
                                        <span>بيان غريب المفردات القرآنية:</span>
                                    </div>
                                    <div class="space-y-1">${gharibHtml}</div>
                                </div>
                            ` : ''}

                            <div class="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300">
                                <div class="text-xs font-extrabold text-amber-950 mb-2 flex items-center gap-1.5">
                                    ${ico('star')}
                                    <span>${item.fromBook ? 'الهدايات كما في كتاب «هدايات القرآن الكريم» (ص ' + item.bookPage + '):' : 'الهدايات التدبرية (صياغة المنصة، مراجَعة):'}</span>
                                </div>
                                <div class="space-y-2">${hidayatBulletsHtml}</div>
                            </div>

                            ${item.application ? `<div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                                <div class="text-xs font-extrabold text-emerald-900 mb-1 flex items-center gap-1.5">
                                    ${ico('seedling')}
                                    <span>التطبيق العملي في حياتنا:</span>
                                </div>
                                <p class="text-sm text-slate-800 leading-relaxed">${item.application}</p>
                            </div>` : ''}

                            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <span class="text-[11px] text-slate-500 font-bold">${item.source}</span>
                                <button type="button" onclick="selectHidayatJuz(${item.juz}); startCurrentHidayatJuzQuiz();" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold transition">
                                    اختبار الهدايات في الجزء ${item.juz} ←
                                </button>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}


// ===== تصنيف الهدايات ومشاركتها صورةً (الإصدار 1.35) =====
// كل هداية مصنَّفة وحدها في hidayatCats (إيمانية / تربوية / سلوكية)، وقد تكون في مجالين
const HIDAYA_CAT_LABEL = { 'إيمانية': 'إيمانية عقدية', 'تربوية': 'تربوية تزكوية', 'سلوكية': 'سلوكية اجتماعية' };
const HIDAYA_CAT_STYLE = { 'إيمانية': 'bg-emerald-100 text-emerald-900', 'تربوية': 'bg-amber-100 text-amber-900', 'سلوكية': 'bg-sky-100 text-sky-900' };

function hidayaMatchesTopic(item, topic) {
    if (Array.isArray(item.hidayatCats)) return item.hidayatCats.some(c => Array.isArray(c) && c.includes(topic));
    return item.category === topic;
}

const MH_SITE_URL = 'saaaariy112-web.github.io/Mihraab-Al-Ma-rifah2';

function hidayaArabicNum(n) { return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); }

// نص الآيات للصورة: كل آية يتبعها رقمها بين قوسين
function hidayaVerseForImage(item) {
    const inner = String(item.verse || '').replace(/^\s*﴿\s*/, '').replace(/\s*﴾\s*$/, '');
    const parts = inner.split(' * ');
    const m = String(item.ayahNum || '').match(/^(\d+)(?:-(\d+))?$/);
    if (m) {
        const a1 = +m[1], a2 = m[2] ? +m[2] : a1;
        if (a2 - a1 + 1 === parts.length) return '﴿ ' + parts.map((p, k) => `${p} \u06DD${hidayaArabicNum(a1 + k)}`).join(' ') + ' ﴾';
    }
    return '﴿ ' + parts.join(' ') + ' ﴾';
}

// خطوط صورة الهداية: ملفات محلية في مجلد fonts (رخصة OFL)، تُحمَّل عند أول مشاركة فقط
const MH_SHARE_FONTS = [
    ['MhRuqaa', 'fonts/aref-ruqaa-arabic-700-normal.woff2', '700'],
    ['MhQuran', 'fonts/amiri-quran-arabic-400-normal.woff2', '400'],
    ['MhNaskh', 'fonts/noto-naskh-arabic-arabic-500-normal.woff2', '500'],
    ['MhNaskh', 'fonts/noto-naskh-arabic-arabic-700-normal.woff2', '700'],
    ['MhMessiri', 'fonts/el-messiri-arabic-400-normal.woff2', '400'],
    ['MhMessiri', 'fonts/el-messiri-arabic-700-normal.woff2', '700'],
    ['MhMessiri', 'fonts/el-messiri-latin-400-normal.woff2', '400']
];
let mhShareFontsReady = null;
function loadShareFonts() {
    if (mhShareFontsReady) return mhShareFontsReady;
    if (typeof FontFace === 'undefined' || !document.fonts) return (mhShareFontsReady = Promise.resolve());
    mhShareFontsReady = Promise.race([
        Promise.all(MH_SHARE_FONTS.map(([fam, url, w]) => new FontFace(fam, `url(${url})`, { weight: w }).load().then(f => document.fonts.add(f)).catch(() => null))),
        new Promise(r => setTimeout(r, 6000))
    ]);
    return mhShareFontsReady;
}

async function buildHidayaImage(item, i) {
    await loadShareFonts();
    if (typeof loadCertFonts === 'function') await loadCertFonts();
    const W = 1080, H = 1350, M = 84, CW = W - 2 * M;
    const RQ = '"MhRuqaa", "Amiri", serif', QR = '"MhQuran", "Amiri", "Traditional Arabic", serif',
          NS = '"MhNaskh", "Amiri", serif', MS = '"MhMessiri", "Tajawal", sans-serif';
    const GOLD = '#d9ae4c', GOLD2 = '#f3d98b';
    const meas = document.createElement('canvas').getContext('2d'); meas.direction = 'rtl';
    const wrap = (t, font, w) => { meas.font = font; return certWrap(meas, t, w); };
    const hidaya = item.hidayatList[i];
    const ref = `سورة ${item.surahName} • ${/-/.test(item.ayahNum) ? 'الآيات ' + hidayaArabicNum(item.ayahNum.replace('-', '–')) : 'الآية ' + hidayaArabicNum(item.ayahNum)}`;
    const verse = hidayaVerseForImage(item);
    const src = item.fromBook ? `من كتاب «هدايات القرآن الكريم» — معالم التدبر، ص ${hidayaArabicNum(item.bookPage)}` : 'صياغة تدبّرية من منصة مِحراب المعرفة';
    const cats = ((item.hidayatCats && item.hidayatCats[i]) || []).map(c => 'هداية ' + (HIDAYA_CAT_LABEL[c] || c)).join('  •  ');

    // المنطقة الوسطى (الآية + الهداية + المصدر) تتسع من 300 إلى 1105؛ يصغر الخط حتى يتسع النص ثم يُوسَّط
    const ZONE_TOP = 292, ZONE_BOT = 1100;
    let k = 1, vs, hs, vLines, hLines, vH, hH, total;
    for (; k > 0.5; k -= 0.04) {
        vs = Math.round(50 * k); hs = Math.round(46 * k);
        vLines = wrap(verse, `400 ${vs}px ${QR}`, CW - 90);
        hLines = wrap(hidaya, `700 ${hs}px ${NS}`, CW - 40);
        vH = vLines.length * vs * 2.0 + 120; hH = hLines.length * hs * 1.85 + 40;
        total = vH + 60 + hH + 64;
        if (total <= ZONE_BOT - ZONE_TOP) break;
    }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

    // الخلفية ونقش النجوم الخفيف
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, '#0b5a44'); g.addColorStop(1, '#022a20');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const star8 = (cx, cy, r, fill) => { ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = fill; for (let q = 0; q < 2; q++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-r / 2, -r / 2, r, r); } ctx.restore(); };
    for (let yy = 70; yy < H; yy += 110) for (let xx = (yy / 110) % 2 ? 70 : 125; xx < W; xx += 110) star8(xx, yy, 30, 'rgba(217,174,76,0.045)');
    // الإطار المزدوج والزوايا
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5; certRoundRect(ctx, 26, 26, W - 52, H - 52, 30); ctx.stroke();
    ctx.lineWidth = 1.5; certRoundRect(ctx, 42, 42, W - 84, H - 84, 22); ctx.stroke();
    [[42, 42], [W - 42, 42], [42, H - 42], [W - 42, H - 42]].forEach(([x, y]) => { star8(x, y, 34, GOLD); star8(x, y, 18, '#04382b'); star8(x, y, 8, GOLD); });
    const ornament = (cx, cy, half) => {
        ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - half, cy); ctx.lineTo(cx - 22, cy); ctx.moveTo(cx + 22, cy); ctx.lineTo(cx + half, cy); ctx.stroke();
        star8(cx, cy, 16, GOLD);
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(cx + s * (half + 8), cy, 4, 0, 7); ctx.fillStyle = GOLD; ctx.fill(); });
    };

    // العنوان
    ctx.fillStyle = GOLD; ctx.font = `700 92px ${RQ}`; ctx.fillText('هداية قرآنية', W / 2, 168);
    ornament(W / 2, 205, 190);
    if (cats) { ctx.fillStyle = '#bfe8d6'; ctx.font = `400 28px ${MS}`; ctx.fillText(cats, W / 2, 256); }

    let y = ZONE_TOP + Math.max(0, ((ZONE_BOT - ZONE_TOP) - total) / 2);
    // لوحة الآية
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fbf6e8'; certRoundRect(ctx, M, y, CW, vH, 28); ctx.fill(); ctx.restore();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; certRoundRect(ctx, M, y, CW, vH, 28); ctx.stroke();
    ctx.strokeStyle = 'rgba(184,134,11,0.45)'; ctx.lineWidth = 1.5; certRoundRect(ctx, M + 12, y + 12, CW - 24, vH - 24, 20); ctx.stroke();
    let ty = y + 44 + vs * 1.25;
    ctx.fillStyle = '#0a3b2c'; ctx.font = `400 ${vs}px ${QR}`;
    vLines.forEach(l => { ctx.fillText(l, W / 2, ty); ty += vs * 2.0; });
    ctx.fillStyle = '#8a5a12'; ctx.font = `700 27px ${MS}`; ctx.fillText(ref, W / 2, y + vH - 34);
    y += vH + 60;
    // الهداية
    ornament(W / 2, y - 26, 120);
    ty = y + hs * 1.25;
    ctx.fillStyle = '#ffffff'; ctx.font = `700 ${hs}px ${NS}`;
    hLines.forEach(l => { ctx.fillText(l, W / 2, ty); ty += hs * 1.85; });
    y += hH;
    ctx.fillStyle = GOLD2; ctx.font = `400 25px ${MS}`;
    wrap(src, `400 25px ${MS}`, CW).forEach(l => { y += 36; ctx.fillText(l, W / 2, y); });

    // التذييل
    ornament(W / 2, 1150, 260);
    ctx.fillStyle = GOLD; ctx.font = `700 50px ${RQ}`; ctx.fillText('منصة مِحراب المعرفة', W / 2, 1218);
    ctx.fillStyle = '#bfe8d6'; ctx.font = `400 25px ${MS}`; ctx.fillText('الشيخ سارية عبدالله المكي', W / 2, 1256);
    ctx.direction = 'ltr'; ctx.fillStyle = GOLD2; ctx.font = `400 21px ${MS}`; ctx.fillText(MH_SITE_URL, W / 2, 1288);
    return cv;
}

async function shareHidayaImage(listIdx, i) {
    const item = (window.__hidRenderList || [])[listIdx];
    if (!item || !item.hidayatList || !item.hidayatList[i]) return;
    showToast('جاري تجهيز صورة الهداية...', '📥', 0);
    try {
        const cv = await buildHidayaImage(item, i);
        const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
        const name = `هداية - سورة ${item.surahName} ${item.ayahNum}.png`;
        const file = new File([blob], name, { type: 'image/png' });
        hideToast();
        if (window.__mhShareHook) { window.__mhShareHook(cv, name); return; }
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ files: [file], title: 'هداية قرآنية — منصة مِحراب المعرفة' }); return; }
            catch (e) { if (e && e.name === 'AbortError') return; }
        }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        showToast('تم تحميل صورة الهداية، ويمكنك نشرها في واتساب', '✅', 3000);
    } catch (e) {
        hideToast(); showToast('تعذّر تجهيز الصورة، حاول مرة أخرى', '⚠️', 3000);
    }
}


// ===== المكتبة العلمية: مراجع المنصة (الإصدار 1.17) =====
const MH_LIBRARY = [
    { group: 'الأصل في كل الأقسام', color: 'green', books: [
        { title: 'المصحف الشريف برواية حفص عن عاصم', by: 'النص العثماني من مشروع تنزيل (tanzil.net)', use: 'نص كل الآيات في المنصة، وتُطابَق عليه آلياً كل إجابة قرآنية' }
    ]},
    { group: 'الهدايات ومعاني الكلمات', color: 'gold', books: [
        { title: 'هدايات القرآن الكريم (معالم التدبر)', by: 'كتاب الهدايات المطبوع مع المصحف، مرتب على صفحات المصحف', use: 'بطاقات الهدايات، ومعاني الكلمات (الغريب) مع رقم الصفحة في كل سؤال' },
        { title: 'شرح كلمات القرآن الكريم', by: 'د. عدلي الغزالي — مرتب على صفحات المصحف', use: 'معاني الكلمات: 916 كلمة مهمة أُضيفت منه حتى صار لكل جزء 50 كلمة، ورقم صفحة المصحف في تعليق كل سؤال' }
    ]},
    { group: 'المتشابهات', color: 'plum', books: [
        { title: 'المتشابهات من آيات القرآن', by: 'جمع: د. منال الطوبجي — تقديم: الشيخ سعد الغامدي — توزيع: دار ابن الجوزي', use: 'مرجع مواضع المتشابهات مرتبةً على السور' },
        { title: 'الإتقان في متشابهات القرآن', by: 'إعداد: حامد الزريقي', use: 'مرجع مواضع المتشابهات مرتبةً على الأجزاء' },
        { title: 'متشابهات القرآن (مذكرة الضوابط)', by: 'منشورة في شبكة الألوكة', use: 'الضوابط التي تفرّق بين المواضع المتشابهة، وتظهر في تعليق السؤال' },
        { title: 'بيانات المتشابهات المفتوحة', by: 'مبنية على عمل القارئ إدريس العاصم رحمه الله', use: 'ربط المواضع المتشابهة بأرقام آياتها' }
    ]},
    { group: 'أسباب النزول والقصص والأمثال', color: 'blue', books: [
        { title: 'صحيح البخاري وصحيح مسلم', by: 'الإمامان البخاري ومسلم', use: 'روايات أسباب النزول، مع رقم الحديث في تعليق كل سؤال' },
        { title: 'سنن الترمذي وأبي داود والنسائي', by: 'مع أحكام الشيخ محمد ناصر الدين الألباني', use: 'روايات أسباب النزول الصحيحة والحسنة من خارج الصحيحين، ودرجة كل رواية في تعليق سؤالها' },
        { title: 'تفسير القرآن العظيم', by: 'الحافظ ابن كثير', use: 'توثيق أسباب النزول، وبيان معاني القصص والأمثال' },
        { title: 'مباحث في علوم القرآن', by: 'الشيخ مناع القطان', use: 'أنواع الأمثال في القرآن: المصرَّحة والكامنة والمرسلة، وأمثلتها' },
        { title: 'الأمثال في القرآن الكريم', by: 'الإمام ابن قيم الجوزية', use: 'تفسير الأمثال وبيان معانيها ودلالاتها، مع رقم الصفحة في تعليق السؤال' },
        { title: 'الأمثال القرآنية', by: 'الشيخ عبد الرحمن حسن حبنكة الميداني', use: 'أقسام التمثيل وأغراض ضرب الأمثال، والتشبيهات القرآنية' },
        { title: 'فقه الأمثال في القرآن الكريم', by: 'د. سمير بن أحمد الصباغ', use: 'أنواع الأمثال، وحكم التمثل بالآيات، وحكمة ضرب الأمثال بالصغير' },
        { title: 'القصص القرآني: عرض وقائع وتحليل أحداث', by: 'د. صلاح عبد الفتاح الخالدي', use: 'منهج إثبات وقائع القصص من القرآن والحديث الصحيح، والموقف من الإسرائيليات' },
        { title: 'قصص القرآن الكريم وسيرة سيد المرسلين', by: 'د. محمد منير الجنباز', use: 'أغراض القصة القرآنية، وتصحيح ما يُروى في القصص (الذبيح، ذو القرنين، فتنة سليمان، الغرانيق)' },
        { title: 'قصص القرآن الكريم', by: 'د. فضل حسن عباس', use: 'كثرة ذكر موسى عليه السلام، وعصمة الأنبياء، ورفع عيسى عليه السلام' },
        { title: 'قصص القرآن: عظات وعبر', by: 'سعيد عبد العظيم', use: 'قصص الكهف وموسى والخضر وذي القرنين: نبوة الخضر ووفاته، والكرامة' }
    ]},
    { group: 'أحكام التجويد', color: 'clay', books: [
        { title: 'تحفة الأطفال والغلمان', by: 'الشيخ سليمان الجمزوري', use: 'أبيات الأحكام المذكورة في تعليقات أسئلة التجويد' },
        { title: 'المقدمة فيما على قارئه أن يعلمه (الجزرية)', by: 'الإمام ابن الجزري', use: 'أبيات الأحكام المذكورة في تعليقات أسئلة التجويد' },
        { title: 'التجويد المصور', by: 'د. أيمن رشدي سويد', use: 'مخارج الحروف وصفاتها مشروحة بالصور' },
        { title: 'مخارج الحروف العربية', by: 'د. أيمن رشدي سويد ود. عادل إبراهيم أبو شعر', use: 'أقسام اللسان والأسنان والحنك والمخارج الرئيسة' },
        { title: 'التجويد المبسط للمبتدئين', by: 'د. أمينة علي', use: 'المقدمات، واللحن، والاستعاذة والبسملة، والتقاء الساكنين، وهاء الكناية، وخصوصيات حفص' },
        { title: 'زبدة التجويد', by: 'د. مرشد عالم شقدار (موافق لمنهج معهد الحرم المكي)', use: 'مرجع مساند لأحكام التجويد' },
        { title: 'أحكام التجويد للمبتدئين', by: 'أحمد بن ممدوح الشرقاوي', use: 'مرجع مساند لأحكام التجويد برواية حفص' }
    ]}
];

function openLibraryScreen() {
    hideAllScreens();
    document.getElementById('libraryScreen').classList.remove('hidden');
    const BOOK = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>';
    document.getElementById('libraryList').innerHTML = MH_LIBRARY.map(g => `
        <div class="mh-lib-group">
            <h3 class="mh-h"><span>${g.group}</span></h3>
            ${g.books.map(b => `
                <div class="mh-lib-book">
                    <span class="mh-ic mh-c-${g.color}">${BOOK}</span>
                    <div class="mh-lib-txt">
                        <b>${b.title}</b>
                        <span class="mh-lib-by">${b.by}</span>
                        <span class="mh-lib-use">${b.use}</span>
                    </div>
                </div>`).join('')}
        </div>`).join('');
    window.scrollTo(0, 0);
}
