// Import dependencies
import skillIcons from './skill-icons.js';

// Popover functionality
function showPopover(text, event) {
    const popover = document.getElementById('popover');
    if (!popover) return;

    popover.textContent = text;
    popover.style.display = 'block';

    // Position the popover
    const rect = event.currentTarget.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - popover.offsetWidth;
    popover.style.left = `${Math.max(0, Math.min(event.clientX, maxLeft))}px`;
    popover.style.top = `${rect.bottom + window.scrollY + 10}px`;
}

function hidePopover() {
    const popover = document.getElementById('popover');
    if (popover) {
        popover.style.display = 'none';
    }
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        hidePopover();
        const expanded = document.querySelector('.skill-tag[aria-expanded="true"]');
        if (expanded) expanded.click();
    }
});

// Hide popover on scroll
window.addEventListener('scroll', hidePopover);

// Helper function to render skills with given data
export function renderSkills(data) {
    const skillsContainer = document.querySelector('.skills__container');

    // Check if skills container exists (not present on all pages)
    if (!skillsContainer) {
        return;
    }

    if (!data || !data.skills) {
        return;
    }

    skillsContainer.innerHTML = '';

    hidePopover();
    let globalIndex = 0;

    const createSkillTag = (item, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'skill';
        const skillTag = document.createElement('button');
        skillTag.type = 'button';
        skillTag.className = 'skill-tag';
        skillTag.style.setProperty('--i', index);
        const description = document.createElement('div');
        description.className = 'collapsible-content';
        description.id = `skill-description-${index}`;
        description.textContent = item.description;
        description.hidden = true;
        skillTag.setAttribute('aria-expanded', 'false');
        skillTag.setAttribute('aria-controls', description.id);

        // Add icon
        const iconClass = skillIcons[item.title] || 'fas fa-award';
        const icon = document.createElement('i');
        icon.className = iconClass + ' skill-icon';
        icon.setAttribute('aria-hidden', 'true');
        skillTag.appendChild(icon);

        // Add title
        const title = document.createElement('span');
        title.textContent = item.title;
        skillTag.appendChild(title);

        skillTag.addEventListener('click', () => {
            hidePopover();
            const opening = description.hidden;
            const previous = skillsContainer.querySelector('[aria-expanded="true"]');
            if (previous) {
                previous.setAttribute('aria-expanded', 'false');
                previous.nextElementSibling.hidden = true;
            }
            description.hidden = !opening;
            skillTag.setAttribute('aria-expanded', String(opening));
        });
        skillTag.addEventListener('mouseenter', event => {
            if (description.hidden && matchMedia('(hover: hover)').matches) {
                showPopover(item.description, event);
            }
        });
        skillTag.addEventListener('mouseleave', hidePopover);
        wrapper.append(skillTag, description);
        return wrapper;
    };

    // Render main skills items (Core Competencies)
    if (data.skills.items && data.skills.items.length > 0) {
        data.skills.items.forEach((item, index) => {
            globalIndex++;
            const skillTag = createSkillTag(item, globalIndex);
            skillTag.firstElementChild.classList.add('core-competency');
            skillsContainer.appendChild(skillTag);
        });
    }

    // Render subsections (Technical Proficiencies, etc.)
    if (data.skills.subsections && data.skills.subsections.length > 0) {
        data.skills.subsections.forEach(subsection => {
            // Add subsection title
            const subsectionTitle = document.createElement('h4');
            subsectionTitle.textContent = subsection.title;
            subsectionTitle.className = 'skills-subsection-title';
            skillsContainer.appendChild(subsectionTitle);

            // Add subsection items
            if (subsection.items && subsection.items.length > 0) {
                subsection.items.forEach((item) => {
                    globalIndex++;
                    const skillTag = createSkillTag(item, globalIndex);
                    skillsContainer.appendChild(skillTag);
                });
            }
        });
    }
}
