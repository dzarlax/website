// The same two stories appear in a different order in each translated feed.
const selections = {
    en: ['i-tried-to-automate-blog-translation.', 'health-dashboard-part-1-'],
    ru: ['я-пытался-сделать-переводчик-для-блога.', 'панель-здоровья-часть-1-'],
    rs: ['pokušao-sam-da-napravim-prevodilac-za-blog.', 'health-dashboard-1.-deo-']
};
const archive = document.getElementById('archive');
const articles = document.querySelector('.articles');
const status = document.getElementById('writing-status');
let pending;

function readItem(item, root) {
    const title = item.querySelector('title')?.textContent.trim();
    const date = new Date(item.querySelector('pubDate')?.textContent);
    try {
        const path = new URL(item.querySelector('link')?.textContent, location.origin).pathname;
        if (title && path.startsWith(root) && Number.isFinite(date.getTime())) {
            return { title, date, path, slug: decodeURIComponent(path.slice(root.length)) };
        }
    } catch {
        // Ignore a malformed permalink without losing other articles.
    }
}

export async function displayWriting(lang) {
    pending?.abort();
    pending = new AbortController();
    const { signal } = pending;
    const root = lang === 'en' ? '/articles/' : '/' + lang + '/articles/';
    archive.href = root;
    document.getElementById('writing-link').href = root;
    articles.replaceChildren();
    status.hidden = true;
    try {
        const response = await fetch(root + 'index.xml', { signal });
        if (!response.ok) throw new Error('Article feed unavailable');
        const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
        if (signal.aborted) return;
        const items = Array.from(xml.querySelectorAll('item'), item => readItem(item, root));
        const dates = new Intl.DateTimeFormat(document.documentElement.lang, {
            month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
        });
        for (const prefix of selections[lang]) {
            const item = items.find(entry => entry?.slug.startsWith(prefix));
            if (!item) continue;
            const link = document.createElement('a');
            link.href = item.path;
            const title = document.createElement('span');
            title.textContent = item.title;
            const time = document.createElement('time');
            time.dateTime = item.date.toISOString().slice(0, 10);
            time.textContent = dates.format(item.date);
            link.append(title, time);
            articles.append(link);
        }
    } catch (error) {
        if (signal.aborted) return;
        console.warn(error);
    }
    status.hidden = articles.childElementCount > 0;
}
