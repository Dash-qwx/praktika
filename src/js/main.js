import './_components.js';

const cards = document.querySelectorAll('.card');

cards.forEach((card) => {
    const imgs = card.querySelectorAll('.card__img');
    const dots = card.querySelectorAll('.card__dot');

    // функция: показать картинку с номером i
    const show = (i) => {
        imgs.forEach((img) => img.classList.remove('is-active'));
        dots.forEach((d) => d.classList.remove('is-active'));
        imgs[i].classList.add('is-active');
        if (dots[i]) dots[i].classList.add('is-active');
    };

    // клик по точке — показать нужное фото
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => show(i));
    });

    // клик по стрелке — листать вперёд/назад
    card.querySelectorAll('.card__arrow').forEach((arrow) => {
        arrow.addEventListener('click', () => {
            // какой номер сейчас активен
            let current = Array.from(imgs).findIndex((img) =>
                img.classList.contains('is-active')
            );

            if (arrow.classList.contains('card__arrow--next')) {
                current = current + 1;                  // следующий
                if (current === imgs.length) current = 0;   // после последнего — первый
            } else {
                current = current - 1;                  // предыдущий
                if (current < 0) current = imgs.length - 1; // перед первым — последний
            }

            show(current);
        });
    });
});

const modal = document.querySelector('.modal');

if (modal) {
    const modalPhotos = modal.querySelector('.modal__photos');
    const modalTitle = modal.querySelector('.modal__title');

    cards.forEach((card) => {
        card.addEventListener('click', (event) => {
            // если клик по стрелке, точке или сердечку — окно не открываем
            if (event.target.closest('.card__arrow') || event.target.closest('.card__dot') || event.target.closest('.card__favorite')) {
                return;
            }

            modalPhotos.innerHTML = '';
            card.querySelectorAll('.card__img').forEach((img) => {
                const copy = document.createElement('img');
                copy.src = img.src;
                copy.alt = img.alt;
                modalPhotos.appendChild(copy);
            });

            const name = card.querySelector('.card__name');
            if (name) modalTitle.textContent = name.textContent;

            modal.classList.add('is-open');
        });
    });

    modal.querySelector('.modal__close').addEventListener('click', () => {
        modal.classList.remove('is-open');
    });

    modal.querySelector('.modal__backdrop').addEventListener('click', () => {
        modal.classList.remove('is-open');
    });
}

const tourForm = document.querySelector('#tour-form');

if (tourForm) {
    tourForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const country = document.querySelector('#tour-country').value;
        const cards = document.querySelectorAll('.card');

        cards.forEach((card) => {
            const name = card.querySelector('.card__name');
            const match = name && name.textContent.trim() === country;
            card.classList.toggle('is-target', match);
        });

        const target = document.querySelector('#directions');
        if (target) target.scrollIntoView({ behavior: 'smooth' });

        setTimeout(() => {
            cards.forEach((card) => card.classList.remove('is-target'));
        }, 3000);
    });
}

const searchModal = document.getElementById('search-modal');
const searchBar = document.querySelector('.search-bar');

