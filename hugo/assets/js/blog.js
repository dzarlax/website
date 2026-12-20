const language = document.getElementById('language');
const topic = document.getElementById('filter');

language.addEventListener('change', () => {
    try { localStorage.setItem('preferredLanguage', language.value); } catch {}
    location.assign(language.selectedOptions[0].dataset.url);
});
topic?.addEventListener('change', () => location.assign(topic.value));

// History may restore the choice that triggered navigation, not this page's choice.
window.addEventListener('pageshow', () => {
    for (const select of [language, topic]) {
        if (select) select.value = select.querySelector('[selected]')?.value ?? select.options[0].value;
    }
});

const copyButton = document.getElementById('copy');
let resetLabel;
copyButton?.addEventListener('click', async () => {
    const label = copyButton.querySelector('span');
    try {
        await navigator.clipboard.writeText(location.href);
        label.textContent = copyButton.dataset.copied;
        clearTimeout(resetLabel);
        resetLabel = setTimeout(() => { label.textContent = copyButton.dataset.label; }, 2200);
    } catch {
        window.prompt(copyButton.dataset.label, location.href);
    }
});

const toc = document.getElementById('toc');
if (toc) {
    const mobile = matchMedia('(max-width: 48rem)');
    const resize = () => { toc.open = !mobile.matches; };
    mobile.addEventListener('change', resize);
    const links = Array.from(toc.querySelectorAll('a'));
    const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
    let current;
    function markHeading() {
        const active = headings.findLastIndex(heading => heading && heading.getBoundingClientRect().top <= 100);
        if (current === active) return;
        links[current]?.removeAttribute('aria-current');
        links[active]?.setAttribute('aria-current', 'location');
        current = active;
    }
    markHeading();
    window.addEventListener('scroll', markHeading, { passive: true });
}
