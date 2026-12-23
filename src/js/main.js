import './_components.js';
const cards = document.querySelectorAll('.card');

cards.forEach((card) => {
    const imgs = card.querySelectorAll('.card__img');
    const dots = card.querySelectorAll('.card__dot');

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            imgs.forEach((img) => img.classList.remove('is-active'));
            dots.forEach((d) => d.classList.remove('is-active'));
            imgs[i].classList.add('is-active');
            dot.classList.add('is-active');
        });
    });
});
