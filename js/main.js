document.addEventListener("DOMContentLoaded", function() {

    const body = document.body;
    const html = document.documentElement;

    const menuBtn = document.querySelector('.burger');
    const menuWrapper = document.querySelector('.menu_burger');

    if (menuBtn && menuWrapper) {

        const menuClose = document.querySelector('.menuClose');

        const openedMenu = 'opened';
        const overflowHidden = 'oveflowHidden';

        function toggleMenu() {
            menuWrapper.classList.toggle(openedMenu);
            menuBtn.classList.toggle(openedMenu);
            html.classList.toggle(overflowHidden);
            html.classList.toggle('open_menu');
        }

        function closeMenu() {
            menuWrapper.classList.remove(openedMenu);
            menuBtn.classList.remove(openedMenu);
            html.classList.remove(overflowHidden);
            html.classList.remove('open_menu');
        }

        menuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleMenu();
        });

        menuClose.addEventListener('click', function(e) {
            e.stopPropagation();
            closeMenu();
        });

        document.addEventListener('click', function(e) {
            if (
                !menuBtn.contains(e.target) &&
                !menuWrapper.contains(e.target) &&
                menuBtn.classList.contains(openedMenu)
            ) {
                closeMenu();
            }
        });

        const menuAnchor = document.querySelectorAll('.anchor_link');

        if (menuAnchor) {
            menuAnchor.forEach(button => {
                button.addEventListener('click', function(e) {
                    e.preventDefault();

                    closeMenu();

                    const targetId = this.getAttribute('href');
                    const targetElement = document.querySelector(targetId);

                    if (targetElement) {
                        const targetOffsetTop = targetElement.offsetTop;

                        window.scrollTo({
                            top: targetOffsetTop,
                            behavior: 'smooth'
                        });
                    }
                });
            });
        }

    }

    const swiperAbout = new Swiper(".aboutSwiper", {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 0,
        lazy: true,
        pagination: {
            el: ".about_slider .swiper-pagination",
        },
        navigation: {
            nextEl: ".about_slider .arrow_btn.next",
            prevEl: ".about_slider .arrow_btn.prev",
        }
    });

    const langBtn = document.querySelector('.dropdown-item-current');

    if (langBtn) {
        langBtn.addEventListener('click', function() {
            document.querySelector('.lang_block').classList.toggle('active');
        })


        document.addEventListener('click', function(e) {
            if (
                !document.querySelector('.lang_block').contains(e.target)
            ) {
                document.querySelector('.lang_block').classList.remove('active');
            }
        });
    }

    const swiperPartners = new Swiper(".partnersSwiper", {
        loop: true,
        slidesPerView: 'auto',
        spaceBetween: 0,
        centeredSlides: true,
        lazy: true,
        navigation: {
            nextEl: ".partners_block .arrow_btn.next",
            prevEl: ".partners_block .arrow_btn.prev",
        }
    });

    var header = $('.header'),
        headerOffset = header.offset();

    $(window).scroll(function(){
        if (($(window).scrollTop() > headerOffset.top)) {
            header.addClass('fixed'); 
        } else {
            header.removeClass('fixed');
        };
    }); 
});

