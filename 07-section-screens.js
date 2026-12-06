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
        const qCount = buildSurahDynamicQuestions(s, Math.min(12, Math.max(5, Math.ceil(s.ayahs / 15)))).length;
        return `
            <div class="touch-card p-4 rounded-2xl border border-slate-200 hover:border-teal-600 bg-slate-50/70 hover:bg-teal-50/40 transition flex flex-col justify-between">
                <div class="cursor-pointer" onclick="startSurahQuiz(${s.num})">
                    <div class="flex items-center justify-between mb-2">
                        <span class="w-8 h-8 rounded-xl bg-teal-700 text-white text-xs font-extrabold flex items-center justify-center">${s.num}</span>
                        <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">${qCount} أسئلة</span>
                    </div>
                    <h4 class="font-extrabold text-slate-800 text-base">سورة ${s.name}</h4>
                    <p class="text-xs text-slate-500 mt-1">اختبر حفظك وإتقانك لآيات وهوية السورة</p>
                </div>
                <div class="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <button type="button" onclick="startSurahQuiz(${s.num})" class="touch-target px-3 py-1.5 rounded-xl bg-teal-600/10 text-xs font-extrabold text-teal-800 active:bg-teal-600 active:text-white transition">ابدأ الاختبار ←</button>
                    <button type="button" onclick="downloadSurahPDF(${s.num})" class="touch-target text-xs font-bold bg-white hover:bg-teal-600 hover:text-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
                </div>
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
        <div class="touch-card p-4 rounded-2xl border border-slate-200 hover:border-emerald-600 bg-slate-50/70 hover:bg-emerald-50/40 transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startJuzQuiz(${j.num})">
                <div class="flex items-center justify-between mb-2">
                    <span class="px-3 py-1 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">الجزء ${j.num}</span>
                    <span class="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">30 سؤالاً</span>
                </div>
                <h4 class="font-extrabold text-slate-800 text-base mt-1">${j.name}</h4>
                <p class="text-xs text-slate-500 mt-1">${j.desc}</p>
            </div>
            <div class="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <button type="button" onclick="startJuzQuiz(${j.num})" class="touch-target px-3 py-1.5 rounded-xl bg-emerald-600/10 text-xs font-extrabold text-emerald-800 active:bg-emerald-600 active:text-white transition">ابدأ الاختبار ←</button>
                <button type="button" onclick="downloadJuzPDF(${j.num})" class="touch-target text-xs font-bold bg-white hover:bg-emerald-600 hover:text-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openCumulativeSelector() {
    hideAllScreens();
    document.getElementById('cumulativeScreen').classList.remove('hidden');
    const grid = document.getElementById('cumulativeGrid');
    grid.innerHTML = cumulativeLevels.map(lvl => `
        <div class="touch-card p-4 rounded-2xl border border-cyan-200 hover:border-cyan-600 bg-cyan-50/30 hover:bg-cyan-50 transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startCumulativeQuiz(${lvl.id})">
                <div class="flex items-center justify-between mb-2">
                    <span class="px-3 py-1 rounded-xl bg-cyan-700 text-white text-xs font-extrabold">المرحلة ${lvl.id}</span>
                    <span class="text-xs font-bold text-cyan-900 bg-cyan-100 px-2.5 py-0.5 rounded-full">${lvl.qCount} سؤالاً</span>
                </div>
                <h4 class="font-extrabold text-slate-800 text-base mt-1">${lvl.title}</h4>
                <p class="text-xs text-slate-600 mt-1">${lvl.rangeText}</p>
            </div>
            <div class="mt-3 pt-2.5 border-t border-cyan-200/70 flex items-center justify-between gap-2">
                <button type="button" onclick="startCumulativeQuiz(${lvl.id})" class="touch-target px-3 py-1.5 rounded-xl bg-cyan-600/10 text-xs font-extrabold text-cyan-900 active:bg-cyan-700 active:text-white transition">ابدأ الاختبار ←</button>
                <button type="button" onclick="downloadCumulativePDF(${lvl.id})" class="touch-target text-xs font-bold bg-white hover:bg-cyan-700 hover:text-white text-cyan-800 border border-cyan-200 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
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
        { id: 'all', title: 'الاختبار الشامل لأسباب النزول', desc: 'يشمل جميع أجزاء القرآن الثلاثين (30 سؤالاً)', count: 30 }
    ];
    document.getElementById('asbabGrid').innerHTML = levels.map(l => `
        <div class="touch-card p-5 rounded-2xl border-2 ${l.id === 'all' ? 'border-purple-600 bg-purple-50/60' : 'border-purple-200 bg-white'} hover:shadow-md transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startAsbabQuiz('${l.id}')">
                <span class="inline-block text-xs font-extrabold bg-purple-700 text-white px-3 py-1 rounded-full mb-2">${l.count} أسئلة</span>
                <h4 class="font-extrabold text-slate-800 text-base">${l.title}</h4>
                <p class="text-sm text-slate-600 mt-1">${l.desc}</p>
            </div>
            <div class="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between gap-2">
                <button type="button" onclick="startAsbabQuiz('${l.id}')" class="touch-target px-3 py-1.5 rounded-xl bg-purple-600/10 text-xs font-extrabold text-purple-900 active:bg-purple-700 active:text-white transition">ابدأ الاختبار ←</button>
                <button type="button" onclick="downloadSectionPDF('asbab_all')" class="touch-target text-xs font-bold bg-purple-50 hover:bg-purple-700 hover:text-white text-purple-800 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openTajweedSelector() {
    hideAllScreens();
    document.getElementById('tajweedScreen').classList.remove('hidden');
    const levels = [
        { id: 'beginner', title: 'المستوى المبتدئ (15 سؤالاً)', desc: 'أحكام النون الساكنة والتنوين، الميم الساكنة، القلقلة، اللام القمرية والشمسية.' },
        { id: 'intermediate', title: 'المستوى المتوسط (15 سؤالاً)', desc: 'أقسام الإدغام، المدود بسبب الهمز، التفخيم والترقيق، مد الصلة والعارض.' },
        { id: 'advanced', title: 'المستوى المتقدم (15 سؤالاً)', desc: 'المد اللازم، مخارج الحروف وصفاتها، السكت والوقف، المتماثلان والمتجانسان، الروم والإشمام.' },
        { id: 'all', title: 'الاختبار النهائي الشامل للتجويد (50 سؤالاً)', desc: 'اختبار جامع لكافة أبواب التجويد ومراتب القراءة من البداية إلى الإتقان.' }
    ];
    document.getElementById('tajweedGrid').innerHTML = levels.map(l => `
        <div class="touch-card p-5 rounded-2xl border-2 ${l.id === 'all' ? 'border-sky-600 bg-sky-50/70' : 'border-sky-200 bg-white'} hover:shadow-md transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startTajweedQuiz('${l.id}')">
                <h4 class="font-extrabold text-slate-800 text-base">${l.title}</h4>
                <p class="text-sm text-slate-600 mt-1.5 leading-relaxed">${l.desc}</p>
            </div>
            <div class="mt-4 pt-3 border-t border-sky-100 flex items-center justify-between gap-2">
                <button type="button" onclick="startTajweedQuiz('${l.id}')" class="touch-target px-3 py-1.5 rounded-xl bg-sky-600/10 text-xs font-extrabold text-sky-900 active:bg-sky-700 active:text-white transition">ابدأ المسار ←</button>
                <button type="button" onclick="downloadSectionPDF('tajweed_all')" class="touch-target text-xs font-bold bg-sky-50 hover:bg-sky-700 hover:text-white text-sky-800 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMeaningsSelector() {
    hideAllScreens();
    document.getElementById('meaningsScreen').classList.remove('hidden');
    document.getElementById('meaningsGrid').innerHTML = juzData.map(j => `
        <div class="touch-card p-4 rounded-2xl border border-rose-200 hover:border-rose-600 bg-rose-50/20 hover:bg-rose-50/60 transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startMeaningsJuzQuiz(${j.num})">
                <div class="flex items-center justify-between mb-1.5">
                    <span class="px-3 py-1 rounded-xl bg-rose-700 text-white text-xs font-extrabold">الجزء ${j.num}</span>
                    <span class="text-xs font-bold text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full">15 سؤالاً</span>
                </div>
                <h4 class="font-extrabold text-slate-800 text-base mt-1">معاني كلمات ${j.name}</h4>
                <p class="text-xs text-slate-500 mt-1">${j.desc}</p>
            </div>
            <div class="mt-3 pt-2.5 border-t border-rose-100 flex items-center justify-between gap-2">
                <button type="button" onclick="startMeaningsJuzQuiz(${j.num})" class="touch-target px-3 py-1.5 rounded-xl bg-rose-600/10 text-xs font-extrabold text-rose-800 active:bg-rose-600 active:text-white transition">ابدأ الاختبار ←</button>
                <button type="button" onclick="downloadSectionPDF('meanings')" class="touch-target text-xs font-bold bg-white hover:bg-rose-600 hover:text-white text-rose-800 border border-rose-200 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMutashabihatSelector() {
    hideAllScreens();
    document.getElementById('mutashabihatScreen').classList.remove('hidden');
    document.getElementById('mutashabihatGrid').innerHTML = juzData.map(j => `
        <div class="touch-card p-4 rounded-2xl border border-violet-200 hover:border-violet-600 bg-violet-50/20 hover:bg-violet-50/60 transition flex flex-col justify-between">
            <div class="cursor-pointer" onclick="startMutashabihatJuzQuiz(${j.num})">
                <div class="flex items-center justify-between mb-1.5">
                    <span class="px-3 py-1 rounded-xl bg-violet-700 text-white text-xs font-extrabold">الجزء ${j.num}</span>
                    <span class="text-xs font-bold text-violet-800 bg-violet-100 px-2.5 py-0.5 rounded-full">15 سؤالاً</span>
                </div>
                <h4 class="font-extrabold text-slate-800 text-base mt-1">متشابهات ${j.name}</h4>
                <p class="text-xs text-slate-500 mt-1">${j.desc}</p>
            </div>
            <div class="mt-3 pt-2.5 border-t border-violet-100 flex items-center justify-between gap-2">
                <button type="button" onclick="startMutashabihatJuzQuiz(${j.num})" class="touch-target px-3 py-1.5 rounded-xl bg-violet-600/10 text-xs font-extrabold text-violet-800 active:bg-violet-700 active:text-white transition">ابدأ الاختبار ←</button>
                <button type="button" onclick="downloadSectionPDF('mutashabihat_all')" class="touch-target text-xs font-bold bg-white hover:bg-violet-600 hover:text-white text-violet-800 border border-violet-200 px-3 py-1.5 rounded-xl transition">📥 PDF</button>
            </div>
        </div>
    `).join('');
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
                <p class="font-bold text-slate-700 mb-2">لم يُعثر على نتائج مطابقة لعبارة البحث.</p>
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
                            ${isSelected ? '✓ الآية المختارة — معالم التدبر' : 'انقر لعرض الغريب والهدايات والتطبيق'}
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
                                        <span>📘</span>
                                        <span>بيان غريب المفردات القرآنية:</span>
                                    </div>
                                    <div class="space-y-1">${gharibHtml}</div>
                                </div>
                            ` : ''}

                            <div class="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300">
                                <div class="text-xs font-extrabold text-amber-950 mb-2 flex items-center gap-1.5">
                                    <span>🌟</span>
                                    <span>الهدايات التدبرية المستنبطة (معالم التدبر):</span>
                                </div>
                                <div class="space-y-2">${hidayatBulletsHtml}</div>
                            </div>

                            <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                                <div class="text-xs font-extrabold text-emerald-900 mb-1 flex items-center gap-1.5">
                                    <span>🌱</span>
                                    <span>التطبيق العملي في حياتنا:</span>
                                </div>
                                <p class="text-sm text-slate-800 leading-relaxed">${item.application}</p>
                            </div>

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

