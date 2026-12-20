const menuButton = document.querySelector('.menu-button');
const navigation = document.getElementById('navigation');

function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
    }
});

window.addEventListener('pageshow', () => setMenu(false));
