document.getElementById('year').textContent = new Date().getFullYear();

function revealHistory() {
    const target = document.getElementById(location.hash.slice(1));
    const details = target?.closest('.history');
    if (!details) return;
    details.open = true;
    target.focus({ preventScroll: true });
    target.scrollIntoView();
}

window.addEventListener('hashchange', revealHistory);
document.addEventListener('languageChanged', revealHistory, { once: true });
