const featuredIds = ['health-dashboard', 'evening-news', 'mcp-gateway', 'personal-memory'];
const features = document.getElementById('featured-projects');
const remaining = document.getElementById('remaining-projects');
const toggle = document.getElementById('all-projects');
const status = document.getElementById('project-status');
let projects;
let labels;

function setExpanded(open) {
    remaining.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstElementChild.textContent = open ? labels.less : labels.all;
    toggle.lastElementChild.classList.toggle('arrow--up', open);
}

function revealProject() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.classList.contains('project')) return;
    if (remaining.contains(target)) setExpanded(true);
    target.focus({ preventScroll: true });
    target.scrollIntoView();
}

toggle.addEventListener('click', () => {
    setExpanded(remaining.hidden);
    if (!remaining.hidden) {
        remaining.firstElementChild.focus({ preventScroll: true });
        remaining.scrollIntoView({ block: 'nearest' });
    }
});
window.addEventListener('hashchange', revealProject);

function projectRow(project, lang, featured) {
    const row = document.createElement('article');
    row.id = project.id;
    row.tabIndex = -1;
    row.className = 'project';
    if (featured && project.image?.startsWith('assets/images/')) {
        const image = document.createElement('img');
        image.width = 1200;
        image.height = 900;
        image.alt = '';
        image.loading = 'lazy';
        image.src = project.image;
        row.append(image);
    }

    const heading = document.createElement('h3');
    const title = project['title_' + lang] || project.title_en;
    if (project.link?.startsWith('https://')) {
        const link = document.createElement('a');
        link.href = project.link;
        link.textContent = title;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const arrow = document.createElement('i');
        arrow.className = 'fa-solid fa-arrow-right arrow';
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        heading.append(link);
    } else {
        heading.textContent = title;
    }

    const caption = document.createElement('p');
    caption.textContent = project['caption_' + lang] || project['description_' + lang] || project.description_en;
    row.append(heading, caption);
    return row;
}

export async function displayProjects(lang, copy) {
    const initial = !labels;
    labels = copy;
    try {
        projects ??= fetch('./projects.json').then(response => {
            if (!response.ok) throw new Error('Project list unavailable');
            return response.json();
        });
        const list = await projects;
        if (labels !== copy) return;
        if (!Array.isArray(list) || !list.length) throw new Error('Empty project list');
        const picks = featuredIds.map(id => list.find(project => project.id === id)).filter(Boolean);
        const others = list.filter(project => !featuredIds.includes(project.id));
        features.replaceChildren(...picks.map(project => projectRow(project, lang, true)));
        remaining.replaceChildren(...others.map(project => projectRow(project, lang, false)));
        toggle.hidden = !picks.length || !others.length;
        setExpanded(!picks.length || !remaining.hidden);
        status.hidden = true;
        if (initial) revealProject();
    } catch (error) {
        projects = null;
        status.hidden = false;
        toggle.hidden = true;
        console.warn(error);
    }
}
