const burger = document.querySelector('.burger');
const menu = document.querySelector('.nav-menu');

burger.addEventListener('click', () => {
    menu.classList.toggle('active');
});

<button className="burger-btn" aria-label="Открыть меню">
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
</button>