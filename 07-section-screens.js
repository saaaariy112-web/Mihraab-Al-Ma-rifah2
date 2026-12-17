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
        { id: 'beginner', title: 'المستوى المبتدئ (30 سؤالاً)', desc: 'أحكام النون الساكنة والتنوين، الميم الساكنة، الغنة، اللام القمرية والشمسية، لام الفعل، وحروف المد.' },
        { id: 'intermediate', title: 'المستوى المتوسط (30 سؤالاً)', desc: 'أقسام الإدغام، المدود (المتصل والمنفصل والبدل واللين والعارض والصلة)، التفخيم والترقيق، القلقلة، وهمزة الوصل.' },
        { id: 'advanced', title: 'المستوى المتقدم (30 سؤالاً)', desc: 'المد اللازم بأقسامه وفواتح السور، مخارج الحروف وصفاتها، المثلان والمتقاربان، الوقف والابتداء، الروم والإشمام والسكت.' },
        { id: 'all', title: `الاختبار النهائي الشامل للتجويد (${Math.min(60, verifiedQuestionsBank.filter(q => q.category === 'tajweed').length)} سؤالاً)`, desc: 'يُختار عشوائياً من أسئلة المستويات الثلاثة كلها، فيختلف في كل مرة.' }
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
    const qs = buildHidayatQuizQuestions(null).slice(0, 30);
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
        const matchesTopic = topic === 'all' || item.category === topic;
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

    if (contextLabel) {
        contextLabel.textContent = query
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
        const isSelected = selectedHidayatId === cardId || list.length <= 2;
        const gharibHtml = (item.gharib || []).map(g => `
            <div class="flex items-start gap-1.5 text-xs text-sky-950">
                <span class="font-extrabold text-sky-800 shrink-0">• ${g.word}:</span>
                <span>${g.meaning}</span>
            </div>
        `).join('');

        const hidayatBulletsHtml = (item.hidayatList || []).map((h, i) => `
            <div class="flex items-start gap-2 text-sm text-slate-800 leading-relaxed">
                <span class="w-5 h-5 rounded-full bg-amber-400 text-emerald-950 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                <span>${h}</span>
            </div>
        `).join('');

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