if (searchModal && searchBar) {
    const modalForm = searchModal.querySelector('.search-modal__form');
    const placeSelect = document.getElementById('sm-place');
    const dateInput = document.getElementById('sm-date');
    const counter = document.getElementById('sm-count');
    const fields = {
        destination: searchBar.querySelector('[name="destination"]'),
        dates: searchBar.querySelector('[name="dates"]'),
        guests: searchBar.querySelector('[name="guests"]'),
    };
    let lastTrigger = null;

    const formatDate = (value) => {
        if (!value) return '';
        const [year, month, day] = value.split('-');
        return `${day}.${month}.${year}`;
    };

    const formatGuests = (count) => {
        const n = Math.abs(count) % 100;
        const n1 = n % 10;

        if (n > 10 && n < 20) return `${count} взрослых`;
        if (n1 === 1) return `${count} взрослый`;
        if (n1 >= 2 && n1 <= 4) return `${count} взрослых`;
        return `${count} взрослых`;
    };

    const updateHeroField = (name, text) => {
        const field = searchBar.querySelector(`.search-field[data-field="${name}"]`);
        if (!field) return;

        const valueEl = field.querySelector('.search-field__value');
        if (valueEl) valueEl.textContent = text;
    };

    const syncModal = () => {
        if (fields.destination.value) {
            const hasOption = Array.from(placeSelect.options).some(
                (option) => option.value === fields.destination.value
            );
            if (hasOption) placeSelect.value = fields.destination.value;
        }

        dateInput.value = fields.dates.value;
        const count = parseInt(fields.guests.value, 10) || 2;
        counter.textContent = Math.min(Math.max(count, 1), 10);
    };

    const closeModal = () => {
        if (searchModal.hidden) return;

        searchModal.hidden = true;
        document.body.style.overflow = '';
        if (lastTrigger) lastTrigger.focus();
    };

    const openModal = (fieldName, trigger) => {
        syncModal();
        lastTrigger = trigger || lastTrigger;
        searchModal.hidden = false;
        document.body.style.overflow = 'hidden';

        const focusTarget = {
            destination: placeSelect,
            dates: dateInput,
            guests: searchModal.querySelector('[data-step="1"]'),
        }[fieldName];

        if (focusTarget) {
            setTimeout(() => focusTarget.focus(), 0);
        }
    };

    // открыть модалку по клику/Enter/Space на любом поле поиска
    searchBar.querySelectorAll('.search-field').forEach((field) => {
        const open = (event) => {
            event.preventDefault();
            openModal(field.dataset.field, field);
        };

        field.addEventListener('click', open);
        field.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') open(event);
        });
    });

    // кнопка «Найти тур» открывает модалку вместо перезагрузки страницы
    searchBar.addEventListener('submit', (event) => {
        event.preventDefault();
        const button = searchBar.querySelector('.search-bar__btn');
        openModal('destination', event.submitter || button);
    });

    // закрыть по крестику, по тёмному фону или по Escape
    searchModal.querySelectorAll('[data-close]').forEach((el) => {
        el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeModal();
    });

    // счётчик туристов
    searchModal.querySelectorAll('[data-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const next = +counter.textContent + +btn.dataset.step;
            counter.textContent = Math.min(Math.max(next, 1), 10);
        });
    });

    // переносим выбранные значения в поля hero и закрываем модалку
    modalForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const place = placeSelect.value;
        const date = dateInput.value;
        const guests = formatGuests(+counter.textContent);

        updateHeroField('destination', place);
        fields.destination.value = place;

        if (date) {
            updateHeroField('dates', formatDate(date));
            fields.dates.value = date;
        }

        updateHeroField('guests', guests);
        fields.guests.value = guests;

        lastTrigger = null;
        closeModal();

        const card = Array.from(document.querySelectorAll('#directions .card')).find((item) => {
            const name = item.querySelector('.card__name');
            return name && name.textContent.trim() === place;
        });

        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
}

const burger = document.querySelector('.burger');
const menuDrawer = document.getElementById('menu-drawer');

if (burger && menuDrawer) {
    const drawerCloseBtn = menuDrawer.querySelector('.menu-drawer__close');
    const drawerLinks = menuDrawer.querySelectorAll('[data-drawer-link]');
    const drawerFocusable = () => Array.from(
        menuDrawer.querySelectorAll('button, a[href]')
    ).filter((el) => !el.disabled);

    const openDrawer = () => {
        menuDrawer.classList.add('is-open');
        menuDrawer.removeAttribute('inert');
        menuDrawer.setAttribute('aria-hidden', 'false');
        burger.classList.add('is-open');
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Закрыть меню');
        document.body.style.overflow = 'hidden';

        if (drawerCloseBtn) drawerCloseBtn.focus();
    };

    const closeDrawer = (returnFocus = true) => {
        if (!menuDrawer.classList.contains('is-open')) return;

        menuDrawer.classList.remove('is-open');
        menuDrawer.setAttribute('inert', '');
        menuDrawer.setAttribute('aria-hidden', 'true');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Открыть меню');
        document.body.style.overflow = '';

        if (returnFocus) burger.focus();
    };

    burger.addEventListener('click', () => {
        if (menuDrawer.classList.contains('is-open')) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });

    menuDrawer.querySelectorAll('[data-drawer-close]').forEach((el) => {
        el.addEventListener('click', () => closeDrawer());
    });

    drawerLinks.forEach((link) => {
        link.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeDrawer();
    });

    // держим фокус внутри открытой панели
    menuDrawer.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;

        const focusable = drawerFocusable();
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}

const favoritesModal = document.getElementById('favorites-modal');
const favoritesOpenBtn = document.getElementById('favorites-open');
const favoritesList = document.getElementById('favorites-list');
const favoritesEmpty = document.getElementById('favorites-empty');
const favoritesCount = document.getElementById('favorites-count');
const favoriteButtons = document.querySelectorAll('.card__favorite');

