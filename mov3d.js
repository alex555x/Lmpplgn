(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_3d_movies_ready) return;
        window.plugin_3d_movies_ready = true;

        Lampa.Lang.add({
            plugin_3d_movies_title: {
                ru: '3D Фильмы',
                en: '3D Movies',
                uk: '3D Фільми'
            },
            plugin_3d_real_title: {
                ru: 'Real 3D',
                en: 'Real 3D',
                uk: 'Real 3D'
            },
            plugin_3d_torrents_title: {
                ru: '3D Торренты',
                en: '3D Torrents',
                uk: '3D Торенти'
            }
        });

        function addMenuItem(title, onEnter) {
            var item = $(`
                <li class="menu__item selector">
                    <div class="menu__ico">
                        <svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                        </svg>
                    </div>
                    <div class="menu__text">${title}</div>
                </li>
            `);
            item.on('hover:enter', onEnter);
            $('.menu .menu__list').eq(0).append(item);
        }

        function openTorrentsSearch(query) {
            Lampa.Activity.push({
                url: '',
                title: Lampa.Lang.translate('plugin_3d_torrents_title') + ': ' + query,
                component: 'torrents',
                search: query,
                search_one: query,
                search_two: query,
                movie: {
                    title: query,
                    original_title: query
                },
                page: 1
            });
        }

        function init() {
            // 1. Каталог TMDB по ключевому слову "3d" (без анимации)
            addMenuItem(Lampa.Lang.translate('plugin_3d_movies_title'), function () {
                Lampa.Activity.push({
                    url: 'discover/movie',
                    title: Lampa.Lang.translate('plugin_3d_movies_title'),
                    component: 'category_full',
                    source: 'tmdb',
                    page: 1,
                    filter: {
                        'with_keywords': '314698',
                        'without_genres': '16',
                        'sort_by': 'popularity.desc'
                    }
                });
            });

            // 2. Список Real 3D films
            addMenuItem(Lampa.Lang.translate('plugin_3d_real_title'), function () {
                Lampa.Activity.push({
                    url: 'list/4934',
                    title: Lampa.Lang.translate('plugin_3d_real_title'),
                    component: 'category_full',
                    source: 'tmdb',
                    page: 1
                });
            });

            // 3. Поиск торрентов 3D (JacRed / Jackett)
            addMenuItem(Lampa.Lang.translate('plugin_3d_torrents_title'), function () {
                // Популярные метки стерео-раздач
                Lampa.Select.show({
                    title: Lampa.Lang.translate('plugin_3d_torrents_title'),
                    items: [
                        { title: '3D', query: '3D' },
                        { title: '3D BluRay', query: '3D BluRay' },
                        { title: '3D HSBS / Half-SBS', query: '3D HSBS' },
                        { title: '3D HOU', query: '3D HOU' },
                        { title: '3D SBS', query: '3D SBS' },
                        { title: 'MVC 3D', query: 'MVC 3D' }
                    ],
                    onSelect: function (item) {
                        openTorrentsSearch(item.query);
                    },
                    onBack: function () {
                        Lampa.Controller.toggle('menu');
                    }
                });
            });
        }

        if (window.appready) {
            init();
        } else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') init();
            });
        }
    }

    startPlugin();
})();
