const h1 = document.querySelector('.hero-content h1');
const text = h1.textContent;
h1.textContent = '';

let i = 0;
let isDeleting = false;

function type() {
if (!isDeleting) {
    h1.textContent = text.substring(0, i + 1);
    i++;
    if (i === text.length) {
    isDeleting = true;
    setTimeout(type, 1500); 
    return;
    }
} else {
    h1.textContent = text.substring(0, i - 1);
    i--;
    if (i === 0) {
    isDeleting = false;
    setTimeout(type, 800); 
    return;
    }
}
setTimeout(type, isDeleting ? 50 : 80);
}
type();