if (favoritesModal && favoritesOpenBtn) {
    let favoritesLastTrigger = null;

    const getCardName = (card) => {
        const name = card.querySelector('.card__name');
        return name ? name.textContent.trim() : '';
    };

    const updateFavoritesCount = () => {
        if (!favoritesCount) return;

        const count = document.querySelectorAll('.card__favorite.is-active').length;
        favoritesCount.textContent = count;
        favoritesCount.hidden = count === 0;
    };

    const setFavoriteState = (button, active) => {
        const card = button.closest('.card');
        const name = card ? getCardName(card) : '';

        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', active
            ? `Убрать тур «${name}» из избранного`
            : `Добавить тур «${name}» в избранное`
        );
    };

    const renderFavorites = () => {
        if (!favoritesList || !favoritesEmpty) return;

        favoritesList.innerHTML = '';

        const likedCards = Array.from(document.querySelectorAll('.card')).filter((card) => {
            const btn = card.querySelector('.card__favorite');
            return btn && btn.classList.contains('is-active');
        });

        favoritesEmpty.hidden = likedCards.length > 0;
        favoritesList.hidden = likedCards.length === 0;

        likedCards.forEach((card) => {
            const name = getCardName(card);
            const priceEl = card.querySelector('.card__price');
            const price = priceEl ? priceEl.textContent.trim() : '';
            const img = card.querySelector('.card__img');
            const imgSrc = img ? img.getAttribute('src') : '';
            const imgAlt = img ? img.getAttribute('alt') || name : name;

            const item = document.createElement('article');
            item.className = 'favorites-item';

            const itemImg = document.createElement('img');
            itemImg.className = 'favorites-item__img';
            itemImg.src = imgSrc;
            itemImg.alt = imgAlt;

            const info = document.createElement('div');
            info.className = 'favorites-item__info';

            const title = document.createElement('h4');
            title.className = 'favorites-item__name';
            title.textContent = name;

            const itemPrice = document.createElement('span');
            itemPrice.className = 'favorites-item__price';
            itemPrice.textContent = price;

            info.append(title, itemPrice);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'favorites-item__remove';
            removeBtn.setAttribute('aria-label', `Убрать тур «${name}» из избранного`);
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', () => {
                const cardBtn = card.querySelector('.card__favorite');
                if (cardBtn) setFavoriteState(cardBtn, false);
                renderFavorites();
                updateFavoritesCount();
            });

            item.append(itemImg, info, removeBtn);
            favoritesList.appendChild(item);
        });
    };

    const favoritesFocusable = () => Array.from(
        favoritesModal.querySelectorAll('button, a[href]')
    ).filter((el) => !el.disabled);

    const closeFavorites = () => {
        if (favoritesModal.hidden) return;

        favoritesModal.hidden = true;
        document.body.style.overflow = '';

        if (favoritesLastTrigger) favoritesLastTrigger.focus();
    };

    const openFavorites = () => {
        renderFavorites();
        favoritesLastTrigger = favoritesOpenBtn;
        favoritesModal.hidden = false;
        document.body.style.overflow = 'hidden';

        const closeBtn = favoritesModal.querySelector('.favorites-modal__close');
        if (closeBtn) closeBtn.focus();
    };

    favoriteButtons.forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            const active = !button.classList.contains('is-active');
            setFavoriteState(button, active);
            updateFavoritesCount();

            if (!favoritesModal.hidden) renderFavorites();
        });
    });

    favoritesOpenBtn.addEventListener('click', (event) => {
        event.preventDefault();
        openFavorites();
    });

    favoritesModal.querySelectorAll('[data-favorites-close]').forEach((el) => {
        el.addEventListener('click', closeFavorites);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeFavorites();
    });

    favoritesModal.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;

        const focusable = favoritesFocusable();
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}

const subscribeForm = document.querySelector('.subscribe__form');
const subscribeMessage = document.getElementById('subscribe-message');

if (subscribeForm && subscribeMessage) {
    let subscribeTimer = null;

    subscribeForm.addEventListener('submit', (event) => {
        event.preventDefault();

        subscribeMessage.hidden = false;
        subscribeForm.reset();

        clearTimeout(subscribeTimer);
        subscribeTimer = setTimeout(() => {
            subscribeMessage.hidden = true;
        }, 3000);
    });
}
