// Helper function to render education with given data
export function renderEducation(data) {
    const educationList = document.querySelector('.education__list');

    if (!educationList) {
        return; // Education section not present on this page
    }

    if (!data.education) {
        return; // No education data available
    }

    educationList.innerHTML = '';

    data.education.items.forEach((item, index) => {
        const div = document.createElement('div');
        div.classList.add('education-item');
        div.style.setProperty('--i', index + 1);

        const typeIcon = {
            'degree': 'fas fa-graduation-cap',
            'certification': 'fas fa-certificate',
            'course': 'fas fa-book'
        };

        const iconElem = document.createElement('div');
        iconElem.classList.add('education-item-icon');
        iconElem.innerHTML = `<i class="${typeIcon[item.type] || 'fas fa-book'}"></i>`;
        div.appendChild(iconElem);

        const contentElem = document.createElement('div');
        contentElem.classList.add('education-item-content');

        const degreeElem = document.createElement('div');
        degreeElem.classList.add('education-item-degree');
        degreeElem.textContent = item.degree;
        contentElem.appendChild(degreeElem);

        const institutionElem = document.createElement('div');
        institutionElem.classList.add('education-item-institution');
        institutionElem.textContent = `${item.institution}${item.location ? ', ' + item.location : ''}`;
        contentElem.appendChild(institutionElem);

        if (item.link) {
            const certLabel = data.education_view_certificate || 'View Certificate';
            const certLink = document.createElement('a');
            certLink.classList.add('education-item-cert-link');
            certLink.href = item.link;
            certLink.target = '_blank';
            certLink.rel = 'noopener noreferrer';
            certLink.innerHTML = `<i class="fas fa-external-link-alt"></i> ${certLabel}`;
            contentElem.appendChild(certLink);
        }

        div.appendChild(contentElem);
        educationList.appendChild(div);
    });
}
