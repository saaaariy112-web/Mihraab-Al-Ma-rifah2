const MH_ICONS = {'book':'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>','books':'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>','chart':'<path d="M4 20h4v-8H4zM10 20h4V8h-4zM16 20h4V4h-4z"/>','scroll':'<path d="M8 20h10a2 2 0 0 0 2-2V5a1 1 0 0 0-1-1H8a2 2 0 0 0-2 2v12a2 2 0 0 1-2 2h4z"/><path d="M10 8h6M10 12h6M10 16h3"/>','mic':'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>','repeat':'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>','letters':'<path d="M4 19l5-14 5 14M6 14h6"/><path d="M16 19v-6a2.5 2.5 0 0 1 5 0v6M16 15h5"/>','scale':'<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6zM8 21h8"/>','arch':'<path d="M5 21V11a7 7 0 0 1 14 0v10z"/><path d="M9 21v-6a3 3 0 0 1 6 0v6M12 2v2"/>','star':'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5l-5.3 2.9 1.2-6-4.5-4.1 6-.7z"/>','award':'<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5"/>','home':'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>','download':'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>','close':'<path d="M6 6l12 12M18 6L6 18"/>','menu':'<path d="M4 7h16M4 12h16M4 17h11"/>','sparkle':'<path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z"/>','search':'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>','sound':'<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>','mute':'<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9l5 6M22 9l-5 6"/>','target':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>','seedling':'<path d="M12 21v-9"/><path d="M12 12C12 7 9 5 4 5c0 5 3 7 8 7z"/><path d="M12 10c0-4 3-6 8-6 0 4-3 6-8 6z"/>','handshake':'<path d="M3 11l4-4 5 3 3-2 6 4"/><path d="M7 15l3 3M10 13l3 3M13 11l3 3M3 11l4 6"/>','timer':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>','bulb':'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>','trophy':'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>','grad':'<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5M21 9v5"/>','print':'<path d="M7 9V3h10v6"/><path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>','medal':'<circle cx="12" cy="15" r="5"/><path d="M8 3l3 7M16 3l-3 7M8 3h8"/>','clipboard':'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>','hourglass':'<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>','note':'<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h5"/>','dict':'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12M9 8h6"/>','check':'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>','warn':'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>','lamp':'<path d="M12 2v5M8 7h8l-1.5 7a2.5 2.5 0 0 1-5 0z"/><path d="M10 18h4M11 21h2"/>','arrow':'<path d="M15 6l-6 6 6 6"/>','layers':'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'};
const MH_EMOJI = {'📖':'book','📚':'books','📈':'chart','📜':'scroll','🎙️':'mic','🎙':'mic','🔁':'repeat','🔤':'letters','⚖️':'scale','⚖':'scale','🕌':'arch','🌟':'star','👑':'award','🏠':'home','📥':'download','✕':'close','☰':'menu','✨':'sparkle','🔍':'search','🔊':'sound','🔇':'mute','🎯':'target','🌱':'seedling','🤝':'handshake','⏱️':'timer','⏱':'timer','💡':'bulb','🏆':'trophy','🎓':'grad','🖨️':'print','🖨':'print','🏅':'medal','🥇':'medal','🎖️':'medal','🎖':'medal','📋':'clipboard','⏳':'hourglass','📝':'note','📘':'dict','✅':'check','⚠️':'warn','⚠':'warn'};
// أيقونة مرسومة (SVG) بدل الرموز التعبيرية
function ico(name) {
    return MH_ICONS[name] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${MH_ICONS[name]}</svg>` : '';
}
// يضع في العنصر أيقونة بالاسم أو بالرمز التعبيري القديم، وإلا يكتب النص كما هو
function setIcon(el, iconOrEmoji) {
    if (!el) return;
    const name = MH_ICONS[iconOrEmoji] ? iconOrEmoji : MH_EMOJI[iconOrEmoji];
    if (name) el.innerHTML = ico(name); else el.textContent = iconOrEmoji;
}

let activeHomeHubKey = null;

function toggleHomeHub(hubKey) {
    const allKeys = ['memorization', 'sciences', 'hidayat', 'grand'];
    const willOpen = activeHomeHubKey !== hubKey;
    activeHomeHubKey = willOpen ? hubKey : null;

    allKeys.forEach(k => {
        const panel = document.getElementById(`hubPanel_${k}`);
        const btn = document.getElementById(`hubBtn_${k}`);
        const chevron = document.getElementById(`hubChevron_${k}`);
        const isSelected = willOpen && k === hubKey;

        if (panel) panel.classList.toggle('hidden', !isSelected);
        if (btn) {
            btn.setAttribute('aria-expanded', isSelected ? 'true' : 'false');
            btn.classList.toggle('ring-4', isSelected);
            btn.classList.toggle('ring-amber-400/50', isSelected);
        }
        if (chevron) {
            chevron.style.transform = isSelected ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    });

    if (willOpen) {
        const targetPanel = document.getElementById(`hubPanel_${hubKey}`);
        if (targetPanel) {
            setTimeout(() => {
                targetPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 60);
        }
    }
}

function openMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('mobileDrawerBackdrop');
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('mobileDrawerBackdrop');
    drawer.classList.add('translate-x-full');
    backdrop.classList.add('hidden');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function showToast(msg, icon = '⏳', duration = 3000) {
    const toast = document.getElementById('toastNotification');
    setIcon(document.getElementById('toastIcon'), icon);
    document.getElementById('toastMsg').textContent = msg;
    toast.classList.remove('hidden');
    if (duration > 0) {
        setTimeout(() => { toast.classList.add('hidden'); }, duration);
    }
}
function hideToast() {
    document.getElementById('toastNotification').classList.add('hidden');
}

