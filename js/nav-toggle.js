const navbarToggle = document.querySelector('.navbar-toggle');
const navbarList = document.querySelector('.navbar-list');
const menuOverlay = document.querySelector('.menu-overlay');
const navLinks = document.querySelectorAll('.nav-link');

function toggleMenu() {
    navbarToggle.classList.toggle('active');
    navbarList.classList.toggle('active');
    menuOverlay.classList.toggle('active');
    document.body.style.overflow = navbarList.classList.contains('active') ? 'hidden' : '';
}

navbarToggle.addEventListener('click', toggleMenu);
menuOverlay.addEventListener('click', toggleMenu);

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (navbarList.classList.contains('active')) {
            toggleMenu();
        }
    });
});
