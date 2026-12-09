(function () {
    'use strict';

    function startPlugin() {
        window.plugin_3d_movies_ready = true;

        // Локализация
        Lampa.Lang.add({
            plugin_3d_movies_title: {
                ru: '3D Фильмы',
                en: '3D Movies',
                uk: '3D Фільми'
            },
            plugin_3d_movies_desc: {
                ru: 'Фильмы в 3D (стереоскопические)',
                en: 'Stereoscopic 3D movies',
                uk: 'Фільми в 3D (стереоскопічні)'
            },
            plugin_3d_movies_empty: {
                ru: 'Ничего не найдено',
                en: 'Nothing found',
                uk: 'Нічого не знайдено'
            }
        });

        // Компонент списка
        function Component(object) {
            let network = new Lampa.Reguest();
            let scroll  = new Lampa.Scroll({ mask: true, over: true });
            let items   = [];
            let html    = $('<div></div>');
            let body    = $('<div class="category-full"></div>');
            let page    = object.page || 1;
            let total_pages = 1;

            this.create = function () {
                this.activity.loader(true);

                let url = Lampa.TMDB.api('discover/movie') +
                    '&with_keywords=314698' +          // keyword "3d"
                    '&sort_by=popularity.desc' +
                    '&include_adult=false' +
                    '&page=' + page;

                network.silent(url, (json) => {
                    this.activity.loader(false);

                    if (json && json.results && json.results.length) {
                        total_pages = json.total_pages || 1;
                        this.build(json.results);
                    } else {
                        this.empty();
                    }

                    this.activity.toggle();
                }, (err) => {
                    this.activity.loader(false);
                    this.empty();
                    this.activity.toggle();
                });

                return this.render();
            };

            this.empty = function () {
                let empty = new Lampa.Empty({
                    title: Lampa.Lang.translate('plugin_3d_movies_empty')
                });
                html.append(empty.render());
            };

            this.build = function (data) {
                data.forEach(this.append.bind(this));

                scroll.append(body);
                html.append(scroll.render());

                // Пагинация
                if (page < total_pages) {
                    this.more();
                }

                Lampa.Layer.update(html);
            };

            this.append = function (element) {
                let card = Lampa.Template.get('card', {
                    title: element.title || element.name,
                    release_year: (element.release_date || element.first_air_date || '----').slice(0, 4)
                });

                card.addClass('card--category');
                card.find('.card__img').attr('data-src', Lampa.TMDB.image('t/p/w300' + element.poster_path));

                card.on('hover:focus', () => {
                    scroll.update(card, true);
                });

                card.on('hover:enter', () => {
                    Lampa.Activity.push({
                        url: '',
                        title: element.title || element.name,
                        component: 'full',
                        id: element.id,
                        method: 'movie',
                        card: element,
                        source: 'tmdb'
                    });
                });

                body.append(card);
                items.push(card);
            };

            this.more = function () {
                let more = Lampa.Template.get('more');

                more.on('hover:focus', () => {
                    scroll.update(more, true);
                });

                more.on('hover:enter', () => {
                    Lampa.Activity.push({
                        url: '',
                        title: Lampa.Lang.translate('plugin_3d_movies_title'),
                        component: 'plugin_3d_movies',
                        page: page + 1
                    });
                });

                body.append(more);
            };

            this.start = function () {
                Lampa.Controller.add('content', {
                    toggle: () => {
                        Lampa.Controller.collectionSet(scroll.render());
                        Lampa.Controller.collectionFocus(items.length ? items[0] : false, scroll.render());
                    },
                    left: () => {
                        if (Navigator.canmove('left')) Navigator.move('left');
                        else Lampa.Controller.toggle('menu');
                    },
                    right: () => Navigator.move('right'),
                    up: () => {
                        if (Navigator.canmove('up')) Navigator.move('up');
                        else Lampa.Controller.toggle('head');
                    },
                    down: () => Navigator.move('down'),
                    back: this.back
                });

                Lampa.Controller.toggle('content');
            };

            this.render = function () {
                return html;
            };

            this.back = function () {
                Lampa.Activity.backward();
            };

            this.pause = function () {};
            this.stop  = function () {};
            this.destroy = function () {
                network.clear();
                scroll.destroy();
                html.remove();
            };
        }

        // Регистрация компонента и пункта меню
        function init() {
            Lampa.Component.add('plugin_3d_movies', Component);

            // Пункт в боковом меню
            let menuItem = $(`
                <li class="menu__item selector">
                    <div class="menu__ico">
                        <svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                            <path d="M8 6h8v2H8zm0 10h8v2H8z" opacity=".4"/>
                        </svg>
                    </div>
                    <div class="menu__text">${Lampa.Lang.translate('plugin_3d_movies_title')}</div>
                </li>
            `);

            menuItem.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: Lampa.Lang.translate('plugin_3d_movies_title'),
                    component: 'plugin_3d_movies',
                    page: 1
                });
            });

            // Добавляем в основное меню
            $('.menu .menu__list').eq(0).append(menuItem);
        }

        if (window.appready) init();
        else Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') init();
        });
    }

    if (!window.plugin_3d_movies_ready) startPlugin();
})();
