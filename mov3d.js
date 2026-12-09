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
            }
        });

        function init() {
            var menuItem = $(`
                <li class="menu__item selector">
                    <div class="menu__ico">
                        <svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                        </svg>
                    </div>
                    <div class="menu__text">${Lampa.Lang.translate('plugin_3d_movies_title')}</div>
                </li>
            `);

            menuItem.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: 'discover/movie',
                    title: Lampa.Lang.translate('plugin_3d_movies_title'),
                    component: 'category_full',
                    source: 'tmdb',
                    page: 1,
                    // 314698 = 3d, 278823 = 3d animation
                    // | значит ИЛИ (OR)
                    filter: {
                        'with_keywords': '314698|278823',
                        'sort_by': 'popularity.desc'
                    }
                });
            });

            $('.menu .menu__list').eq(0).append(menuItem);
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
