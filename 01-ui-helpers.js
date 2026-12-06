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
    document.getElementById('toastIcon').textContent = icon;
    document.getElementById('toastMsg').textContent = msg;
    toast.classList.remove('hidden');
    if (duration > 0) {
        setTimeout(() => { toast.classList.add('hidden'); }, duration);
    }
}
function hideToast() {
    document.getElementById('toastNotification').classList.add('hidden');
}

