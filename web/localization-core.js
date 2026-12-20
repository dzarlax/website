import english from './localization-data-en.js';
import { renderExperience } from './experience.js';
import { renderSkills } from './skills.js';
import { renderEducation } from './education.js';
import { displayProjects } from './projects.js';
import { displayWriting } from './writing.js';

const translations = { en: english };
window.translations = translations; // The PDF always uses English.
const languages = ['en', 'ru', 'rs'];
const selector = document.getElementById('language');
let latestRequest = 0;

async function switchLang(language) {
    if (!languages.includes(language)) return;
    const request = ++latestRequest;
    let lang = language;
    try {
        if (!translations[lang]) {
            translations[lang] = (await import('./localization-data-' + lang + '.js')).default;
        }
    } catch (error) {
        console.error('Translation unavailable', error);
        lang = 'en';
    }
    if (request !== latestRequest) return;

    const data = translations[lang];
    document.documentElement.lang = lang === 'rs' ? 'sr' : lang;
    selector.value = lang;
    try { localStorage.setItem('preferredLanguage', lang); } catch {}
    const url = new URL(location.href);
    if (url.searchParams.has('lang') && url.searchParams.get('lang') !== lang) {
        url.searchParams.set('lang', lang);
        history.replaceState(history.state, '', url);
    }

    document.querySelectorAll('[data-lang]').forEach(element => {
        const value = element.dataset.lang.split('.').reduce((obj, key) => obj?.[key], data);
        if (typeof value === 'string') element.textContent = value;
    });
    document.querySelectorAll('[data-label]').forEach(element => {
        element.setAttribute('aria-label', data.home[element.dataset.label]);
    });
    document.getElementById('download-cv').title = data.home.pdf;
    document.documentElement.classList.remove('lang-preloading');
    renderExperience(data);
    renderSkills(data);
    renderEducation(data);
    const sections = [displayProjects(lang, data.home), displayWriting(lang)];
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));

    // Native fragment navigation can run before the cards and article rows exist.
    await Promise.all(sections);
    if (request === 1 && ['#projects', '#writing', '#contact'].includes(location.hash)) {
        document.querySelector(location.hash).scrollIntoView();
    }
}

const requested = new URLSearchParams(location.search).get('lang');
let saved;
try { saved = localStorage.getItem('preferredLanguage'); } catch {}
const browser = navigator.language.split('-')[0];
const initial = [requested, saved, browser === 'sr' ? 'rs' : browser].find(lang => languages.includes(lang));
selector.addEventListener('change', () => switchLang(selector.value));
window.switchLang = switchLang;
switchLang(initial || 'en');