(function() {
    'use strict';

    const form = document.getElementById('calcForm');

    if(form) {

        const selProduct = document.getElementById('sel_product');
        const selFabric = document.getElementById('sel_fabric');
        const selQty = document.getElementById('sel_qty');
        const selSize = document.getElementById('sel_size');
        const selLogo = document.getElementById('sel_logo');
        const selUrgency = document.getElementById('sel_urgency');

        const priceEl = document.getElementById('summ_price');
        const textarea = document.getElementById('result_calc');
        const submitBtn = document.getElementById('submitBtn');
        const agreeCheck = document.getElementById('agreeCheck');

        function data(select, attr) {
            const opt = select.options[select.selectedIndex];
            return opt ? parseFloat(opt.dataset[attr] || 0) : 0;
        }

        function selectedText(select) {
            const opt = select.options[select.selectedIndex];
            return opt && opt.value !== '' ? opt.text : null;
        }

        function calculate() {
            const basePrice = data(selProduct, 'price');
            const fabricMult = data(selFabric, 'mult') || 1;
            const qty = data(selQty, 'qty') || 1;
            const discount = data(selQty, 'discount') || 1;
            const sizeAdd = data(selSize, 'add');
            const logoAdd = data(selLogo, 'add');
            const urgencyMult = data(selUrgency, 'mult') || 1;

            if (!basePrice) return null;

            const unitPrice = (basePrice * fabricMult + sizeAdd + logoAdd) * urgencyMult;
            const total = Math.round(unitPrice * qty * discount);

            return { total, unitPrice: Math.round(unitPrice), qty };
        }

        function fmt(n) {
            return n.toLocaleString('ru-RU') + ' $';
        }

        function updatePrice() {
            const result = calculate();

            if (!result) {
                priceEl.textContent = '0 $';
                return;
            }

            priceEl.textContent = fmt(result.total);

            priceEl.classList.remove('bump');
            void priceEl.offsetWidth;
            priceEl.classList.add('bump');
        }

        const phoneInput = document.getElementById('inp_phone');
        phoneInput.addEventListener('input', function() {
            let v = this.value.replace(/\D/g, '');
            if (v.startsWith('8')) v = '7' + v.slice(1);
            if (!v.startsWith('7') && v.length) v = '7' + v;
            v = v.slice(0, 11);
            let r = '+7';
            if (v.length > 1) r += ' (' + v.slice(1, 4);
            if (v.length > 4) r += ') ' + v.slice(4, 7);
            if (v.length > 7) r += '-' + v.slice(7, 9);
            if (v.length > 9) r += '-' + v.slice(9, 11);
            this.value = r;
        });

        function markFilled(el) {
            const filled = el.tagName === 'SELECT' ?
                el.value !== '' :
                el.value.trim() !== '';
            el.classList.toggle('filled', filled);
        }

        [selProduct, selFabric, selQty, selSize, selLogo, selUrgency].forEach(sel => {
            sel.addEventListener('change', () => { markFilled(sel);
                updatePrice(); });
        });

        [document.getElementById('inp_name'), phoneInput, document.getElementById('inp_email')].forEach(inp => {
            inp.addEventListener('input', () => markFilled(inp));
        });

        function showErrors(errors) {
            form.querySelector('.calc-errors')?.remove();
            if (!errors.length) return;

            const div = document.createElement('div');
            div.className = 'calc-errors';
            div.innerHTML = errors.map(e => `• ${e}`).join('<br>');
            submitBtn.closest('.btn_form').before(div);
            setTimeout(() => div.remove(), 6000);
        }

        function validate() {
            const errors = [];
            if (!selProduct.value) errors.push('Выберите вид продукции');
            if (!selFabric.value) errors.push('Выберите тип ткани');
            if (!selQty.value) errors.push('Выберите количество');
            if (!selSize.value) errors.push('Выберите размеры');
            if (!selLogo.value) errors.push('Выберите нанесение логотипа');
            if (!selUrgency.value) errors.push('Выберите срочность производства');

            const name = document.getElementById('inp_name').value.trim();
            const phone = phoneInput.value.replace(/\D/g, '');
            const email = document.getElementById('inp_email').value.trim();

            if (!name) errors.push('Введите ваше имя');
            if (phone.length < 11) errors.push('Введите корректный телефон');
            if (!/\S+@\S+\.\S+/.test(email)) errors.push('Введите корректный e-mail');
            if (!agreeCheck.checked) errors.push('Необходимо принять условия обработки данных');

            return errors;
        }

        function buildResultText(result) {
            return [
                `Вид продукции: ${selectedText(selProduct) || '—'}`,
                `Тип ткани: ${selectedText(selFabric) || '—'}`,
                `Количество: ${selectedText(selQty) || '—'}`,
                `Размеры: ${selectedText(selSize) || '—'}`,
                `Нанесение логотипа: ${selectedText(selLogo) || '—'}`,
                `Срочность: ${selectedText(selUrgency) || '—'}`,
                ``,
                `Примерная стоимость: ${result ? fmt(result.total) : '—'}`,
                `Стоимость за единицу: ${result ? fmt(result.unitPrice) : '—'}`,
                ``,
                `Имя: ${document.getElementById('inp_name').value.trim() || '—'}`,
                `Телефон: ${phoneInput.value || '—'}`,
                `E-mail: ${document.getElementById('inp_email').value.trim() || '—'}`,
            ].join('\n');
        }

        submitBtn.addEventListener('click', function() {
            const errors = validate();
            if (errors.length) { showErrors(errors); return; }

            form.querySelector('.calc-errors')?.remove();

            const result = calculate();
            textarea.value = buildResultText(result);

            console.log('Отправка:\n', textarea.value);

            // Визуальный успех
            submitBtn.closest('.block_inner').querySelector('form').style.display = 'none';
            const success = document.createElement('div');
            success.className = 'calc-success';
            success.innerHTML = `
          <div class="icon">✓</div>
          <h3>Заявка отправлена!</h3>
          <p>Менеджер свяжется с вами в ближайшее время.</p>
        `;
            submitBtn.closest('.block_inner').appendChild(success);
        });
    }

    function initTabs() {
        const block = document.querySelector('.tabs_block');
        if (!block) return;

        const navLinks = block.querySelectorAll('.tab_title a');
        const bodies = block.querySelectorAll('.tab_body');

        function activate(hash) {
            navLinks.forEach(a => a.parentElement.classList.toggle('active', a.getAttribute('href') === hash));
            bodies.forEach(b => {
                const show = '#' + b.id === hash;
                b.classList.toggle('active', show);
            });
        }

        navLinks.forEach(a => {
            a.addEventListener('click', function(e) {
                e.preventDefault();
                const hash = this.getAttribute('href');
                activate(hash);

                const body = block.querySelector(hash);
                if (body) initSwipers(body);
            });
        });

        if (navLinks.length) {
            const firstHash = navLinks[0].getAttribute('href');
            activate(firstHash);
            const firstBody = block.querySelector(firstHash);
            if (firstBody) initSwipers(firstBody);
        }
    }

    function initSwipers(container) {
        const swiperEls = container.querySelectorAll('.productSwiper:not(.swiper-initialized)');

        swiperEls.forEach(function(el) {
            const paginationEl = el.closest('.image')?.querySelector('.swiper-pagination');

            new Swiper(el, {
                loop: true,
                speed: 400,
                pagination: paginationEl ?
                    { el: paginationEl, clickable: true } :
                    false,
            });
        });
    }

    function init() {
        if (typeof Swiper === 'undefined') {
            console.warn('Swiper не подключён. Подключите Swiper.js перед этим скриптом.');
        }
        initTabs();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();