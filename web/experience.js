// Helper function to render experience with given data
export function renderExperience(data) {
    const experienceList = document.querySelector('.experience__list');

    if (!experienceList) {
        return; // Experience section not present on this page
    }

    if (!data.experience) {
        return; // No experience data available
    }

    experienceList.innerHTML = '';

    data.experience.items.forEach((item, index) => {
        const li = document.createElement('li');
        li.classList.add('experience__item');
        li.style.setProperty('--i', index + 1);

        const dateSpan = document.createElement('span');
        dateSpan.className = 'experience__item-date';
        dateSpan.textContent = item.period;

        const title = document.createElement('h4');
        title.className = 'experience__item-title';
        title.textContent = item.title;

        const companyDiv = document.createElement('div');
        companyDiv.className = 'experience__item-company';
        companyDiv.textContent = `${item.company} | ${item.location}`;

        const descP = document.createElement('p');
        descP.className = 'experience__item-description';
        descP.innerHTML = item.description;

        li.appendChild(dateSpan);
        li.appendChild(title);
        li.appendChild(companyDiv);
        li.appendChild(descP);

        experienceList.appendChild(li);
    });
}
