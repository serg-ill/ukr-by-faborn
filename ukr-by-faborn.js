/* Faborn 0.1.0-beta.67 — GitHub Pages edition. */
(function (root, factory) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else if (!root.FabornUkr) {
        root.FabornUkr = factory(root);
        root.FabornUkr.boot();
    }
}(typeof window !== 'undefined' ? window : this, function (root) {
    'use strict';
    var VERSION = '0.1.0-beta.67';
    var metadataDenied = '';
    var NAME = 'Faborn';
    var DEFAULT_PAGES = 'https://serg-ill.github.io/ukr-by-faborn/';
    var interfaceUI = null, interfaceScript = null, lastFullEvent = null, saverUI = null, saverScript = null, hubUI = null, hubScript = null;
    var commentsUI = null, commentsScript = null;
    var commentsFeature = null, commentsFeatureOriginal;
    // Fold logo source: assets/icon.svg. Each inline instance owns its gradients.
    var ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="faborn-logo" focusable="false" aria-hidden="true"><defs><linearGradient id="faborn-fold-stem" gradientUnits="userSpaceOnUse" x1="8" y1="16" x2="27" y2="60"><stop stop-color="#12c1f5"/><stop offset="1" stop-color="#a63bfa"/></linearGradient><linearGradient id="faborn-fold-top" gradientUnits="userSpaceOnUse" x1="8" y1="18" x2="59" y2="5"><stop stop-color="#129fee"/><stop offset="1" stop-color="#41e7f7"/></linearGradient><linearGradient id="faborn-fold-middle" gradientUnits="userSpaceOnUse" x1="27" y1="38" x2="52" y2="29"><stop stop-color="#4937f0"/><stop offset="1" stop-color="#af43fb"/></linearGradient><linearGradient id="faborn-fold-crease" gradientUnits="userSpaceOnUse" x1="8" y1="16" x2="27" y2="29"><stop stop-color="#0254d5"/><stop offset="1" stop-color="#1332b8"/></linearGradient></defs><path d="M8 16 27 18V60H8Z" fill="url(#faborn-fold-stem)"/><path d="M27 29H52L43 41H27Z" fill="url(#faborn-fold-middle)"/><path d="M8 16 27 18V29Z" fill="url(#faborn-fold-crease)"/><path d="M8 16 21 5H59L50 18H27Z" fill="url(#faborn-fold-top)"/></svg>';
    var iconSerial = 0;
    function brandIcon() { return ICON.replace(/faborn-fold-/g, 'faborn-fold-'+(++iconSerial)+'-'); }
    var L, $, installed = false, currentCatalog, catalogLoadedAt = 0, requestSerial = 0, lastDiagnostic = '', returnController = 'content';
    var pendingRequest, playbackTimer, watchedPlayback, playbackContext, historyPlayback;
    var torrentRows = [], torrentFiles = [], pendingTorrent = null, torrentListRelease = '', progressPaintTimer, progressWriting = false;
    var playbackWatchSerial = 0, playerVoiceContext = null, voiceSwitch = null, voiceResume = null, kinoRecovery = null;
    var legacy4kHook = null, legacy4kReport = null;
    var betaPlayer = null, betaScript = null, betaLoadTimer = null, betaContext = null;
    var playbackQueue = null, skipUI = null, skipScript = null, lastProgressPlayback = null;
    var restartPending = null;
    var appReloadPrompt = null, appReloading = false, headerPrompt = null;
    var HEADER_ICONS = {
        reload:'<path d="M21 3v5h-5"/><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/>',
        library:'<path d="M7 3h10M5 6h14"/><rect x="3" y="9" width="18" height="12" rx="2.5"/><path d="m10 12 5 3-5 3Z" stroke-width="1.5"/>',
        continue:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z" stroke-width="1.6"/>',
        saver:'<rect x="2" y="3" width="20" height="15" rx="2.5"/><path d="M8 21h8M12 18v3M3 16l5-5 4 4 3-3 6 5"/><circle cx="16.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>'
    };
    var RESTART_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9a8 8 0 1 1 .5 7M4 4v5h5"/><path d="m10 8 6 4-6 4Z" stroke-width="1.4"/></svg>';
    var seasonMetadata = {}, seasonMetadataOrder = [];
    var directTrace = [], presentation = null;
    var capturedBase = detectBase();
    var lab4k = null, labScript = null, labLoadTimer = null, labLoadSerial = 0, labPlaybackData = null;
    var kinoSession = null, kinoSessionQueue = null, kinoSessionScript = null, kinoSessionTimer = null;

    function text(value) { return value === undefined || value === null ? '' : String(value); }
    function escapeHTML(value) {
        return text(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function normalize(value) {
        return text(value).toLowerCase().replace(/[’'`ʼ]/g, '').replace(/[^a-zа-яіїєґ0-9]+/g, ' ').replace(/^\s+|\s+$/g, '');
    }
    function own(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
    function unique(values) {
        var out = [];
        values.forEach(function (value) { if (value && out.indexOf(value) < 0) out.push(value); });
        return out;
    }
    function mediaURL(value) {
        return /^https:\/\/(?:[a-z0-9-]+\.)*(?:ashdi\.vip|hdvbua\.pro|zetvideo\.net|redcdn\.org|threnet\.xyz|tortuga\.(?:tw|wtf))\//i.test(text(value)) && !/[\s<>"\\]/.test(value);
    }
    function safeBase(value) {
        return !/[\s<>"'\\]/.test(value) && /^(https:\/\/[a-z0-9-]+\.github\.io(?:\/[^?#]*)?|http:\/\/(?:localhost|127\.0\.0\.1):\d+(?:\/[^?#]*)?)$/i.test(value);
    }
    function normalizeBase(value) {
        var base = text(value).replace(/^\s+|\s+$/g, '');
        base = fromScript(base) || base;
        if (!safeBase(base)) return '';
        return base.charAt(base.length - 1) === '/' ? base : base + '/';
    }
    function fromScript(url) {
        var clean = text(url).split(/[?#]/)[0];
        var base = /\/ukr-by-faborn\.js$/i.test(clean) ? clean.replace(/ukr-by-faborn\.js$/i, '') : '';
        return safeBase(base) ? base : '';
    }
    function detectBase() {
        var doc = root.document, base = '', scripts, i;
        if (!doc) return '';
        if (doc.currentScript) base = fromScript(doc.currentScript.src);
        if (!base) {
            scripts = doc.getElementsByTagName ? doc.getElementsByTagName('script') : [];
            for (i = scripts.length - 1; i >= 0; i--) {
                base = fromScript(scripts[i].src);
                if (base) break;
            }
        }
        return safeBase(base) ? base : '';
    }
    function storage(key, fallback) {
        try { return L.Storage.get('faborn_ukr_' + key, fallback); } catch (ignore) { return fallback; }
    }
    function save(key, value) {
        try { L.Storage.set('faborn_ukr_' + key, value); } catch (ignore) { /* A full TV storage must not block playback. */ }
    }
    function commentsMode() {
        var value = storage('comments','');
        if (['sources','native','all','off'].indexOf(value) >= 0) return value;
        // Keep an explicit source-comments opt-out when upgrading beta.32.
        return storage('source_comments','on') === 'off' ? 'native' : 'sources';
    }
    function sourceCommentsEnabled() { var mode=commentsMode();return mode === 'sources' || mode === 'all'; }
    function nativeCommentsEnabled() { var mode=commentsMode();return mode === 'native' || mode === 'all'; }
    function applyCommentsMode() {
        var features=root.lampa_settings && root.lampa_settings.disable_features;
        if (commentsFeature && (nativeCommentsEnabled() || commentsFeature !== features)) {
            // Restore only our own override, including a pre-existing native restriction.
            if (commentsFeature.discuss === true) {
                if (commentsFeatureOriginal === undefined) delete commentsFeature.discuss;
                else commentsFeature.discuss=commentsFeatureOriginal;
            }
            commentsFeature=null;
        }
        if (!nativeCommentsEnabled() && features) {
            if (!commentsFeature) { commentsFeature=features;commentsFeatureOriginal=features.discuss; }
            features.discuss=true;
        }
    }
    function filterNativeComments(event) {
        if (!event || !event.link) return;
        var main=event.link, saved=main._fabornDiscuss;
        if (event.type === 'complite' && saved) return saved.restore();
        if (event.type !== 'start' || nativeCommentsEnabled() || !event.data || !event.data.discuss || saved) return;
        // Cached/custom API results can still contain CUB comments. Omit them while the
        // native full component builds its rows; never hide live focusable rows with CSS.
        var data=event.data, value=data.discuss;
        main._fabornDiscuss={restore:function () {
            if (!own(data,'discuss')) data.discuss=value;
            delete main._fabornDiscuss;
        }};
        delete data.discuss;
        if (typeof main.use === 'function') main.use({onDestroy:main._fabornDiscuss.restore});
    }
    function commentsChanged() {
        applyCommentsMode();
        if (commentsUI) commentsUI.changed();
        else if (sourceCommentsEnabled()) loadComments();
    }
    function baseURL() {
        var base = normalizeBase(storage('pages', '')) || capturedBase;
        function scan(plugins) {
            if (!Array.isArray(plugins)) return;
            plugins.some(function (p) {
                if (!p || typeof p === 'object' && (p.status === 0 || p.status === false)) return false;
                base = fromScript(typeof p === 'string' ? p : p.url);
                return !!base;
            });
        }
        // Lampa can insert cached plugins as inline scripts. Account extensions
        // are in Plugins.loaded/awaits, but need not be in local Storage.plugins.
        if (!base && L && L.Plugins) ['loaded','awaits'].some(function (method) {
            try { if (typeof L.Plugins[method] === 'function') scan(L.Plugins[method]()); } catch (ignore) {}
            return !!base;
        });
        if (!base) { try { scan(L.Storage.get('plugins', [])); } catch (ignore) {} }
        return base || DEFAULT_PAGES;
    }
    function notify(message) { if (L && L.Noty) L.Noty.show(message); }
    function appReloadBlocked() {
        var doc = root.document;
        return !!(L.Player && L.Player.opened && L.Player.opened() || doc && doc.body && doc.body.classList && doc.body.classList.contains('player--viewing') || doc && doc.querySelector && doc.querySelector('.youtube-player'));
    }
    function reloadApp() {
        if (appReloadPrompt || appReloading) return;
        if (appReloadBlocked()) return notify('Заверши перегляд відео перед перезавантаженням Lampa.');
        if (!root.location || typeof root.location.reload !== 'function') return notify('Перезавантаження недоступне в цій збірці Lampa.');
        var previous = L.Controller.enabled().name || 'head', prompt = {};
        function dismiss() {
            if (appReloadPrompt !== prompt) return;
            appReloadPrompt = null;
            L.Select.hide();
            if (L.Activity && L.Activity.mixState) L.Activity.mixState();
            L.Controller.toggle(appReloadBlocked() ? 'player' : previous);
        }
        appReloadPrompt = prompt;
        L.Select.show({title:'Перезавантажити Lampa?',items:[
            {title:'Скасувати',selected:true},
            {title:'Перезавантажити',description:'Повторно відкрити застосунок. Налаштування, медіатека й історія залишаться.',reload:true}
        ],onBack:dismiss,onSelect:function (item) {
            // Ignore repeated OK and stale callbacks after closing the dialog.
            if (appReloadPrompt !== prompt || appReloading) return;
            dismiss();
            if (!item.reload) return;
            if (appReloadBlocked()) return notify('Заверши перегляд відео перед перезавантаженням Lampa.');
            appReloading = true;
            savePlaybackProgress(true);
            try { root.location.reload(); }
            catch (error) { appReloading = false;notify('Не вдалося перезавантажити Lampa. Спробуй ще раз.'); }
        }});
    }
    function headerHub() {
        if (appReloadBlocked()) { notify('Спочатку заверши перегляд відео.');return null; }
        if (!hubUI) { loadHub();if (!hubUI) notify('Медіатека ще завантажується. Спробуй за мить.'); }
        return hubUI;
    }
    function openLibrary() { var hub=headerHub();if (hub) hub.open('library'); }
    function openContinue() {
        if (headerPrompt) return;
        var hub=headerHub();if (!hub) return;
        if (!hub.continueItems) return notify('Перезавантаж Lampa, щоб оновити швидкі кнопки.');
        var rows=hub.continueItems();
        if (!rows.length) return notify('Немає незавершених переглядів у цьому профілі.');
        var previous=L.Controller.enabled().name || 'head', owner=hub.profile(), prompt={};headerPrompt=prompt;
        function dismiss() {
            if (headerPrompt!==prompt) return;
            headerPrompt=null;L.Select.hide();
            if (L.Activity && L.Activity.mixState) L.Activity.mixState();
            L.Controller.toggle(appReloadBlocked()?'player':previous);
        }
        L.Select.show({title:'Продовжити перегляд',items:rows.map(function(row) {
            return {title:escapeHTML(row.movie.title || row.movie.name),subtitle:(row.episode?'Сезон '+row.season+' · Серія '+row.episode:'Фільм')+' · '+clockLabel(row.progress.time)+' · '+Math.round(row.progress.percent)+'%',row:row};
        }),onBack:dismiss,onSelect:function(item) {
            if (headerPrompt!==prompt) return;
            dismiss();
            if (hub.profile()!==owner || appReloadBlocked() || !item.row) return;
            open(item.row.movie,{season:item.row.season,episode:item.row.episode});
        }});
    }
    function previewScreensaver() {
        if (appReloadBlocked()) return notify('Заверши перегляд відео, щоб відкрити заставку.');
        if (!saverUI) loadScreensaver();
        if (!saverUI) return notify('Заставка ще завантажується або недоступна в цій збірці Lampa.');
        if (saverUI.active && saverUI.active()) return;
        if (!saverUI.preview()) notify('Не вдалося відкрити заставку. Спробуй за мить.');
    }
    function mountHeaderActions() {
        if (!L.Head || !L.Head.render || !L.Head.addIcon) return;
        var head = L.Head.render();
        if (!head || !head.find) return;
        var anchor = head.find('.open--settings').first();
        [['library','Медіатека',openLibrary],['continue','Продовжити перегляд',openContinue],['saver','Заставка',previewScreensaver],['reload','Перезавантажити Lampa',reloadApp]].forEach(function(action) {
            var button=head.find('.open--faborn-'+action[0]).first();
            if (!button.length) {
                button=L.Head.addIcon('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+HEADER_ICONS[action[0]]+'</svg>',action[2]);
                button.addClass('faborn-head-action open--faborn-'+action[0]).attr({role:'button','aria-label':action[1],title:action[1]});
                if (anchor.length) anchor.after(button);
            }
            anchor=button;
        });
    }
    function promoteSettings(event) {
        if (!event || event.name !== 'main' || !event.body || !event.body.find) return;
        var row = event.body.find('.settings-folder[data-component="faborn_ukr"]').first(), first = event.body.find('.settings-folder').first();
        if (row.length && first.length && row[0] !== first[0]) first.before(row);
    }
    function rememberController() {
        try {
            var name = L.Controller.enabled().name;
            if (name && ['select','keyboard','player','player_panel','faborn_ukr_view'].indexOf(name) < 0) returnController = name;
        } catch (ignore) { returnController = 'content'; }
    }
    function restore() {
        cancelCardLab();
        stopKinoSession();
        cancelPending(); activeSession = null;
        closePresentation();
        if (L && L.Select) L.Select.hide();
        if (L && L.Controller) L.Controller.toggle(returnController);
    }
    function select(title, items, onSelect, onBack) {
        closePresentation();
        L.Select.show({
            title: title,
            items: items.map(function (item) {
                var row = {};
                Object.keys(item).forEach(function (key) { row[key] = item[key]; });
                row.title = escapeHTML(row.title);
                if (row.subtitle) row.subtitle = escapeHTML(row.subtitle);
                return row;
            }),
            onDraw: function (node,item) {
                if (item.progress && L.Timeline && L.Timeline.render) node.find('.selectbox-item__title').parent().append(L.Timeline.render(item.progress));
            },
            onSelect: function (item) { L.Select.hide(); onSelect(item); },
            onBack: function () { L.Select.hide(); (onBack || restore)(); }
        });
    }
    // Source presentation owns only its overlay and controller; progress uses Lampa's Timeline.
    function canPresent() {
        return storage('layout','panel') !== 'classic' && root.document && root.document.createElement && L.Controller && L.Controller.add && L.Controller.collectionSet && root.Navigator && root.Navigator.move;
    }
    function closePresentation() {
        if (presentation) { presentation.html.remove(); presentation = null; }
    }
    function palette(value) {
        var colors = {blue:['#91bdff','#1d304b'],amber:['#ffd078','#3b3020'],mint:['#82dfc1','#1d3835'],violet:['#c2a5ff','#302640'],aurora:['#82b4ff','#282050','#b019ed','#0962ed','#ffffff'],lagoon:['#42f5d5','#0c3944','#208aff','#00e8bf','#081626']};
        return colors[value] || colors.blue;
    }
    function putStyle(id, css) {
        var doc = root.document, node = doc.getElementById(id);
        if (!node) { node = doc.createElement('style'); node.id = id; doc.body.appendChild(node); }
        if (node.textContent !== css) node.textContent = css;
    }
    function applyAppearance() {
        if (!root.document || !root.document.createElement) return;
        // A moving focus inside a backdrop-filter surface can repaint the entire
        // header on TV compositors. Keep its glass tint, but no blur or scaling.
        putStyle('faborn-ukr-header',
            '.head .head__actions{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
            '.head .head__action{transition:none!important;-webkit-transition:none!important;animation:none!important;-webkit-animation:none!important;transform:none!important;-webkit-transform:none!important;filter:none!important}'+
            '.faborn-head-action{position:relative}.faborn-head-action>svg{display:block;width:100%;height:100%;flex-shrink:0}'+
            '.faborn-head-action:after{content:attr(aria-label);display:none;position:absolute;top:calc(100% + .7em);right:0;left:auto;transform:none;-webkit-transform:none;width:auto;height:auto;padding:.45em .8em;border:0;border-radius:.65em;background:rgba(14,23,38,.95);color:#f1f5ff;white-space:nowrap;font-size:.75em;line-height:1.3;pointer-events:none;z-index:20}'+
            '.faborn-head-action.focus:after,.faborn-head-action.hover:after{display:block}');
        putStyle('faborn-ukr-settings','.faborn-settings-category .settings-param__name{display:flex;align-items:center}.faborn-settings-category .settings-param__name>svg{width:1.3em;height:1.3em;flex-shrink:0;margin-right:.65em}.faborn-settings-category .settings-param__name:after{content:"›";margin-left:auto;font-size:1.3em;line-height:1}.faborn-settings-category .settings-param__descr{margin-left:2.5em;font-size:.78em}');
        var standard = storage('layout','panel') === 'classic';
        var colors = palette(storage('accent','blue')), accent = colors[0], tint = colors[1];
        var fill = colors[2] ? 'linear-gradient(120deg,'+colors[3]+' 0%,'+colors[2]+' 100%)' : 'none', ink = colors[4] || '#101827';
        // Keep the saved Faborn palette so switching back restores the user's choice.
        putStyle('faborn-ukr-ui',standard ? '' : '.full-start__button.view--faborn-ukr{border:0!important;outline:0!important;box-shadow:none!important}'+presentationCSS(accent,tint,fill,ink));
        var enabled = !standard && storage('theme','on') !== 'off';
        var glass = enabled && storage('theme','on') === 'ios';
        $('body').toggleClass('faborn-theme',enabled);
        $('body').toggleClass('faborn-glass',glass);
        // Removing our CSS restores the user's existing theme without changing any Lampa preference.
        putStyle('faborn-ukr-theme',enabled ? (glass ? glassCSS(accent,tint,fill,ink) : themeCSS(accent,tint,fill,ink)) : '');
        $('.view--faborn-torrent').toggleClass('hide',storage('torrent_button','on') !== 'on');
        if (interfaceUI) interfaceUI.apply();
        if (saverUI) saverUI.apply();
        if (hubUI) hubUI.apply();
        if (betaPlayer) betaPlayer.apply();
    }
    function changeTheme(value) {
        // An explicit choice of iOS must also work when the previous layout disabled all theming.
        if (value === 'ios' && storage('layout','panel') === 'classic') {
            save('layout','panel');
            if (L.Settings && L.Settings.update) L.Settings.update();
        }
        applyAppearance();
    }
    function themeCSS(accent,tint,fill,ink) {
        var base = 'body.faborn-theme', css = base+':not(.player--viewing){background:#0e131e!important;color:#f3f5fa}';
        css += base+' .menu__item,'+base+' .head__action,'+base+' .full-start__button,'+base+' .settings-folder,'+base+' .settings-param,'+base+' .selectbox-item,'+base+' .modal__button{border-radius:.75em}';
        css += base+' .settings__content,'+base+' .selectbox__content,'+base+' .modal__content,'+base+' .settings-input__content{background:#171e2c!important;color:#f3f5fa;border:1px solid #354056;box-shadow:0 1em 3em rgba(0,0,0,.42);border-radius:1.1em}';
        css += base+' .settings__content,'+base+' .selectbox__content{border-radius:1.1em 0 0 1.1em}';
        css += base+' .navigation-bar__body{background:#171e2c;border:1px solid #354056}';
        css += base+' .navigation-tabs__button.active{background:'+tint+';color:'+accent+'}';
        css += base+' .settings__layer,'+base+' .selectbox__layer{background:rgba(3,7,15,.6)}';
        css += base+' .modal{background-color:rgba(3,7,15,.72)}';
        css += base+' .settings-param,'+base+' .settings-folder,'+base+' .selectbox-item{margin-bottom:.2em}';
        css += base+' .settings-param__value,'+base+' .settings-param__descr,'+base+' .selectbox-item__subtitle{color:#b7c4d8;opacity:1}';
        css += base+' .settings-param-title > span,'+base+' .selectbox-item.selected:not(.nomark){color:'+accent+'}';
        css += base+' .menu__item.traverse{background:'+tint+';color:#f3f5fa}';
        css += base+' .menu__item.traverse .menu__ico [stroke]{stroke:#f3f5fa}';
        css += base+' .menu__item.traverse .menu__ico path[fill]{fill:#f3f5fa}';
        ['.menu__item.focus','.menu__item.hover','.head__action.focus','.full-start__button.focus','.settings-folder.focus','.settings-param.focus','.selectbox-item.focus','.modal__button.focus','.navigation-tabs__button.focus','.filter__item.focus','.simple-button.focus','.player-panel .button.focus'].forEach(function (s) {
            css += base+' '+s+'{background:'+accent+'!important;background-image:'+fill+'!important;color:'+ink+'!important;border:0!important;outline:0!important;box-shadow:none!important}';
        });
        css += base+' .menu__item.focus .menu__ico [stroke]{stroke:'+ink+'}'+base+' .menu__item.focus .menu__ico path[fill]:not([fill="none"]){fill:'+ink+'}';
        css += base+' .settings-param.focus .settings-param__value,'+base+' .settings-param.focus .settings-param__descr,'+base+' .selectbox-item.focus .selectbox-item__subtitle{color:'+ink+'}';
        css += base+' .selectbox-item.selected:not(.nomark)::after{border-color:'+accent+'}'+base+' .selectbox-item.selected.focus::after{border-color:'+ink+'}';
        css += base+' .card.focus .card__view::after,'+base+' .card-episode.focus .full-episode::after{border-color:'+accent+';box-shadow:0 0 1.1em '+tint+'}';
        css += base+' .full-start__button{border:0!important;outline:0!important;box-shadow:none!important}'+base+' .full-start__button:not(.focus){background:#222d40;color:#f3f5fa}';
        css += base+' .timeline__line,'+base+' .player-panel__position{background:'+accent+';background-image:'+fill+'}';
        return css;
    }
    function glassCSS(accent,tint,fill,ink) {
        var base = 'body.faborn-glass', css = '';
        var levels = {
            solid:{surface:1,chrome:1,button:1,legacy:1,legacyButton:1,veil:.48},
            low:{surface:.9,chrome:.88,button:.7,legacy:1,legacyButton:.96,veil:.4},
            standard:{surface:.74,chrome:.72,button:.46,legacy:1,legacyButton:.9,veil:.32},
            high:{surface:.54,chrome:.52,button:.3,legacy:.9,legacyButton:.8,veil:.24},
            max:{surface:.34,chrome:.32,button:.18,legacy:.78,legacyButton:.68,veil:.16}
        };
        var glass = levels[storage('glass_transparency','standard')] || levels.standard;
        var playerGlass = {solid:1,low:.9,standard:.8,high:.68,max:.56}[storage('player_transparency','standard')];
        if (playerGlass === undefined) playerGlass = .8;
        var edge = 'inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.06),0 1.2em 3em rgba(0,0,0,.32)';
        var sheen = 'linear-gradient(145deg,rgba(255,255,255,.15),rgba(255,255,255,.025) 45%,rgba(255,255,255,.07))';
        var surfaces = '.settings__content,.selectbox__content,.modal__content,.settings-input__content,.fbr-window';
        var chrome = '.head__actions,.navigation-bar__body,.menu,.noty';
        var buttons = '.head__action,.menu__item,.full-start__button,.settings-folder,.settings-param,.selectbox-item,.modal__button,.navigation-tabs__button,.filter__item,.simple-button,.player-panel .button,.search-source,.hg-button,.fbr-btn';
        var focus = '.head__action.focus,.head__action.hover,.menu__item.focus,.menu__item.hover,.full-start__button.focus,.settings-folder.focus,.settings-param.focus,.selectbox-item.focus,.modal__button.focus,.navigation-tabs__button.focus,.filter__item.focus,.simple-button.focus,.player-panel .button.focus,.search-source.focus,.hg-button.focus,.hg-button.hg-selectedButton,.fbr-btn.focus';
        function rule(selectors,style) {
            css += selectors.split(',').map(function (s) { return base+' '+s; }).join(',')+'{'+style+'}';
        }
        // No filter or compositing layer on body, the player root, or the native Tizen video plane.
        css += base+':not(.player--viewing){background:#101522!important;color:#f7f8fc}';
        rule(surfaces,'background-color:rgba(36,43,56,'+glass.legacy+')!important;background-image:'+sheen+'!important;color:#f7f8fc;border:0;border-radius:1.65em;box-shadow:'+edge);
        rule('.settings__content,.selectbox__content','border-radius:1.65em 0 0 1.65em');
        rule(chrome,'background-color:rgba(38,46,59,'+glass.legacy+');background-image:'+sheen+';color:#f7f8fc;box-shadow:'+edge);
        rule('.head__actions','border-radius:3em;padding:.22em .4em');
        rule('.head__action','border-radius:50%;margin-left:.4em');
        rule('.head__action:first-child','margin-left:0');
        rule('.head__time','padding-left:.6em');
        rule('.menu','border-radius:0 1.6em 1.6em 0;padding:.5em 0');
        rule('.menu__list','padding:0 .55em');
        rule('.menu__item','border-radius:1em;padding:.9em 1.1em');
        rule('.menu__item.traverse','background:rgba(255,255,255,.12);color:#fff');
        rule('.menu__item.traverse .menu__ico [stroke]','stroke:#fff');
        rule('.menu__item.traverse .menu__ico [fill]:not([fill="none"])','fill:#fff');
        rule('.navigation-bar__body','border:0;border-radius:1.65em');
        rule('.navigation-tabs','padding:.3em;border-radius:2em;background:rgba(255,255,255,.06)');
        rule('.navigation-tabs__button,.filter__item,.simple-button,.modal__button,.search-source','border-radius:2em');
        rule('.navigation-tabs__button.active,.search-source.active','background:rgba(255,255,255,.16);color:#fff');
        rule('.settings__layer,.selectbox__layer','background:rgba(4,8,16,'+glass.veil+')');
        rule('.modal','background-color:rgba(4,8,16,'+(glass.veil+.08).toFixed(2)+')');
        rule('.settings__title,.selectbox__title,.modal__title','font-weight:600;letter-spacing:-.025em');
        rule('.settings-folder,.settings-param,.selectbox-item','border-radius:1.05em;margin:0 .65em .25em;padding:1em 1.2em');
        rule('.settings-param__value,.settings-param__descr,.selectbox-item__subtitle','color:#c9d3e3;opacity:1');
        rule('.settings-param-title > span,.selectbox-item.selected:not(.nomark)','color:'+accent);
        rule('.selectbox-item.selected:not(.nomark)::after','border-color:'+accent);
        rule('.full-start__button,.modal__button,.simple-button,.filter__item','background-color:rgba(255,255,255,.12);background-image:'+sheen+';color:#f7f8fc;border:0!important;outline:0!important;box-shadow:none!important');
        rule('.full-start__button','border-radius:2em;background-color:rgba(35,44,58,'+glass.legacyButton+')');
        rule('.card__img,.card__view,.full-episode','border-radius:1.1em');
        rule('.card.focus .card__view::after,.card-episode.focus .full-episode::after','border-color:#e7f2ff;border-radius:1.35em;box-shadow:0 0 1.5em '+tint);
        rule('.timeline__line,.player-panel__position,.fbr-progress-track i','background:'+accent+';background-image:'+fill);
        // Only the control surfaces are translucent. Do not composite/blur the
        // native AVPlay video plane; its hardware layer is separate on Tizen.
        rule('.player-panel','left:3vw;right:3vw;bottom:1.35em');
        rule('.player-panel__body,.player-info__body','background-color:rgba(10,18,30,'+playerGlass+');background-image:linear-gradient(125deg,rgba(165,206,255,.08),rgba(255,255,255,.01) 55%);border:1px solid rgba(210,229,255,.18);border-radius:1.45em;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 .65em 2em rgba(0,0,0,.26);color:#f5f8ff');
        rule('.player-panel__body','padding:1.05em 1.3em 1.1em');
        rule('.player-panel__apex','transform:none;-webkit-transform:none;margin:0 0 .8em');
        rule('.player-panel__apex:empty','display:none');
        rule('.player-panel__filename','font-size:1.2em;line-height:1.4;margin-bottom:.55em');
        rule('.player-panel__line-one','font-size:.88em;line-height:1.4;margin-bottom:.7em;font-variant-numeric:tabular-nums;color:#d8e3f2');
        rule('.player-panel__timeline','height:.34em;margin-bottom:.85em;background:rgba(205,222,245,.2)');
        rule('.player-panel__timeline.focus','box-shadow:0 0 0 .15em rgba(235,245,255,.8)');
        rule('.player-panel__position','box-shadow:0 0 .75em '+tint);
        rule('.player-panel__peding','background:rgba(213,228,250,.3)');
        rule('.player-panel__time','background:#182b43;border:1px solid rgba(210,229,255,.25);border-radius:.65em;color:#fff;font-variant-numeric:tabular-nums');
        rule('.player-panel__box-buttons','background:none;border-radius:0');
        rule('.player-panel .button','width:2.8em;height:2.8em;padding:.75em;margin:0 .13em;border:1px solid rgba(218,233,255,.12);border-radius:.95em;background:rgba(202,221,255,.09);color:#f5f8ff;box-sizing:border-box');
        rule('.player-panel__playpause','font-size:1.22em;border-radius:.95em!important');
        rule('.player-panel__playpause:not(.focus)','background:rgba(225,237,255,.17)');
        rule('.player-panel__quality','border-radius:.85em!important;font-weight:600;letter-spacing:.025em');
        rule('.player-panel .button .tooltip','font-size:.88em;padding:.3em .55em;color:#e5edfb;text-shadow:0 1px 3px #000');
        rule('.player-panel__next-episode-name','font-size:.9em;min-width:0');
        rule('.player-panel .player-next__title','font-size:.82em;color:#aebfd7;margin-bottom:.25em');
        rule('.player-panel .player-next__episode-title','font-size:1.2em;line-height:1.3;margin:0');
        rule('.player-panel .player-next__thumbnail','width:6em;border-radius:.65em;overflow:hidden');
        rule('.player-info','left:3vw;right:3vw;top:1.35em');
        rule('.player-info__body','padding:1.05em 1.3em');
        rule('.player-info__title','font-size:1.65em;line-height:1.25;letter-spacing:-.02em;width:calc(100% - 8em)');
        rule('.player-info__name','font-size:1.05em;margin-top:.2em');
        rule('.player-info__name:empty','display:none');
        rule('.player-info__values','margin-top:.6em;line-height:1.55;color:#c8d7ea');
        rule('.player-info__values>div span','font-size:1em');
        rule('.player-info__values .value--size span','padding:.23em .55em;border-radius:.5em;background:rgba(121,176,243,.19);color:#d4eaff');
        rule('.player-info__values .value--name','min-width:0;max-width:72%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap');
        rule('.player-info__time','top:1.05em;right:1.3em;font-variant-numeric:tabular-nums');
        rule('.player-info__time span','font-size:1.25em;font-weight:600');
        rule('.player-info__time-end','top:2.85em;right:1.3em;color:#bbcde4');
        rule('.player-info__time-end span','font-size:.85em');
        rule('.player-footer','left:3vw;right:3vw;bottom:1.35em;border-radius:1.45em;background:rgba(10,18,30,'+Math.max(playerGlass,.8)+');border:1px solid rgba(210,229,255,.18)');
        css += '@media(max-width:600px){';
        rule('.player-panel,.player-info,.player-footer','left:1vw;right:1vw');
        rule('.player-panel__body','padding:.8em');
        rule('.player-info__title','font-size:1.3em');
        css += '}';
        rule('.noty','left:12%;right:12%;bottom:1em;border-radius:1.4em');
        rule('.noty:not(.noty--visible)','visibility:hidden');
        rule('.simple-keyboard.hg-theme-default','background:transparent');
        rule('.simple-keyboard .hg-button','display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;padding:.18em .25em;min-height:1.6em;line-height:1;border:0;border-radius:.65em;background:rgba(255,255,255,.12);color:#fff;box-shadow:none');
        rule('.simple-keyboard .hg-standardBtn>span','display:block;line-height:1;text-align:center;position:relative;top:-.04em');
        rule('.settings-input__input,.simple-keyboard-input','background:rgba(0,0,0,.18);border:0;border-radius:.8em;color:#fff');
        rule('.fbr-overlay','background:rgba(4,8,16,'+glass.veil+')');
        rule('.fbr-window','border-radius:1.8em');
        rule('.fbr-header','border:0;box-shadow:0 1px 0 rgba(255,255,255,.09)');
        rule('.fbr-header:before','display:none');
        rule('.fbr-brand','letter-spacing:-.02em');
        rule('.fbr-brand small','color:#cad5e7;letter-spacing:.1em');
        rule('.fbr-close','border-radius:50%;background:rgba(255,255,255,.1)');
        rule('.fbr-title','letter-spacing:-.035em;line-height:1.15');
        rule('.fbr-label','font-size:.74em;letter-spacing:.07em;color:#d7dfed');
        rule('.fbr-meta,.fbr-small,.fbr-hint,.fbr-overview,.fbr-episode-overview,.fbr-progress','color:#c8d3e5');
        rule('.fbr-btn','border:0;border-radius:1.05em;background:rgba(255,255,255,.09);background-image:'+sheen+';color:#f7f8fc');
        rule('.fbr-control,.fbr-source','border-radius:2em');
        rule('.fbr-control','padding:.6em 1em');
        rule('.fbr-btn.chosen','background:'+tint+';background-image:'+sheen+';color:'+accent);
        rule('.fbr-btn.fbr-control.chosen,.fbr-play','background:'+accent+';background-image:'+fill+';color:'+ink);
        rule('.fbr-voice-main','padding:.95em 1.1em');
        rule('.fbr-voice','margin:.75em 0');
        rule('.fbr-footer','border:0;background:rgba(12,18,29,.2);box-shadow:0 -1px 0 rgba(255,255,255,.09)');
        rule('.fbr-play','border-radius:2em;padding:.9em 1.2em');
        rule('.fbr-refresh','background:transparent;color:#cad5e7');
        rule('.fbr-cinema .fbr-story','background:rgba(8,15,28,.28)');
        rule('.fbr-art','opacity:.7');
        rule('.fbr-story:after','background:linear-gradient(180deg,rgba(16,22,35,.03),rgba(16,22,35,.88) 88%)');
        rule('.fbr-progress-track','background:rgba(255,255,255,.13)');
        rule('.fbr-loading i','background:rgba(255,255,255,.13)');
        // White glass marks remote focus; the saved accent marks selection, so they remain distinct.
        if (glass.surface < .6) rule(surfaces+','+chrome,'text-shadow:0 1px 3px rgba(0,0,0,.75)');
        rule(focus,'background:#eff6ff!important;background-image:linear-gradient(145deg,#ffffff,#d3e6fc)!important;color:#132236!important;border:0!important;outline:0!important;box-shadow:0 .35em 1em rgba(0,0,0,.2)!important;text-shadow:none');
        rule('.fbr-btn.focus','filter:none;transform:none');
        rule('.settings-param.focus .settings-param__value,.settings-param.focus .settings-param__descr,.selectbox-item.focus .selectbox-item__subtitle,.fbr-btn.focus .fbr-small,.fbr-btn.focus .fbr-language,.fbr-episode.focus .fbr-episode-overview,.fbr-episode.focus .fbr-episode-status','color:#243d59');
        rule('.selectbox-item.selected.focus::after','border-color:#243d59');
        rule('.menu__item.focus .menu__ico [stroke],.menu__item.hover .menu__ico [stroke]','stroke:#132236');
        rule('.menu__item.focus .menu__ico [fill]:not([fill="none"]),.menu__item.hover .menu__ico [fill]:not([fill="none"])','fill:#132236');
        // Without blur, retain denser glass for readability. Only backgrounds change, never container opacity.
        css += '@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){';
        rule(surfaces,'background-color:rgba(29,38,54,'+glass.surface+')!important;-webkit-backdrop-filter:blur(28px) saturate(155%);backdrop-filter:blur(28px) saturate(155%)');
        rule(chrome,'background-color:rgba(29,38,54,'+glass.chrome+');-webkit-backdrop-filter:blur(20px) saturate(145%);backdrop-filter:blur(20px) saturate(145%)');
        rule('.full-start__button','background-color:rgba(29,38,54,'+glass.button+');-webkit-backdrop-filter:blur(14px) saturate(130%);backdrop-filter:blur(14px) saturate(130%)');
        css += '}@media(prefers-reduced-motion:no-preference){';
        rule(buttons,'transition:background-color .16s,color .16s,box-shadow .16s');
        rule('.fbr-btn,.selectbox-item','transition:none');
        css += '}';
        // TV compositors corrupt blurred keyboard backgrounds when key focus moves.
        // Keep the glass tint, but use a single static surface and instant keys.
        rule('.settings-input__content','background-color:rgba(36,43,56,'+glass.legacy+')!important');
        rule('.settings-input__content,.settings-input__input,.simple-keyboard,.simple-keyboard .hg-button,.search__keypad,.search-box__keypad','-webkit-backdrop-filter:none!important;backdrop-filter:none!important;filter:none!important;transition:none!important;animation:none!important;transform:none!important');
        rule('.simple-keyboard .hg-button','box-shadow:none!important');
        // A static settings surface avoids repainting the background on every
        // remote focus change. Keep transparency, without live backdrop blur.
        rule('.settings__content','background-color:rgba(29,38,54,'+Math.max(.78,glass.surface)+')!important');
        rule('.settings__content,.settings__body,.settings-param,.settings-folder','-webkit-backdrop-filter:none!important;backdrop-filter:none!important;filter:none!important;transition:none!important;animation:none!important');
        rule('.settings-param.focus,.settings-folder.focus','box-shadow:none!important');
        return css;
    }
    function presentationCSS(accent,tint,fill,ink) {
        return '.fbr-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:54;background:rgba(3,7,15,.72);color:#f4f6fb;font-size:1em;line-height:1.4;text-align:left}' +
        '.fbr-overlay *{box-sizing:border-box}.fbr-window{position:absolute;top:3vh;bottom:3vh;right:3vw;width:43vw;min-width:25em;background:#141c2a;border:1px solid #354158;border-radius:1.35em;box-shadow:0 1.5em 4em rgba(0,0,0,.5);display:flex;flex-direction:column;overflow:hidden}' +
        '.fbr-header{position:relative;display:flex;align-items:center;justify-content:space-between;min-width:0;padding:.7em 1.45em;border-bottom:1px solid #303b50;flex-shrink:0}.fbr-brand{display:flex;align-items:center;min-width:0;font-size:1.05em;font-weight:700;letter-spacing:.015em}.fbr-brand>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fbr-brand svg{width:1.8em;height:1.8em;margin-right:.65em;flex-shrink:0}.fbr-brand small{font-size:.67em;color:#adbad1;font-weight:400;display:block;letter-spacing:.1em;text-transform:uppercase}' +
        '.fbr-close{width:2.3em;height:2.3em;margin-left:1em;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:1.15em}.fbr-layout{display:flex;flex:1;min-height:0}.fbr-story{display:none}.fbr-content{flex:1;min-width:0;overflow-y:auto;padding:1.45em;scrollbar-width:thin;scrollbar-color:#50617c transparent}.fbr-content::-webkit-scrollbar{width:.3em}.fbr-content::-webkit-scrollbar-thumb{background:#50617c;border-radius:1em}' +
        '.fbr-language{display:inline-flex;align-items:center;margin-right:.5em;font-size:.74em;font-weight:700;white-space:nowrap}.fbr-language svg{width:1.35em;height:1.35em;margin-right:.25em;flex-shrink:0}.fbr-language-uk{color:#82dfc1}.fbr-language-en{color:#91bdff}.fbr-language-original{color:#c3cbd8}.fbr-btn.focus .fbr-language{color:inherit}.fbr-header:before{content:"";position:absolute;top:0;left:1.35em;right:1.35em;height:2px;border-radius:0 0 2px 2px;background:'+accent+';background-image:'+fill+';pointer-events:none}.fbr-btn.fbr-control.chosen{background:'+accent+';background-image:'+fill+';color:'+ink+'}' +
        '.fbr-title{font-size:1.85em;font-weight:700;line-height:1.1;margin:0 0 .35em;word-wrap:break-word}.fbr-meta{color:#adbad1;font-size:.86em;margin-bottom:1.35em}.fbr-label{color:#b7c4d8;font-size:.72em;letter-spacing:.12em;text-transform:uppercase;margin:1.4em 0 .7em}.fbr-controls{display:flex;flex-wrap:wrap;margin:-.22em}.fbr-control{padding:.55em .85em;margin:.22em;min-width:3.8em;text-align:center}' +
        '.fbr-language-controls{flex-wrap:nowrap}.fbr-language-controls .fbr-control{flex:1;min-width:0;padding:.6em .4em;font-size:.82em;white-space:nowrap}.fbr-voice-name{flex:1}.fbr-stream-quality{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;white-space:nowrap;margin-left:.7em;padding:.25em .5em;border-radius:.45em;font-size:.7em;font-weight:700;background:#19364c;color:#a3d9ff}.fbr-stream-uhd{background:#123f39;color:#95f0d1}.fbr-btn.focus .fbr-stream-quality{background:rgba(0,0,0,.14);color:inherit}.fbr-source .fbr-stream-quality{font-size:.86em}.fbr-panel .fbr-content{padding:.95em 1.45em}.fbr-panel .fbr-meta{margin-bottom:.55em}.fbr-panel .fbr-label{margin:.9em 0 .5em}.fbr-panel .fbr-voice{margin:.5em 0}.fbr-panel .fbr-voice-main{padding:.6em .85em!important}.fbr-panel .fbr-source{padding:.35em .65em!important}.fbr-panel .fbr-refresh{margin-top:.3em!important;padding:.35em .7em!important}' +
        '.fbr-btn{background:#222e42;border:0;color:#f4f6fb;border-radius:.65em;cursor:pointer;position:relative;transform:none!important;filter:none!important;transition:none!important}.fbr-btn.chosen{background:'+tint+';color:'+accent+'}.fbr-btn.focus{background:'+accent+'!important;background-image:'+fill+'!important;color:'+ink+'!important;box-shadow:none;z-index:1}.fbr-btn.focus .fbr-small{color:'+ink+'}.fbr-btn:focus{outline:none}' +
        '.fbr-voice{margin:.65em 0}.fbr-voice-main{padding:.8em 1em;display:flex;align-items:center;justify-content:space-between}.fbr-voice-name{font-size:1.02em;font-weight:600;word-wrap:break-word;min-width:0}.fbr-small{display:block;color:#b0bdd2;font-size:.76em;margin-top:.2em;font-weight:400}.fbr-mark{margin-left:.7em;font-size:1.2em;flex-shrink:0}.fbr-sources{display:flex;flex-wrap:wrap;padding:.45em .3em 0;margin:0 -.25em}.fbr-source{font-size:.8em;padding:.65em .85em;margin:.25em}' +
        '.fbr-footer{padding:1.1em 1.45em;border-top:1px solid #303b50;flex-shrink:0}.fbr-play{padding:.85em 1em;background:'+accent+';background-image:'+fill+';color:'+ink+';text-align:center;font-size:1.05em;font-weight:700}.fbr-play-actions{display:flex;align-items:stretch}.fbr-play-actions .fbr-play{flex:1}.fbr-restart{display:flex;align-items:center;justify-content:center;margin-left:.65em;padding:.7em .8em;font-size:.86em;white-space:nowrap}.fbr-restart svg{width:1.25em;height:1.25em;margin-right:.4em}.fbr-hint{color:#adbad1;font-size:.72em;margin-top:.8em;text-align:center}.fbr-refresh{font-size:.8em;text-align:center;padding:.65em .8em;margin-top:1.5em;background:transparent}' +
        '.fbr-last{padding:.6em .85em;margin-top:.8em;font-size:.85em}.fbr-episode{display:flex;overflow:hidden;margin:.8em 0;min-height:6.5em}.fbr-episode-image{width:34%;flex-shrink:0;position:relative;background:#30425e;display:flex;align-items:center;justify-content:center;min-height:6.5em}.fbr-episode-image b{font-size:1.4em}.fbr-episode-image img{position:absolute;width:100%;height:100%;object-fit:cover;left:0;top:0}.fbr-episode-body{padding:.7em .9em;min-width:0;flex:1}.fbr-episode-body strong{font-size:1em;display:block}.fbr-episode-status{display:block;font-size:.75em;margin:.4em 0;color:'+accent+'}.fbr-episode.focus .fbr-episode-status{color:inherit}.fbr-episode .fbr-progress-track{display:block;margin:.4em 0}.fbr-episode-overview{display:block;color:#b0bdd2;font-size:.72em;max-height:2.8em;overflow:hidden}.fbr-episode.focus .fbr-episode-overview{display:block;color:inherit}.fbr-episodes .fbr-content{padding-top:.8em}.fbr-episodes.fbr-cinema .fbr-window{left:18vw;right:18vw}.fbr-episodes.fbr-cinema .fbr-footer{padding:1em 2em}.fbr-episodes.fbr-cinema .fbr-episode-image{width:30%}' +
        '.fbr-progress{margin:.9em 0;color:#b7c4d8;font-size:.76em}.fbr-progress-track{height:.28em;background:#354158;border-radius:1em;margin:.65em 0;overflow:hidden}.fbr-progress-track i{display:block;height:100%;background:'+accent+';background-image:'+fill+'}.fbr-empty{padding:2em .5em;color:#b7c4d8}.fbr-empty strong{display:block;color:#f3f5fa;font-size:1.2em;margin-bottom:.6em}.fbr-loading{padding:2em 0}.fbr-loading i{display:block;height:.55em;margin:.85em 0;background:#29374e;border-radius:1em;width:82%}.fbr-loading i:nth-child(2){width:64%}.fbr-loading i:nth-child(3){width:72%}' +
        '.fbr-cinema .fbr-window{left:5vw;right:5vw;top:5vh;bottom:5vh;width:auto;min-width:0}.fbr-cinema .fbr-story{display:flex;flex-direction:column;justify-content:flex-end;width:43%;flex-shrink:0;padding:2.2em;background:#1b2a40;position:relative;overflow:hidden}.fbr-art{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;object-fit:cover;opacity:.36}.fbr-story:after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,rgba(14,22,36,.05),#111b2c 88%)}.fbr-story-info{position:relative;z-index:1}.fbr-story .fbr-title{font-size:2.7em}.fbr-overview{color:#b7c4d8;font-size:.9em;line-height:1.65;max-height:8.2em;overflow:hidden}.fbr-cinema .fbr-content{padding:1.8em 2em}.fbr-cinema .fbr-mini-title{display:none}.fbr-cinema .fbr-footer{padding:1em 2em 1em 46%}.fbr-cinema .fbr-controls{margin-bottom:.4em}' +
        '@media(max-width:800px){.fbr-window{width:57vw;min-width:23em}.fbr-cinema .fbr-story{width:38%;padding:1.4em}.fbr-cinema .fbr-story .fbr-title{font-size:2em}.fbr-cinema .fbr-content{padding:1.3em}.fbr-cinema .fbr-footer{padding-left:41%}}' +
        '@media(max-width:560px){.fbr-overlay{font-size:16px}.fbr-window,.fbr-cinema .fbr-window{left:3vw;right:3vw;top:2vh;bottom:2vh;width:auto;min-width:0}.fbr-cinema .fbr-story{display:none}.fbr-cinema .fbr-mini-title{display:block}.fbr-cinema .fbr-footer{padding:1em 1.45em}.fbr-content,.fbr-cinema .fbr-content{padding:1.1em}.fbr-title{font-size:1.5em}}';
    }
    function buttonHTML(key,label,extra,chosen) {
        return '<div role="button" tabindex="0" class="selector fbr-btn '+(extra || '')+(chosen ? ' chosen' : '')+'" data-fbr="'+escapeHTML(key)+'"'+(key === 'close' ? ' aria-label="Закрити"' : '')+(chosen ? ' aria-pressed="true"' : '')+'>'+label+'</div>';
    }
    function posterURL(movie) {
        var path = movie.backdrop_path || movie.poster_path;
        return /^\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(text(path)) ? 'https://image.tmdb.org/t/p/w780'+path : '';
    }
    function clockLabel(seconds) {
        var n = Math.max(0,Math.floor(+seconds || 0)), h = Math.floor(n/3600), m = Math.floor(n/60)%60, s = n%60;
        return (h ? h+':'+(m < 10 ? '0' : '') : '')+m+':'+(s < 10 ? '0' : '')+s;
    }
    function progressFor(session) {
        try { return episodeTimeline(session.title,{season:session.season,episode:session.episode}); }
        catch (ignore) { return {}; }
    }
    function progressLabel(progress) {
        if (+progress.percent >= 90) return 'Переглянуто';
        if (+progress.time > 0) return clockLabel(progress.time)+(progress.duration ? ' / '+clockLabel(progress.duration) : '');
        return 'Ще не дивилися';
    }
    function androidApp() { return !!(L && L.Platform && L.Platform.is && L.Platform.is('android')); }
    function lgApp() {
        if (L && L.Platform && L.Platform.is && L.Platform.is('webos')) return true;
        return !!(root.webOS && root.webOS.platform && root.webOS.platform.tv ||
            /\bweb[0o]s(?:\.tv|[\s/;])/i.test(text(root.navigator && root.navigator.userAgent)));
    }
    function lgSystemAvailable() {
        return !!(L.Platform && L.Platform.is && L.Platform.is('webos') &&
            root.webOS && root.webOS.service && typeof root.webOS.service.request==='function');
    }
    function lgPlayer() {
        var choice=storage('lg_player','lampa');
        if (choice==='lampa') choice=L.Storage.field && L.Storage.field('player');
        return choice==='webos' && lgSystemAvailable() ? 'webos' : 'inner';
    }
    function samsungApp() { return !!(L && L.Platform && L.Platform.is && L.Platform.is('tizen') || /\bTizen[\s\/]/i.test(text(root.navigator && root.navigator.userAgent))); }
    function androidNetwork() { return androidApp() && L.Android && typeof L.Android.httpReq === 'function' && root.AndroidJS && typeof root.AndroidJS.httpReq === 'function'; }
    function customPlayerSelected() {
        if (androidApp() || lgApp()) return false;
        var selected=storage('player','auto');
        return selected==='beta' || selected==='auto';
    }
    function canResume(progress) {
        return +progress.time > 10 && +progress.percent > 0 && +progress.percent < 90 && (customPlayerSelected() || L.Storage.field && L.Storage.field('player_timecode') === 'continue');
    }
    function lastPosition(session) {
        var last = storage('position_'+session.title.id,{});
        return last && last.updated && +last.season > 0 && +last.episode > 0 ? last : null;
    }
    function returnToLast(session) {
        session.headerResume=null;
        var last = lastPosition(session);
        if (!last) return renderSources(session);
        session.season = +last.season; session.episode = +last.episode; session.uiFocus = 'episode';
        prepareSelection(session);
    }
    function showPresentation(session,view,busy) {
        if (activeSession !== session) return;
        session.screen = busy ? 'loading' : 'sources';
        L.Select.hide();
        var cinema = storage('layout','panel') === 'cinema', title = session.title;
        var selected = view && (view.groups.filter(function (g) { return g.key === session.focusVoice; })[0] || view.groups[0]);
        var actions = {}, progress = progressFor(session), content = '', meta = (title.year ? title.year+' · ' : '')+(title.type === 'tv' ? 'Серіал' : 'Фільм');
        var heading = '<h2 class="fbr-title">'+escapeHTML(title.title)+'</h2><div class="fbr-meta">'+escapeHTML(meta)+'</div>';
        function btn(key,label,extra,chosen,handler) { actions[key] = handler; return buttonHTML(key,label,extra,chosen); }
        var close = btn('close','&#215;','fbr-close',false,restore);
        var track = +progress.percent > 0 ? '<div class="fbr-progress">Збережено '+clockLabel(progress.time)+'<div class="fbr-progress-track"><i style="width:'+Math.max(0,Math.min(100,+progress.percent || 0))+'%"></i></div></div>' : '';
        content += '<div class="fbr-mini-title">'+heading+track+'</div>';
        if (busy) content += '<div class="fbr-loading"><strong>'+escapeHTML(busy.charAt(0).toUpperCase()+busy.slice(1))+'…</strong><i></i><i></i><i></i><div class="fbr-small">UAKino · UASerials · UAFix · KinoBase</div></div>';
        else {
            if (session.searching) content += '<div class="fbr-small">Ще перевіряємо джерела — нові якості з’являться автоматично.</div>';
            if (title.type === 'tv') {
                content += '<div class="fbr-controls">'+btn('season','Сезон '+session.season,'fbr-control',false,function () { session.uiFocus = 'season'; chooseSeason(session); })+btn('episode','Серія '+session.episode,'fbr-control',false,function () { session.uiFocus = 'episode'; chooseEpisode(session,true); })+'</div>';
                var last = lastPosition(session);
                if (last) content += btn('last','Ви дивилися S'+last.season+'E'+last.episode+'<span class="fbr-small">'+escapeHTML(progressLabel(last))+'</span>','fbr-last',false,function () { returnToLast(session); });
            }
            content += '<div class="fbr-label">Мова озвучення</div><div class="fbr-controls fbr-language-controls">';
            Object.keys(SOURCE_LANGUAGES).forEach(function (language) { content += btn('lang-'+language,escapeHTML(SOURCE_LANGUAGES[language]),'fbr-control',view.language === language,function () { changeSourceLanguage(session,language); }); });
            content += '</div>';
            if (view.qualities.length) {
                content += '<div class="fbr-label">Якість</div><div class="fbr-controls">';
                ['best'].concat(view.qualities).forEach(function (q) { content += btn('q-'+q,escapeHTML(qualityLabel(q)),'fbr-control',q === view.quality,function () { session.uiFocus = 'q-'+q; session.qualityPreference = q; save('quality',q); renderSources(session); }); });
                content += '</div>';
            }
            content += '<div class="fbr-label">Озвучення'+(view.groups.length ? ' · '+view.groups.length : '')+'</div>';
            view.groups.forEach(function (g) {
                var names = unique(g.entries.map(function (entry) { return sourceName(entry.release.source); })).join(' · '), expanded = selected === g, voiceKey = 'voice-'+g.key;
                content += '<div class="fbr-voice">'+btn(voiceKey,'<span class="fbr-voice-name">'+languageBadge(g.language)+escapeHTML(g.voice)+'<span class="fbr-small">'+escapeHTML(names)+'</span></span>'+qualityBadge(g.quality)+'<span class="fbr-mark">'+(g.entries.length === 1 ? '&#9654;' : expanded ? '&#8722;' : '+')+'</span>','fbr-voice-main',expanded,function () {
                    session.focusVoice = g.key; session.uiFocus = voiceKey;
                    if (g.entries.length === 1) selectStream(session,g.entries[0]);
                    else { session.uiFocus = 'source-'+g.key+'-'+g.entries[0].release.id; renderSources(session); }
                });
                if (expanded && g.entries.length > 1) {
                    var totals = {}, seen = {};
                    g.entries.forEach(function (e) { totals[e.release.source] = (totals[e.release.source] || 0)+1; });
                    content += '<div class="fbr-sources">';
                    g.entries.forEach(function (entry) {
                        var id = entry.release.source; seen[id] = (seen[id] || 0)+1;
                        content += btn('source-'+g.key+'-'+entry.release.id,'&#9654; '+escapeHTML(sourceName(id)+(totals[id] > 1 ? ' · '+seen[id] : ''))+' '+qualityBadge(entry.value),'fbr-source',false,function () { session.focusVoice = g.key; selectStream(session,entry); });
                    });
                    content += '</div>';
                }
                content += '</div>';
            });
            if (!selected) {
                content += '<div class="fbr-empty"><strong>'+escapeHTML(emptySourceTitle(view,session))+'</strong>'+(session.searching || session.labPending ? 'Джерела ще відповідають…' : sourceRequestFailed(session) ? 'Причини недоступності вказані нижче. Можна повторити пошук.' : missingLanguage(view) ? 'Спробуй іншу мову або повтори пошук.' : 'Спробуй іншу серію або повтори пошук.')+'</div>';
                if (missingLanguage(view)) content += btn('all-languages','Показати всі мови','fbr-last',false,function () { changeSourceLanguage(session,'all'); });
            }
            if (session.status.uakinogo && view.sources.indexOf('uakinogo') < 0) content += btn('labstatus','UAKinogo · бета<span class="fbr-small">'+escapeHTML(session.status.uakinogo)+'</span>','fbr-last',false,function () { cardLabDetails(session); });
            var issue = kinoIssue(session,view);
            if (issue) content += btn('kinostatus',escapeHTML(issue.title)+'<span class="fbr-small">'+escapeHTML(issue.message)+'</span>','fbr-last',false,function () { kinoDetails(session); });
            sourceIssues(session,view).forEach(function (item) {
                content += btn('status-'+item.id,escapeHTML(item.title)+'<span class="fbr-small">'+escapeHTML(item.message)+'</span>','fbr-last',false,function () { sourceDetails(session,item.id); });
            });
            content += btn('refresh','Оновити джерела','fbr-refresh',false,function () { retryDiscovery(session.movie); });
        }
        var play = '', resume = canResume(progress);
        if (!busy && selected) play = btn('play','&#9654; '+(resume ? 'Продовжити з '+clockLabel(progress.time) : 'Дивитися')+' · '+qualityLabel(selected.entries[0].value),'fbr-play',false,function () { session.focusVoice = selected.key; selectStream(session,selected.entries[0]); });
        if (!busy && selected && (+progress.time > 0 || +progress.percent > 0)) play = '<div class="fbr-play-actions">'+play+btn('restart',RESTART_ICON+'З початку','fbr-restart',false,function () { session.focusVoice = selected.key; selectStream(session,selected.entries[0],true); })+'</div>';
        var hint = busy ? 'Назад — скасувати' : selected ? selected.voice+' · '+sourceName(selected.entries[0].release.source) : 'Назад — повернутися до картки';
        if (!busy && selected) hint += subtitleHint(selected.entries[0].episode);
        var art = posterURL(session.movie), story = '<div class="fbr-story">'+(art ? '<img class="fbr-art" alt="" src="'+escapeHTML(art)+'">' : '')+'<div class="fbr-story-info">'+heading+'<p class="fbr-overview">'+escapeHTML(plain(session.movie.overview || ''))+'</p>'+track+'</div></div>';
        var html = $('<div class="fbr-overlay'+(cinema ? ' fbr-cinema' : ' fbr-panel')+'"><section class="fbr-window" role="dialog" aria-modal="true" aria-label="'+escapeHTML(NAME+' · '+title.title)+'"><div class="fbr-header"><div class="fbr-brand">'+brandIcon()+'<span>'+NAME+'<small>'+(cinema ? 'Кінозал' : 'Панель')+'</small></span></div>'+close+'</div><div class="fbr-layout">'+story+'<div class="fbr-content">'+content+'</div></div><div class="fbr-footer">'+play+'<div class="fbr-hint">'+escapeHTML(hint)+'</div></div></section></div>');
        var focusKey = busy ? 'close' : session.uiFocus || (selected ? 'voice-'+selected.key : 'refresh');
        mountPresentation(session,html,actions,focusKey,restore,!busy);
    }
    function mountPresentation(session,html,actions,focusKey,onBack,rememberFocus) {
        var previous = presentation, scrollTop = 0;
        // Keep the glass surface mounted while a source/quality changes. Replacing
        // the composited window on every update leaves trails on some TV browsers.
        if (previous && previous.session === session && previous.html.attr('class') === html.attr('class')) {
            scrollTop = previous.html.find('.fbr-content')[0].scrollTop;
            previous.html.find('.fbr-window').html(html.find('.fbr-window').html());
            html = previous.html;
        } else {
            closePresentation();
            $('body').append(html);
        }
        var mounted = {html:html,session:session};
        presentation = mounted;
        html.find('.fbr-content')[0].scrollTop = scrollTop;
        html.find('.fbr-art').on('error',function () { $(this).remove(); });
        html.find('[data-fbr]').on('hover:enter',function () {
            if (!presentation || presentation.html !== html || activeSession !== session) return;
            var key = $(this).attr('data-fbr'); if (actions[key]) {session.headerResume=null;actions[key]();}
        }).on('hover:focus',function () {
            if (!presentation || presentation.html !== html) return;
            focusKey = $(this).attr('data-fbr');
            if (rememberFocus) session.uiFocus = focusKey;
            if (session.screen === 'episodes') session.episodeFocus = focusKey;
            var box = html.find('.fbr-content')[0];
            if (!box.contains(this)) return;
            var outer = box.getBoundingClientRect(), inner = this.getBoundingClientRect(), pad = 12;
            if (inner.top < outer.top+pad) box.scrollTop -= outer.top+pad-inner.top;
            else if (inner.bottom > outer.bottom-pad) box.scrollTop += inner.bottom-outer.bottom+pad;
        });
        L.Controller.add('faborn_ukr_view',{
            toggle:function () { if (!presentation || presentation.html !== html) return; var wanted = focusKey; L.Controller.collectionSet(html); var target = html.find('[data-fbr]').filter(function () { return $(this).attr('data-fbr') === wanted; }); L.Controller.collectionFocus(target.length ? target[0] : false,html); },
            up:function () { root.Navigator.move('up'); },down:function () { root.Navigator.move('down'); },left:function () { root.Navigator.move('left'); },right:function () { root.Navigator.move('right'); },back:onBack,
            gone:function () { if (presentation === mounted) { closePresentation(); cancelCardLab(); stopKinoSession(); cancelPending(); activeSession = null; } }
        });
        L.Controller.toggle('faborn_ukr_view');
    }
    function xhr(url, callback, timeout, post, ajax) {
        var req = new root.XMLHttpRequest(), finished = false;
        function networkError(message) { var error = new Error(message); error.fabornNetwork = true; return error; }
        function done(error, body) {
            if (finished) return;
            finished = true;
            callback(error, body, req.status || 0);
        }
        req.onload = function () {
            if (req.status >= 200 && req.status < 300) done(null, req.responseText);
            else done(req.status ? new Error('HTTP ' + req.status) : networkError('Мережа / CORS / TLS: HTTP-статус недоступний'), req.status===403 && uakinoURL(url) ? req.responseText : '');
        };
        req.onerror = function () { done(networkError('Мережа / CORS / TLS: HTTP-статус недоступний')); };
        req.ontimeout = function () { done(networkError('Час очікування вичерпано')); };
        try {
            req.open(post ? 'POST' : 'GET', url, true);
            req.timeout = timeout || 18000;
            // The public KinoBase player uses an anonymous cookie set by its title page.
            if (/^https:\/\/kinobase\.org\//i.test(url)) req.withCredentials = true;
            if (post) req.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
            if (ajax) req.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
            req.send(post || null);
        } catch (error) { done(networkError('Не вдалося надіслати запит: '+text(error.message).replace(/https?:\/\/\S+/g,'[адреса]').slice(0,180))); }
        return req;
    }

    // Read public markup as data. Never attach source HTML or execute its scripts.
    function decodeHTML(value) {
        var entities = {amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—'};
        return text(value).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (all, code) {
            if (code.charAt(0) !== '#') return own(entities, code) ? entities[code] : all;
            var n = code.charAt(1).toLowerCase() === 'x' ? parseInt(code.substr(2), 16) : parseInt(code.substr(1), 10);
            return n > 0 && n <= 65535 ? String.fromCharCode(n) : all;
        });
    }
    function cleanMarkup(html) { return text(html).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ''); }
    function plain(html) { return decodeHTML(cleanMarkup(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); }
    function attrs(tag) {
        var out = Object.create(null), re = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g, m;
        while ((m = re.exec(tag))) out[m[1].toLowerCase()] = decodeHTML(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4]);
        return out;
    }
    function uakinoURL(url) { return /^https:\/\/uakino\.best\/[^\s<>"'\\]*$/i.test(text(url)); }
    function sourceURL(url) {
        url = decodeHTML(text(url));
        if (url.indexOf('//') === 0) url = 'https:' + url;
        else if (url.charAt(0) === '/') url = 'https://uakino.best' + url;
        return uakinoURL(url) ? url.split('#')[0] : '';
    }
    function pageID(url) { var m = /\/(\d+)-[^/]+\.html(?:\?|$)/.exec(text(url)); return m ? m[1] : ''; }
    function embedURL(url) {
        url = text(url).replace(/^\/\//, 'https://');
        return /^https:\/\/(?:(?:ashdi\.vip|zetvideo\.net|tortuga\.(?:tw|wtf))\/(?:vod|serial)\/\d+\/?|hdvbua\.pro\/embed\/\d+\/[a-z0-9]+)(?:\?[^\s<>"'\\]*)?$/i.test(url) ? url : '';
    }
    function seasonNumber(value) { var m = /(?:(\d+)\s*(?:сезон|season)|(?:сезон|season)\s*(\d+))/i.exec(value); return m ? parseInt(m[1] || m[2], 10) : 0; }
    function withoutSeason(value) { return text(value).replace(/\s*\d+\s*(?:сезон|season)\s*/i, '').trim(); }
    function fieldValue(html, label) {
        var re = /<div\b([^>]*\bclass\s*=["'][^"']*\bfi-label\b[^"']*["'][^>]*)>([\s\S]*?)<\/div>\s*<div\b([^>]*)>([\s\S]*?)<\/div>/gi, m;
        while ((m = re.exec(html))) {
            if (/(^|\s)fi-label(\s|$)/.test(attrs(m[1])['class'] || '') && label.test(plain(m[2]))) return plain(m[4]);
        }
        return '';
    }
    function metaAudioLanguage(html) {
        var re = /<meta\b([^>]*)>/gi, m;
        while ((m = re.exec(html))) {
            var a = attrs(m[1]), code = text(a.content).toLowerCase().split('-')[0];
            if (a.itemprop === 'inLanguage' && /^(uk|en|ru)$/.test(code)) return code;
        }
        return '';
    }
    function challenge(html) { return /<title[^>]*>\s*(?:Just a moment|Attention Required)|id=["']challenge-(?:running|stage)|cf-chl-|Триває перевірка безпеки/i.test(html); }
    function parseSearch(html) {
        if (challenge(html)) throw new Error('UAKino повернув перевірку Cloudflare замість результатів.');
        var clean = cleanMarkup(html), rows = [], seen = Object.create(null);
        if (!/Пошук по сайту|За Вашим запитом|Пошук за фразою/i.test(plain(clean))) throw new Error('Замість результатів отримано іншу сторінку UAKino.');
        var chunks = clean.split(/<div\b[^>]*class\s*=\s*["'][^"']*\bshort-item\b[^"']*["'][^>]*>/i);
        chunks.slice(1).forEach(function (chunk) {
            var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi, m;
            while ((m = re.exec(chunk))) {
                var a = attrs(m[1]);
                if (!/(^|\s)movie-title(\s|$)/.test(a['class'] || '')) continue;
                var url = sourceURL(a.href), id = pageID(url), name = plain(m[2]);
                if (!id || !name || seen[id]) break;
                seen[id] = true;
                var year = /\b(?:19|20)\d{2}\b/.exec(fieldValue(chunk, /Рік виходу/i));
                var season = seasonNumber(plain(chunk).slice(0,400)) || seasonNumber(url.replace(/-/g, ' '));
                rows.push({id: id, url: url, title: name, year: year ? +year[0] : 0, season: season});
                break;
            }
        });
        if (!rows.length && !/За Вашим запитом|Пошук по сайту|знайдено\s*0|не знайдено|не дав результат/i.test(clean)) throw new Error('Невідомий формат сторінки пошуку UAKino.');
        return rows.slice(0,60);
    }
    function parseSource(html, url) {
        if (!uakinoURL(url) || !pageID(url)) throw new Error('Некоректна сторінка UAKino.');
        if (challenge(html)) throw new Error('UAKino повернув перевірку Cloudflare замість сторінки.');
        var clean = cleanMarkup(html).split(/<[^>]+id=["']dle-comments/i)[0];
        var h = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(clean), original = /<span\b[^>]*class=["']origintitle["'][^>]*>([\s\S]*?)<\/span>/i.exec(clean);
        if (!h) throw new Error('Не знайдено назву фільму на сторінці UAKino.');
        var name = plain(h[1]), season = seasonNumber(name), year = /\b(?:19|20)\d{2}\b/.exec(fieldValue(clean, /Рік виходу/i));
        var voice = fieldValue(clean, /(?:Мова озвучення|Озвучення)/i);
        var language = metaAudioLanguage(clean) || audioLanguage(voice,'');
        if (!language || language === 'other') throw new Error('Сторінка не підтверджує підтримувану мову озвучення.');
        var title = {id: 'uakino-' + pageID(url), title: withoutSeason(name), originalTitle: original ? withoutSeason(plain(original[1])) : '', year: year ? +year[0] : 0, type: season || /schema.org\/TVSeries/i.test(clean) ? 'tv' : 'movie', source:'uakino', sourcePage: url, season: season || 1, audioLanguage:language,audioEvidence: voice || 'inLanguage='+language, voice: voice || defaultVoice(language), releases: [], embeds: [], seasonPages: []};
        var re = /<(iframe|link|div|li)\b([^>]*)>/gi, m;
        while ((m = re.exec(clean))) {
            var a = attrs(m[2]), embed = embedURL(a.src || a['data-src'] || (a.itemprop === 'video' ? a.value : ''));
            if (embed && title.embeds.indexOf(embed) < 0) title.embeds.push(embed);
            if (/(^|\s)playlists-ajax(\s|$)/.test(a['class'] || '') && a['data-news_id'] === pageID(url) && /^[a-z0-9_]+$/i.test(a['data-xfname'] || '')) {
                title.playlistURL = 'https://uakino.best/engine/ajax/playlists.php?news_id=' + pageID(url) + '&xfield=' + encodeURIComponent(a['data-xfname']);
            }
        }
        var seasons = /<ul\b[^>]*class=["'][^"']*\bseasons\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/i.exec(clean);
        if (seasons) {
            re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
            while ((m = re.exec(seasons[1]))) {
                var next = sourceURL(attrs(m[1]).href);
                if (pageID(next) && next !== url) title.seasonPages.push({title: plain(m[2]), url: next});
            }
        }
        addEpisodeRefs(title, clean);
        return title;
    }
    function addEpisodeRefs(title, html) {
        var re = /<li\b([^>]*)>([\s\S]*?)<\/li>/gi, m, clean = cleanMarkup(html);
        while ((m = re.exec(clean))) {
            var a = attrs(m[1]), embed = embedURL(a['data-file']), label = plain(m[2]);
            var n = /(?:серія|серії|episode)\s*(\d+)|(\d+)\s*(?:серія|серії)/i.exec(label);
            var voice = plain(a['data-voice'] || (title.type === 'movie' ? label : '') || title.voice);
            if (!embed || foreignVoice(voice,title.originalLanguage) || title.type === 'tv' && !n) continue;
            var number = title.type === 'movie' ? 0 : +(n[1] || n[2]), season = title.type === 'movie' ? 0 : +a['data-season'] || title.season;
            var release = newRelease(title,voice);
            if (!release.episodes.some(function (e) { return e.season === season && e.episode === number; })) release.episodes.push({id:release.id+'-s'+season+'e'+number,title:label,season:season,episode:number,embed:embed,state:'pending'});
        }
    }
    function quotedProperty(source, key) {
        var re = new RegExp('(?:^|[,{\\s])(?:["\']?' + key + '["\']?)\\s*:\\s*(["\'])((?:\\\\[\\s\\S]|(?!\\1)[^\\\\])*)\\1'), m = re.exec(source);
        if (!m) return '';
        return decodeHTML(m[2].replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, function (_, c) {
            if (/^u/.test(c) && c.length === 5) return String.fromCharCode(parseInt(c.substr(1),16));
            if (/^x/.test(c) && c.length === 3) return String.fromCharCode(parseInt(c.substr(1),16));
            return c === 'n' ? '\n' : c === 'r' ? '\r' : c === 't' ? '\t' : c;
        }));
    }
    function playerConfig(html) {
        // Read only root literal properties. Never search inside a playlist string,
        // a nested ad configuration, or scripts following this player instance.
        var source = text(html), match = /new\s+Playerjs\s*\(\s*\{/.exec(source), result = {}, field = '', stack = [], quote = '', comment = '', escaped = false;
        if (!match || source.length > 8000000) return result;
        function property(value) {
            var m = /^\s*(?:([a-zA-Z_$][\w$]*)|"([^"\\]*)"|'([^'\\]*)')\s*:\s*([\s\S]*?)\s*$/.exec(value);
            if (!m) return;
            var key = m[1] || m[2] || m[3], raw = m[4];
            if (['file','subtitle','skip'].indexOf(key) < 0) return;
            // A duplicate/dynamic property invalidates an earlier literal too.
            delete result[key];
            if (/^("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')$/.test(raw)) result[key] = quotedProperty('value:'+raw,'value');
            else if (key !== 'skip' && /^\[/.test(raw)) {
                try { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) result[key] = parsed; } catch (ignore) { /* Literal JSON only. */ }
            }
        }
        for (var i = match.index+match[0].length; i < source.length; i++) {
            var c = source.charAt(i), next = source.charAt(i+1);
            if (comment) {
                if (comment === 'line' && /[\r\n]/.test(c)) { comment = '';field += ' '; }
                else if (comment === 'block' && c === '*' && next === '/') { comment = '';field += ' ';i++; }
                continue;
            }
            if (quote) {
                field += c;
                if (escaped) escaped = false;
                else if (c === '\\') escaped = true;
                else if (c === quote) quote = '';
                continue;
            }
            if (c === '/' && (next === '/' || next === '*')) { comment = next === '/' ? 'line' : 'block';i++;continue; }
            // Regex/template expressions are outside the supported literal format.
            if (c === '/' || c === '`') return {};
            if (c === '"' || c === "'") { quote = c;field += c;continue; }
            if ('{[('.indexOf(c) >= 0) stack.push(c);
            else if ('}])'.indexOf(c) >= 0) {
                if (!stack.length && c === '}') { property(field);return result; }
                if (stack.pop() !== ({'}':'{',']':'[',')':'('})[c]) return {};
            } else if (c === ',' && !stack.length) { property(field);field = '';continue; }
            field += c;
        }
        return {};
    }
    function sourceSkip(value) {
        // PlayerJS skip intervals are seconds, not durations or a season-wide offset.
        if (typeof value !== 'string' || value.length > 2000 || !value.trim()) return [];
        var parts = value.split(','), rows = [], valid = parts.length <= 32;
        parts.forEach(function (part) {
            var m = /^\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*$/.exec(part);
            if (!m || +m[2] <= +m[1]+1 || +m[2] > 172800) { valid = false;return; }
            rows.push({start_sec:+m[1],end_sec:+m[2]});
        });
        rows.sort(function (a,b) { return a.start_sec-b.start_sec; });
        rows = rows.filter(function (row,index) { return !index || row.start_sec !== rows[index-1].start_sec || row.end_sec !== rows[index-1].end_sec; });
        rows.forEach(function (row,index) { if (index && row.start_sec < rows[index-1].end_sec) valid = false; });
        return valid ? rows : [];
    }
    function parseEmbed(html) {
        var config = playerConfig(html), file = config.file;
        if (!/new\s+Playerjs\s*\(/.test(text(html))) throw new Error('Ashdi: не знайдено відкритий HLS-плеєр.');
        if (!mediaURL(file) || !/\.m3u8(?:\?|$)/i.test(file)) throw new Error('Ashdi: цей формат плеєра поки не підтримується.');
        return {master:file,subtitles:subtitlesFrom(config.subtitle),skipSegments:sourceSkip(config.skip)};
    }
    function resolveMedia(base, value) {
        if (/^https:\/\//i.test(value)) return mediaURL(value) ? value : '';
        if (/^(?:\/\/|[a-z]+:)/i.test(value)) return '';
        var origin = /^https:\/\/[^/]+/.exec(base)[0], path = value.charAt(0) === '/' ? value : base.replace(origin,'').split('?')[0].replace(/[^/]*$/, '') + value;
        var parts = [];
        path.split('/').forEach(function (part) { if (part === '..') parts.pop(); else if (part && part !== '.') parts.push(part); });
        var url = origin + '/' + parts.join('/');
        return mediaURL(url) ? url : '';
    }
    function parseMaster(body, url) {
        if (!/^\s*#EXTM3U/.test(body)) throw new Error('Замість HLS отримано іншу сторінку.');
        var qualities = {}, pending = '', advertised = false;
        text(body).split(/\r?\n/).forEach(function (line) {
            line = line.trim();
            if (line.indexOf('#EXT-X-STREAM-INF:') === 0) { pending = line; advertised = true; }
            else if (pending && line && line.charAt(0) !== '#') {
                var variant = resolveMedia(url,line), resolution = /RESOLUTION=(\d+)x(\d+)/.exec(pending), path = /\/hls\/(2160|1440|1080|720|480|360)\//.exec(variant), label = path ? path[1]+'p' : '';
                if (!variant) throw new Error('HLS містить непідтримуваний відеохост.');
                if (!label && resolution) [[3840,2160],[2560,1440],[1920,1080],[1280,720],[854,480],[640,360]].some(function (size) {
                    if (+resolution[1] >= size[0] || +resolution[2] >= size[1]) { label = size[1]+'p'; return true; } return false;
                });
                if (label) qualities[label] = variant;
                pending = '';
            }
        });
        if (advertised && !Object.keys(qualities).length) throw new Error('У HLS немає підтримуваних варіантів якості.');
        if (!advertised && !/#EXTINF:/.test(body)) throw new Error('Порожній HLS-плейлист.');
        // An isolated video variant loses EXT-X-MEDIA audio (notably KinoBase 4K).
        if (/#EXT-X-MEDIA:[^\r\n]*TYPE=(?:AUDIO|SUBTITLES)/.test(body)) {
            var names = Object.keys(qualities);
            if (names.length === 1) qualities[names[0]] = url;
            else if (names.length > 1) qualities = {auto:url};
        }
        return qualities;
    }
    function hlsSummary(body) {
        if (typeof body !== 'string' || body.length > 1000000 || !/^\s*#EXTM3U/.test(body)) return '';
        var variants = [], audio = [], parts = ['HLS'];
        function attributes(line) {
            var out = {}, re = /([A-Z0-9-]+)=(?:"([^"]*)"|([^,]*))/g, match;
            while ((match = re.exec(line))) out[match[1]] = match[2] === undefined ? match[3] : match[2];
            return out;
        }
        body.split(/\r?\n/).forEach(function (line) {
            if (/^#EXT-X-STREAM-INF:/.test(line)) variants.push(attributes(line));
            if (/^#EXT-X-MEDIA:/.test(line)) { var a = attributes(line); if (a.TYPE === 'AUDIO' && a.URI) audio.push(a); }
        });
        // A multi-variant master does not tell us which rendition AVPlay selected.
        if (variants.length === 1) {
            var v = variants[0], a = audio.filter(function (item) { return item['GROUP-ID'] === v.AUDIO; })[0];
            if (/^\d{2,5}x\d{2,5}$/.test(v.RESOLUTION)) parts.push(v.RESOLUTION);
            if (/^[a-z0-9., _-]{1,100}$/i.test(v.CODECS)) parts.push(v.CODECS);
            if (/^\d{1,3}(?:\.\d{1,3})?$/.test(v['FRAME-RATE'])) parts.push(v['FRAME-RATE']+' fps');
            if (/^\d{1,9}$/.test(v.BANDWIDTH)) parts.push((+v.BANDWIDTH/1000000).toFixed(1)+' Мбіт/с');
            if (a) parts.push('окреме аудіо'+(/^\d{1,2}(?:\/[^\s]{1,16})?$/.test(a.CHANNELS) ? ' · '+parseInt(a.CHANNELS,10)+' каналів' : ''));
        } else if (variants.length > 1) parts.push('адаптивний · '+variants.length+' варіантів');
        // EXT-X-MAP is evidence of fMP4; an external audio track alone is not.
        if (/^#EXT-X-MAP:/m.test(body)) parts.push('fMP4');
        return parts.join(' · ');
    }
    function trace(stage, outcome) {
        var line = stage + ': ' + text(outcome).substr(0,260);
        if (directTrace[directTrace.length - 1] !== line) directTrace.push(line);
        directTrace = directTrace.slice(-10);
        save('direct_trace', directTrace);
    }
    var PROVIDERS = [
        {id:'uakino', name:'UAKino', origin:'https://uakino.best', search:'/ua/'},
        {id:'uaserials', name:'UASerials', origin:'https://uaserials.my', search:'/'},
        {id:'uafix', name:'UAFix', origin:'https://uafix.net', search:'/search.html'},
        {id:'kinobase', name:'KinoBase', origin:'https://kinobase.org', search:'/search?query='}
    ];
    function providerFor(url) {
        return PROVIDERS.filter(function (p) { return text(url).indexOf(p.origin + '/') === 0; })[0];
    }
    function publicURL(url, origin) {
        url = decodeHTML(text(url)).replace(/^\/\//, 'https://');
        if (url.charAt(0) === '/') url = origin + url;
        return providerFor(url) && !/[\s<>"'\\]/.test(url) ? url.split('#')[0] : '';
    }
    function classText(html, cls) {
        var re = new RegExp('<(div|span|h[1-6])\\b[^>]*class=["\'][^"\']*\\b' + cls + '\\b[^"\']*["\'][^>]*>([\\s\\S]*?)<\\/\\1>', 'i');
        var m = re.exec(html); return m ? plain(m[2]) : '';
    }
    function labelText(html, label) {
        var re = /<li\b[^>]*>([\s\S]*?)<\/li>/gi, m;
        while ((m = re.exec(html))) {
            var value = plain(m[1]), hit = label.exec(value);
            if (hit) return value.substr(hit.index + hit[0].length).trim();
        }
        return '';
    }
    function cleanTitle(value) {
        return withoutSeason(plain(value).replace(/дивит[иь]с[ья][\s\S]*$/i, '').replace(/^[^a-zа-яіїєґ0-9]+/i, '')).trim();
    }
    function titleKeys(value) {
        return text(value).split(/\s*\/\s*/).map(function (s) { return normalize(cleanTitle(s)).replace(/проєкт/g,'проект'); }).filter(Boolean);
    }
    function sameTitle(movie, candidate, full) {
        var names = unique([movie.title,movie.name,movie.original_title,movie.original_name].reduce(function (a,n) { return a.concat(titleKeys(n)); },[]));
        var aliases = unique([candidate.title,candidate.originalTitle].concat(candidate.aliases || []).reduce(function (a,n) { return a.concat(titleKeys(n)); },[]));
        if (!names.some(function (n) { return aliases.some(function (a) {
            return a === n || !full && n.length >= 4 && (' '+a+' ').indexOf(' '+n+' ') >= 0;
        }); })) return false;
        var tv = Boolean(movie.name || movie.first_air_date || movie.media_type === 'tv');
        if (full && candidate.type !== (tv ? 'tv' : 'movie')) return false;
        var year = parseInt(text(movie.release_date || movie.first_air_date).substr(0,4),10);
        // UAKino dates individual seasons by broadcast year, while TMDB dates the series premiere.
        if (year && candidate.year && !(tv && candidate.season > 1) && Math.abs(year - candidate.year) > 1) return false;
        return true;
    }
    function providerSearch(html, provider) {
        if (provider.id === 'uakino') return parseSearch(html);
        if (provider.id === 'kinobase') return kinoSearch(html);
        if (challenge(html)) throw new Error('Сайт повернув перевірку доступу.');
        var clean = cleanMarkup(html), rows = [], re, m, seen = {};
        if (!/Пошук|За Вашим запитом/i.test(plain(clean))) throw new Error('Не отримано сторінку результатів пошуку.');
        if (provider.id === 'uaserials') {
            clean.split(/<div\b[^>]*class=["'][^"']*\bshort-cols\b[^"']*["'][^>]*>/i).slice(1).forEach(function (chunk) {
                var a = /<a\b([^>]*)>/i.exec(chunk), url = a && publicURL(attrs(a[1]).href,provider.origin);
                if (url && pageID(url)) rows.push({url:url,title:classText(chunk,'th-title'),originalTitle:classText(chunk,'th-title-oname')});
            });
        } else {
            re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
            while ((m = re.exec(clean))) {
                var at = attrs(m[1]), h = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/i.exec(m[2]);
                var url = publicURL(at.href,provider.origin);
                if (url && /\bsres-wrap\b/.test(at['class'] || '') && h) rows.push({url:url,title:plain(h[1])});
            }
        }
        return rows.filter(function (r) { if (seen[r.url] || r.url.indexOf(provider.origin+'/') !== 0) return false; seen[r.url] = true; return Boolean(r.title); }).slice(0,60);
    }
    function playerRefs(html) {
        var clean = cleanMarkup(html), re = /<(?:iframe|link|li|div)\b([^>]*)>/gi, m, out = [];
        while ((m = re.exec(clean))) {
            var a = attrs(m[1]), url = embedURL(a.src || a['data-src'] || a['data-file'] || (a.itemprop === 'video' && a.value));
            if (url && !/трейлер|trailer/i.test(a.title || '')) out.push(url);
        }
        return unique(out);
    }
    function providerPage(html, url) {
        var provider = providerFor(url);
        if (!provider) throw new Error('Невідоме джерело.');
        if (provider.id === 'kinobase') return kinoPage(html,url);
        if (provider.id === 'uakino') {
            var ua = parseSource(html,url); ua.source = provider.id; return ua;
        }
        if (challenge(html)) throw new Error('Сайт повернув перевірку доступу.');
        var clean = cleanMarkup(html).split(/<[^>]+(?:id=["']dle-comments|class=["'](?:full-comms|comments)\b)/i)[0];
        var h = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(clean);
        if (!h) throw new Error('На сторінці немає назви.');
        var name = cleanTitle(h[1]), original = classText(clean,'oname') || classText(clean,'forigin') || classText(clean,'eng-rus') || labelText(clean,/Ориг\. назва:\s*/i).split(' / ')[0];
        var year = /\b(?:19|20)\d{2}\b/.exec(labelText(clean,/Рік(?: виходу)?:\s*/i));
        var voice = labelText(clean,/(?:Переклад|Озвучення):\s*/i);
        var heading = (clean.match(/<h[12]\b[^>]*>[\s\S]*?<\/h[12]>/gi) || []).map(plain).join(' ');
        var language = metaAudioLanguage(clean) || audioLanguage(voice,'') || (/українськ/i.test(heading) ? 'uk' : '');
        if (!language || language === 'other') throw new Error('Сторінка не підтверджує підтримувану мову озвучення.');
        var tv = /серіал|сезон/i.test(heading) || /\/serials\//.test(url);
        var id = provider.id + '-' + (pageID(url) || url.split('/').filter(Boolean).pop());
        var title = {id:id,title:name,originalTitle:original,source:provider.id,sourcePage:url,year:year ? +year[0] : 0,type:tv ? 'tv' : 'movie',season:seasonNumber(name) || 1,voice:voice || defaultVoice(language),audioLanguage:language,audioEvidence:voice || 'inLanguage='+language,releases:[],embeds:playerRefs(clean),seasonPages:[]};
        if (provider.id === 'uafix' && tv) addFixEpisodes(title,clean);
        return title;
    }
    function newRelease(title, voice, language) {
        voice = plain(voice || title.voice);
        language = language || audioLanguage(voice,title.audioLanguage || 'uk',title.originalLanguage);
        var release = title.releases.filter(function (r) { return r.voice === voice && r.audioLanguage === language; })[0];
        if (!release) {
            release = {id:title.id+'-voice-'+title.releases.length,source:title.source || 'uakino',sourcePage:title.sourcePage,voice:voice,audioLanguage:language,audioEvidence:title.audioEvidence,episodes:[]};
            title.releases.push(release);
        }
        return release;
    }
    function foreignVoice(voice, original) { return audioLanguage(voice,'',original) === 'other'; }
    function audioLanguage(voice, fallback, original) {
        if (/україн|украин|\bukr?\b/i.test(voice)) return 'uk';
        if (/english|англій|англий|\ben(?:g)?\b/i.test(voice)) return 'en';
        if (/росій|русск|\brus?\b/i.test(voice)) return 'ru';
        if (/fran[cç]ais|french|француз|german|deutsch|німець|немец|japanese|日本語|япон|korean|한국어|корей|spanish|espa[nñ]ol|іспан|испан|italian|італій|итальян|chinese|китай|polish|польськ|польск/i.test(voice)) return 'other';
        if (/оригінал|оригинал|original/i.test(voice)) return original ? /^(uk|en|ru)$/.test(original) ? original : 'other' : 'original';
        return fallback === undefined ? 'uk' : fallback;
    }
    function defaultVoice(language) { return language === 'en' ? 'Англійська доріжка' : language === 'ru' ? 'Російське озвучення' : 'Українське озвучення'; }
    function languageLabel(language) { return language === 'ru' ? '🐷 RU · ' : language === 'en' ? 'EN · ' : language === 'original' ? 'Оригінал · ' : 'UA · '; }
    function languageBadge(language) {
        // Inline vector remains legible on Tizen versions without color emoji fonts.
        var pig = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10 3 3l6 3h6l6-3-1 7a9 9 0 1 1-16 0" fill="#ff9cba"/><ellipse cx="12" cy="15" rx="6" ry="4" fill="#ee638e"/><g fill="#54253a"><circle cx="8" cy="10" r="1.2"/><circle cx="16" cy="10" r="1.2"/><ellipse cx="10" cy="15" rx="1" ry="1.5"/><ellipse cx="14" cy="15" rx="1" ry="1.5"/></g></svg>';
        var code = language === 'ru' ? 'ru' : language === 'en' ? 'en' : language === 'original' ? 'original' : 'uk';
        var label = {uk:'Українське озвучення',en:'Англійське озвучення',ru:'Російське озвучення',original:'Оригінальна доріжка; мову не вказано'};
        var badge = {uk:'UA',en:'EN',ru:pig+'RU',original:'ORIG'};
        return '<span class="fbr-language fbr-language-'+code+'" aria-label="'+label[code]+'">'+badge[code]+'</span>';
    }
    function kinoSearch(html) {
        if (challenge(html)) throw new Error('KinoBase повернув перевірку доступу.');
        var clean = cleanMarkup(html), rows = [], seen = {}, re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi, m;
        while ((m = re.exec(clean))) {
            var a = attrs(m[1]), url = publicURL(a.href,'https://kinobase.org'), id = /^https:\/\/kinobase\.org\/(film|serial)\/(\d+)-[^/?]+\/?$/.exec(url);
            if (!id || seen[url]) continue;
            var label = plain(a.title || m[2]), year = /\((\d{4})\)/.exec(label);
            if (!label) continue;
            seen[url] = true;
            rows.push({url:url,title:label.replace(/\s*\(\d{4}\).*$/,''),year:year ? +year[1] : 0,type:id[1] === 'serial' ? 'tv' : 'movie'});
        }
        return rows.slice(0,60);
    }
    function kinoCandidate(movie,row) {
        // Search labels are Russian even when queried by the original TMDB name.
        // This only selects pages to inspect; getTitle still requires an exact title match.
        var tv = Boolean(movie.name || movie.first_air_date || movie.media_type === 'tv');
        var year = parseInt(text(movie.release_date || movie.first_air_date).substr(0,4),10);
        return row.type === (tv ? 'tv' : 'movie') && (!year || !row.year || Math.abs(year-row.year) <= 1);
    }
    // New pages rotate the field names with hs.js. Only accept the complete
    // movie block and keep its values together, never mix unrelated scripts.
    function kinoMovieFields(html,id) {
        var blocks=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, block, result;
        var tail=/\bvar\s+COMMENTS_PAGES\s*=\s*\d+\s*;\s*var\s+[a-z]\w*\s*=\s*"([a-f\d]{32})"\s*;\s*var\s+[a-z]\w*\s*=\s*"([a-z\d]{20})"\s*;\s*var\s+[a-z]\w*\s*=\s*(\d+)\s*;\s*var\s+(_[a-z\d]+)\s*=\s*(\d+)\s*;\s*$/i;
        while ((block=blocks.exec(html))) {
            if (/\bsrc\s*=/i.test(block[1]) || !/\bvar\s+MOVIE_URL\s*=/.test(block[2])) continue;
            var fields=tail.exec(block[2]);
            if (!fields || fields[3]!==id) continue;
            if (result) return null;
            result={MOV_ID:id,PLAYER_CUID:fields[1],IDENTIFIER:fields[2]};
            result[fields[4]]=Number(fields[5]);
        }
        return result;
    }
    function kinoPage(html,url) {
        var id = /^https:\/\/kinobase\.org\/(film|serial)\/(\d+)-[^/?]+\/?$/.exec(url);
        if (!id || challenge(html)) throw new Error('Не отримано сторінку KinoBase.');
        var clean = cleanMarkup(html), h = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(clean), fields = {}, vars = {}, m;
        var re = /<div\b[^>]*class=["']key["'][^>]*>([\s\S]*?)<\/div>\s*<div\b[^>]*>([\s\S]*?)<\/div>/gi;
        while ((m = re.exec(clean))) fields[plain(m[1])] = plain(m[2]);
        re = /\bvar\s+([a-z_][\w]*)\s*=\s*(?:"([^"\r\n]*)"|'([^'\r\n]*)'|(\d+))\s*;/gi;
        while ((m = re.exec(html))) vars[m[1]] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : +m[4];
        var script = /["'](\/static\/js\/hs\.js\?v=(\d+))["']/i.exec(html);
        if (!h) throw new Error('KinoBase не підтвердив назву.');
        if (script && !own(vars,'MOV_ID') && !own(vars,'PLAYER_CUID') && !own(vars,'IDENTIFIER')) {
            vars=kinoMovieFields(html,id[2]) || {};
        }
        if (!script || text(vars.MOV_ID) !== id[2] || !/^[a-z\d]{16,64}$/i.test(vars.PLAYER_CUID || '') || !/^[a-z\d]{8,80}$/i.test(vars.IDENTIFIER || '')) throw new Error('На цій сторінці KinoBase немає підтримуваного прямого плеєра.');
        return {id:'kinobase-'+id[2],title:plain(h[1]),originalTitle:fields['Название'] || '',year:parseInt(fields['Год'],10) || 0,type:id[1] === 'serial' ? 'tv' : 'movie',source:'kinobase',sourcePage:url,audioLanguage:'ru',voice:fields['Перевод'] || 'Російське озвучення',audioEvidence:'Мова та назва доріжки з плеєра KinoBase',releases:[],embeds:[],seasonPages:[],kino:{vars:vars,script:'https://kinobase.org'+script[1],version:script[2]}};
    }
    function kinoDecode(body,config,user) {
        if (typeof body !== 'string' || body.length > 8000000) throw new Error('Завеликий або порожній список KinoBase.');
        var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', input = body.substr(user ? config.userOffset : config.vodOffset), bytes = '', bits = 0, count = 0;
        for (var i = 0; i < input.length; i++) {
            var char = input.charAt(i);
            if (/\s/.test(char) || char === '=') continue;
            var n = (user ? config.alphabet : alphabet).indexOf(char);
            if (n < 0) throw new Error('Некоректна відповідь KinoBase.');
            if (user) n = (n ^ config.xor) % 64;
            bits = (bits << 6) | n; count += 6;
            if (count >= 8) { count -= 8; bytes += '%'+('0'+((bits >> count) & 255).toString(16)).slice(-2); }
        }
        try { return decodeURIComponent(bytes).split(config.separator); }
        catch (error) { throw new Error('Не вдалося прочитати відповідь KinoBase.'); }
    }
    function kinoEntries(parts,title) {
        var tree, out = [], byKey = Object.create(null), kind = parts[0];
        if (kind === 'p' || kind === 'pl') {
            try { tree = JSON.parse(parts[1]); } catch (error) { throw new Error('Некоректний список сезонів KinoBase.'); }
        } else if (kind === 'f' || kind === 'file') tree = [{file:parts[1],subtitle:parts[2]}];
        else throw new Error('Цей формат відео KinoBase не підтримується.');
        function fileEntries(file,season,episode,subtitle,skip) {
            var re = /\[(2160|1440|1080|720|480|360)p?\]([\s\S]*?)(?=\[(?:2160|1440|1080|720|480|360)p?\]|$)/g, m;
            while ((m = re.exec(text(file)))) {
                var q = m[1]+'p', voices = /\{([^}]+)\}([^{}]+)/g, v, chunks = [];
                while ((v = voices.exec(m[2]))) chunks.push({voice:plain(v[1]),file:v[2]});
                // The page lists translations across all seasons. An unnamed
                // episode must not inherit that entire list as one audio track.
                if (!chunks.length) chunks.push({voice:(!/[,;]/.test(title.voice || '') && text(title.voice).length <= 100 ? title.voice : '') || 'Озвучення без назви',file:m[2]});
                chunks.forEach(function (chunk) {
                    if (foreignVoice(chunk.voice,title.originalLanguage)) return;
                    var urls = unique((chunk.file.match(/https:\/\/[^\s;,{}]+/g) || []).filter(function (u) { return mediaURL(u) && /\.m3u8(?:\?|$)/i.test(u); }));
                    if (!urls.length) return;
                    var language = audioLanguage(chunk.voice,'ru',title.originalLanguage), key = language+':'+chunk.voice+':'+season+':'+episode, entry = byKey[key];
                    if (!entry) {
                        if (out.length >= 10000) throw new Error('Завеликий список серій KinoBase.');
                        entry = {voice:chunk.voice,audioLanguage:language,season:season,episode:episode,qualities:{},mirrors:{},skipByQuality:{},subtitles:subtitlesFrom(subtitle),kino:true,kinoFetched:Date.now(),state:'pending'};
                        byKey[key] = entry; out.push(entry);
                    }
                    entry.qualities[q] = urls[0]; entry.mirrors[q] = urls;
                    entry.skipByQuality[q] = sourceSkip(skip);
                });
            }
        }
        function walk(items,season,depth) {
            if (!Array.isArray(items) || depth > 5) throw new Error('Невідомий формат сезонів KinoBase.');
            items.forEach(function (item) {
                if (!item || typeof item !== 'object') return;
                var label = plain(item.title), s = seasonNumber(label);
                if (item.folder) return walk(item.folder,s || season,depth+1);
                var n = /(?:серия|серія|episode)\s*(\d+)|(\d+)\s*(?:серия|серія|episode)/i.exec(label);
                if (title.type === 'tv' && (!season || !n)) return;
                fileEntries(item.file,title.type === 'tv' ? season : 0,title.type === 'tv' ? +(n[1] || n[2]) : 0,item.subtitle,item.skip);
            });
        }
        walk(tree,0,0);
        out.forEach(function (entry) { entry.master = entry.qualities[qualityNames(entry)[0]]; });
        if (!out.length) throw new Error('KinoBase не віддав підтримуваних потоків UA, EN або RU.');
        return out;
    }
    function stopKinoSession() {
        if (kinoSession) kinoSession.cancel();
        root.clearTimeout(kinoSessionTimer); kinoSessionTimer = null;
        if (kinoSessionScript) {
            kinoSessionScript.onload = kinoSessionScript.onerror = null;
            if (kinoSessionScript.parentNode) kinoSessionScript.parentNode.removeChild(kinoSessionScript);
            kinoSessionScript = null;
        }
        kinoSessionQueue = null;
    }
    function ensureKinoSession(done) {
        var base = baseURL();
        if (kinoSession) return done(null,kinoSession);
        if (root.FabornKinoSession && base) {
            kinoSession = root.FabornKinoSession(root,base+'lib/4klab/',VERSION);
            return done(null,kinoSession);
        }
        if (!base || !root.document || !root.document.createElement) return done(new Error('Не завантажено адаптер сесії Samsung з GitHub Pages'));
        if (kinoSessionQueue) { kinoSessionQueue.push(done); return; }
        kinoSessionQueue = [done];
        var node = kinoSessionScript = root.document.createElement('script');
        function finish(error) {
            if (kinoSessionScript !== node) return;
            root.clearTimeout(kinoSessionTimer); kinoSessionTimer = null;
            node.onload = node.onerror = null;
            if (node.parentNode) node.parentNode.removeChild(node);
            kinoSessionScript = null;
            var callbacks = kinoSessionQueue || []; kinoSessionQueue = null;
            callbacks.forEach(function (cb) { if (error) cb(error); else ensureKinoSession(cb); });
        }
        node.src = base+'lib/4klab/kinobase-session.js?v='+VERSION; node.async = true;
        node.onload = function () { finish(root.FabornKinoSession ? null : new Error('Несумісний адаптер сесії Samsung')); };
        node.onerror = function () { finish(new Error('Не вдалося завантажити адаптер сесії Samsung з GitHub Pages')); };
        kinoSessionTimer = root.setTimeout(function () { finish(new Error('Час завантаження адаптера сесії Samsung вичерпано')); },12000);
        (root.document.head || root.document.body).appendChild(node);
    }
    function kinoNativeRequest(url,done,timeout,post,ajax,referer) {
        var cancelled = false, req;
        var handle = {abort:function () { cancelled = true; if (req) req.abort(); }};
        ensureKinoSession(function (error,client) {
            if (cancelled) return;
            if (error) return done(error,'',0);
            req = client.request(url,function (err,body,status) { if (!cancelled) done(err,body,status); },{metadata:!/^https:\/\/kinobase\.org\//.test(url),post:post || '',referer:referer || ''});
        });
        return handle;
    }
    var kinoReaderQueue = null, kinoProtocolCache, kinoTitleCache = {}, kinoRefreshJobs = {};
    function kinoReader(done) {
        if (root.FabornKinoBase) return done(null,root.FabornKinoBase);
        if (kinoReaderQueue) { kinoReaderQueue.push(done); return; }
        if (!baseURL() || !root.document || !root.document.createElement) return done(new Error('Не завантажено адаптер KinoBase з GitHub Pages.'));
        kinoReaderQueue = [done];
        var node = root.document.createElement('script'), timer;
        function finish(error) {
            if (!kinoReaderQueue) return;
            root.clearTimeout(timer); node.onload = node.onerror = null;
            if (node.parentNode) node.parentNode.removeChild(node);
            var callbacks = kinoReaderQueue; kinoReaderQueue = null;
            callbacks.forEach(function (cb) { cb(error,root.FabornKinoBase); });
        }
        node.src = baseURL()+'lib/kinobase.js?v='+VERSION; node.async = true;
        node.onload = function () { finish(root.FabornKinoBase ? null : new Error('Несумісний адаптер KinoBase.')); };
        node.onerror = function () { finish(new Error('Не вдалося завантажити адаптер KinoBase з GitHub Pages.')); };
        timer = root.setTimeout(function () { finish(new Error('Час завантаження адаптера KinoBase вичерпано.')); },12000);
        (root.document.head || root.document.body).appendChild(node);
    }
    function kinoQuery(values) { return Object.keys(values).map(function (key) { return encodeURIComponent(key)+'='+encodeURIComponent(values[key]); }).join('&'); }
    function kinoStreams(serial,title,done,androidPage) {
        kinoReader(function (error,reader) {
            if (serial !== requestSerial) return;
            if (error) return done(error);
            function use(config) {
                var vars = title.kino.vars, scalar = +vars[config.checkVar];
                if (!isFinite(scalar)) return done(new Error('Не отримано параметри плеєра KinoBase.'));
                var query = {n:title.kino.version,page:'movie',cuid:vars.PLAYER_CUID,chk:(scalar*config.check[0]+config.check[1])%config.check[2]};
                query[config.userKey] = config.userValue;
                publicRequest(serial,'KinoBase · сесія','https://kinobase.org/user_data?'+kinoQuery(query),function (err,body) {
                    if (err) return done(err);
                    var parts;
                    try {
                        parts = kinoDecode(body,config,true);
                        if (parts[4] === '0') throw new Error('KinoBase обмежив доступ до цього відео.');
                        if (!/^[\w-]{10,100}$/.test(parts[0]) || !/^\d{10,13}$/.test(parts[1])) throw new Error('Не отримано посилання KinoBase.');
                    } catch (e) { return done(e); }
                    var vod = {n:title.kino.version,e:parts[1],identifier:vars.IDENTIFIER,player_type:'new',file_type:'hls',enable_hdr:0,st:parts[0]};
                    vod[config.vodKey] = config.vodValue;
                    publicRequest(serial,'KinoBase · сезони й озвучення','https://kinobase.org/vod/'+vars.MOV_ID+'?'+kinoQuery(vod),function (err,response) {
                        if (err) return done(err);
                        try {
                            kinoEntries(kinoDecode(response,config,false),title).forEach(function (entry) {
                                var release = newRelease(title,entry.voice,entry.audioLanguage);
                                entry.id = release.id+'-s'+entry.season+'e'+entry.episode; release.episodes.push(entry);
                            });
                            // Cache the complete playlist briefly so each voice/episode does not refetch it.
                            kinoTitleCache = {}; kinoTitleCache[title.sourcePage] = {title:title,time:Date.now()};
                            done(null,title);
                        } catch (e) { done(e); }
                    },null,false,null,androidPage);
                },null,false,null,androidPage);
            }
            if (kinoProtocolCache && kinoProtocolCache.url === title.kino.script) return use(kinoProtocolCache.config);
            publicRequest(serial,'KinoBase · формат плеєра',title.kino.script,function (err,source) {
                if (err) return done(err);
                var config;
                try { config = reader.protocol(source); } catch (e) { return done(new Error('KinoBase змінив формат плеєра. Потрібне оновлення адаптера.')); }
                kinoProtocolCache = {url:title.kino.script,config:config}; use(config);
            });
        });
    }
    function kinoRefresh(serial,title,release,episode,done) {
        var url = release.sourcePage, cached = kinoTitleCache[url];
        function choose(error,fresh) {
            if (error) return done(error);
            var found, r = fresh.releases.filter(function (r) { return r.voice === release.voice && r.audioLanguage === release.audioLanguage; })[0];
            if (r) found = r.episodes.filter(function (e) { return e.season === episode.season && e.episode === episode.episode; })[0];
            if (!found) return done(new Error('Вибране озвучення або серія вже недоступні на KinoBase.'));
            done(null,found);
        }
        if (cached && Date.now()-cached.time < 60000) return choose(null,cached.title);
        if (kinoRefreshJobs[url]) { kinoRefreshJobs[url].push(choose); return; }
        kinoRefreshJobs[url] = [choose];
        getTitle(serial,PROVIDERS[3],{title:title.title,original_title:title.originalTitle,original_language:title.originalLanguage,media_type:title.type,release_date:title.year+'-01-01'},url,function (error,fresh) {
            var callbacks = kinoRefreshJobs[url] || []; delete kinoRefreshJobs[url];
            callbacks.forEach(function (cb) { cb(error,fresh); });
        });
    }
    function addFixEpisodes(title,html) {
        var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi, m;
        while ((m = re.exec(html))) {
            var url = publicURL(attrs(m[1]).href,'https://uafix.net');
            if (!url || url.indexOf(title.sourcePage.replace(/\?.*$/,'')) !== 0) continue;
            var ep = /\/season-(\d+)-episode-(\d+)\/$/.exec(url);
            if (ep) {
                var r = newRelease(title,title.voice), season = +ep[1], number = +ep[2];
                if (!r.episodes.some(function (e) { return e.season === season && e.episode === number; })) r.episodes.push({id:r.id+'-s'+season+'e'+number,season:season,episode:number,page:url,state:'pending'});
            } else if (/\/sezon-\d+\/$/.test(url) && !title.seasonPages.some(function (p) { return p.url === url; })) title.seasonPages.push({url:url,title:plain(m[2])});
        }
    }
    function subtitlesFrom(value) {
        var out = [], re = /\[([^\]]+)\]((?:https:)?\/\/[^,\s]+)/g, m;
        function add(label,url,language) {
            url = text(url); if (url.indexOf('//') === 0) url = 'https:'+url;
            if (!mediaURL(url) || out.some(function (s) { return s.url === url; })) return;
            out.push({label:plain(label) || 'Субтитри',url:url,language:text(language) || audioLanguage(label,'')});
        }
        if (typeof value === 'string' && /^\s*\[\s*\{/.test(value)) {
            try { value = JSON.parse(value); } catch (ignore) { return out; }
        }
        if (Array.isArray(value)) value.forEach(function (s) { if (s && typeof s === 'object') add(s.label || s.title || s.language,s.url || s.file,s.language || s.lang); });
        else while ((m = re.exec(text(value)))) add(m[1],m[2]);
        return out;
    }
    function subtitleHint(episode) {
        var names = unique((episode.subtitles || []).map(function (s) { return s.label; }));
        if (names.length) return ' · CC: '+names.join(', ')+' — вибір у плеєрі';
        return episode.embeddedSubtitles ? ' · CC: субтитри у плеєрі' : '';
    }
    function playerEntries(html, defaults) {
        if (/<title>\s*404 Not Found\s*<\/title>/i.test(text(html))) throw new Error('Відеосервер повернув сторінку 404. Плеєр може вимагати відкриття зі сторінки джерела.');
        var start = text(html).search(/new\s+Playerjs\s*\(/);
        if (start < 0) throw new Error('Не знайдено відкриту конфігурацію відеоплеєра.');
        var config = playerConfig(html), raw = config.file, tree, out = [];
        if (!raw) throw new Error('Плеєр не віддав прямого потоку.');
        if (Array.isArray(raw)) tree = raw;
        else if (raw.charAt(0) === '[' && /\[\s*\{/.test(raw)) {
            try { tree = JSON.parse(raw); } catch (e) { throw new Error('Не вдалося прочитати список відео.'); }
        } else tree = [{file:raw,subtitle:config.subtitle,skip:config.skip}];
        function walk(items, season, voice, language, subtitles, depth) {
            if (!Array.isArray(items) || depth > 5 || out.length > 2000) return;
            items.forEach(function (item) {
                if (!item || typeof item !== 'object') return;
                var label = plain(item.title), s = seasonNumber(label), v = voice;
                var isVoice = item.folder ? !s : defaults.type === 'movie';
                if (isVoice && foreignVoice(label,defaults.originalLanguage)) return;
                var lang = isVoice ? audioLanguage(label,language,defaults.originalLanguage) : language;
                var subs = own(item,'subtitle') ? subtitlesFrom(item.subtitle) : subtitles;
                if (item.folder) {
                    if (!s && label) v = label;
                    walk(item.folder,s || season,v,lang,subs,depth+1); return;
                }
                var file = text(item.file), qualities = {}, master = '', m;
                if (mediaURL(file) && /\.m3u8(?:\?|$)/i.test(file)) master = file;
                else {
                    var re = /\[(2160|1440|1080|720|480|360)p?\](https:\/\/[^,\s]+)/g;
                    while ((m = re.exec(file))) if (mediaURL(m[2]) && /\.m3u8(?:\?|$)/i.test(m[2])) { qualities[m[1]+'p'] = m[2]; if (!master) master = m[2]; }
                }
                if (!master) return;
                var n = /(?:серія|episode)\s*(\d+)|(\d+)\s*(?:серія|episode)/i.exec(label);
                if (defaults.type === 'tv' && !n && !defaults.episode) return;
                out.push({master:master,qualities:qualities,subtitles:subs,skipSegments:sourceSkip(item.skip),season:defaults.type === 'tv' ? season || defaults.season || 1 : 0,episode:defaults.type === 'tv' ? n ? +(n[1] || n[2]) : defaults.episode : 0,voice:defaults.type === 'movie' && label ? label : v || defaults.voice,audioLanguage:lang,title:label});
            });
        }
        walk(tree,defaults.season || 0,defaults.voice,audioLanguage(defaults.voice,defaults.audioLanguage,defaults.originalLanguage),subtitlesFrom(config.subtitle),0);
        if (!out.length) throw new Error('Немає підтримуваного HLS-потоку.');
        return out;
    }
    var requests = [], activeSession, discoveryTimer, discoveryJob;
    function parallel(items, limit, work, done) {
        var next = 0, running = 0, finished = 0, ended = false;
        if (!items.length) return done();
        function pump() {
            if (ended) return;
            while (running < limit && next < items.length) {
                var item = items[next++]; running++;
                work(item,function () {
                    running--; finished++;
                    if (finished === items.length) { ended = true; done(); }
                    else pump();
                });
            }
        }
        pump();
    }
    // Only called for provider URLs validated by publicRequest. Android owns
    // the native request, so cancel the callback even if the socket stays open.
    // Lampa Android can return a JSON envelope or (older APKs) raw HTML.
    // Keep only the anonymous movie cookie, scoped to this one lookup.
    function androidKinoPage(body,page) {
        var response=body;
        if (typeof body==='string') {
            if (!/^\s*\{/.test(body)) return body;
            try { response=JSON.parse(body); } catch(ignore) { return body; }
        }
        if (!response || typeof response.body!=='string') return body;
        if (response.currentUrl && response.currentUrl!==page.url) return response.body;
        var headers=response.headers || {}, cookies=headers['set-cookie'] || headers['Set-Cookie'] || [];
        if (!Array.isArray(cookies)) cookies=[cookies];
        cookies.forEach(function(value){
            var pair=/^\s*(kv_ps=[^\s;,\x00-\x1f\x7f]{1,2048})(?:;|$)/.exec(text(value));
            if (pair) page.cookie=pair[1];
        });
        return response.body;
    }
    function androidRequest(url,done,timeout,post,ajax,referer,androidPage) {
        var complete=false, params={url:url,dataType:'text',timeout:timeout,headers:{}};
        var readPage=androidPage && url===androidPage.url && /^https:\/\/kinobase\.org\/(film|serial)\//.test(url);
        if (readPage) params.returnHeaders=true;
        else if (androidPage && androidPage.cookie && /^https:\/\/kinobase\.org\/(user_data|vod\/\d+)\?/.test(url))
            params.headers.Cookie=androidPage.cookie;
        function finish(error,body,status) {
            if (complete) return;
            complete=true; root.clearTimeout(timer); done(error,!error && readPage ? androidKinoPage(body,androidPage) : body,status);
        }
        var timer=root.setTimeout(function(){finish(new Error('Android · час очікування вичерпано'),'',0);},timeout);
        if (referer) params.headers.Referer=referer;
        if (ajax) params.headers['X-Requested-With']='XMLHttpRequest';
        if (post) {
            params.headers['Content-Type']='application/x-www-form-urlencoded; charset=UTF-8';
            params.post_data={};
            post.split('&').forEach(function(pair){
                var at=pair.indexOf('=');
                if(at>0)params.post_data[pair.slice(0,at)]=decodeURIComponent(pair.slice(at+1));
            });
        }
        try {
            L.Android.httpReq(params,{
                complite:function(body){finish(null,body,200);},
                error:function(response){
                    var status=Number(response && response.status) || 0;
                    finish(new Error(status?'HTTP '+status:'Android · немає відповіді мережі'),status===403 && uakinoURL(url) ? text(response.responseText) : '',status);
                }
            });
        } catch(e) { if(complete)throw e; finish(new Error('Android · недоступний мережевий API'),'',0); }
        return {abort:function(){complete=true;root.clearTimeout(timer);}};
    }
    function publicRequest(serial, stage, url, callback, post, ajax, referer, androidPage) {
        if (serial !== requestSerial) return;
        if (!providerFor(url) && !embedURL(url) && !mediaURL(url)) return callback(new Error('Непідтримувана адреса джерела.'));
        var completed = false, cancelled = false, req, attempt = 0, session = activeSession;
        var host = (/^https:\/\/([^/]+)\//.exec(url) || [])[1], kino = host === 'kinobase.org';
        var endpoint = kino ? url.replace(/^https:\/\/kinobase\.org/i,'').split(/[?#]/)[0] : '';
        var android = androidNetwork(), platform = android ? 'Android' : 'Samsung';
        var native = (android || !ajax) && session && (kino ? session.kinoNative : session.nativeSources && session.nativeSources[host]);
        // Register one handle for both attempts. Synchronous XHR/worker callbacks
        // must not overwrite a pending fallback or escape Back/card cancellation.
        var handle = {abort:function () { cancelled = true; if (req && req.abort) req.abort(); }};
        requests.push(handle);
        trace(stage,'запит');
        function finish(error,body,status) {
            if (completed || cancelled || serial !== requestSerial) return;
            completed = true;
            var i = requests.indexOf(handle); if (i >= 0) requests.splice(i,1);
            var check=host==='uakino.best' && challenge(text(body));
            if (host==='uakino.best' && (status===403 || check)) {
                if (session) session.uaDenied=true;
                error=new Error(stage+(status===403?' · HTTP 403':'')+(check?' · сайт вимагає перевірку Cloudflare.':' · сайт відхилив запит.'));
                body='';
            }
            if (error && kino) {
                // A 404 can mean a rejected anonymous player session, not a missing title.
                // Keep the exact endpoint, but never include its session query parameters.
                var detail = error.message, network = error.fabornNetwork;
                error = new Error(stage.replace(/^KinoBase\s*·\s*/,'')+' ('+endpoint+'): '+detail);
                error.kinoTransport = true;
                if (status === 404 && endpoint === '/user_data') { error.kinoSession = true; error.message += ' — сесію плеєра не прийнято; можливе блокування cookie.'; }
                // A new native cookie jar must restart at the title page, not
                // replay /user_data or /vod with the browser's anonymous token.
                if (network && !native && /^(?:\/static\/|\/user_data$|\/vod\/)/.test(endpoint)) error.kinoSession = true;
            } else if (error && /Час очікування вичерпано/.test(error.message)) {
                error = new Error(stage+': '+error.message);
            }
            if (error) error.httpStatus = status || 0;
            trace(stage,error ? error.message : 'HTTP '+status);
            callback(error,body);
        }
        function canRetry(error,status) {
            if (androidApp()) return android && error && error.fabornNetwork && !status && session && session === activeSession &&
                (!kino || storage('kino_session','auto') !== 'direct' && /^(?:\/search$|\/(?:film|serial)\/)/.test(endpoint));
            var capable = root.FabornKinoSession || root.Worker && root.WebAssembly && root.Blob && root.URL && root.URL.createObjectURL;
            if (!error || !error.fabornNetwork || status || !session || session !== activeSession || session.nativeUnavailable || !samsungApp() || !capable || ajax) return false;
            if (kino) return storage('kino_session','auto') !== 'direct' && /^(?:\/search$|\/(?:film|serial)\/)/.test(endpoint);
            return Boolean(providerFor(url) || embedURL(url) || mediaURL(url) && /\.m3u8(?:\?|$)/i.test(url));
        }
        function send(useNative,originalError) {
            var ticket = ++attempt;
            var transport = useNative ? (android ? androidRequest : kinoNativeRequest) : xhr;
            var current = transport(url,function (error,body,status) {
                if (completed || cancelled || serial !== requestSerial || ticket !== attempt) return;
                if (!useNative && canRetry(error,status)) {
                    trace(stage,'Прямий запит не відповів · повтор через '+platform);
                    return send(true,error);
                }
                if (useNative && session === activeSession) {
                    session.sourceTransport = session.sourceTransport || {};
                    if (!error) {
                        session.sourceTransport[host] = platform+' · пряме з’єднання';
                        if (kino) { if (!session.kinoNative) save('kino_transport',platform+' · резерв після мережевої помилки'); session.kinoNative = true; }
                        else { session.nativeSources = session.nativeSources || {}; session.nativeSources[host] = true; }
                    } else {
                        session.sourceTransport[host] = error.message;
                        if (/^SOCKETS:/.test(error.message)) session.nativeUnavailable = true;
                        if (originalError) error = new Error(originalError.message+'; '+platform+': '+error.message);
                    }
                    save('source_transport',session.sourceTransport);
                }
                finish(error,body,status);
            },12000,post,ajax,referer,androidPage);
            if (ticket === attempt && !completed && !cancelled) req = current;
            else if (cancelled && current && current.abort) current.abort();
        }
        send(Boolean(native));
        return handle;
    }
    function metadataAuthKey() {
        return JSON.stringify(['uakinogo_server','uakinogo_login','uakinogo_password','uakinogo_key'].map(function (name) { return text(storage(name,'')); }));
    }
    function metadataAuthError() {
        if (metadataDenied && metadataDenied === metadataAuthKey()) return 'Доступ до сервера не надано. Перевір логін і пароль у налаштуваннях Faborn або натисни «Оновити джерела». Інші джерела доступні.';
        metadataDenied = ''; return '';
    }
    function denyMetadata(key) {
        if (key === metadataAuthKey()) metadataDenied = key;
    }
    function retryDiscovery(movie) {
        metadataDenied = ''; startDiscovery(movie);
    }
    function metadataConnection() {
        try {
            var value=text(storage('uakinogo_server','')).trim(), Parser=typeof root.URL==='function'?root.URL:typeof URL==='function'?URL:null;
            if(!value || value.length>2048 || !Parser)return null;
            var url=new Parser(/^[a-z][a-z0-9+.-]*:\/\//i.test(value)?value:'http://'+value);
            var login=text(storage('uakinogo_login','') || decodeURIComponent(url.username || '')),password=text(storage('uakinogo_password','') || decodeURIComponent(url.password || ''));
            if((login || password) && (!/^[A-Za-z0-9_.-]{1,64}$/.test(login) || !password || /[\x00-\x1f\x7f]/.test(password) || unescape(encodeURIComponent(password)).length>256))return null;
            var host=url.hostname,ip=host.split('.').map(Number),local=host==='localhost' || ip.length===4 && ip.every(function(n){return n>=0 && n<=255 && Math.floor(n)===n;}) && (ip[0]===127 || ip[0]===10 || ip[0]===192 && ip[1]===168 || ip[0]===172 && ip[1]>=16 && ip[1]<=31);
            if(url.search || url.hash || url.protocol!=='https:' && !(url.protocol==='http:' && (local || login && password)))return null;
            url.username='';url.password='';
            return {base:url.href.replace(/\/$/,''),authorization:login?'Basic '+root.btoa(unescape(encodeURIComponent(login+':'+password))):storage('uakinogo_key','')?'Bearer '+text(storage('uakinogo_key','')):''};
        } catch(ignore) { return null; }
    }
    function providerPlayer(serial,provider,sourcePage,title,embed,stage,done) {
        publicRequest(serial,stage,embed,function(error,html) {
            var denied=error ? error.httpStatus === 404 || /^HTTP 404$/.test(error.message) : /<title>\s*404 Not Found\s*<\/title>/i.test(text(html));
            if(provider!=='uafix' || !denied || !/^https:\/\/zetvideo\.net\/(?:vod|serial)\/\d+\/?$/.test(embed) || storage('uakinogo_beta','off')!=='on' || !text(storage('uakinogo_server','')).trim())return done(error,html);
            var accessError=metadataAuthError();
            if(accessError)return done(new Error('UAFix · сервер: '+accessError));
            var connection=metadataConnection();
            if(!connection)return done(new Error('UAFix: перевір адресу та облікові дані сервера Faborn.'));
            // A source-page Referer is required by this iframe. Ask the opted-in
            // metadata server for its public config; HLS and video stay direct.
            var request=new root.XMLHttpRequest(),finished=false,authKey=metadataAuthKey();
            function finish(problem,body) {
                if(finished)return;finished=true;
                var index=requests.indexOf(request);if(index>=0)requests.splice(index,1);
                if(serial!==requestSerial)return;
                trace('UAFix · сервер',problem?problem.message:'Конфігурацію отримано; відео напряму');
                done(problem,body);
            }
            request.onload=function() {
                if(request.status!==200) {
                    var authFailed=request.status===401 || request.status===403;
                    if(authFailed && serial===requestSerial)denyMetadata(authKey);
                    return finish(new Error('UAFix · сервер: HTTP '+request.status+(request.status===404?' — онови обробник Ubuntu.':authFailed?' — перевір логін і пароль у налаштуваннях Faborn.':'')));
                }
                try {
                    if(request.responseText.length>2*1024*1024)throw new Error();
                    var data=JSON.parse(request.responseText);
                    if(!data || data.schema!==1 || data.provider!=='uafix' || data.sourcePage!==sourcePage || data.embed!==embed || typeof data.playerHtml!=='string')throw new Error();
                    finish(null,data.playerHtml);
                } catch(ignore) { finish(new Error('UAFix: некоректна відповідь сервера.')); }
            };
            request.onerror=function(){finish(new Error('UAFix: немає з’єднання із сервером Faborn.'));};
            request.ontimeout=function(){finish(new Error('UAFix: сервер не відповів за 20 секунд.'));};
            requests.push(request);trace('UAFix · сервер','Отримання конфігурації плеєра');
            try {
                request.open('POST',connection.base+'/v1/uafix/player',true);request.timeout=20000;
                request.setRequestHeader('Content-Type','application/json');
                if(connection.authorization)request.setRequestHeader('Authorization',connection.authorization);
                request.send(JSON.stringify({movie:{title:text(title.title).slice(0,180),media_type:title.type},sourcePage:sourcePage,embed:embed}));
            } catch(ignore) { finish(new Error('UAFix: не вдалося надіслати запит серверу.')); }
        },null,false,sourcePage);
    }
    function getTitle(serial, provider, movie, url, done, retried) {
        var androidPage=provider.id==='kinobase' && androidApp() ? {url:url} : null;
        publicRequest(serial,provider.name+' · сторінка',url,function (err,body) {
            if (err) return done(err);
            var title, playerError;
            try { title = providerPage(body,url); } catch (e) { return done(e); }
            if (!sameTitle(movie,title,true)) return done(new Error('Назва, рік або тип не збігаються з карткою.'));
            if (commentsUI && sourceCommentsEnabled()) commentsUI.remember(movie,url,body);
            title.originalLanguage = /^[a-z]{2}$/.test(text(movie.original_language)) ? movie.original_language : '';
            title.releases = title.releases.filter(function (r) {
                r.audioLanguage = audioLanguage(r.voice,title.audioLanguage,title.originalLanguage);
                return r.audioLanguage !== 'other';
            });
            if (provider.id === 'kinobase') return kinoStreams(serial,title,function (error,resolved) {
                var session = activeSession;
                if (androidPage && session && session.kinoNative) {
                    save('kino_transport','Android · '+(retried?'повтор · ':'')+(androidPage.cookie?'сесію отримано':'без cookie у відповіді'));
                    androidPage.cookie='';
                }
                if (!error || !error.kinoSession || !session || retried || session.kinoNative && !androidPage || storage('kino_session','auto') === 'direct') return done(error,resolved);
                if (androidApp()) {
                    if (!androidNetwork()) return done(error);
                    session.kinoNative=true;
                    save('kino_transport','Android · нова сесія');
                    return getTitle(serial,provider,movie,url,done,true);
                }
                if (lgApp()) return done(error);
                if (!root.FabornKinoSession && (!root.Worker || !root.WebAssembly)) {
                    error.message += ' Адаптер сесії Samsung у цьому застосунку недоступний.';
                    return done(error);
                }
                // Start from a fresh title page in the same cookie jar as /user_data and /vod.
                // Direct sessions remain first; only the exact rejected-session response retries here.
                session.kinoNative = true;
                session.status.kinobase = 'Повторне отримання сесії через Samsung…';
                save('kino_transport',/HTTP 404/.test(error.message) ? 'Samsung · повтор після /user_data HTTP 404' : 'Samsung · нова сесія після мережевої помилки');
                trace('KinoBase · сесія','Повтор через Samsung');
                getTitle(serial,provider,movie,url,done);
            },androidPage);
            function expand() {
                parallel(title.embeds,2,function (embed,next) {
                    providerPlayer(serial,provider.id,url,title,embed,provider.name+' · сезони й озвучення',function (error,html) {
                        if (error) playerError = error;
                        if (!error) {
                            try {
                                playerEntries(html,title).forEach(function (entry) {
                                    var release = newRelease(title,entry.voice+(title.embeds.length > 1 ? ' · плеєр '+(title.embeds.indexOf(embed)+1) : ''),entry.audioLanguage);
                                    if (release.episodes.some(function (e) { return e.season === entry.season && e.episode === entry.episode; })) return;
                                    entry.id = release.id+'-s'+entry.season+'e'+entry.episode; entry.embed = embed; entry.state = 'pending';
                                    release.episodes.push(entry);
                                });
                            } catch (e) { playerError = e; trace(provider.name+' · список відео',e.message); }
                        }
                        next();
                    });
                },function () { done(!title.releases.length && !title.seasonPages.length ? playerError : null,title); });
            }
            if (title.playlistURL) {
                publicRequest(serial,provider.name+' · список відео',title.playlistURL,function (error,response) {
                    if (error) return title.embeds.length ? expand() : done(error);
                    try {
                        var data = JSON.parse(response);
                        if (!data || typeof data.response !== 'string') throw new Error('Не отримано список відео.');
                        addEpisodeRefs(title,data.response);
                        // Some lists contain one serial player, others one player per episode/voice.
                        if (!title.releases.length) title.embeds = unique(title.embeds.concat(playerRefs(data.response)));
                    } catch (e) { return title.embeds.length ? expand() : done(e); }
                    expand();
                },null,true);
            } else expand();
        },null,false,null,androidPage);
    }
    function mergeTitle(session, title) {
        title.releases.forEach(function (r) {
            var existing = session.title.releases.filter(function (v) { return v.source === r.source && v.voice === r.voice && v.audioLanguage === r.audioLanguage; })[0];
            if (!existing) { session.title.releases.push(r); existing = r; }
            else r.episodes.forEach(function (e) {
                if (!existing.episodes.some(function (v) { return v.season === e.season && v.episode === e.episode; })) existing.episodes.push(e);
            });
        });
        (title.seasonPages || []).forEach(function (p) {
            var season = seasonNumber(p.title);
            if (season && !session.seasonPages.some(function (v) { return v.url === p.url; })) session.seasonPages.push({url:p.url,season:season,source:title.source || 'uakino'});
        });
    }
    // A translated search key is only a hint. Verify each page against the
    // original card so a different movie with the same translation cannot win.
    function ukrainianSearchKey(session,serial,done) {
        var movie=session.movie, tv=session.title.type==='tv', alt=movie.alternative_titles || {};
        var rows=alt.titles || alt.results || [], tmdb=L.Api && L.Api.sources && L.Api.sources.tmdb;
        if (session.ukSearchKey!==undefined) return done(session.ukSearchKey);
        if (session.ukSearchWait) return session.ukSearchWait.push(done);
        if (Array.isArray(rows)) {
            for (var i=0;i<rows.length;i++) {
                if (rows[i] && rows[i].iso_3166_1==='UA' && rows[i].title) return done(rows[i].title);
            }
        }
        if (!tmdb || !tmdb.get || movie.source && movie.source!=='tmdb' || !/^\d+$/.test(text(movie.id))) return done('');
        session.ukSearchWait=[done];
        var timer=root.setTimeout(finish,2500);
        function finish(card) {
            if (!session.ukSearchWait || serial!==requestSerial || session!==activeSession) return;
            root.clearTimeout(timer);
            var wait=session.ukSearchWait;
            session.ukSearchWait=null;
            session.ukSearchKey=card && text(card.id)===text(movie.id) ? text(tv?card.name:card.title) : '';
            wait.forEach(function(cb){cb(session.ukSearchKey);});
        }
        try { tmdb.get((tv?'tv/':'movie/')+movie.id,{langs:'uk-UA'},finish,function(){finish();}); }
        catch(e) { if (!session.ukSearchWait) throw e; finish(); }
    }
    // Only retain public player references. Recheck the player and HLS before
    // offering a cached entry. Never persist signed media URLs or cookies.
    function uaKey(session) {
        if (!(androidApp() || samsungApp() || lgApp()) || !/^tmdb-(movie|tv)-\d+$/.test(session.title.id) ||
            session.movie.source && session.movie.source!=='tmdb' || !session.title.year) return '';
        return [timelineOwner(),session.title.id,session.title.year,session.season,session.episode].join('|');
    }
    function uaRefs(key) {
        var list=storage('ua_refs',[]), now=Date.now();
        return Array.isArray(list) ? list.filter(function(r){
            return r && (!key || r.key===key) && now>=r.at && now-r.at<7*86400000 &&
                typeof r.voice==='string' && typeof r.lang==='string' && typeof r.track==='string' &&
                uakinoURL(r.page) && pageID(r.page) && embedURL(r.embed) && !/[?#]/.test(r.page+r.embed);
        }) : [];
    }
    function rememberUA(session,r,e) {
        if (r.source!=='uakino' || e.uaSaved || !e.embed || !r.sourcePage || /[?#]/.test(r.sourcePage+e.embed)) return;
        var key=uaKey(session);
        if (!key || e.season!==session.season || e.episode!==session.episode) return;
        var list=uaRefs().filter(function(row){return row.key!==key || row.voice!==r.voice || row.lang!==r.audioLanguage;});
        list.unshift({key:key,at:Date.now(),page:r.sourcePage,embed:e.embed,voice:r.voice,track:e.voice || r.voice,lang:r.audioLanguage});
        save('ua_refs',list.slice(0,40));
    }
    function restoreUA(session) {
        var key=uaKey(session), count=0;
        if (!key) return false;
        uaRefs(key).forEach(function(row){
            var title={id:'uakino-'+pageID(row.page)+'-saved-'+count,source:'uakino',sourcePage:row.page,releases:[]};
            var r=newRelease(title,row.voice,row.lang);
            r.episodes.push({id:r.id+'-s'+session.season+'e'+session.episode,season:session.season,episode:session.episode,
                voice:row.track,embed:row.embed,state:'pending',uaSaved:true});
            mergeTitle(session,title);
            count++;
        });
        return count>0;
    }
    function discoverProvider(serial,session,provider,done) {
        var movie = session.movie;
        var queries = unique([movie.title || movie.name,movie.original_title || movie.original_name].map(function (s) { return text(s).replace(/[«»“”"'’]/g,'').trim().substr(0,100); }));
        if (provider.id === 'kinobase') queries.reverse();
        var index = 0, localized=false, kino=provider.id==='kinobase';
        var extendedSearch=(androidApp() || samsungApp() || lgApp()) && (provider.id==='uaserials' || provider.id==='uafix');
        function searchNext() {
            if (serial!==requestSerial || session!==activeSession) return;
            if (index >= queries.length && extendedSearch && !localized) {
                localized=true;
                return ukrainianSearchKey(session,serial,function(key){
                    key=text(key).trim().substr(0,100);
                    if (key && queries.indexOf(key)<0) queries.push(key);
                    searchNext();
                });
            }
            if (index >= queries.length) return done('Назву не знайдено');
            var query = queries[index++], form='do=search&subaction=search&from_page=1&story='+encodeURIComponent(query);
            var useGet=extendedSearch && (index>1 || localized);
            var url=provider.origin+provider.search+(kino ? encodeURIComponent(query) : useGet ? '?'+form : '');
            publicRequest(serial,provider.name+' · пошук',url,function (err,body) {
                if (err) return done(err.message);
                var results;
                try { results = providerSearch(body,provider).filter(function (r) { return provider.id === 'kinobase' ? kinoCandidate(movie,r) : sameTitle(movie,r,false); }); } catch (e) { return done(e.message); }
                if (!results.length) return searchNext();
                var count = 0, lastError = '', transportError = '';
                // KinoBase replaces its anonymous player cookie on every title page.
                // Parallel candidates can invalidate the first film's /user_data request.
                parallel(results.slice(0,6),provider.id === 'kinobase' ? 1 : 2,function (row,next) {
                    getTitle(serial,provider,movie,row.url,function (error,title) {
                        if (error) {
                            if (error.kinoTransport && !transportError) transportError = error.message;
                            if (!lastError || /не збігаються/.test(lastError)) lastError = error.message;
                        }
                        else { mergeTitle(session,title); count += title.releases.length; }
                        next();
                    });
                },function () {
                    if (!count && !transportError && index < queries.length && /не збігаються/.test(lastError)) return searchNext();
                    done(count ? 'Знайдено' : transportError || lastError || 'Немає підтримуваного плеєра');
                });
            },kino || useGet ? null : form);
        }
        searchNext();
    }
    function loading(session,label) {
        if (session) session.screen = 'loading';
        if (canPresent() && session) return showPresentation(session,null,label);
        select(NAME+' · '+label,[{title:'Шукаю доступне відео…',subtitle:'UAKino · UASerials · UAFix · KinoBase · Назад — скасувати',action:'wait'}],function () { loading(session,label); },restore);
    }
    function open(movie,resumeRow) {
        rememberController();
        startDiscovery(movie || {},resumeRow);
    }
    function startDiscovery(movie,resumeRow) {
        cancelCardLab();
        stopKinoSession();
        cancelPending();
        var serial = requestSerial, tv = Boolean(movie.name || movie.first_air_date || movie.media_type === 'tv');
        var title = {id:'tmdb-'+(tv ? 'tv-' : 'movie-')+(movie.id || normalize(movie.original_title || movie.original_name || movie.title || movie.name)),title:movie.title || movie.name || movie.original_title || movie.original_name || NAME,originalTitle:movie.original_title || movie.original_name || '',year:parseInt(text(movie.release_date || movie.first_air_date).substr(0,4),10) || 0,type:tv ? 'tv' : 'movie',releases:[]};
        title.originalLanguage = /^[a-z]{2}$/.test(text(movie.original_language)) ? movie.original_language : '';
        var last = storage('position_'+title.id,{});
        var session = {movie:movie,title:title,season:tv ? +last.season || 1 : 0,episode:tv ? +last.episode || 1 : 0,seasonPages:[],visited:{},status:{},ready:false};
        if (resumeRow) {
            session.season=tv ? +resumeRow.season || 1 : 0;session.episode=tv ? +resumeRow.episode || 1 : 0;
            var hint=last.resume,owner=timelineOwner();
            if (!hint || hint.owner!==owner || +last.season!==session.season || +last.episode!==session.episode) hint=null;
            session.resumeOwner=owner;session.headerResume={owner:owner,hint:hint};
            if(hint){session.languagePreference=hint.language;session.qualityPreference=hint.quality;}
        }
        session.catalog = {direct:true,unified:true,titles:[title],session:session};
        activeSession = session; directTrace = []; save('direct_trace',[]); lastDiagnostic = '';
        save('kino_transport','Звичайний запит');
        save('source_transport',{});
        loading(session,'пошук');
        var job = {session:session,pending:PROVIDERS.length+1,started:false,update:null,serial:serial};
        discoveryJob = job; session.searching = true;
        function beginSelection() {
            if (serial !== requestSerial || job.started) return;
            job.started = true; root.clearTimeout(job.preview);
            prepareSelection(session,true);
        }
        function finished() {
            if (serial !== requestSerial) return;
            job.pending--;
            if (job.update) job.update();
            else if (!job.pending) beginSelection();
        }
        // Show verified results without discarding the slower provider's response.
        job.preview = root.setTimeout(beginSelection,24000);
        job.deadline = root.setTimeout(function () {
            if (serial !== requestSerial) return;
            Object.keys(session.status).forEach(function (id) {
                if (/Очікування|Повторне отримання/.test(session.status[id])) session.status[id] = 'Час очікування вичерпано. Спробуйте «Оновити джерела».';
            });
            trace('Пошук','Фонову перевірку завершено за лімітом 60 с');
            cancelPending(); session.ready = true;
            if (session.screen === 'sources' || session.screen === 'loading') renderSources(session);
            else learnSourceQuality(session);
        },60000);
        var completed = false, req = loadCatalog(false,function (error,catalog) {
            completed = true;
            if (serial !== requestSerial) return;
            if (!error) catalog.titles.filter(function (t) { return sameTitle(movie,t,true); }).forEach(function (t) {
                // Keep the known working streams as a fallback; resolve fresh links on selection.
                var copy = JSON.parse(JSON.stringify(t)); mergeTitle(session,copy);
            });
            finished();
        });
        if (!completed) requests.push(req);
        PROVIDERS.forEach(function (provider) {
            session.status[provider.id] = 'Очікування відповіді';
            discoverProvider(serial,session,provider,function (status) {
                if (provider.id==='uakino' && session.uaDenied && status!=='Знайдено' && restoreUA(session))
                    status+=' Перевірка збережених плеєрів.';
                session.status[provider.id] = status; finished();
            });
        });
        // Only the new explicit beta opt-in can start the server-backed adapter.
        if (activeSession === session && !session.resumeLaunching && storage('uakinogo_beta','off') === 'on') startCardLab(session);
    }
    function resolveEpisode(serial,title,release,episode,done,force) {
        if (episode.lab) return done();
        if (!force && episode.resolvedAt && Date.now()-episode.resolvedAt < 60000) return done();
        function verify(entry) {
            episodeRequest(serial,entry,entry.master,sourceName(release.source)+' · якість',function (err,body) {
                if (err) {
                    if (episode.embed && entry === episode && !force) { force = true; return embed(episode.embed); }
                    return done(err);
                }
                try {
                    var qualities = parseMaster(body,entry.master);
                    if (entry.kino) {
                        var top = qualityNames(entry)[0], actual = Object.keys(qualities);
                        if (actual.length && actual.indexOf(top) < 0) throw new Error('KinoBase: маніфест не підтверджує заявлену якість.');
                    } else if (Object.keys(qualities).length) entry.qualities = qualities;
                    episode.master = entry.master; episode.qualities = entry.qualities || {};
                    episode.skipSegments = entry.skipSegments || [];
                    episode.skipByQuality = entry.skipByQuality || null;
                    if (entry.kino) { episode.mirrors = entry.mirrors; episode.kinoFetched = entry.kinoFetched; }
                    episode.subtitles = entry.subtitles || []; episode.embeddedSubtitles = /#EXT-X-MEDIA:[^\r\n]*TYPE=SUBTITLES/.test(body);
                    episode.resolvedAt = Date.now(); episode.state = 'resolved'; episode.error = '';
                    done();
                } catch (e) { done(e); }
            });
        }
        function embed(url,fallback) {
            var fail = fallback || done;
            providerPlayer(serial,release.source,episode.page || release.sourcePage,title,url,sourceName(release.source)+' · плеєр',function (err,body) {
                if (err) return fail(err);
                try {
                    var entries = playerEntries(body,{type:title.type,season:episode.season,episode:episode.episode,voice:release.voice,audioLanguage:release.audioLanguage,originalLanguage:title.originalLanguage});
                    var candidates = entries.filter(function (e) { return e.season === episode.season && e.episode === episode.episode; });
                    var entry = candidates.filter(function (e) { return e.voice === (episode.voice || release.voice) && e.audioLanguage === release.audioLanguage; })[0] || (candidates.length === 1 && candidates[0].audioLanguage === release.audioLanguage ? candidates[0] : null);
                    if (!entry) throw new Error('Цю серію або озвучення не знайдено в плеєрі.');
                    episode.embed = url; verify(entry);
                } catch (e) { fail(e); }
            });
        }
        if (episode.kino && (force || !episode.kinoFetched || Date.now()-episode.kinoFetched >= 60000)) {
            kinoRefresh(serial,title,release,episode,function (err,entry) { if (err) done(err); else verify(entry); });
        } else if (episode.page) {
            publicRequest(serial,sourceName(release.source)+' · серія',episode.page,function (err,body) {
                if (err) return done(err);
                var refs = playerRefs(text(body).split(/<[^>]+id=["']dle-comments/i)[0]);
                if (!refs.length) return done(new Error('На сторінці серії немає підтримуваного плеєра.'));
                var index = 0;
                function next(error) {
                    if (index >= refs.length) return done(error || new Error('Плеєри серії недоступні.'));
                    embed(refs[index++],next);
                }
                next();
            });
        } else if (episode.embed && (!episode.master || force || storage('skip_source','off') === 'on' && !own(episode,'skipSegments'))) embed(episode.embed);
        else if (episode.master) verify(episode);
        else done(new Error('Джерело не віддало посилання на відео.'));
    }
    function episodeRequest(serial,episode,url,stage,done) {
        var q = Object.keys(episode.qualities || {}).filter(function (key) { return episode.qualities[key] === url; })[0];
        var mirrors = unique([url].concat(episode.kino && episode.mirrors && episode.mirrors[q] || [])), index = 0;
        function attempt() {
            var next = mirrors[index++];
            publicRequest(serial,stage,next,function (err,body) {
                if (!err && !/^\s*#EXTM3U/.test(body)) err = new Error('Замість HLS отримано іншу сторінку.');
                if (err) { if (index < mirrors.length) return attempt(); return done(err); }
                if (next !== url) {
                    if (q) episode.qualities[q] = next;
                    if (episode.master === url) episode.master = next;
                }
                if (episode.kino && q) {
                    if (!episode.streamInfo) episode.streamInfo = {};
                    episode.streamInfo[q] = hlsSummary(body);
                }
                done(null,body);
            });
        }
        attempt();
    }
    function prepareSelection(session,continuing) {
        var live = continuing && discoveryJob && discoveryJob.session === session ? discoveryJob : null;
        if (!live) cancelPending();
        var serial = requestSerial;
        activeSession = session; session.ready = false;
        if (session.labStarted && lab4k && session.labSelection !== session.season+':'+session.episode && session.labPending !== session.season+':'+session.episode) {
            session.labPending = session.season+':'+session.episode;
            lab4k.episode(session.season,session.episode);
        }
        loading(session,'перевірка джерел');
        var pages = session.seasonPages.filter(function (p) { return p.season === session.season && !session.visited[p.url]; });
        var checked = [], queue = [], running = 0, pumping = false, pagesReady = false;
        function present() {
            if (serial !== requestSerial) return;
            session.ready = true;
            if (session.afterPrepare) { session.afterPrepare = false; chooseEpisode(session); }
            else if (session.screen === 'sources' || session.screen === 'loading') renderSources(session);
            else learnSourceQuality(session);
        }
        function complete() {
            if (serial !== requestSerial) return;
            if (!live || !live.pending) cancelPending();
            presentAfterCancel();
        }
        function presentAfterCancel() {
            session.ready = true;
            if (session.afterPrepare) { session.afterPrepare = false; chooseEpisode(session); }
            else if (session.screen === 'sources' || session.screen === 'loading') renderSources(session);
            else learnSourceQuality(session);
        }
        function pump() {
            if (pumping || serial !== requestSerial) return;
            pumping = true;
            while (running < 4 && queue.length && serial === requestSerial) {
                (function(task) {
                    running++;
                    resolveEpisode(serial,session.title,task.release,task.episode,function (err) {
                        if (serial !== requestSerial) return;
                        if (err) { task.episode.error = err.message; task.episode.resolvedAt = 0; trace(sourceName(task.release.source)+' · потік',err.message); }
                        else if (task.episode.resolvedAt) rememberUA(session,task.release,task.episode);
                        running--;
                        if (live && session.ready && !live.paint) live.paint = root.setTimeout(function () { live.paint=null;present(); },180);
                        pump();
                    });
                }(queue.shift()));
            }
            pumping = false;
            if (!running && !queue.length) complete();
        }
        function resolveRows() {
            if (!pagesReady || serial !== requestSerial) return;
            session.title.releases.forEach(function (r) {
                r.episodes.filter(function (e) { return e.season === session.season && e.episode === session.episode && checked.indexOf(e)<0; }).forEach(function (e) { checked.push(e);queue.push({release:r,episode:e}); });
            });
            queue.sort(function(a,b){return (parseInt(qualityNames(b.episode)[0],10)||0)-(parseInt(qualityNames(a.episode)[0],10)||0);});
            pump();
        }
        if (live) live.update = resolveRows;
        discoveryTimer = root.setTimeout(function () {
            if (serial !== requestSerial) return;
            trace('Джерела',live ? 'Перевірка триває у фоні' : 'Час перевірки вичерпано');
            if (live) present(); else complete();
        },20000);
        parallel(pages,3,function (p,next) {
            session.visited[p.url] = true;
            var provider = PROVIDERS.filter(function (v) { return v.id === p.source; })[0];
            if (p.source === 'uafix') {
                publicRequest(serial,'UAFix · сезон',p.url,function (error,html) {
                    if (!error) {
                        var t = {id:'uafix-season-'+p.season,source:'uafix',sourcePage:p.url.replace(/sezon-\d+\/$/,''),voice:'Українське озвучення',audioEvidence:'Українські серії на сторінці серіалу',releases:[],seasonPages:[]};
                        addFixEpisodes(t,cleanMarkup(html)); mergeTitle(session,t);
                    }
                    next();
                });
            } else getTitle(serial,provider,session.movie,p.url,function (error,t) { if (!error) mergeTitle(session,t); next(); });
        },function(){pagesReady=true;resolveRows();});
    }
    function sourceName(id) {
        if (id === 'uakinogo') return 'UAKinogo / Alloha';
        var p = PROVIDERS.filter(function (v) { return v.id === id; })[0];
        return p ? p.name : id === 'kinoukr' ? 'KinoUkr' : id;
    }
    function qualityLabel(value) { return value === 'best' ? 'Найкраща' : value === '2160p' ? '4K · 2160p' : value === 'auto' ? 'Авто' : value; }
    var SOURCE_LANGUAGES = {uk:'Українська',en:'English',ru:'Російська',all:'Усі мови'};
    function sourceLanguage(session) {
        var value = session.languagePreference || storage('audio_language','uk');
        return Object.prototype.hasOwnProperty.call(SOURCE_LANGUAGES,value) ? value : 'uk';
    }
    function changeSourceLanguage(session,value) {
        if (activeSession !== session || !Object.prototype.hasOwnProperty.call(SOURCE_LANGUAGES,value)) return;
        session.headerResume=null;
        session.languagePreference = value; session.qualityPreference = 'best'; session.focusVoice = '';
        session.uiFocus = 'lang-'+value; save('audio_language',value); save('quality','best');
        renderSources(session);
    }
    function qualityBadge(value) {
        return '<span class="fbr-stream-quality'+(value === '2160p' ? ' fbr-stream-uhd' : '')+'">'+escapeHTML(qualityLabel(value))+'</span>';
    }
    function rememberQuality(session,value) {
        if (!session) return;
        session.qualityPreference = value; save('quality',value);
    }
    function playbackLanguage(session,release) {
        var language = release.audioLanguage || 'uk';
        if (sourceLanguage(session) !== 'all' && sourceLanguage(session) !== language) session.languagePreference = Object.prototype.hasOwnProperty.call(SOURCE_LANGUAGES,language) ? language : 'all';
    }
    function missingLanguage(view) { return view.language !== 'all' && !view.groups.length && !view.qualities.length; }
    function sourceRequestFailed(session) {
        return session && PROVIDERS.some(function (provider) { return /Мережа|CORS|TLS|HTTP |SOCKETS|WASM|Час очікування|Не вдалося надіслати/.test(session.status[provider.id] || ''); });
    }
    function emptySourceTitle(view,session) {
        if (!view.sources.length && sourceRequestFailed(session)) return 'Не вдалося перевірити всі джерела';
        return missingLanguage(view) ? 'Немає озвучення: '+SOURCE_LANGUAGES[view.language] : 'Потоку поки немає';
    }
    function voiceLabel(release, episode) {
        // The player number distinguishes mirrors, not translations. Keep the original release for playback.
        var label = plain(episode.voice || release.voice).replace(/\s*·\s*плеєр\s+\d+$/i,'').trim();
        if (release.source === 'kinobase') label = label.replace(/^(?:Профессиональный|Любительский)\s+(?:многоголосый|двухголосый|одноголосый)\s+/i,'').replace(/^Дублированный\s+(?=\S)/i,'');
        return label || defaultVoice(release.audioLanguage);
    }
    function sourceGroups(session) {
        var entries = [], values = [], sources = [], language = sourceLanguage(session), preferredSource = storage('source','uakino');
        session.title.releases.forEach(function (r) {
            r.episodes.forEach(function (e) {
                if (e.season !== session.season || e.episode !== session.episode || !e.resolvedAt || e.error) return;
                sources.push(r.source);
                if (language !== 'all' && (r.audioLanguage || 'uk') !== language) return;
                var qualities = qualityNames(e); if (!qualities.length) qualities = ['auto'];
                values = values.concat(qualities);
                entries.push({release:r,episode:e,qualities:qualities});
            });
        });
        values = unique(values).sort(function (a,b) { return (parseInt(b,10) || 0)-(parseInt(a,10) || 0); });
        var preference = session.qualityPreference || storage('quality','best'), selected = values[0], limit = parseInt(preference,10);
        if (values.indexOf(preference) >= 0) selected = preference;
        else if (limit) {
            var lower = values.filter(function (q) { return parseInt(q,10) <= limit; });
            var numeric = values.filter(function (q) { return q !== 'auto'; });
            selected = lower[0] || numeric[numeric.length-1] || selected;
        }
        var groups = [], byVoice = Object.create(null);
        entries.forEach(function (entry,index) { entry.value = preference === 'best' ? entry.qualities[0] : selected; entry.order = index; });
        entries.sort(function (a,b) { return (parseInt(b.value,10) || 0)-(parseInt(a.value,10) || 0) || (b.release.source === preferredSource ? 1 : 0)-(a.release.source === preferredSource ? 1 : 0) || a.order-b.order; }).forEach(function (entry) {
            if (entry.qualities.indexOf(entry.value) < 0) return;
            var voice = voiceLabel(entry.release,entry.episode), language = entry.release.audioLanguage || 'uk', key = language+':'+(normalize(voice) || voice);
            var group = byVoice[key];
            if (!group) { group = {key:key,voice:voice,language:language,quality:entry.value,entries:[]}; byVoice[key] = group; groups.push(group); }
            group.entries.push({release:entry.release,episode:entry.episode,value:entry.value});
        });
        var languageOrder = {uk:0,en:1,original:2,ru:3};
        groups.forEach(function (g,index) { g.order = index; });
        groups.sort(function (a,b) { return (languageOrder[a.language] === undefined ? 4 : languageOrder[a.language])-(languageOrder[b.language] === undefined ? 4 : languageOrder[b.language]) || a.order-b.order; });
        return {qualities:values,quality:preference === 'best' ? 'best' : selected,groups:groups,language:language,sources:unique(sources)};
    }
    function selectStream(session, row, fromStart) {
        if (activeSession !== session) return;
        session.headerResume=null;
        save('source',row.release.source);
        // Playback receives a real resolution; the UI keeps the user's Best/manual mode.
        session.qualityPreference = session.qualityPreference || storage('quality','best');
        if (row.episode.lab) {
            if (!lab4k || storage('uakinogo_beta','off') !== 'on') return startDiscovery(session.movie);
            save('last_launch',session.title.title+' · '+row.value+' · UAKinogo / Alloha · '+voiceLabel(row.release,row.episode)+' · підготовка потоку');
            save('last_error','');save('stream_format','UAKinogo / Alloha · перевірка вибраного потоку');
            cancelPending(); stopKinoSession();
            session.labChosen = row; session.labFromStart = Boolean(fromStart); session.labLaunching = true; session.screen = 'labplayer';
            closePresentation(); L.Select.hide();
            lab4k.playChoice({season:row.episode.season,episode:row.episode.episode,label:row.release.voice,language:row.release.audioLanguage,quality:row.value});
            return;
        }
        if (lab4k && lab4k.cancel) lab4k.cancel(true);
        launch(session.movie,session.catalog,session.title,row.release,row.episode,row.value,fromStart);
    }
    function chooseSource(session, group) {
        session.headerResume=null;
        session.screen = 'voice-sources';
        var totals = {}, seen = {};
        group.entries.forEach(function (entry) { var id = entry.release.source; totals[id] = (totals[id] || 0)+1; });
        var preferred = group.entries[0];
        select(group.voice,group.entries.map(function (entry) {
            var id = entry.release.source; seen[id] = (seen[id] || 0)+1;
            return {title:sourceName(id)+(totals[id] > 1 ? ' · варіант '+seen[id] : ''),subtitle:group.voice+' · '+qualityLabel(entry.value),action:'play',release:entry.release,episode:entry.episode,value:entry.value,selected:entry === preferred};
        }),function (row) { selectStream(session,row); },function () { renderSources(session); });
    }
    function chooseQuality(session, view) {
        session.headerResume=null;
        session.screen = 'quality';
        select('Якість · '+SOURCE_LANGUAGES[view.language],['best'].concat(view.qualities).map(function (q) { return {title:qualityLabel(q),value:q,selected:q === view.quality}; }),function (row) {
            session.qualityPreference = row.value; save('quality',row.value); renderSources(session);
        },function () { renderSources(session); });
    }
    function chooseLanguage(session,view) {
        session.screen = 'language';
        select('Мова озвучення',Object.keys(SOURCE_LANGUAGES).map(function (value) { return {title:SOURCE_LANGUAGES[value],value:value,selected:value === view.language}; }),function (row) {
            changeSourceLanguage(session,row.value);
        },function () { renderSources(session); });
    }
    function resumeHeaderStream(session) {
        var pending=session.headerResume;if(!pending)return false;
        if(pending.owner!==timelineOwner()){restore();notify('Профіль змінився. Обери перегляд у поточному профілі.');return true;}
        var hint=pending.hint,match;
        if(hint)session.title.releases.some(function(release){
            if(release.source!==hint.source || (release.audioLanguage || 'uk')!==hint.language)return false;
            return release.episodes.some(function(episode){
                if(episode.season!==session.season || episode.episode!==session.episode || !episode.resolvedAt || episode.error || qualityNames(episode).indexOf(hint.quality)<0 || voiceLabel(release,episode)!==hint.voice)return false;
                match={release:release,episode:episode,value:hint.quality};return true;
            });
        });
        if(match){session.headerResume=null;session.resumeLaunching=true;selectStream(session,match);return true;}
        // Wait for a saved provider, but never silently substitute another voice
        // or quality. Older history has only a timecode and needs one selection.
        if(hint && (session.searching || hint.source==='uakinogo' && (session.labPending || !session.labStarted && storage('uakinogo_beta','off')==='on')))return false;
        session.headerResume=null;
        notify(hint ? 'Попередній потік недоступний. Обери джерело — позицію збережено.' : 'Обери джерело для продовження зі збереженої позиції.');
        return false;
    }
    function continueProfileCurrent(session) {
        if(!session || session.resumeOwner===undefined || session.resumeOwner===timelineOwner())return true;
        restore();notify('Профіль змінився. Обери перегляд у поточному профілі.');return false;
    }
    function renderSources(session) {
        if (activeSession !== session) return;
        if(resumeHeaderStream(session))return;
        session.screen = 'sources';
        learnSourceQuality(session);
        var rows = [], view = sourceGroups(session);
        var status = Object.keys(session.status).map(function (id) {
            var errors = [];
            session.title.releases.filter(function (r) { return r.source === id; }).forEach(function (r) {
                r.episodes.filter(function (e) { return e.season === session.season && e.episode === session.episode && e.error; }).forEach(function (e) { errors.push(e.error); });
            });
            return sourceName(id)+': '+(unique(errors).join('; ') || session.status[id]);
        });
        save('source_status',status);
        if (canPresent()) return showPresentation(session,view);
        rows.push({title:'Мова: '+SOURCE_LANGUAGES[view.language],subtitle:'Найкращий потік обраною мовою',action:'language'});
        if (view.qualities.length) rows.push({title:'Якість: '+qualityLabel(view.quality),subtitle:'Змінити якість',action:'quality'});
        if (session.title.type === 'tv') rows.push({title:'Сезон '+session.season+' · Серія '+session.episode,subtitle:'Змінити сезон або серію',action:'episode',selected:session.uiFocus === 'episode'});
        var last = lastPosition(session);
        if (last) rows.push({title:'Ви дивилися S'+last.season+'E'+last.episode,subtitle:progressLabel(last),action:'last'});
        var focused = view.groups.filter(function (group) { return group.key === session.focusVoice; })[0] || view.groups[0];
        var progress = progressFor(session);
        if (focused && canResume(progress)) {
            var next = focused.entries[0];
            rows.push({title:'Продовжити з '+clockLabel(progress.time),subtitle:focused.voice+' · '+qualityLabel(next.value)+' · '+sourceName(next.release.source),action:'play',group:focused,release:next.release,episode:next.episode,value:next.value});
        }
        if (focused && (+progress.time > 0 || +progress.percent > 0)) rows.push({title:'З початку',subtitle:'Запустити цей фільм або серію з 00:00',action:'restart',entry:focused.entries[0]});
        view.groups.forEach(function (group) {
            var entry = group.entries[0], many = group.entries.length > 1;
            var names = unique(group.entries.map(function (item) { return sourceName(item.release.source); }));
            rows.push({title:languageLabel(group.language)+group.voice,subtitle:qualityLabel(group.quality)+' · '+(many ? 'Джерела: ' : '')+names.join(', ')+subtitleHint(entry.episode),action:many ? 'sources' : 'play',group:group,release:entry.release,episode:entry.episode,value:entry.value,selected:session.uiFocus !== 'episode' && group === focused});
        });
        if (session.searching) rows.push({title:'Ще перевіряємо джерела…',subtitle:'Нові якості з’являться автоматично.',action:'wait'});
        if (!view.groups.length && !session.searching) rows.push({title:emptySourceTitle(view,session),subtitle:sourceRequestFailed(session) ? 'Причини недоступності вказані нижче. Можна повторити пошук.' : 'Можна змінити мову або повторити пошук.',action:'retry'});
        if (missingLanguage(view)) rows.push({title:'Показати всі мови',action:'all-languages'});
        if (session.status.uakinogo && view.sources.indexOf('uakinogo') < 0) rows.push({title:'UAKinogo · бета',subtitle:session.status.uakinogo,action:'labstatus'});
        var issue = kinoIssue(session,view);
        if (issue) rows.push({title:issue.title,subtitle:issue.message,action:'kinostatus'});
        sourceIssues(session,view).forEach(function (item) { rows.push({title:item.title,subtitle:item.message,action:'sourcestatus',source:item.id}); });
        rows.push({title:'Оновити джерела',action:'retry'});
        select(NAME+(session.title.type === 'tv' ? ' · S'+session.season+'E'+session.episode : ' · '+session.title.title),rows,function (row) {
            if (row.action === 'wait') return renderSources(session);
            if (row.action === 'labstatus') return cardLabDetails(session);
            if (row.action === 'kinostatus') return kinoDetails(session);
            if (row.action === 'sourcestatus') return sourceDetails(session,row.source);
            if (row.action === 'language') return chooseLanguage(session,view);
            if (row.action === 'all-languages') return changeSourceLanguage(session,'all');
            if (row.action === 'quality') return chooseQuality(session,view);
            if (row.action === 'episode') return chooseSeason(session);
            if (row.action === 'last') return returnToLast(session);
            if (row.action === 'retry') return retryDiscovery(session.movie);
            if (row.action === 'restart') return selectStream(session,row.entry,true);
            session.focusVoice = row.group.key;
            if (row.action === 'sources') return chooseSource(session,row.group);
            selectStream(session,row);
        },restore);
    }
    function kinoIssue(session,view) {
        if (view.groups.some(function (g) { return g.entries.some(function (entry) { return entry.release.source === 'kinobase'; }); })) return null;
        if (!session.status.kinobase) return null;
        var errors = [], qualities = [], matchingLanguage = false;
        session.title.releases.filter(function (r) { return r.source === 'kinobase'; }).forEach(function (r) {
            r.episodes.filter(function (e) { return e.season === session.season && e.episode === session.episode; }).forEach(function (e) {
                if (e.error) errors.push(e.error);
                else if (e.resolvedAt) { qualities = qualities.concat(qualityNames(e)); if (view.language === 'all' || (r.audioLanguage || 'uk') === view.language) matchingLanguage = true; }
            });
        });
        if (qualities.length) return matchingLanguage ? {title:'KinoBase · інша якість',message:'Доступно: '+unique(qualities).join(', ')+'. Змініть якість вище.'} : null;
        if (!errors.length && session.status.kinobase === 'Назву не знайдено') return {title:'KinoBase · немає збігу',message:'Пошук відповів, але серіал або фільм із назвою та роком цієї картки не знайдено.'};
        return {title:'KinoBase · недоступне',message:unique(errors).join('; ') || (session.status.kinobase === 'Знайдено' ? 'Для цієї серії немає перевіреного потоку.' : session.status.kinobase)};
    }
    function kinoDetails(session) {
        session.screen = 'kinostatus';
        var issue = kinoIssue(session,sourceGroups(session));
        select('KinoBase',[{title:issue ? issue.message : 'Джерело доступне',action:'back'},{title:'Оновити джерела',action:'retry'},{title:'До озвучень',action:'back'}],function (row) {
            if (row.action === 'retry') retryDiscovery(session.movie);
            else renderSources(session);
        },function () { renderSources(session); });
    }
    function sourceIssues(session,view) {
        var issues = [];
        if (view.sources.length) return issues;
        PROVIDERS.forEach(function (provider) {
            if (provider.id === 'kinobase' || view.sources.indexOf(provider.id) >= 0) return;
            var message = session.status[provider.id], errors = [];
            session.title.releases.filter(function (r) { return r.source === provider.id; }).forEach(function (r) {
                r.episodes.forEach(function (e) { if (e.season === session.season && e.episode === session.episode && e.error) errors.push(e.error); });
            });
            message = unique(errors).join('; ') || message;
            if (!message || message === 'Знайдено' || /^(?:Очікування|Повторне отримання)/.test(message)) return;
            if (message === 'Назву не знайдено' && view.groups.length) return;
            issues.push({id:provider.id,title:provider.name+(message === 'Назву не знайдено' ? ' · немає збігу' : ' · недоступне'),message:message});
        });
        return issues;
    }
    function sourceDetails(session,id) {
        session.screen = 'sourcestatus';
        var issue = sourceIssues(session,sourceGroups(session)).filter(function (item) { return item.id === id; })[0];
        select(sourceName(id),[{title:issue ? issue.message : 'Джерело доступне',action:'back'},{title:'Оновити джерела',action:'retry'},{title:'До озвучень',action:'back'}],function (row) {
            if (row.action === 'retry') retryDiscovery(session.movie);
            else renderSources(session);
        },function () { renderSources(session); });
    }
    function chooseSeason(session) {
        session.headerResume=null;
        session.screen = 'seasons';
        var values = unique(session.title.releases.reduce(function (all,r) { return all.concat(r.episodes.map(function (e) { return e.season; })); },[]).concat(session.seasonPages.map(function (p) { return p.season; })).concat((session.labEpisodes || []).map(function (e) { return e.season; }))).sort(function (a,b) { return a-b; });
        select('Оберіть сезон',values.map(function (s) { return {title:'Сезон '+s,value:s,selected:s === session.season}; }),function (row) {
            session.season = row.value;
            session.episode = 1; session.afterPrepare = true; prepareSelection(session);
        },function () { renderSources(session); });
    }
    function chooseEpisode(session, direct) {
        session.headerResume=null;
        var values = unique(session.title.releases.reduce(function (all,r) { return all.concat(r.episodes.filter(function (e) { return e.season === session.season; }).map(function (e) { return e.episode; })); },[]).concat((session.labEpisodes || []).filter(function (e) { return e.season === session.season; }).map(function (e) { return e.episode; }))).sort(function (a,b) { return a-b; });
        if (!values.length) return renderSources(session);
        session.screen = 'episodes'; session.episodeFocus = 'ep-'+session.episode;
        var season = session.season, key = metadataKey(session,season);
        function back() { session.uiFocus = 'episode'; if (direct) renderSources(session); else chooseSeason(session); }
        function choose(number) { session.episode = number; session.uiFocus = 'play'; prepareSelection(session); }
        function draw() {
            if (activeSession !== session || session.screen !== 'episodes' || session.season !== season) return;
            var metadata = seasonMetadata[key] && seasonMetadata[key].items || [];
            var rows = values.map(function (e) {
                var info = metadata.filter(function (m) { return +m.episode_number === e; })[0] || {};
                var progress = episodeTimeline(session.title,{season:season,episode:e});
                return {title:'Серія '+e+(info.name ? ' · '+info.name : ''),subtitle:progressLabel(progress),value:e,selected:e === session.episode,info:info,progress:progress};
            });
            if (!canPresent()) {
                rows.forEach(function (row) {
                    row.thumbnail = episodeImage(row.info.still_path);
                    var overview = plain(row.info.overview || '');
                    if (overview) row.subtitle += ' · '+overview.slice(0,180)+(overview.length > 180 ? '…' : '');
                });
                return select('Сезон '+season,rows,function (row) { choose(row.value); },back);
            }
            closePresentation(); L.Select.hide();
            var actions = {close:back}, content = '<h2 class="fbr-title">Сезон '+season+'</h2><div class="fbr-meta">'+escapeHTML(session.title.title)+'</div>';
            rows.forEach(function (row) {
                var image = episodeImage(row.info.still_path), percent = Math.max(0,Math.min(100,+row.progress.percent || 0)), action = 'ep-'+row.value;
                actions[action] = function () { choose(row.value); };
                var label = '<span class="fbr-episode-image"><b>'+row.value+'</b>'+(image ? '<img alt="" src="'+escapeHTML(image)+'">' : '')+'</span><span class="fbr-episode-body"><strong>'+escapeHTML(row.title)+'</strong><span class="fbr-episode-status">'+(percent >= 90 ? '&#10003; ' : '')+escapeHTML(row.subtitle)+'</span>'+(percent ? '<span class="fbr-progress-track"><i style="width:'+percent+'%"></i></span>' : '')+'<span class="fbr-episode-overview">'+escapeHTML(plain(row.info.overview || ''))+'</span></span>';
                content += buttonHTML(action,label,'fbr-episode',row.selected);
            });
            var html = $('<div class="fbr-overlay fbr-episodes '+(storage('layout','panel') === 'cinema' ? 'fbr-cinema' : 'fbr-panel')+'"><section class="fbr-window" role="dialog" aria-modal="true" aria-label="Серії"><div class="fbr-header"><div class="fbr-brand">'+brandIcon()+'<span>Серії та прогрес</span></div>'+buttonHTML('close','&#215;','fbr-close')+'</div><div class="fbr-content">'+content+'</div><div class="fbr-footer"><div class="fbr-hint">Кадри й назви: TMDB · Назад — до джерел</div></div></section></div>');
            mountPresentation(session,html,actions,session.episodeFocus,back,false);
            html.find('.fbr-episode-image img').on('error',function () { $(this).remove(); });
        }
        draw();
        loadSeasonMetadata(session,season,draw);
    }
    function metadataKey(session,season) { return (session.movie.tmdb_id || session.movie.id || '')+'-'+season; }
    function episodeImage(path) {
        if (!/^\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(text(path))) return '';
        return L.TMDB && L.TMDB.image ? L.TMDB.image('t/p/w300'+path) : 'https://image.tmdb.org/t/p/w300'+path;
    }
    function loadSeasonMetadata(session,season,done) {
        var id = session.movie.tmdb_id || session.movie.id, key = metadataKey(session,season), cached = seasonMetadata[key];
        if (!/^\d+$/.test(text(id)) || !L.Api || !L.Api.sources || !L.Api.sources.tmdb || !L.Api.sources.tmdb.get) return;
        if (cached && cached.items && Date.now()-cached.at < (cached.items.length ? 86400000 : 60000)) return;
        if (cached && cached.callbacks) { cached.callbacks.push(done); return; }
        var record = {callbacks:[done]}, timer;
        seasonMetadata[key] = record;
        function finish(data) {
            if (!record.callbacks) return;
            if (timer) root.clearTimeout(timer);
            var callbacks = record.callbacks; record.callbacks = null; record.at = Date.now();
            record.items = data && Array.isArray(data.episodes) ? data.episodes.filter(function (e) { return e && +e.episode_number > 0 && (!e.season_number || +e.season_number === season); }).slice(0,400) : [];
            seasonMetadataOrder.push(key);
            if (seasonMetadataOrder.length > 24) delete seasonMetadata[seasonMetadataOrder.shift()];
            callbacks.forEach(function (callback) { callback(); });
        }
        timer = root.setTimeout(function () { finish(); },6000);
        try { L.Api.sources.tmdb.get('tv/'+id+'/season/'+season,{},finish,function () { finish(); }); }
        catch (ignore) { finish(); }
    }
    function releases(movie,catalog) { if (catalog.session) renderSources(catalog.session); else restore(); }
    function quality(movie,catalog) { if (catalog.session) renderSources(catalog.session); else restore(); }
    function resolveDirect(movie,catalog,title,release,episode,callback) {
        cancelPending(); var serial = requestSerial;
        loading(catalog.session,'оновлення посилання');
        resolveEpisode(serial,title,release,episode,function (err) {
            if (err) { episode.error = err.message; lastDiagnostic = err.message; notify(err.message); renderSources(catalog.session); }
            else callback();
        },true);
    }
    function validCatalog(catalog) {
        if (!catalog || catalog.schema !== 1 || !Array.isArray(catalog.titles)) return false;
        return catalog.titles.every(function (title) {
            return typeof title.id === 'string' && typeof title.title === 'string' && Array.isArray(title.releases) && title.releases.length && title.releases.every(function (release) {
                return ['uakino', 'kinoukr'].indexOf(release.source) >= 0 && release.audioLanguage === 'uk' && release.audioEvidence && Array.isArray(release.episodes) && release.episodes.length && release.episodes.every(function (episode) {
                    return mediaURL(episode.master) && episode.qualities && Object.keys(episode.qualities).length && Object.keys(episode.qualities).every(function (q) { return /^(2160|1440|1080|720|480|360)p$/.test(q) && mediaURL(episode.qualities[q]); });
                });
            });
        });
    }
    function loadCatalog(force, callback) {
        var base = baseURL();
        if (currentCatalog && !force && Date.now() - catalogLoadedAt < 60000) return callback(null, currentCatalog);
        if (!base) return callback(new Error('Не визначено адресу GitHub Pages. Перевірте URL розширення або вкажіть його в налаштуваннях Faborn.'));
        return xhr(base + 'data/catalog.json?t=' + Date.now(), function (error, body) {
            var parsed;
            if (!error) {
                try {
                    parsed = JSON.parse(body);
                    if (!validCatalog(parsed)) throw new Error('Несумісний індекс');
                } catch (e) { error = new Error('Некоректний data/catalog.json: ' + e.message); }
            }
            if (error) { lastDiagnostic = error.message; return callback(error); }
            currentCatalog = parsed;
            catalogLoadedAt = Date.now();
            lastDiagnostic = '';
            callback(null, parsed);
        });
    }
    function matchTitles(catalog, movie, query) {
        var names = unique([query, movie.title, movie.name, movie.original_title, movie.original_name].map(normalize));
        var tv = Boolean(movie.name || movie.first_air_date || movie.media_type === 'tv');
        var year = parseInt(text(movie.release_date || movie.first_air_date).substr(0, 4), 10);
        return catalog.titles.map(function (item) {
            var aliases = unique([item.title, item.originalTitle].concat(item.aliases || []).map(normalize));
            var score = 0;
            names.forEach(function (name) {
                aliases.forEach(function (alias) {
                    if (name === alias) score = Math.max(score, 100);
                    else if (name.length >= 3 && alias.indexOf(name) >= 0) score = Math.max(score, 70);
                    else if (alias.length >= 3 && name.indexOf(alias) >= 0) score = Math.max(score, 55);
                });
            });
            if (score && year && item.year === year) score += 10;
            if (score && (tv ? item.type === 'tv' : item.type === 'movie')) score += 5;
            return { title: item, score: score };
        }).filter(function (row) { return row.score > 0; }).sort(function (a, b) { return b.score - a.score; }).map(function (row) { return row.title; });
    }
    function qualityNames(episode) {
        if (episode.lab) return (episode.labQualities || []).filter(function (q) { return /^(2160|1440|1080|720|480|360)p$/.test(q); }).sort(function (a,b) { return parseInt(b,10)-parseInt(a,10); });
        return Object.keys(episode.qualities || {}).filter(function (q) { return mediaURL(episode.qualities[q]); }).sort(function (a, b) { return parseInt(b, 10) - parseInt(a, 10); });
    }
    function pickURL(episode, preference) {
        var keys = qualityNames(episode), limit = parseInt(preference, 10), i;
        if (preference === 'auto' || !keys.length) return episode.master;
        if (!limit) return episode.qualities[keys[0]];
        for (i = 0; i < keys.length; i++) if (parseInt(keys[i], 10) <= limit) return episode.qualities[keys[i]];
        return episode.qualities[keys[keys.length - 1]];
    }
    function timelineKey(title, episode) { return 'faborn|' + title.id + '|' + (episode.season || 0) + '|' + (episode.episode || 0); }
    function lampaTimelineKey(title,episode) {
        if (!title.originalTitle) return '';
        return title.type === 'tv' ? [episode.season,episode.season > 10 ? ':' : '',episode.episode,title.originalTitle].join('') : title.originalTitle;
    }
    function episodeTimeline(title,episode,native,extra,preferLocal) {
        if (!L || !L.Timeline || !L.Utils || !L.Utils.hash) return {};
        var local = title && L.Timeline.view(L.Utils.hash(timelineKey(title,episode)));
        var timeline = native || local, canonical = title && lampaTimelineKey(title,episode), targets = [], chosen = local || timeline;
        if (!timeline) return {};
        function add(view) {
            if (!view || targets.some(function (v) { return text(v.hash) === text(view.hash); })) return;
            targets.push(view);
        }
        add(timeline); add(local);
        if (canonical) add(L.Timeline.view(L.Utils.hash(canonical)));
        if (extra) add(L.Timeline.view(L.Utils.hash(extra)));
        // TorrServer timecodes have no author timestamp. Do not let an old server
        // position overwrite newer local progress simply because the list was opened.
        targets.forEach(function (view) {
            if (preferLocal && local && local.updated && (view === native || canonical && text(view.hash) === text(L.Utils.hash(canonical)))) return;
            if (+view.updated > (+chosen.updated || 0) || (!chosen.updated && !chosen.percent && view.percent)) chosen = view;
        });
        ['time','duration','percent','updated'].forEach(function (key) { timeline[key] = chosen[key] || 0; });
        var original = timeline.faborn_original_handler || timeline.handler;
        timeline.faborn_original_handler = original;
        timeline.handler = function (percent,time,duration) {
            progressWriting = true;
            try {
                if (original) original(percent,time,duration);
                targets.forEach(function (view) { if (view !== timeline && view.handler) view.handler(percent,time,duration); });
            } finally { progressWriting = false; }
            // A stale optional UI bundle must not interrupt the player's timeline handler.
            try { if (title && interfaceUI && interfaceUI.rememberEpisode) interfaceUI.rememberEpisode(title.id,episode); } catch (ignore) {}
            queueProgressPaint();
        };
        return timeline;
    }
    function savePlaybackProgress(force,ended) {
        var data = historyPlayback, progress = data && data.timeline;
        if (!data || !data.faborn_watched || !progress || progress.waiting_for_user && !ended || progress.stop_recording || !(progress.time > 0) || !(progress.duration > 0) || !isFinite(progress.time) || !isFinite(progress.duration)) return;
        if (!force && data.faborn_saved && Date.now()-data.faborn_saved < 15000) return;
        data.faborn_saved = Date.now();
        if (progress.handler) progress.handler(progress.percent,progress.time,progress.duration);
        rememberPlayback(data,progress);
    }
    function rememberPlayback(data,progress) {
        if (data.faborn_title) {
            var position={season:data.season,episode:data.episode,time:progress.time,duration:progress.duration,percent:progress.percent,updated:Date.now()};
            // Persist identity only after real playback, never a signed media URL.
            if(data.faborn_source)position.resume={owner:data.faborn_owner,source:data.faborn_source,voice:data.faborn_voice,language:data.faborn_language,quality:data.quality_switched || data.faborn_quality};
            save('position_'+data.faborn_title,position);
        }
        if (!data.faborn_in_history && data.card && data.card.id && L.Favorite && L.Favorite.add) {
            data.faborn_in_history = true;
            L.Favorite.add('history',data.card,100);
        }
    }
    function finishHistory() { savePlaybackProgress(true); historyPlayback = null; }
    function completePlayback(data) {
        if (restartPending && restartPending.data === data) return;
        if (!data || data !== historyPlayback || !data.timeline || !(data.timeline.duration > 0)) return;
        data.faborn_watched=true;
        data.timeline.percent=100;data.timeline.time=data.timeline.duration;
        data.timeline.waiting_for_user=true;
        savePlaybackProgress(true,true);
    }

    function cancelRestart() {
        var pending = restartPending;
        restartPending = null;
        if (!pending) return;
        root.clearTimeout(pending.timer);
        Object.keys(pending.before).forEach(function (key) { pending.data.timeline[key] = pending.before[key]; });
    }
    function beginRestart(data, seek) {
        if (!data || !data.timeline || data.iptv || data.iptv_player) return false;
        cancelRestart();
        var progress = data.timeline, before = {}, pending;
        ['time','duration','percent','updated','continued','continued_bloc','waiting_for_user','stop_recording'].forEach(function (key) { before[key] = progress[key]; });
        pending = {data:data,before:before}; restartPending = pending;
        // Do not persist a reset until the player actually reaches the beginning.
        // This also blocks late time updates while AVPlay is seeking.
        progress.time = 0; progress.percent = 0; progress.continued = true;
        progress.continued_bloc = true; progress.waiting_for_user = false; progress.stop_recording = true;
        if (playbackQueue && playbackQueue.current && playbackQueue.current.data === data) playbackQueue.endPending = null;
        if (skipUI) skipUI.stop();
        pending.timer = root.setTimeout(function () {
            if (restartPending !== pending) return;
            cancelRestart();
            if (seek && L.Player.playdata() === data) notify('Не вдалося перейти на початок. Спробуй запустити «З початку» у вікні джерел.');
        },seek ? 8000 : 45000);
        try {
            if (seek) L.PlayerVideo.to(0);
        } catch (ignore) { cancelRestart(); notify('Плеєр не виконав перехід на початок.'); return false; }
        return true;
    }
    function confirmRestart(event) {
        var pending = restartPending;
        if (!pending || L.Player.playdata() !== pending.data || !event || !(event.duration > 0) || !isFinite(event.current) || event.current < 0 || event.current > 5) return;
        var data = pending.data, progress = data.timeline;
        restartPending = null; root.clearTimeout(pending.timer);
        progress.stop_recording = pending.before.stop_recording;
        progress.time = 0; progress.percent = 0; progress.duration = event.duration; progress.updated = Date.now();
        progress.continued = true; progress.continued_bloc = true; progress.waiting_for_user = false;
        if (progress.handler) progress.handler(0,0,event.duration);
        if (data.faborn_title) save('position_'+data.faborn_title,{season:data.season,episode:data.episode,time:0,duration:event.duration,percent:0,updated:Date.now()});
        data.faborn_saved = Date.now(); data.faborn_watched = false; lastProgressPlayback = null;
        if (skipUI) skipUI.start(data);
    }
    function restartPlayback() {
        var data = L.Player.playdata && L.Player.playdata(), video = L.PlayerVideo && L.PlayerVideo.video && L.PlayerVideo.video();
        if (!data || !data.timeline || data.iptv || data.iptv_player || !video || !(video.duration > 0) || !isFinite(video.duration) || !L.PlayerVideo.to) return false;
        if (voiceSwitch || voiceResume || playbackQueue && (playbackQueue.loading || playbackQueue.transition)) { notify('Дочекайся завершення перемикання відео.'); return false; }
        if (restartPending) return false;
        if (!beginRestart(data,true)) return false;
        if (L.PlayerPanel && L.PlayerPanel.toPlayer) L.PlayerPanel.toPlayer();
        return true;
    }
    function mountRestartButton(data) {
        if (!L.PlayerPanel || !L.PlayerPanel.render) return;
        var panel = L.PlayerPanel.render();
        if (!panel || !panel.find) return;
        panel.find('.faborn-player-restart').remove();
        if (!data || !data.timeline || data.iptv || data.iptv_player) return;
        var anchor = panel.find('.player-panel__playpause').first();
        if (!anchor.length) return;
        var button = $('<div class="button selector faborn-player-restart" role="button" aria-label="З початку" title="З початку">'+RESTART_ICON+'<div class="tooltip">З початку · 00:00</div></div>');
        button.on('hover:enter',restartPlayback);
        anchor.after(button);
    }

    function torrentFileKey(data) {
        return data && /^[a-z0-9]{16,64}$/i.test(text(data.torrent_hash)) && /^\d+$/.test(text(data.id)) ? 'faborn-torrent|'+text(data.torrent_hash).toLowerCase()+'|'+data.id : '';
    }
    function extraTorrentFile(path) { return /(?:^|[\/ ._\-])(sample|trailer|extras?|bonus|featurette|behind[ ._\-]the[ ._\-]scenes)(?:[\/ ._\-]|$)/i.test(text(path)); }
    function torrentIdentity(data,items) {
        var movie = data && data.card, path = text(data && data.path), tv, season, episode;
        if (!movie || !/^\d+$/.test(text(movie.id)) || movie.source && movie.source !== 'tmdb' || extraTorrentFile(path)) return null;
        tv = Boolean(movie.media_type === 'tv' || movie.original_name || movie.first_air_date || movie.number_of_seasons);
        season = +data.season; episode = +data.episode;
        if (tv) {
            if (!/^\d+$/.test(text(data.season)) || !/^\d+$/.test(text(data.episode)) || !(season >= 0 && season <= 999 && season % 1 === 0 && episode > 0 && episode <= 9999 && episode % 1 === 0)) return null;
            // Native parsing defaults to season 1. Require season evidence for multi-season shows.
            if (path && !/(?:\bs\d+|\b\d{1,2}x\d+|season[ ._\-]*\d+|сезон[ ._\-]*\d+|\d+[ ._\-]*сезон)/i.test(path) && +movie.number_of_seasons !== 1) return null;
            if (/e\d+(?:e\d+|[\-+]e?\d+)|\d+x\d+[-+]\d+/i.test(path)) return null;
        } else {
            season = 0; episode = 0;
            if (/(?:^|[\/ ._\-])(?:cd|disc|disk|part)[ ._\-]*\d+(?:\b|_)/i.test(path)) return null;
            if (items && items.filter(function (item) { return !extraTorrentFile(item.path); }).length !== 1) return null;
        }
        return {title:{id:'tmdb-'+(tv ? 'tv-' : 'movie-')+movie.id,type:tv ? 'tv' : 'movie',originalTitle:movie.original_title || movie.original_name || ''},season:season,episode:episode};
    }
    function prepareTorrentProgress(data,items,serverPosition) {
        var file = torrentFileKey(data);
        if (!file || !data.timeline) return false;
        var known = data.timeline.faborn_identity, info = known === undefined ? torrentIdentity(data,items) : known;
        serverPosition = serverPosition || data.timeline.faborn_server_position;
        data.timeline = episodeTimeline(info && info.title,info || {},data.timeline,file,serverPosition);
        data.timeline.faborn_server_position = Boolean(serverPosition);
        data.timeline.faborn_identity = info;
        data.faborn_torrent = true;
        if (info) { data.faborn_title = info.title.id; data.season = info.season; data.episode = info.episode; }
        return true;
    }
    function androidCreate(event) {
        var data=event && event.data;
        if (!prepareTorrentProgress(data)) return;
        if (!data.launch_player && storage('android_torrent','lampa')==='external' && root.AndroidJS && root.AndroidJS.openPlayer &&
            L.Torserver && L.Torserver.gstWork && !L.Torserver.gstWork() && !/\/gst\//.test(text(data.url))) {
            data.launch_player='android';
            data.faborn_android_override=true;
        }
    }
    // Lampa's Android bridge calls timeline.handler on return, without
    // PlayerVideo events. The playlist can hold a separate copy of the item.
    function androidExternal(data) {
        if (!data || !data.faborn_torrent && !data.faborn_source) return;
        if (data.faborn_android_override) {
            delete data.faborn_android_override;
            delete data.launch_player;
        }
        var owner=timelineOwner(), seen=[];
        save('android_progress','Очікується позиція від зовнішнього плеєра');
        [data].concat(Array.isArray(data.playlist)?data.playlist:[]).forEach(function(item){
            var view=item && item.timeline;
            if (!view || !view.handler || seen.indexOf(view)>=0 || !item.faborn_source && !torrentFileKey(item)) return;
            seen.push(view);
            if (!item.faborn_title && view.faborn_identity) prepareTorrentProgress(item);
            var handler=view.handler.fabornPrevious || view.handler;
            view.handler=function(percent,time,duration){
                time=Number(time); duration=Number(duration); percent=Number(percent);
                if(owner!==timelineOwner() || !(time>0 && duration>0 && time<=duration) || !isFinite(duration) || !(percent>=0 && percent<=100))return;
                view.handler=handler;
                handler.call(view,percent,time,duration);
                view.time=time;view.duration=duration;view.percent=percent;
                rememberPlayback(item,view);
                save('android_progress','Отримано '+clockLabel(time)+' / '+clockLabel(duration));
            };
            view.handler.fabornPrevious=handler;
        });
    }
    function releaseProgressKey(element) {
        var match = /(?:\?|&)xt=urn:btih:([a-f0-9]{40})(?:&|$)/i.exec(text(element && element.MagnetUri));
        if (match) return 'h:'+match[1].toLowerCase();
        return element && element.hash !== undefined ? 'r:'+text(element.hash) : '';
    }
    function newestProgress(hashes) {
        var chosen = {};
        if (!L.Timeline) return chosen;
        hashes.forEach(function (hash) {
            if (hash === undefined || hash === null || hash === '') return;
            var view = L.Timeline.view(hash);
            if (+view.updated > (+chosen.updated || 0) || (!chosen.updated && !chosen.percent && view.percent)) chosen = view;
        });
        return chosen;
    }
    function torrentProgressState(record) {
        if (!record || !record.files || !record.files.length) return {label:'',complete:false};
        var complete = 0, last = null, percent = 0, seen = {}, files = record.files.filter(function (file) {
            var key = file.shared || file.file;
            if (seen[key]) return false;
            seen[key] = true; return true;
        });
        files.forEach(function (file) {
            var progress = newestProgress([file.shared,file.native,file.file]);
            percent += +progress.percent >= 90 ? 100 : Math.max(0,Math.min(100,+progress.percent || 0));
            if (+progress.percent >= 90) complete++;
            else if (+progress.time > 10 && (!last || +progress.updated > +last.progress.updated)) last = {file:file,progress:progress};
        });
        var label = '';
        if (complete === files.length) label = 'Переглянуто'+(files.length > 1 ? ' · '+complete+' / '+files.length : '');
        else if (last) label = 'Продовжити'+(last.file.episode ? ' S'+last.file.season+'E'+last.file.episode : '')+' · '+clockLabel(last.progress.time);
        if (complete && complete < files.length) label += (label ? ' · ' : '')+'Переглянуто '+complete+' / '+files.length;
        return {label:label,complete:complete === files.length,watched:complete,total:files.length,percent:files.length ? percent/files.length : 0};
    }
    function paintProgress(node,status) {
        if (!node || !node.querySelector || !root.document.createElement) return;
        var badge = node.querySelector('.faborn-watch-status'), bar = node.querySelector('.faborn-watch-bar');
        var nativeBar = node.querySelector('.time-line');
        if (nativeBar) { nativeBar.classList.toggle('hide',!status.percent);if (nativeBar.firstElementChild) nativeBar.firstElementChild.style.width = (status.percent || 0)+'%'; }
        if (!status.label) { if (badge) badge.remove();if (bar) bar.remove();node.classList.remove('faborn-has-progress');return; }
        if (!badge) { badge = root.document.createElement('div');badge.className = 'faborn-watch-status';(node.querySelector('.torrent-serial__content') || node).appendChild(badge); }
        badge.textContent = (status.complete ? '✓ ' : '')+status.label;
        badge.classList.toggle('faborn-watch-status--done',status.complete);
        if (!nativeBar) {
            if (!bar) { bar = root.document.createElement('div');bar.className = 'faborn-watch-bar';bar.appendChild(root.document.createElement('i'));badge.parentNode.appendChild(bar); }
            bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Перегляд');bar.setAttribute('aria-valuenow',Math.round(status.percent));bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.firstElementChild.style.width = status.percent+'%';
        }
        node.classList.add('faborn-has-progress');
    }
    function paintTorrentProgress() {
        var index = storage('torrent_index',{}), doc = root.document;
        function exists(record) { return doc.documentElement && doc.documentElement.contains(record.node); }
        torrentRows = torrentRows.filter(exists); torrentFiles = torrentFiles.filter(exists);
        torrentRows.forEach(function (record) { paintProgress(record.node,torrentProgressState(index[record.key])); });
        torrentFiles.forEach(function (record) { paintProgress(record.node,torrentProgressState({files:[record.file]})); });
    }
    function queueProgressPaint() {
        if (!torrentRows.length && !torrentFiles.length || progressPaintTimer) return;
        progressPaintTimer = root.setTimeout(function () { progressPaintTimer = null;paintTorrentProgress(); },0);
    }
    function watchTorrent(event) {
        if (!event || !event.element) return;
        var key = releaseProgressKey(event.element), node = event.item && (event.item[0] || event.item);
        if (event.type === 'onenter') pendingTorrent = {key:key,at:Date.now()};
        if (event.type === 'render' && key && node) { torrentRows.push({key:key,node:node});queueProgressPaint(); }
    }
    function watchTorrentFile(event) {
        if (!event) return;
        if (event.type === 'list_open') { torrentFiles = [];torrentListRelease = pendingTorrent && Date.now()-pendingTorrent.at < 30000 ? pendingTorrent.key : '';pendingTorrent = null;return; }
        if (event.type === 'list_close') { torrentFiles = [];torrentListRelease = '';return; }
        if (event.type !== 'render' || !event.element) return;
        var data = event.element, params = event.params || {}, server = (params.viewed || []).some(function (v) { return v.file_index === data.id && v.timecode > 0; });
        if (!prepareTorrentProgress(data,event.items,server)) return;
        var info = data.timeline.faborn_identity, file = {id:data.id,file:L.Utils.hash(torrentFileKey(data)),native:info ? data.timeline.hash : '',shared:info ? L.Utils.hash(timelineKey(info.title,info)) : '',season:info ? info.season : 0,episode:info ? info.episode : 0};
        var node = event.item && (event.item[0] || event.item);
        if (node) {
            torrentFiles.push({node:node,file:file});
            if (node.querySelectorAll) Array.prototype.forEach.call(node.querySelectorAll('.time-line'),function (line) {
                line.classList.toggle('hide',!data.timeline.percent);
                if (line.firstElementChild) line.firstElementChild.style.width = Math.max(0,Math.min(100,+data.timeline.percent || 0))+'%';
            });
        }
        // The index holds identities only; progress itself stays in Lampa's profile-aware Timeline.
        if (!extraTorrentFile(data.path)) {
            var index = storage('torrent_index',{}), hashKey = 'h:'+text(data.torrent_hash).toLowerCase();
            var record = index[hashKey] || {files:[]};
            record.files = record.files.filter(function (f) { return f.id !== file.id; });record.files.push(file);record.updated = Date.now();
            index[hashKey] = record;if (torrentListRelease) index[torrentListRelease] = record;
            Object.keys(index).sort(function (a,b) { return index[b].updated-index[a].updated; }).slice(200).forEach(function (key) { delete index[key]; });
            save('torrent_index',index);
        }
        queueProgressPaint();
    }
    function watchTimelineUpdate(event) {
        if (!progressWriting && event && event.data && event.data.road) {
            var update = event.data, progress = update.road;
            progressWriting = true;
            try {
                torrentFiles.forEach(function (record) {
                    if (text(record.file.native) !== text(update.hash)) return;
                    [record.file.shared,record.file.file].forEach(function (hash) {
                        if (hash && text(hash) !== text(update.hash)) L.Timeline.view(hash).handler(progress.percent,progress.time,progress.duration);
                    });
                });
            } finally { progressWriting = false; }
        }
        queueProgressPaint();
    }
    function availablePlaylist(release, episode) {
        var list = release.episodes.filter(function (e) { return e.season === episode.season; }).sort(function (a, b) { return a.episode - b.episode; });
        var index = -1, left, right;
        list.forEach(function (e, n) { if (e.id === episode.id) index = n; });
        if (index < 0 || list[index].state === 'unavailable') return [];
        left = index; right = index;
        while (left > 0 && list[left - 1].state !== 'unavailable' && list[left - 1].episode === list[left].episode - 1) left--;
        while (right + 1 < list.length && list[right + 1].state !== 'unavailable' && list[right + 1].episode === list[right].episode + 1) right++;
        return list.slice(left, right + 1);
    }
    function episodeSegments(release,episode,url) {
        var quality = Object.keys(episode.qualities || {}).filter(function (key) { return episode.qualities[key] === url; })[0];
        var rows = episode.skipByQuality ? episode.skipByQuality[quality] : episode.skipSegments;
        return rows && rows.length ? {source:rows.map(function (row) { return {start_sec:row.start_sec,end_sec:row.end_sec}; }),sourceName:sourceName(release.source)} : null;
    }
    function playData(movie, title, release, episode, preference) {
        var voice = release.source === 'kinobase' ? voiceLabel(release,episode) : release.voice;
        var url = pickURL(episode, preference), result = {
            url: url, faborn_url: url, faborn_episode: episode.id, faborn_title: title.id, faborn_release: release.id, faborn_quality: preference,
            faborn_source:release.source,faborn_voice:voiceLabel(release,episode),faborn_language:release.audioLanguage || 'uk',faborn_owner:timelineOwner(),
            quality: episode.qualities, faborn_segments:episodeSegments(release,episode,url),
            title: title.title + (title.type === 'tv' ? ' · S' + episode.season + 'E' + episode.episode : '') + ' · ' + voice,
            season: episode.season, episode: episode.episode, voice_name: voice,
            isonline: true
        };
        if (lgApp()) {
            result.launch_player=lgPlayer();
            // Lampa resolves quality before dispatch. The external webOS player
            // skips Player.start, so hand it only the URL the viewer chose.
            if (result.launch_player==='webos') delete result.quality;
        }
        var subtitles = subtitlesFrom(episode.subtitles || []);
        // An empty customSubs array in Lampa masks the native Tizen textTracks.
        if (subtitles.length) result.subtitles = subtitles.map(function (s,index) { return {index:index,label:s.label,language:s.language,url:s.url}; });
        if (L.Timeline && L.Utils && L.Utils.hash) result.timeline = episodeTimeline(title,episode);
        // A manually selected different title must not be recorded as the original TMDB card.
        var cardNames = unique([movie.title, movie.name, movie.original_title, movie.original_name].map(normalize));
        var indexedNames = unique([title.title, title.originalTitle].concat(title.aliases || []).map(normalize));
        var cardYear = parseInt(text(movie.release_date || movie.first_air_date).substr(0, 4), 10);
        if (cardNames.some(function (n) { return indexedNames.indexOf(n) >= 0; }) && (!cardYear || title.year === cardYear)) result.card = movie;
        return result;
    }
    function playerVoiceRows(title,release,episode,quality) {
        var rows = [], seen = {};
        title.releases.forEach(function (r) {
            if (r.source !== release.source) return;
            r.episodes.some(function (e) {
                // Listed alternatives are resolved and checked by switchPlayerVoice on selection.
                if (e.season !== episode.season || e.episode !== episode.episode || e.error || qualityNames(e).indexOf(quality) < 0) return false;
                var key = (r.audioLanguage || 'uk')+'|'+voiceLabel(r,e);
                if (!seen[key]) { rows.push({release:r,episode:e,value:quality}); seen[key] = rows.length; }
                else if (r.id === release.id) rows[seen[key]-1] = {release:r,episode:e,value:quality};
                return true;
            });
        });
        return rows;
    }
    function setPlayerVoices(data,movie,catalog,title,release,episode) {
        var context = {data:data,movie:movie,catalog:catalog,title:title,release:release,episode:episode};
        playerVoiceContext = context;
        var rows = playerVoiceRows(title,release,episode,data.quality_switched || data.faborn_quality);
        if (rows.length < 2) { delete data.voiceovers; delete data.translate; return; }
        data.voiceovers = rows.map(function (row) {
            return {name:escapeHTML(voiceLabel(row.release,row.episode)),language:({uk:'UA',en:'EN',ru:'RU',original:'Оригінал'})[row.release.audioLanguage] || 'UA',
                label:escapeHTML(voiceLabel(row.release,row.episode)),selected:row.release.id === release.id,enabled:row.release.id === release.id,
                onSelect:function () {
                    if (playerVoiceContext !== context || !L.Player.playdata || L.Player.playdata() !== data) return;
                    if (voiceSwitch) return;
                    if (row.release.id === release.id) return updateVoiceSelection(context);
                    switchPlayerVoice(context,row);
                }};
        });
        // Lampa's HLS parser otherwise replaces the first source name with the
        // embedded stream's generic audio label (often "Unknown").
        data.translate = {tracks:data.voiceovers.map(function (voice) { return {language:voice.language,label:voice.label}; })};
    }
    function updateVoiceSelection(context) {
        if (!context || !L.Player.playdata || L.Player.playdata() !== context.data) return;
        setPlayerVoices(context.data,context.movie,context.catalog,context.title,context.release,context.episode);
        if (L.PlayerPanel && L.PlayerPanel.setTracks) {
            var video = L.PlayerVideo && L.PlayerVideo.video && L.PlayerVideo.video();
            if (L.PlayerPanel.setTranslate) L.PlayerPanel.setTranslate(context.data.translate || {});
            L.PlayerPanel.setTracks(context.data.voiceovers || video && video.audioTracks || []);
        }
    }
    function cancelVoiceSwitch() {
        var pending = voiceSwitch;
        voiceSwitch = null;
        if (pending) {
            if (pending.data.timeline) pending.data.timeline.stop_recording = pending.stopRecording;
            cancelPending();
        }
        if (voiceResume && voiceResume.data.timeline) voiceResume.data.timeline.stop_recording = voiceResume.stopRecording;
        voiceResume = null;
    }
    function resumePlayerVoice() {
        var pending = voiceResume;
        if (!pending || !L.Player.playdata || L.Player.playdata() !== pending.data) return;
        var video = L.PlayerVideo.video();
        if (!video || !(video.duration > 0)) return;
        voiceResume = null;
        try {
            if (pending.time > 0 && L.PlayerVideo.to) L.PlayerVideo.to(Math.min(pending.time,Math.max(0,video.duration-1)));
            if (pending.paused && L.PlayerVideo.pause) L.PlayerVideo.pause();
        } finally {
            if (pending.data.timeline) pending.data.timeline.stop_recording = pending.stopRecording;
        }
    }
    function switchPlayerVoice(context,row) {
        var data = context.data, video = L.PlayerVideo && L.PlayerVideo.video && L.PlayerVideo.video();
        var quality = data.quality_switched || data.faborn_quality;
        if (!video || !L.PlayerVideo.url || !L.PlayerVideo.destroy || qualityNames(row.episode).indexOf(quality) < 0) return updateVoiceSelection(context);
        savePlaybackProgress(true);
        var pending = {data:data,time:isFinite(video.currentTime) ? +video.currentTime : +(data.timeline && data.timeline.time) || 0,
            paused:Boolean(video.paused),stopRecording:data.timeline && data.timeline.stop_recording};
        voiceSwitch = pending;
        if (data.timeline) data.timeline.stop_recording = true;
        if (!pending.paused && L.PlayerVideo.pause) L.PlayerVideo.pause();
        notify('Змінюю озвучення…');
        function current() { return voiceSwitch === pending && L.Player.playdata() === data && playerVoiceContext === context; }
        function fail(error) {
            if (!current()) return;
            voiceSwitch = null;
            if (data.timeline) data.timeline.stop_recording = pending.stopRecording;
            updateVoiceSelection(context);
            if (!pending.paused && L.PlayerVideo.play) L.PlayerVideo.play();
            notify('Не вдалося змінити озвучення: '+text(error && error.message || error));
        }
        function commit(lab) {
            if (!current()) return;
            var next = playData(context.movie,context.title,row.release,row.episode,quality);
            if (lab) { next.url = next.faborn_url = lab.url; next.quality = {}; next.quality[quality] = lab.url; }
            if (!next.url) return fail(new Error('Джерело не віддало вибрану якість.'));
            clearPlaybackWatch();
            voiceSwitch = null;
            androidPicture=null;
            if (data.faborn_picture_retry) { delete data.hls_type; delete data.faborn_picture_retry; }
            L.PlayerVideo.destroy(true);
            ['url','faborn_url','faborn_episode','faborn_release','faborn_quality','faborn_segments','faborn_source','faborn_voice','faborn_language','faborn_owner','quality','title','voice_name'].forEach(function (key) { data[key] = next[key]; });
            data.quality_switched = quality;
            delete data.translate;
            delete data.subtitles;
            if (next.subtitles) data.subtitles = next.subtitles;
            if (data.timeline) { data.timeline.time = pending.time; data.timeline.continued = true; data.timeline.waiting_for_user = false; }
            voiceResume = pending;
            setPlayerVoices(data,context.movie,context.catalog,context.title,row.release,row.episode);
            prepareEpisodeQueue(context.movie,context.catalog,context.title,row.release,row.episode,data,quality);
            queueStarted(data);
            if (skipUI) skipUI.start(data);
            if (L.PlayerVideo.clearParamas) L.PlayerVideo.clearParamas();
            if (L.PlayerPanel) {
                if (L.PlayerPanel.setTranslate) L.PlayerPanel.setTranslate(data.translate || {});
                if (L.PlayerPanel.setTracks) L.PlayerPanel.setTracks(data.voiceovers || []);
                if (L.PlayerPanel.quality) L.PlayerPanel.quality(data.quality,data.url);
                if (L.PlayerPanel.render) L.PlayerPanel.render().find('.player-panel__filename').text(data.title);
            }
            if (L.PlayerInfo && L.PlayerInfo.set) L.PlayerInfo.set('name',data.title);
            if (context.catalog.session) {
                playbackLanguage(context.catalog.session,row.release);
                context.catalog.session.focusVoice = (row.release.audioLanguage || 'uk')+':'+normalize(voiceLabel(row.release,row.episode));
                if (lab) context.catalog.session.labChosen = row;
            }
            save('last_launch',context.title.title+' · '+quality+' · '+sourceName(row.release.source)+' · '+row.release.voice);
            // Reload only the video inside the existing player; its timeline and controller remain alive.
            if (!lab) watchPlayback(data);
            try { L.PlayerVideo.url(data.url,true); if (!lab) watchNativeError(data); }
            catch (error) { if (!lab) playbackError({error:error.message},data); }
        }
        if (row.episode.lab) {
            if (!lab4k || !lab4k.switchChoice) return fail(new Error('Онови модуль 4K та перезапусти Lampa.'));
            lab4k.switchChoice({season:row.episode.season,episode:row.episode.episode,label:row.release.voice,language:row.release.audioLanguage,quality:quality},function (error,stream) {
                if (error) fail(error); else commit(stream);
            });
            return;
        }
        cancelPending(); var serial = requestSerial;
        resolveEpisode(serial,context.title,row.release,row.episode,function (error) {
            if (!current()) return;
            if (error) return fail(error);
            if (qualityNames(row.episode).indexOf(quality) < 0) return fail(new Error('Вибрана якість більше не доступна.'));
            episodeRequest(serial,row.episode,row.episode.qualities[quality],'Зміна озвучення',function (error) {
                if (!current()) return;
                if (error) return fail(error);
                stopKinoSession(); commit();
            });
        });
    }
    function locate(catalog, titleId, releaseId, episodeId) {
        var found;
        catalog.titles.forEach(function (title) {
            if (title.id !== titleId) return;
            title.releases.forEach(function (release) {
                if (release.id !== releaseId) return;
                release.episodes.forEach(function (episode) {
                    if (episode.id === episodeId) found = {title: title, release: release, episode: episode};
                });
            });
        });
        return found;
    }
    function cancelPending() {
        requestSerial++;
        root.clearTimeout(betaLoadTimer);betaLoadTimer=null;
        if(betaScript){betaScript.onload=betaScript.onerror=null;if(betaScript.parentNode)betaScript.parentNode.removeChild(betaScript);betaScript=null;}
        if (discoveryJob) {
            root.clearTimeout(discoveryJob.preview); root.clearTimeout(discoveryJob.deadline); root.clearTimeout(discoveryJob.paint);
            discoveryJob.session.searching = false; discoveryJob.update = null; discoveryJob = null;
        }
        kinoRefreshJobs = {};
        if (discoveryTimer) root.clearTimeout(discoveryTimer);
        discoveryTimer = null;
        requests.forEach(function (req) { if (req && req.abort) req.abort(); });
        requests = [];
        if (pendingRequest && pendingRequest.abort) pendingRequest.abort();
        pendingRequest = null;
    }
    function clearPlaybackWatch() {
        removeLegacy4kHook();
        playbackWatchSerial++;
        if (playbackTimer) root.clearTimeout(playbackTimer);
        playbackTimer = null;
        watchedPlayback = null;
    }
    function kinoPlaybackState(data) {
        var catalog = playbackContext && playbackContext.catalog;
        var found = catalog && data && locate(catalog,data.faborn_title,data.faborn_release,data.faborn_episode);
        if (!found || !found.episode.kino) return null;
        var quality = data.quality_switched || data.faborn_quality;
        var key = [data.faborn_title,data.faborn_release,data.faborn_episode,quality].join('|');
        if (!kinoRecovery || kinoRecovery.data !== data || kinoRecovery.key !== key) {
            kinoRecovery = {data:data,key:key,quality:quality,episode:found.episode,tried:[data.faborn_url]};
        }
        return kinoRecovery;
    }
    function kinoPlaybackStatus(state,stage) {
        if (!state) return;
        state.stage = stage;
        // Never put signed paths, tokens or query strings in the diagnostic row.
        var hosts = state.tried.map(function (url) { var match=/^https:\/\/([^/]+)/.exec(url);return match ? match[1] : '?'; });
        save('kino_playback',state.quality+' · '+hosts.join(' → ')+' · '+stage);
    }
    function captureNativeState() {
        if (lgApp()) return;
        try {
            var player=root.webapis && root.webapis.avplay;
            var state=player && player.getState && player.getState();
            if (/^(NONE|IDLE|READY|PLAYING|PAUSED)$/.test(state)) save('avplay_state',state);
        } catch (ignore) { /* An unavailable device API must not affect playback. */ }
    }
    function removeLegacy4kHook() {
        var hook=legacy4kHook;legacy4kHook=null;
        if(!hook)return;
        hook.active=false;
        // Do not remove another extension's wrapper installed after ours.
        try { if(hook.player.prepareAsync===hook.wrapped)hook.player.prepareAsync=hook.original; } catch(ignore) {}
    }
    function legacy4kStatus(data,message) {
        legacy4kReport={data:data,url:data.url,quality:data.quality_switched || data.faborn_quality,message:message};
        save('legacy4k_status',message);
    }
    function armLegacy4k(data,state) {
        if(!state){save('legacy4k_status','');return;}
        if(storage('legacy4k','off')!=='on'){save('legacy4k_status','Вимкнено');return;}
        var match=/\bTizen[\s\/]+([\d.]+)/i.exec(text(root.navigator && root.navigator.userAgent)), version=match && parseFloat(match[1]);
        if(!(version>=2.3 && version<5) || !L.Platform || !L.Platform.is('tizen') || !L.Storage.field || L.Storage.field('player')!=='tizen'){
            save('legacy4k_status','Не застосовується: потрібен AVPlay на Tizen 2.3–4.x');return;
        }
        var player=root.webapis && root.webapis.avplay;
        if(!player || typeof player.prepareAsync!=='function' || typeof player.setStreamingProperty!=='function' || typeof player.getState!=='function'){
            save('legacy4k_status','Недоступний API сумісності AVPlay');return;
        }
        try {
            if(root.webapis.productinfo && root.webapis.productinfo.isUdPanelSupported && root.webapis.productinfo.isUdPanelSupported()===false){save('legacy4k_status','Панель телевізора не підтримує UHD');return;}
        } catch(ignore) { /* The property itself can still be supported without productinfo permission. */ }
        var quality=data.quality_switched || data.faborn_quality;
        if(!legacy4kReport || legacy4kReport.data!==data || legacy4kReport.url!==data.url || legacy4kReport.quality!==quality)
            save('legacy4k_status',quality==='2160p'?'Очікування підготовки UHD-декодера':'Звичайний запуск · '+quality);
        var hook={player:player,original:player.prepareAsync,active:true};
        hook.wrapped=function(){
            // The native quality handler runs before plugin listeners. Read the current
            // playdata here, immediately after open() and before prepareAsync().
            if(hook.active && watchedPlayback===data && L.Player.playdata && L.Player.playdata()===data){
                var current=data.quality_switched || data.faborn_quality;
                if(storage('legacy4k','off')==='on' && current==='2160p'){
                    try {
                        if(player.getState()==='IDLE'){
                            player.setStreamingProperty('SET_MODE_4K','TRUE');
                            legacy4kStatus(data,'UHD-декодер увімкнено · Tizen '+match[1]);
                        } else legacy4kStatus(data,'UHD-режим пропущено: AVPlay не в IDLE');
                    } catch(error){
                        var name=/^(?:[A-Za-z]+Error)$/.test(text(error && error.name))?error.name:'помилка API';
                        legacy4kStatus(data,'Звичайний запуск: UHD-режим недоступний · '+name);
                    }
                } else legacy4kStatus(data,'Звичайний запуск · '+current);
            }
            return hook.original.apply(this,arguments);
        };
        try {
            player.prepareAsync=hook.wrapped;
            if(player.prepareAsync!==hook.wrapped)throw new Error('read only');
            legacy4kHook=hook;
        } catch(ignore){hook.active=false;save('legacy4k_status','Ця збірка AVPlay не дозволяє режим сумісності');}
    }
    function recoverKinoConnection(data,message) {
        if (!data || watchedPlayback !== data || !L.Player.playdata || L.Player.playdata() !== data || voiceSwitch) return false;
        var state = kinoPlaybackState(data), video = L.PlayerVideo;
        if (!state || !video || !video.url || !video.destroy) return false;
        var urls = state.episode.mirrors && state.episode.mirrors[state.quality] || [];
        var next = urls.filter(function (url) { return mediaURL(url) && state.tried.indexOf(url) < 0; })[0];
        // Retry only addresses supplied for this exact voice, episode and quality.
        // Bound even malformed/repeated mirror lists; an exhausted list shows the usual recovery menu.
        if (!next || state.tried.length >= 3) { kinoPlaybackStatus(state,'адреси не відкрилися');return false; }
        var nativeVideo = video.video && video.video();
        var pending = voiceResume && voiceResume.data === data ? voiceResume : {data:data,
            time:nativeVideo && nativeVideo.currentTime > 0 ? +nativeVideo.currentTime : +(data.timeline && data.timeline.time) || 0,
            paused:Boolean(nativeVideo && nativeVideo.paused),stopRecording:data.timeline && data.timeline.stop_recording};
        clearPlaybackWatch();
        state.tried.push(next);
        kinoPlaybackStatus(state,'запасна адреса '+state.tried.length);
        save('last_error',message);
        if (data.timeline) data.timeline.stop_recording = true;
        voiceResume = pending;
        try {
            video.destroy(true);
            data.url = data.faborn_url = next;
            state.episode.qualities[state.quality] = next;
            // Lampa removes work.quality when a stream has only one resolution.
            if (!data.quality) data.quality = {};
            data.quality[state.quality] = next;
            if (data.timeline) { data.timeline.time=pending.time;data.timeline.continued=true;data.timeline.waiting_for_user=false; }
            if (L.PlayerPanel && L.PlayerPanel.quality) L.PlayerPanel.quality(data.quality,next);
            watchPlayback(data);
            video.url(next,true);
            watchNativeError(data);
        } catch (error) {
            watchPlayback(data);
            kinoPlaybackStatus(state,'помилка перемикання адреси');
            // An adapter exception is not proof that another server would fix it.
            playbackProblem('Не вдалося перемкнути адресу KinoBase: '+text(error.message),data);
        }
        return true;
    }
    // Audio-only playback also fires loadeddata and timeupdate. Count actual
    // playing time, not elapsed wall time during buffering, pause or seeks.
    var androidPicture=null;
    function checkAndroidPicture(event) {
        var probe=androidPicture, data=probe.data, player=L.PlayerVideo;
        if (!event || !(event.current>0) || voiceSwitch || voiceResume || restartPending ||
            !L.Player.playdata || L.Player.playdata()!==data || !player.video || !player.url || !player.destroy) return;
        var video=player.video(), time=+event.current;
        if (!video || video.paused || video.seeking || root.document.hidden || data.timeline && data.timeline.waiting_for_user) {
            probe.last=null; return;
        }
        if (!probe.video) {
            probe.video=video;
            if (video.requestVideoFrameCallback) {
                try {
                    video.requestVideoFrameCallback(function(){probe.frame=true;});
                    probe.observing=true;
                } catch(ignore) {}
            }
        }
        if (probe.video!==video) { androidPicture=null;return; }
        var width=video.videoWidth, height=video.videoHeight, frames=video.webkitDecodedFrameCount;
        try {
            if (video.getVideoPlaybackQuality) {
                var quality=video.getVideoPlaybackQuality();
                frames=quality.totalVideoFrames-(quality.droppedVideoFrames || 0);
            }
        } catch(ignore) {}
        var mse=/^blob:/.test(video.currentSrc || video.src || ''), mode=mse?'HLS.js':'нативний HLS';
        if (probe.frame || frames>0 || width>0 && height>0 && !(probe.observing && frames===0)) {
            androidPicture=null;
            save('android_picture','UAFix · '+(probe.retried?'після повтору · ':'')+mode+' · '+width+'×'+height+(probe.frame || frames>0?' · є кадри':' · визначено розмір'));
            return;
        }
        if (probe.last!==null && time>probe.last && time-probe.last<=2) probe.played+=time-probe.last;
        probe.last=time;
        if (probe.played<5) return;
        androidPicture=null;
        if (!(width===0 && height===0 || probe.observing && frames===0)) return;
        var reason='UAFix · '+mode+' · за 5 с немає підтверджених кадрів';
        save('android_picture',reason);
        if (probe.retried || !mediaURL(data.faborn_url) || !/\.m3u8(?:\?|$)/i.test(data.faborn_url)) return;
        var next=mse?'native':'hlsjs';
        if (mse && !(video.canPlayType && video.canPlayType('application/vnd.apple.mpegurl'))) return;
        if (!mse && !(root.Hls && root.Hls.isSupported && root.Hls.isSupported())) return;
        var pending={data:data,time:time,paused:false,stopRecording:data.timeline && data.timeline.stop_recording};
        if (data.timeline) data.timeline.stop_recording=true;
        voiceResume=pending;
        try {
            player.destroy(true);
            data.hls_type=next; data.faborn_picture_retry=true;
            if (data.timeline) { data.timeline.time=time; data.timeline.continued=true; }
            watchPlayback(data);
            androidPicture={data:data,last:null,played:0,retried:true};
            save('android_picture',reason+' · повтор через '+next);
            player.url(data.faborn_url,true);
            watchNativeError(data);
        } catch(error) {
            androidPicture=null;
            cancelVoiceSwitch();
            watchPlayback(data);
            playbackProblem('Не вдалося перемкнути HLS на Android',data);
        }
        return true;
    }
    function playbackStarted() {
        var state = watchedPlayback && kinoPlaybackState(watchedPlayback);
        if (state) kinoPlaybackStatus(state,'відтворення почалося');
        if (watchedPlayback) { save('last_error',''); captureNativeState(); }
        clearPlaybackWatch();
    }
    function playbackProblem(message, data) {
        if (!data || watchedPlayback !== data) return;
        if (L.Player.playdata && L.Player.playdata() !== data) { clearPlaybackWatch(); return; }
        var context = playbackContext, catalog = context && context.catalog || currentCatalog;
        var found = catalog && locate(catalog, data.faborn_title, data.faborn_release, data.faborn_episode);
        var kino = kinoPlaybackState(data);
        if (kino && !/адреси не відкрилися|помилка перемикання/.test(kino.stage || '')) kinoPlaybackStatus(kino,'не запустилося');
        captureNativeState();
        clearPlaybackWatch();
        lastDiagnostic = message;
        save('last_error', message);
        if (L.Player.close) L.Player.close();
        if (!context || !found) { restore(); notify(message); return; }
        activeSession = catalog.session;
        select('Відео не запустилося', [
            {title: 'Оновити посилання й повторити', subtitle: message, action: 'retry'},
            {title: 'Обрати іншу якість', subtitle: 'Для перевірки спробуй 1080p або 720p.', action: 'quality'},
            {title: 'Обрати інше озвучення або джерело', action: 'release'}
        ], function (row) {
            if (row.action === 'retry') {
                if (catalog.direct) found.episode.resolvedAt = 0;
                launch(context.movie, catalog, found.title, found.release, found.episode, data.faborn_quality);
            }
            else if (row.action === 'quality') quality(context.movie, catalog, found.title, found.release, found.episode);
            else releases(context.movie, catalog, found.title);
        }, restore);
    }
    function watchPlayback(data) {
        clearPlaybackWatch();
        if (!data || !data.faborn_title || !mediaURL(data.faborn_url)) return;
        watchedPlayback = data;
        var state = kinoPlaybackState(data), catalog = playbackContext && playbackContext.catalog;
        var found = catalog && locate(catalog,data.faborn_title,data.faborn_release,data.faborn_episode);
        if (lastDiagnostic === storage('last_error','')) lastDiagnostic = '';
        save('last_error','');
        save('avplay_state','');
        save('stream_format',state && state.episode.streamInfo && state.episode.streamInfo[state.quality] || '');
        if (found) {
            save('last_launch',found.title.title+' · '+data.faborn_quality+' · '+sourceName(found.release.source)+' · '+voiceLabel(found.release,found.episode)+
                (found.title.type === 'tv' ? ' · S'+data.season+'E'+data.episode : ''));
            if (found.title.type !== 'tv') save('autoplay_status','');
        }
        if (state) kinoPlaybackStatus(state,'підключення'); else save('kino_playback','');
        if (!lgApp()) armLegacy4k(data,state);
        playbackTimer = root.setTimeout(function () {
            var message='Плеєр не почав відтворення за 45 секунд. Посилання могло змінитися або телевізор не зміг відкрити цей потік.';
            if (!recoverKinoConnection(data,message)) playbackProblem(message,data);
        }, 45000);
    }
    function recoverablePlayerEvent(event) {
        if (!event) return false;
        // Lampa forwards HLS warnings on the same channel as fatal errors.
        if (typeof event.fatal === 'boolean') return !event.fatal;
        return /^details \[\w+\] fatal \[false\]$/i.test(text(event.error || event));
    }
    function playbackError(event, data) {
        if (!data || watchedPlayback !== data || !event || voiceSwitch) return;
        var run = playbackWatchSerial;
        var detail = event.error || event;
        if (typeof detail === 'object') detail = detail.message || detail.code;
        root.setTimeout(function () {
            if (run !== playbackWatchSerial) return;
            var message='Помилка плеєра: '+text(detail || 'невідома помилка');
            var connection=/PLAYER_ERROR_CONNECTION_FAILED|PLAYER_ERROR_NETWORK|MEDIA_ERR_NETWORK/i.test(text(detail)) || detail === 2 || detail === 15;
            if (!connection || !recoverKinoConnection(data,message)) playbackProblem(message,data);
        },0);
    }
    function watchNativeError(data) {
        if (!data || watchedPlayback !== data || !L.PlayerVideo || !L.PlayerVideo.video) return;
        var run = playbackWatchSerial;
        try {
            var video = L.PlayerVideo.video();
            // Lampa's Tizen adapter puts the native error in event.error, not video.error.
            // Its own listener is destroyed together with this video object.
            if (video && video.addEventListener) video.addEventListener('error', function (event) { if (run === playbackWatchSerial && !recoverablePlayerEvent(event)) playbackError(event, data); });
        } catch (ignore) { /* The startup timeout still covers an unavailable adapter. */ }
    }
    function launch(movie,catalog,title,release,episode,preference,fromStart) {
        var session = catalog.session;
        var isTizen = L.Platform && L.Platform.is && L.Platform.is('tizen');
        var custom = customPlayerSelected();
        if (custom && (!isTizen || !root.webapis || !root.webapis.avplay)) {
            return select('Faborn Player · бета', [{title:'Потрібен Samsung із доступним AVPlay',subtitle:'У цій збірці AVPlay недоступний. Плеєр можна змінити в налаштуваннях Faborn.'}],function () { renderSources(session); },function () { renderSources(session); });
        }
        if (!androidApp() && !lgApp() && (!isTizen || !custom && L.Storage.field && L.Storage.field('player') !== 'tizen')) {
            return select('Потрібен плеєр Tizen', [{title:'Lampa → Налаштування → Плеєр → Tizen',subtitle:'Потік відтворюється штатним плеєром телевізора.'}],function () { renderSources(session); },function () { renderSources(session); });
        }
        if (!episode.resolvedAt || Date.now()-episode.resolvedAt > 60000) return resolveDirect(movie,catalog,title,release,episode,function () { launch(movie,catalog,title,release,episode,preference,fromStart); });
        cancelPending(); var serial = requestSerial;
        loading(session,'запуск відео');
        episodeRequest(serial,episode,pickURL(episode,preference),'Вибрана якість',function (err,body) {
            if (err || !/^\s*#EXTM3U/.test(body)) {
                episode.error = err ? err.message : 'Некоректний HLS'; episode.resolvedAt = 0;
                lastDiagnostic = episode.error; notify(episode.error); renderSources(session); return;
            }
            stopKinoSession();
            closePresentation(); L.Select.hide(); L.Controller.toggle(returnController);
            // Other episodes receive lazy resolvers; each stream is checked before playback.
            handoff(movie,catalog,title,release,episode,preference,fromStart);
        });
    }
    function queueSelection(queue,entry) {
        var session=queue.catalog.session;
        if (!session) return;
        session.season=entry.episode.season;session.episode=entry.episode.episode;
        playbackLanguage(session,entry.release);
        session.focusVoice=(entry.release.audioLanguage || 'uk')+':'+normalize(voiceLabel(entry.release,entry.episode));
        session.uiFocus=queue.title.type === 'tv' ? 'episode' : 'play';
    }
    function queueStatus(queue,message) {
        if (!queue || !queue.current) return;
        if (queue.title.type !== 'tv') { save('autoplay_status',''); return; }
        var entry=queue.current, index=queue.entries.indexOf(entry), next=queue.entries[index+1];
        save('autoplay_status',sourceName(entry.release.source)+' · S'+entry.episode.season+'E'+entry.episode.episode+
            (next ? ' → S'+next.episode.season+'E'+next.episode.episode : ' · остання доступна серія')+
            ' · черга: '+queue.entries.length+' · '+message);
    }
    function restoreEpisodeQueue(queue) {
        if (L.Player.playlist) L.Player.playlist(queue.title.type === 'tv' ? queue.entries.map(function (entry) { return entry.data; }) : []);
    }
    function queueEnded() {
        if (restartPending) return;
        var queue=playbackQueue, data=L.Player.playdata && L.Player.playdata();
        if (!queue || queue.closed || queue.title.type !== 'tv' || !queue.current || queue.current.data !== data || data !== lastProgressPlayback) return;
        queueStatus(queue,queue.loading ? 'Завершення отримано · наступна серія завантажується' : 'Завершення отримано');
        if (queue.endPending === data) return;
        queue.endPending=data;
        // Give Lampa's normal ended handler first choice. Recover only if it did
        // not begin resolving or playing another item; never start two episodes.
        root.setTimeout(function () {
            if (queue.endPending !== data) return;
            queue.endPending=null;
            if (playbackQueue !== queue || queue.closed || queue.loading || queue.transition || L.Player.playdata() !== data) return;
            if (!L.Storage.field || !L.Storage.field('playlist_next')) { queueStatus(queue,'Автоперехід вимкнено в Lampa');return; }
            if (L.Select.opened && L.Select.opened()) { queueStatus(queue,'Автоперехід призупинено: відкрито меню плеєра');return; }
            var next=queue.entries[queue.entries.indexOf(queue.current)+1];
            if (!next) { queueStatus(queue,'Наступної послідовної серії немає');return; }
            if (!L.PlayerPlaylist || !L.PlayerPlaylist.next) { queueStatus(queue,'Ядро Lampa не надало API наступної серії');return; }
            restoreEpisodeQueue(queue);
            queueStatus(queue,'Резервний автоперехід · оновлення потоку');
            // Resolve before requesting the native transition, so recovery does
            // not depend on the player invoking another lazy-URL handler.
            resolveQueueEntry(queue,next,function () {
                restoreEpisodeQueue(queue);
                L.PlayerPlaylist.next();
                if (L.Player.playdata() === data) queueStatus(queue,'Ядро Lampa не запустило перевірений наступний потік');
            });
        },300);
    }
    function returnFromPlayer(queue) {
        // If another extension took over without replacing our callback, use Lampa's normal exit.
        if (!queue || queue !== playbackQueue) { L.Controller.toggle('content');return; }
        queue.closed=true;queue.loading=false;queue.serial++;
        cancelPending();stopKinoSession();
        var session=queue.catalog.session;
        if (!session) return restore();
        activeSession=session;session.ready=true;
        renderSources(session);
    }
    function resolveQueueEntry(queue,entry,done) {
        if (queue !== playbackQueue || queue.closed || queue.loading) return;
        var current=L.Player.playdata && L.Player.playdata();
        if (!current || !queue.entries.some(function (row) { return row.data === current; })) return;
        queue.loading=true;var run=++queue.serial;
        queueStatus(queue,'Отримання потоку S'+entry.episode.season+'E'+entry.episode.episode);
        cancelPending();var serial=requestSerial;
        function valid() { return playbackQueue===queue && !queue.closed && run===queue.serial && L.Player.playdata()===current; }
        function fail(error) {
            if (!valid()) return;
            queue.loading=false;entry.episode.error=text(error && error.message || error);
            queueStatus(queue,'Помилка наступного потоку: '+entry.episode.error);
            notify('Наступна серія не запустилася: '+entry.episode.error);
            // Closing releases Lampa's lazy-URL loading lock and restores the existing source window.
            if (L.Player.close) L.Player.close();
        }
        resolveEpisode(serial,queue.title,entry.release,entry.episode,function (error) {
            if (!valid()) return;
            if (error) return fail(error);
            var url=pickURL(entry.episode,queue.preference);
            if (!url) return fail(new Error('Немає потоку для цієї серії.'));
            episodeRequest(serial,entry.episode,url,'Наступна серія',function (error) {
                if (!valid()) return;
                if (error) return fail(error);
                var quality=Object.keys(entry.episode.qualities || {}).filter(function (q) { return entry.episode.qualities[q] === pickURL(entry.episode,queue.preference); })[0] || queue.preference;
                var resolved=playData(queue.movie,queue.title,entry.release,entry.episode,quality);
                // Finish the old video's ended listeners before starting the next one.
                root.setTimeout(function () {
                    if (!valid()) return;
                    Object.keys(resolved).forEach(function (key) { entry.data[key]=resolved[key]; });
                    queue.loading=false;queue.transition=true;
                    stopKinoSession();done();queue.transition=false;
                },0);
            });
        },true);
    }
    function queueStarted(data) {
        var queue=playbackQueue;
        if (!queue) return;
        var entry=queue.entries.filter(function (row) { return row.data === data; })[0];
        if (!entry) { queue.closed=true;queue.serial++;playbackQueue=null;return; }
        queue.closed=false;queue.transition=false;queue.endPending=null;queue.current=entry;
        queueSelection(queue,entry);
        queue.entries.forEach(function (row) {
            if (row !== entry) row.data.url=function (done) { resolveQueueEntry(queue,row,done); };
        });
        restoreEpisodeQueue(queue);
        queueStatus(queue,(L.Storage.field && L.Storage.field('playlist_next') ? 'Автоперехід увімкнено' : 'Автоперехід вимкнено в Lampa')+' · очікування завершення');
        setPlayerVoices(data,queue.movie,queue.catalog,queue.title,entry.release,entry.episode);
        playbackContext={movie:queue.movie,catalog:queue.catalog};
        save('last_launch',queue.title.title+' · '+data.faborn_quality+' · '+sourceName(entry.release.source)+' · '+entry.release.voice+
            (queue.title.type === 'tv' ? ' · S'+data.season+'E'+data.episode : ''));
        if (L.Player.callback) L.Player.callback(function () { returnFromPlayer(queue); });
    }
    function prepareEpisodeQueue(movie,catalog,title,release,episode,data,preference) {
        if (playbackQueue) { playbackQueue.closed=true;playbackQueue.serial++; }
        var queue={movie:movie,catalog:catalog,title:title,preference:preference,entries:[],serial:0,closed:false,loading:false,transition:false};
        var episodes=title.type === 'tv' ? availablePlaylist(release,episode) : [episode];
        if (!episodes.length) episodes=[episode];
        episodes.forEach(function (item) {
            var entry={release:release,episode:item,data:item === episode ? data : playData(movie,title,release,item,preference)};
            if (item !== episode) entry.data.url=function (done) { resolveQueueEntry(queue,entry,done); };
            queue.entries.push(entry);
        });
        playbackQueue=queue;
        if (L.Player.callback) L.Player.callback(function () { returnFromPlayer(queue); });
        restoreEpisodeQueue(queue);
        return queue;
    }
    function handoff(movie,catalog,title,release,episode,preference,fromStart) {
        if(!continueProfileCurrent(catalog.session))return;
        if (customPlayerSelected()) return launchBeta(movie,catalog,title,release,episode,preference,fromStart);
        var data = playData(movie,title,release,episode,preference);
        // Android external launch skips Player.start, where we normally restore the selected URL.
        if (androidApp() && L.Storage.field && L.Storage.field('player')==='android') delete data.quality;
        if (fromStart && data.launch_player==='webos') {
            // External launch reads the initial position directly. Leave saved history intact.
            data.timeline={time:0,percent:0,duration:0};
        } else if (fromStart) data.faborn_from_start = true;
        setPlayerVoices(data,movie,catalog,title,release,episode);
        playbackContext = {movie:movie,catalog:catalog};
        save('last_launch',title.title+' · '+preference+' · '+sourceName(release.source)+' · '+release.voice+' · передано плеєру');
        save('last_' + title.id,episode.id);
        if (catalog.direct) trace('Плеєр Lampa','передано ' + preference);
        var lgMode=lgApp() && data.launch_player;
        if (lgMode!=='webos') prepareEpisodeQueue(movie,catalog,title,release,episode,data,preference);
        else if (playbackQueue) { playbackQueue.closed=true; playbackQueue.serial++; playbackQueue=null; }
        // Lampa retains runas across external launches. Scope it to this dispatch.
        if (lgMode && typeof L.Player.runas==='function') {
            L.Player.runas(lgMode);
            try { L.Player.play(data); } finally { L.Player.runas(''); }
        } else L.Player.play(data);
    }
    function ensureBetaPlayer(done,mode) {
        mode=mode || {engine:storage('beta_engine','avplay')};
        if(mode.engine==='mse') {
            if(typeof root.FabornHls!=='function')return loadBetaFile('lib/hls/hls-1.7.3.js','FabornHls',function(error){if(error)done(error);else ensureBetaPlayer(done,mode);});
            if(typeof root.FabornHlsTransport!=='function')return loadBetaFile('lib/faborn-hls.js','FabornHlsTransport',function(error){if(error)done(error);else ensureBetaPlayer(done,mode);});
        }
        if (betaPlayer) return done(null,betaPlayer);
        if (typeof root.FabornPlayer === 'function') {
            try { betaPlayer=root.FabornPlayer(root,L);return done(null,betaPlayer); }
            catch(ignore) { return done(new Error('Не вдалося підготувати Faborn Player.')); }
        }
        loadBetaFile('lib/faborn-player.js','FabornPlayer',function(error){if(error)done(error);else ensureBetaPlayer(done,mode);});
    }
    function loadBetaFile(path,symbol,done) {
        if (!baseURL() || !root.document || !root.document.createElement) return done(new Error('Не визначено адресу GitHub Pages для плеєра.'));
        // Each launch owns its callback; Back invalidates requestSerial before a late load.
        if (betaScript) { betaScript.onload=betaScript.onerror=null;if(betaScript.parentNode)betaScript.parentNode.removeChild(betaScript); }
        root.clearTimeout(betaLoadTimer);
        var script=root.document.createElement('script'),finished=false,loadSerial=requestSerial;
        betaScript=script;
        function finish(error) {
            if(finished)return;finished=true;root.clearTimeout(betaLoadTimer);betaLoadTimer=null;
            script.onload=script.onerror=null;betaScript=null;
            if(script.parentNode)script.parentNode.removeChild(script);
            if(loadSerial!==requestSerial)return;
            if(error)return done(error);
            if(typeof root[symbol]!=='function')return done(new Error('Некоректний файл бета-плеєра.'));
            done();
        }
        script.src=baseURL()+path+'?v='+VERSION;script.async=true;
        script.onload=function(){finish();};script.onerror=function(){finish(new Error('Не завантажено Faborn Player із GitHub Pages.'));};
        betaLoadTimer=root.setTimeout(function(){finish(new Error('Час завантаження бета-плеєра вичерпано.'));},10000);
        root.document.head.appendChild(script);
    }
    function timelineOwner() { try { return L.Timeline.filename ? text(L.Timeline.filename()) : ''; } catch(ignore) { return ''; } }
    function betaCurrent(context) { return betaContext===context && !context.closed && timelineOwner()===context.owner; }
    function betaSelection(context) {
        var session=context.catalog.session;
        if(!session)return;
        session.season=context.episode.season;session.episode=context.episode.episode;
        playbackLanguage(session,context.release);
        session.focusVoice=(context.release.audioLanguage || 'uk')+':'+normalize(voiceLabel(context.release,context.episode));
        session.uiFocus='play';
    }
    function betaNext(context) {
        if(context.lab)return null;
        var list=context.title.type==='tv' ? availablePlaylist(context.release,context.episode) : [],index=list.indexOf(context.episode);
        return index>=0 ? list[index+1] : null;
    }
    function betaProgress(context,event) {
        if(!betaCurrent(context)) {
            if(betaContext===context && betaPlayer && betaPlayer.active()) { historyPlayback=null;betaPlayer.close();notify('Профіль змінився. Перегляд зупинено без запису в інший профіль.'); }
            return;
        }
        var data=context.data,progress=data.timeline;
        if(!progress || !(event.current>0) || !(event.duration>0) || !isFinite(event.current) || !isFinite(event.duration) || event.current>event.duration+2)return;
        progress.time=Math.min(event.current,event.duration);progress.duration=event.duration;progress.percent=Math.min(100,Math.round(progress.time/event.duration*100));
        progress.updated=Date.now();progress.waiting_for_user=false;progress.stop_recording=false;
        data.faborn_watched=true;historyPlayback=data;lastProgressPlayback=data;
        savePlaybackProgress(event.force);
        if(!context.movieWatched && context.title.type==='movie' && progress.time/progress.duration>=.8 && data.card && hubUI && hubUI.saveMovie) {
            context.movieWatched=hubUI.saveMovie(data.card,'watched').ok;
        }
    }
    function betaEngineSelection(episode,quality,alloha) {
        if(storage('player','auto')==='auto')return {engine:alloha || episode.lab ? 'mse' : 'avplay',legacy:false,nativeUHD:false,legacyBrowser:false};
        var version=/\bTizen[\s\/]+([\d.]+)/i.exec(text(root.navigator && root.navigator.userAgent));
        var legacy=!!(episode.kino && quality==='2160p' && storage('legacy4k','off')==='on' && version && parseFloat(version[1])>=2.3 && parseFloat(version[1])<5);
        try { if(root.webapis.productinfo && root.webapis.productinfo.isUdPanelSupported && root.webapis.productinfo.isUdPanelSupported()===false)legacy=false; } catch(ignore){}
        var requestedEngine=storage('beta_engine','avplay')==='mse' ? 'mse' : 'avplay', engine=requestedEngine;
        // Samsung's 2017 H.264 MSE decoder is limited to FHD. Respect the opt-in
        // compatibility switch and route only a confirmed UHD AVC stream natively.
        var nativeUHD=legacy && requestedEngine==='mse' && parseFloat(version[1])>=3 && parseFloat(version[1])<4 && /\bavc[13]\./i.test(episode.streamInfo && episode.streamInfo[quality] || '');
        if (nativeUHD) engine='avplay';
        var browserEngine=engine==='mse', legacyBrowser=legacy && browserEngine;
        if (browserEngine) legacy=false;
        return {engine:engine,legacy:legacy,nativeUHD:nativeUHD,legacyBrowser:legacyBrowser};
    }
    function betaSpec(context,fromStart) {
        var episode=context.episode,release=context.release,title=context.title;
        var data=context.lab ? context.lab.item : playData(context.movie,title,release,episode,context.quality);context.data=data;
        var urls=context.lab ? [data.url] : unique([data.url].concat(episode.mirrors && episode.mirrors[context.quality] || [])).filter(mediaURL).slice(0,3);
        var mode=betaEngineSelection(episode,context.quality,!!context.lab),engine=mode.engine,legacy=mode.legacy,nativeUHD=mode.nativeUHD,legacyBrowser=mode.legacyBrowser,browserEngine=engine==='mse';
        historyPlayback=data;betaSelection(context);
        save('last_'+title.id,episode.id);save('last_error','');save('avplay_state','');
        save('legacy4k_status',legacyBrowser ? 'Не застосовується до браузерного HLS · для UHD-режиму обери Samsung AVPlay' : legacy ? 'Очікування UHD-режиму · Faborn Player' : 'Не застосовується · Faborn Player');
        save('stream_format',episode.streamInfo && episode.streamInfo[context.quality] || '');
        save('kino_playback','');
        save('last_launch',title.title+' · '+context.quality+' · '+sourceName(release.source)+' · '+voiceLabel(release,episode)+(title.type==='tv' ? ' · S'+episode.season+'E'+episode.episode : '')+' · Faborn Player · бета'+(browserEngine ? ' · Браузерний HLS' : ' · AVPlay')+(nativeUHD ? ' · сумісність H.264 4K' : ''));
        save('autoplay_status',title.type==='tv' ? 'Faborn Player · S'+episode.season+'E'+episode.episode+(betaNext(context) ? ' → S'+betaNext(context).season+'E'+betaNext(context).episode : ' · остання доступна серія') : '');
        function captureState() { if (browserEngine) save('avplay_state',''); else captureNativeState(); }
        return {
            engine:engine,url:data.url,urls:urls,title:title.title+(title.type==='tv' ? ' · S'+episode.season+'E'+episode.episode : ''),
            detail:sourceName(release.source)+' · '+voiceLabel(release,episode)+' · '+context.quality,
            quality:context.quality,qualities:qualityNames(episode),voice:release.id,
            recoverInterrupted:!context.lab && release.source==='uafix',
            cancelRequest:function(){if(betaCurrent(context)){cancelPending();context.busy=false;}},
            voices:playerVoiceRows(title,release,episode,context.quality).filter(function(row){return !context.lab || row.episode.lab;}).map(function(row){return {id:row.release.id,title:voiceLabel(row.release,row.episode),detail:sourceName(row.release.source)};}),
            subtitles:data.subtitles || [],next:!!betaNext(context),legacy4k:legacy,loopback:context.lab ? data.url : '',
            time:!fromStart && data.timeline && canResume(data.timeline) ? +data.timeline.time || 0 : 0,
            onTime:function(event){if(context.data===data)betaProgress(context,event);},
            onStarted:function(){if(betaCurrent(context)){save('last_error','');captureState();}},
            onStatus:function(message){if(betaCurrent(context)){save('beta_player_status',message);captureState();}},
            onRecovery:function(message){if(betaCurrent(context))save('beta_recovery_status',sourceName(release.source)+' · '+message);},
            onLegacy:function(message){if(betaCurrent(context))save('legacy4k_status',message);},
            onError:function(code){if(betaCurrent(context)){save('last_error',sourceName(release.source)+' · '+context.quality+' · Faborn Player · '+code);captureState();}},
            onEnded:function(){
                if(!betaCurrent(context) || context.data!==data)return;
                completePlayback(data);
                if(betaNext(context) && L.Storage.field && L.Storage.field('playlist_next'))betaPlayer.change({type:'next'});
            },
            request:function(action,done){if(context.lab)betaLabChange(context,action,done);else betaChange(context,action,done);},
            onClose:function(restoreView){
                if(betaContext!==context)return;
                context.closed=true;betaContext=null;
                if(historyPlayback===context.data)historyPlayback=null;
                cancelPending();stopKinoSession();
                if(restoreView===false)return;
                var session=context.catalog.session;
                if(session){activeSession=session;session.ready=true;betaSelection(context);renderSources(session);}else restore();
            }
        };
    }
    function betaLabChange(context,action,done) {
        if(!betaCurrent(context))return done(new Error('Перегляд уже закрито.'));
        var episode=context.episode,release=context.release,quality=context.quality;
        if(action.type==='next')return done(new Error('Наступну серію обери у списку джерел.'));
        if(action.type==='quality')quality=action.quality;
        if(action.type==='voice') {
            var row=playerVoiceRows(context.title,release,episode,quality).filter(function(item){return item.release.id===action.id && item.episode.lab;})[0];
            if(!row)return done(new Error('Озвучення Alloha недоступне.'));
            episode=row.episode;release=row.release;
        }
        if(qualityNames(episode).indexOf(quality)<0)return done(new Error('Обрана якість недоступна.'));
        if(context.busy)return done(new Error('Дочекайся оновлення потоку.'));
        context.busy=true;
        context.lab.adapter.switchChoice({season:episode.season,episode:episode.episode,label:release.voice,language:release.audioLanguage,quality:quality},function(error,stream){
            if(!betaCurrent(context))return;
            context.busy=false;if(error)return done(error);
            context.episode=episode;context.release=release;context.quality=quality;
            if(action.type==='quality')rememberQuality(context.catalog.session,quality);
            var item=playData(context.movie,context.title,release,episode,quality);
            item.url=item.faborn_url=stream.url;item.faborn_4klab=true;
            context.lab.item=item;
            done(null,betaSpec(context,action.type==='restart'));
        });
    }
    function betaChange(context,action,done) {
        if(!betaCurrent(context))return done(new Error('Перегляд уже закрито.'));
        var episode=context.episode,release=context.release,preference=context.quality;
        if(action.type==='next')episode=betaNext(context);
        else if(action.type==='quality')preference=action.quality;
        else if(action.type==='voice') {
            var row=playerVoiceRows(context.title,release,episode,preference).filter(function(item){return item.release.id===action.id;})[0];
            if(!row)return done(new Error('Це озвучення вже недоступне.'));
            release=row.release;episode=row.episode;
        }
        if(!episode)return done(new Error('Наступна серія ще недоступна.'));
        if(context.busy)return done(new Error('Дочекайся оновлення потоку.'));
        context.busy=true;cancelPending();var serial=requestSerial;
        function valid(){return betaCurrent(context) && serial===requestSerial;}
        function fail(error){if(!valid())return;context.busy=false;done(error);}
        resolveEpisode(serial,context.title,release,episode,function(error){
            if(!valid())return;if(error)return fail(error);
            var url=pickURL(episode,preference),quality=qualityNames(episode).filter(function(q){return episode.qualities[q]===url;})[0];
            if(!quality || (action.type==='quality' || action.type==='recover') && quality!==preference)return fail(new Error('Обрана якість більше не доступна.'));
            episodeRequest(serial,episode,url,'Faborn Player',function(error,body){
                if(!valid())return;
                if(error || !/^\s*#EXTM3U/.test(body))return fail(error || new Error('Некоректний HLS-потік.'));
                if(!betaPlayer.available(betaEngineSelection(episode,quality)))return fail(new Error('Механізм для цієї якості недоступний. Поточний потік збережено.'));
                stopKinoSession();context.busy=false;
                // Resolution completes before replacing the playing entry; errors retain its progress.
                context.episode=episode;context.release=release;context.quality=quality;
                if(action.type==='quality')rememberQuality(context.catalog.session,quality);
                if(action.type==='next')context.movieWatched=false;
                done(null,betaSpec(context,action.type==='restart' || action.type==='next'));
            });
        },true);
    }
    function launchBeta(movie,catalog,title,release,episode,preference,fromStart) {
        var serial=requestSerial,session=catalog.session;
        loading(session,'Faborn Player · бета');
        ensureBetaPlayer(function(error,player){
            if(serial!==requestSerial || activeSession!==session)return;
            if(!continueProfileCurrent(session))return;
            if(error){notify(error.message);renderSources(session);return;}
            if(L.Player.opened && L.Player.opened()){notify('Спочатку заверши перегляд у Lampa.');renderSources(session);return;}
            if(betaContext)return;
            closePresentation();L.Select.hide();L.Controller.toggle(returnController);
            clearPlaybackWatch();cancelRestart();cancelVoiceSwitch();playerVoiceContext=null;kinoRecovery=null;
            if(playbackQueue){playbackQueue.closed=true;playbackQueue.serial++;playbackQueue=null;}
            if(skipUI)skipUI.stop();finishHistory();
            betaContext={movie:movie,catalog:catalog,title:title,release:release,episode:episode,quality:preference,owner:timelineOwner(),closed:false,busy:false};
            try { player.play(betaSpec(betaContext,fromStart)); }
            catch(error){betaContext=null;historyPlayback=null;if(player.active())player.close(false);notify(error.message);renderSources(session);}
        },betaEngineSelection(episode,preference));
    }
    function diagnostics() {
            var catalog = currentCatalog;
            var lines = [NAME + ' ' + VERSION];
            if (L.Manifest && L.Manifest.app_version) lines.push('Версія Lampa: ' + L.Manifest.app_version);
            if (L.Storage.field) lines.push('Плеєр Lampa: ' + L.Storage.field('player'));
            if (androidApp()) {
                lines.push('Android · запити джерел: '+(androidNetwork()?'доступні':'лише WebView'));
                lines.push('Торренти · плеєр Lampa: '+(L.Storage.field && L.Storage.field('player_torrent') || 'невідомо'));
                if (storage('android_picture','')) lines.push('Android · остання перевірка відео: '+storage('android_picture',''));
                lines.push('Android · прогрес: '+storage('android_progress','ще немає даних'));
            } else if (lgApp()) {
                lines.push('LG webOS · плеєр Faborn: '+(lgPlayer()==='webos'?'Системний webOS':'Вбудований Lampa'));
                lines.push('Запуск системного плеєра LG: '+(lgSystemAvailable()?'доступний':'недоступний у цій збірці'));
            } else lines.push('Плеєр Faborn: '+(storage('player','auto')==='auto' ? 'Автоматично · AVPlay / Alloha: браузерний HLS' : storage('player','auto')==='beta' ? 'Faborn Player · бета ('+(storage('beta_engine','avplay')==='mse' ? 'Браузерний HLS / MSE' : 'прямий AVPlay')+')' : 'Lampa'));
            var mediaSource=root.MediaSource || root.WebKitMediaSource;
            try { if(mediaSource && mediaSource.isTypeSupported)lines.push('MediaSource · AV1: '+(mediaSource.isTypeSupported('video/mp4; codecs="av01.0.12M.08"') ? 'заявлено підтримку' : 'не заявлено підтримку')); } catch(ignore) {}
            if (!lgApp()) {
                if(storage('beta_player_status',''))lines.push('Бета-плеєр · останній стан: '+storage('beta_player_status',''));
                if(storage('beta_recovery_status',''))lines.push('Останнє відновлення: '+storage('beta_recovery_status',''));
                lines.push('AVPlay API: ' + (root.webapis && root.webapis.avplay ? 'доступний' : 'недоступний'));
                var platform = /\bTizen[\s\/]+([\d.]+)/i.exec(text(root.navigator && root.navigator.userAgent)), model = '';
                try { if (root.webapis && root.webapis.productinfo && root.webapis.productinfo.getModel) model = text(root.webapis.productinfo.getModel()).replace(/[^\w .-]/g,'').slice(0,60); } catch (ignore) { /* Some app packages lack the productinfo privilege. */ }
                if (model || platform) lines.push('Телевізор: '+[model,platform ? 'Tizen '+platform[1] : ''].filter(Boolean).join(' · '));
                try { if (root.webapis && root.webapis.productinfo && root.webapis.productinfo.isUdPanelSupported) lines.push('Панель UHD: '+(root.webapis.productinfo.isUdPanelSupported() ? 'підтримується' : 'не підтримується')); } catch (ignore) { /* Older app packages may not expose this capability. */ }
                if (storage('avplay_state','')) lines.push('Стан AVPlay останнього запуску: '+storage('avplay_state',''));
                if (storage('legacy4k_status','')) lines.push('4K старого Tizen: '+storage('legacy4k_status',''));
            }
            lines.push('Сесія KinoBase: '+storage('kino_transport','Звичайний запит'));
            var transports = storage('source_transport',{});
            Object.keys(transports).forEach(function (host) { lines.push('З’єднання джерела · '+host+': '+transports[host]); });
            if (storage('kino_playback','')) lines.push('Потік KinoBase: '+storage('kino_playback',''));
            if (storage('stream_format','')) lines.push('Формат потоку: '+storage('stream_format',''));
            if (storage('lab4k_status','')) lines.push('UAKinogo · стан: '+storage('lab4k_status',''));
            if (!lgApp()) lines.push('UAKinogo · захищений DNS: '+(storage('uakinogo_doh','off') === 'on' ? 'Увімкнено' : 'Вимкнено'));
            if (storage('lab4k_dns','')) lines.push('UAKinogo · DNS останнього запуску: '+storage('lab4k_dns',''));
            if (storage('lab4k_probe','')) lines.push('UAKinogo · локальна перевірка: '+storage('lab4k_probe',''));
            if (storage('lab4k_bridge','')) lines.push('UAKinogo · локальний канал: '+storage('lab4k_bridge',''));
            if (interfaceUI && interfaceUI.ratingStatus && interfaceUI.ratingStatus()) lines.push('Рейтинги: '+interfaceUI.ratingStatus());

            if (storage('last_error', '')) lines.push('Остання помилка плеєра: ' + storage('last_error', ''));
            if (storage('last_launch', '')) lines.push('Останній запуск: ' + storage('last_launch', ''));
            if (storage('autoplay_status', '')) lines.push('Автоперехід: ' + storage('autoplay_status', ''));
            if (skipUI) lines.push('Вступ і титри: '+skipUI.status());
            if (lastDiagnostic) lines.push(lastDiagnostic);
            storage('source_status',[]).forEach(function (line) { lines.push(line); });
            var sourceTrace = storage('direct_trace', []);
            if (Array.isArray(sourceTrace)) sourceTrace.forEach(function (line) { lines.push('Прямий пошук · ' + line); });
            lines.push('GitHub Pages: ' + (baseURL() || 'не визначено'));
            if (catalog) {
                lines.push('Резервний індекс: '+catalog.titles.length+' назв · '+catalog.generatedAt+'. Основний пошук виконується за відкритою карткою; він не обмежений цим індексом.');
            }
            if (saverUI && saverUI.status) { var saverStatus=saverUI.status();lines.push('Заставка: '+(saverStatus.style || 'очікування')+(saverStatus.video ? ' · '+saverStatus.video+' · с ' : ' · кадрів ')+saverStatus.frames+(saverStatus.error ? ' · '+saverStatus.error : '')); }
            select('Діагностика', lines.map(function (line) { return {title: line}; }), function () { diagnostics(); }, restore);
    }
    function cancelLabLoad() {
        labLoadSerial++;
        if (labLoadTimer !== null) root.clearTimeout(labLoadTimer);
        labLoadTimer = null;
        if (labScript) { labScript.onload = labScript.onerror = null; if (labScript.parentNode) labScript.parentNode.removeChild(labScript); labScript = null; }
    }
    function cancelCardLab() {
        cancelLabLoad();
        if (lab4k && lab4k.cancel) lab4k.cancel();
    }
    function ensureLab(done) {
        if (lab4k) return done(null,lab4k);
        var base = baseURL();
        if (!base || !root.document || !root.document.createElement) return done(new Error('LOAD: не визначено адресу модуля GitHub Pages'));
        cancelLabLoad();
        var run = labLoadSerial;
        function error() {
            if (run !== labLoadSerial) return;
            cancelLabLoad(); done(new Error('LOAD: не завантажено адаптер із GitHub Pages'));
        }
        labScript = root.document.createElement('script');
        labScript.src = base+'lib/4klab/ui.js?v='+VERSION;
        labScript.onerror = error;
        labScript.onload = function () {
            if (run !== labLoadSerial || storage('uakinogo_beta','off') !== 'on') return;
            if (typeof root.Faborn4KLab !== 'function') { error(); return; }
            cancelLabLoad();
            lab4k = root.Faborn4KLab(root,L,base+'lib/4klab/',VERSION);
            done(null,lab4k);
        };
        labLoadTimer = root.setTimeout(error,15000);
        root.document.head.appendChild(labScript);
    }
    function cardLabDetails(session) {
        session.screen = 'labstatus';
        select('UAKinogo / Alloha · експеримент',[
            {title:session.status.uakinogo,subtitle:'Пошук виконується для відкритої картки. Потік перевіряється перед запуском.',action:'info'},
            {title:'Повторити пошук цього джерела',action:'retry'},
            {title:'Повернутися до озвучень',action:'back'}
        ],function (row) {
            if (row.action === 'retry') { metadataDenied = ''; startCardLab(session); renderSources(session); }
            else if (row.action === 'back') renderSources(session);
        },function () { renderSources(session); });
    }
    function startCardLab(session) {
        if (activeSession !== session || storage('uakinogo_beta','off') !== 'on') return;
        if (androidApp() || lgApp()) { session.labStarted=true; session.status.uakinogo='Alloha потребує Samsung Tizen Sockets'; if(session.screen==='sources')renderSources(session); return; }
        session.labStarted = true; session.labLaunching = false;
        session.labPending = session.season+':'+session.episode;
        session.status.uakinogo = 'Завантаження адаптера…';
        var run = (session.labRun || 0)+1, authKey=metadataAuthKey(); session.labRun = run;
        function current() { return activeSession === session && session.labRun === run && storage('uakinogo_beta','off') === 'on'; }
        function refresh() {
            if (current()) {
                save('source_status',Object.keys(session.status).map(function (id) { return sourceName(id)+': '+session.status[id]; }));
                if (session.ready && session.screen === 'sources' && !session.labLaunching) renderSources(session);
            }
        }
        function failure(message,playbackFailure) {
            if (!current()) return;
            if (/^SERVER: HTTP (401|403)\b/.test(message)) denyMetadata(authKey);
            if (betaContext && betaContext.lab && betaContext.catalog.session === session && (!betaPlayer || !betaPlayer.active())) {
                betaContext.closed = true; betaContext = null; historyPlayback = null;
            }
            session.status.uakinogo = message; session.labPending = '';
            if (playbackFailure && session.labLaunching && session.labChosen && !storage('last_error','')) {
                save('last_error','UAKinogo / Alloha · '+session.labChosen.value+' · '+message);
            }
            if (!playbackFailure) session.title.releases = session.title.releases.filter(function (r) { return r.source !== 'uakinogo'; });
            save('lab4k_status',message); refresh();
        }
        if (!text(storage('uakinogo_server','')).trim()) { failure('Вкажи адресу бета-обробника в налаштуваннях Faborn'); return; }
        var accessError=metadataAuthError();
        if (accessError) { failure(accessError); return; }
        refresh();
        ensureLab(function (error,adapter) {
            if (!current()) return;
            if (error) { failure(error.message); return; }
            adapter.discover(session.movie,session.season,session.episode,{
                controller:returnController,
                stage:function (message) { if (current()) { session.status.uakinogo = message; refresh(); } },
                error:failure,
                episodes:function (items) { if (current()) session.labEpisodes = items; },
                result:function (data) {
                    if (!current()) return;
                    session.labEpisodes = data.episodes; session.labSelection = data.season+':'+data.episode; session.labPending = '';
                    session.title.releases.forEach(function (r) {
                        if (r.source === 'uakinogo') r.episodes = r.episodes.filter(function (e) { return e.season !== data.season || e.episode !== data.episode; });
                    });
                    data.tracks.forEach(function (track) {
                        if (['uk','en','ru'].indexOf(track.language) < 0 || !Array.isArray(track.qualities)) return;
                        var r = session.title.releases.filter(function (v) { return v.source === 'uakinogo' && v.voice === track.label && v.audioLanguage === track.language; })[0];
                        if (!r) { r = {id:session.title.id+'-alloha-'+encodeURIComponent(track.language+'|'+track.label),source:'uakinogo',voice:track.label,audioLanguage:track.language,episodes:[]}; session.title.releases.push(r); }
                        r.episodes.push({id:r.id+'-s'+data.season+'e'+data.episode,season:data.season,episode:data.episode,lab:true,labQualities:track.qualities,resolvedAt:Date.now(),qualities:{}});
                    });
                    session.title.releases = session.title.releases.filter(function (r) { return r.episodes.length; });
                    var qualities = unique(data.tracks.reduce(function (all,t) { return all.concat(t.qualities); },[])).sort(function (a,b) { return parseInt(b,10)-parseInt(a,10); });
                    session.status.uakinogo = 'Знайдено · '+qualities.map(qualityLabel).join(', ')+' · озвучень: '+data.tracks.length;
                    if (session.labSelection !== session.season+':'+session.episode) { session.labPending = session.season+':'+session.episode; adapter.episode(session.season,session.episode); }
                    else refresh();
                },
                playerData:function (data) {
                    if(!continueProfileCurrent(session))throw new Error('Профіль перегляду змінився.');
                    var chosen = session.labChosen;
                    var item = playData(session.movie,session.title,chosen.release,chosen.episode,chosen.value);
                    item.url = item.faborn_url = data.url; labPlaybackData = item;
                    save('stream_format','HLS · '+data.width+'x'+data.height+' · '+data.codecs+' · UAKinogo / Alloha');
                    if (session.labFromStart) { item.faborn_from_start = true; session.labFromStart = false; }
                    if (playbackQueue) { playbackQueue.closed = true; playbackQueue.serial++; }
                    playbackContext = {movie:session.movie,catalog:session.catalog};
                    setPlayerVoices(item,session.movie,session.catalog,session.title,chosen.release,chosen.episode);
                    save('autoplay_status',session.title.type === 'tv' ? 'UAKinogo · бета: наступну серію обери у списку серій' : '');
                    if (!customPlayerSelected() && L.Player.callback) L.Player.callback(function () { if (current()) { session.labLaunching = false; renderSources(session); } });
                    save('last_launch',session.title.title+' · '+chosen.value+' · UAKinogo / Alloha · передано плеєру');
                    return item;
                },
                betaPlayer:function(done){ensureBetaPlayer(done,betaEngineSelection({},'',true));},
                betaSpec:function (stream,item) {
                    if (!current() || betaContext) throw new Error('Перегляд уже змінено або відкрито.');
                    var chosen = session.labChosen;
                    clearPlaybackWatch();cancelRestart();cancelVoiceSwitch();playerVoiceContext=null;
                    if(playbackQueue){playbackQueue.closed=true;playbackQueue.serial++;playbackQueue=null;}
                    if(skipUI)skipUI.stop();finishHistory();
                    betaContext={movie:session.movie,catalog:session.catalog,title:session.title,release:chosen.release,episode:chosen.episode,quality:chosen.value,owner:timelineOwner(),closed:false,busy:false,lab:{adapter:adapter,item:item}};
                    return betaSpec(betaContext,!!item.faborn_from_start);
                },
                beforePlay:function () { closePresentation(); L.Select.hide(); L.Controller.toggle(returnController); },
                back:function () { if (current()) { session.labLaunching = false; renderSources(session); } else L.Controller.toggle(returnController); }
            });
        });
    }
    function labChanged() {
        metadataDenied = '';
        if (storage('uakinogo_beta','off') !== 'on') {
            cancelLabLoad();
            if (lab4k) lab4k.disable();
        }
    }
    function openLab() {
        if (storage('uakinogo_beta','off') !== 'on') { notify('Спочатку увімкни «Експериментальне 4K»'); return; }
        rememberController();
        select('4K · Завантаження тесту',[{title:'Скасувати',subtitle:'Завантажується тест із GitHub Pages…',cancel:true}],function (row) {
            if (row.cancel) { cancelLabLoad(); restore(); }
        },function () { cancelLabLoad(); restore(); });
        ensureLab(function (error,adapter) {
            if (error) { save('lab4k_status',error.message); restore(); notify(error.message); return; }
            L.Select.hide(); adapter.open(returnController);
        });
    }
    function loadInterface() {
        if (!root.document || !root.document.querySelector || interfaceUI || interfaceScript || !baseURL()) return;
        function ready() {
            if (typeof root.FabornInterface !== 'function') return;
            interfaceUI = root.FabornInterface(root,L,$,{torrentRequest:torrentRequest,studioAssets:baseURL()+'assets/studios/',studioRequest:function(id,kind){
                if(!hubUI)loadHub();
                if(hubUI && hubUI.studioRequest)return hubUI.studioRequest(id,kind);
                notify('Каталоги ще завантажуються. Спробуй за мить.');return null;
            }}); interfaceUI.install();
            if (lastFullEvent) interfaceUI.full(lastFullEvent);
        }
        if (typeof root.FabornInterface === 'function') return ready();
        interfaceScript = root.document.createElement('script');
        interfaceScript.src = baseURL()+'lib/faborn-ui.js?v='+VERSION; interfaceScript.async = true;
        interfaceScript.onload = ready;
        interfaceScript.onerror = function () { interfaceScript = null; };
        root.document.head.appendChild(interfaceScript);
    }
    function loadComments() {
        if (!sourceCommentsEnabled() || !root.document || !root.document.querySelector || commentsUI || commentsScript || !baseURL()) return;
        function ready() {
            if (typeof root.FabornComments !== 'function') return;
            commentsUI = root.FabornComments(root,L,$,{enabled:sourceCommentsEnabled,request:xhr,providers:PROVIDERS,providerSearch:providerSearch,providerPage:providerPage,sameTitle:sameTitle});
            commentsUI.install();
            if (lastFullEvent) commentsUI.full(lastFullEvent);
        }
        if (typeof root.FabornComments === 'function') return ready();
        commentsScript = root.document.createElement('script');
        commentsScript.src = baseURL()+'lib/faborn-comments.js?v='+VERSION; commentsScript.async = true;
        commentsScript.onload = ready;
        commentsScript.onerror = function () { commentsScript = null; };
        root.document.head.appendChild(commentsScript);
    }
    function loadHub() {
        if (!root.document || !root.document.querySelector || hubUI || hubScript || !baseURL()) return;
        function ready() {
            if (typeof root.FabornHub !== 'function') return;
            hubUI = root.FabornHub(root,L,$);
            hubUI.install();
            if (lastFullEvent) hubUI.full(lastFullEvent);
        }
        if (typeof root.FabornHub === 'function') return ready();
        hubScript = root.document.createElement('script');
        hubScript.src = baseURL()+'lib/faborn-hub.js?v='+VERSION; hubScript.async = true;
        hubScript.onload = ready;
        hubScript.onerror = function () { hubScript = null; };
        root.document.head.appendChild(hubScript);
    }
    function loadScreensaver() {
        if (!L.Screensaver || !root.document || !root.document.createElement || !root.document.head || saverUI || saverScript || !baseURL()) return;
        function ready() {
            if (typeof root.FabornScreensaver !== 'function') return;
            saverUI=root.FabornScreensaver(root,L,{catalogURL:baseURL()+'data/aerial.json?v='+VERSION});
            if (!saverUI.install()) saverUI=null;
        }
        if (typeof root.FabornScreensaver === 'function') return ready();
        saverScript=root.document.createElement('script');
        saverScript.src=baseURL()+'lib/faborn-screensaver.js?v='+VERSION;saverScript.async=true;
        saverScript.onload=ready;saverScript.onerror=function () { saverScript=null; };
        root.document.head.appendChild(saverScript);
    }
    function markerRequest(url,done) {
        var cancelled=false,client=null,req;
        var handle={abort:function () { cancelled=true;if(req && req.abort)req.abort();if(client)client.cancel(); }};
        req=xhr(url,function (error,body) {
            if(cancelled)return;
            if(!error)return done(null,body);
            if(!L.Platform || !L.Platform.is('tizen'))return done(error);
            // Some API deployments restrict browser CORS. Samsung requests metadata directly,
            // using the same bounded HTTPS adapter as KinoBase, in an independent session.
            ensureKinoSession(function (loadError) {
                if(cancelled)return;
                if(loadError)return done(loadError);
                client=root.FabornKinoSession(root,baseURL()+'lib/4klab/',VERSION);
                req=client.request(url,function (nativeError,nativeBody) {
                    client.cancel();client=null;
                    if(!cancelled)done(nativeError,nativeBody);
                });
            });
        },6000);
        return handle;
    }
    function loadSkip() {
        if(!root.document || !root.document.createElement || !root.document.head || skipUI || skipScript || !baseURL())return;
        function ready() {
            if(typeof root.FabornSkip !== 'function')return;
            skipUI=root.FabornSkip(root,L,{request:markerRequest,complete:completePlayback});skipUI.install();
        }
        if(typeof root.FabornSkip === 'function')return ready();
        skipScript=root.document.createElement('script');skipScript.src=baseURL()+'lib/faborn-skip.js?v='+VERSION;skipScript.async=true;
        skipScript.onload=ready;skipScript.onerror=function(){skipScript=null;};root.document.head.appendChild(skipScript);
    }
    function learnSourceQuality(session) {
        if (!interfaceUI || !session.movie.id) return;
        var qualities = [], languages = [];
        session.title.releases.forEach(function (release) {
            if (release.source === 'uakinogo') return;
            release.episodes.forEach(function (episode) {
                if (episode.season !== session.season || episode.episode !== session.episode || episode.error || !episode.resolvedAt) return;
                var actual = qualityNames(episode).filter(function (q) { return q !== 'auto' && mediaURL(episode.qualities[q]); });
                if (actual.length) { qualities = qualities.concat(actual); languages.push(release.audioLanguage || 'uk'); }
            });
        });
        if (!qualities.length) return;
        try { interfaceUI.learn(session.movie,{qualities:unique(qualities),languages:unique(languages),season:session.title.type === 'tv' ? session.season : 0,episode:session.title.type === 'tv' ? session.episode : 0}); } catch (ignore) { /* Optional card badges must not block source playback. */ }
    }
    function serverSetting(value) {
        value=text(value).trim();if(!value){save('uakinogo_server','');return true;}
        try{
            var URLParser=typeof root.URL==='function'?root.URL:typeof URL==='function'?URL:null;
            var url=new URLParser(/^[a-z][a-z0-9+.-]*:\/\//i.test(value)?value:'http://'+value);
            if(value.length>2048 || ['http:','https:'].indexOf(url.protocol)<0 || url.search || url.hash)throw new Error();
            if(url.username || url.password){
                var login=decodeURIComponent(url.username),password=decodeURIComponent(url.password);
                if(!/^[A-Za-z0-9_.-]{1,64}$/.test(login) || !password || /[\x00-\x1f\x7f]/.test(password) || unescape(encodeURIComponent(password)).length>256)throw new Error();
                save('uakinogo_login',login);save('uakinogo_password',password);
            }
            url.username='';url.password='';save('uakinogo_server',url.href.replace(/\/$/,''));return true;
        }catch(ignore){save('uakinogo_server','');return false;}
    }
    function serverChanged(value) {
        metadataDenied = '';
        if(!serverSetting(value===undefined?storage('uakinogo_server',''):value))notify('Некоректна адреса або облікові дані сервера.');
        cancelCardLab();
        if(L.Settings && L.Settings.update)L.Settings.update();
    }
    function serverAddress() {
        if(!L.Input || !L.Input.edit)return notify('У цій збірці немає редактора адреси.');
        L.Input.edit({title:'Сервер UAKinogo',value:storage('uakinogo_server',''),free:true,nosave:true},serverChanged);
    }
    function serverPassword() {
        if(!L.Input || !L.Input.edit)return notify('У цій збірці немає редактора пароля.');
        L.Input.edit({title:'Пароль сервера UAKinogo',value:storage('uakinogo_password',''),password:true,free:true,nosave:true},function(value){
            value=text(value);
            if(/[\x00-\x1f\x7f]/.test(value) || unescape(encodeURIComponent(value)).length>256)return notify('Пароль має містити не більше 256 байтів.');
            save('uakinogo_password',value);metadataDenied = '';cancelCardLab();
            if(L.Settings && L.Settings.update)L.Settings.update();
        });
    }
    function serverLogin() {
        if(!L.Input || !L.Input.edit)return notify('У цій збірці немає редактора логіна.');
        L.Input.edit({title:'Логін сервера UAKinogo',value:storage('uakinogo_login',''),free:true,nosave:true},function(value){
            value=text(value).trim();
            if(value && !/^[A-Za-z0-9_.-]{1,64}$/.test(value))return notify('Логін: латинські літери, цифри, крапка, дефіс або підкреслення.');
            save('uakinogo_login',value);metadataDenied = '';cancelCardLab();
            if(L.Settings && L.Settings.update)L.Settings.update();
        });
    }
    function clearServerCredentials() {
        save('uakinogo_login','');save('uakinogo_password','');metadataDenied = '';cancelCardLab();
        if(L.Settings && L.Settings.update)L.Settings.update();
        notify('Логін і пароль очищені. Адреса сервера збережена.');
    }
    function settings() {
        var api = L.SettingsApi;
        if (!api || !api.addComponent || !api.addParam) return;
        api.addComponent({component: 'faborn_ukr', name: NAME, icon: brandIcon()});
        var grouped=!!(L.Template && L.Template.add && L.Settings && L.Settings.create),register=api.addParam;
        var groups=[
            {id:'playback',title:'Перегляд і джерела',description:'Плеєр, якість, озвучення та пропуски',icon:HEADER_ICONS.continue},
            {id:'server',title:'UAKinogo · сервер',description:'Адреса, логін і пароль',icon:HEADER_ICONS.reload},
            {id:'appearance',title:'Оформлення',description:'Тема, прозорість, кнопки та бейджі',icon:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 2 2 0 0 1 1-3.3h3a3 3 0 0 0 3-3 9 9 0 0 0-9-8Z"/><circle cx="7" cy="9" r="1"/><circle cx="11" cy="6" r="1"/><circle cx="16" cy="8" r="1"/>'},
            {id:'catalog',title:'Головна й каталоги',description:'Постери, студії, добірки та сортування',icon:HEADER_ICONS.library},
            {id:'library',title:'Медіатека',description:'Переглянуте, прогрес і нові серії',icon:'<path d="M4 3h16v18l-8-5-8 5Z"/>'},
            {id:'saver',title:'Заставки',description:'Відеосцени, годинники та час запуску',icon:HEADER_ICONS.saver},
            {id:'service',title:'Службове',description:'Індекс і адреса GitHub Pages',icon:'<path d="m9 3-6 9 6 9m6-18 6 9-6 9"/>'}
        ];
        var routes={
            appearance:['comments','buttons','torrent_button','torrent_style','poster_style','initial_focus','ratings','badges','torrent_quality','layout','theme','glass_transparency','player_transparency','accent'],
            catalog:['home','discover_tab','catalog_series','catalog_movies','studios','feed'],
            library:['series_tab','watched','episode_countdown','episode_notifications'],
            service:['refresh','pages']
        };
        function addSetting(data) {
            var name=data.param.name.replace(/^faborn_ukr_/,''),group='playback';
            if (lgApp() && ['player','beta_engine','legacy4k','kino_session','uakinogo_doh'].indexOf(name)>=0) return;
            if (androidApp() && ['player','beta_engine','legacy4k','uakinogo_dns'].indexOf(name)>=0) return;
            Object.keys(routes).forEach(function(id){if(routes[id].indexOf(name)>=0)group=id;});
            if(name.indexOf('screensaver')===0)group='saver';
            if(name.indexOf('uakinogo_')===0)group='server';
            if(grouped && name!=='diagnostic')data.component='faborn_ukr_'+group;
            register(data);
        }
        if(grouped)groups.forEach(function(group,index){
            var component='faborn_ukr_'+group.id;
            // Templates create subpages without adding seven folders to Lampa's
            // main settings. Release the old page before mounting the next one.
            L.Template.add('settings_'+component,'<div></div>');
            api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_group_'+group.id,type:'button'},field:{name:group.title,description:group.description},onRender:function(item){item.addClass('faborn-settings-category');item.find('.settings-param__name').prepend('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+group.icon+'</svg>');},onChange:function(){
                L.Controller.back();
                L.Settings.create(component,{onBack:function(){L.Settings.create('faborn_ukr',{last_index:index});}});
            }});
        });
        // Only this registration is routed; other plugins keep their own API.
        api={addParam:addSetting};
        if(lgApp()) api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_lg_player',type:'select',values:{lampa:'Як у Lampa',inner:'Вбудований Lampa',webos:'Системний webOS'},default:'lampa'},field:{name:'Плеєр онлайн · LG',description:'Для історії та вибору озвучення використовуй вбудований плеєр. Якщо системний запуск недоступний, Faborn відкриє відео в Lampa.'}});
        if(androidApp()) api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_android_torrent',type:'select',values:{lampa:'Як у Lampa',external:'Android без перекодування'},default:'lampa'},field:{name:'Торренти на Android',description:'Якщо вбудований плеєр зависає, відкривай торренти у зовнішньому плеєрі Android, коли TorrServer не перекодовує відео. Для історії плеєр має повернути позицію.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_player',type:'select',values:{auto:'Автоматично за джерелом',lampa:'Lampa',beta:'Faborn Player · бета'},default:'auto'},field:{name:'Плеєр онлайн',description:'За замовчуванням: Alloha — браузерний HLS, інші джерела — Samsung AVPlay. Обидва в інтерфейсі Faborn. Збережений ручний вибір має пріоритет; режим діє з наступного запуску.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_beta_engine',type:'select',values:{avplay:'Samsung AVPlay',mse:'Браузерний HLS · бета'},default:'avplay'},field:{name:'Механізм бета-плеєра',description:'Для «Faborn Player · бета». Браузерний HLS використовує HTML5 / MediaSource, як другий плеєр Alloha. Застосовується до наступного запуску; 4K залежить від підтримки кодека в застосунку.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_comments',type:'select',values:{sources:'Лише з джерел',native:'Лише Lampa',all:'Усі',off:'Приховати всі'},default:commentsMode()},field:{name:'Коментарі в картці',description:'З джерел — UAFix та UASerials; Lampa — штатні відгуки CUB. Можна показати один блок, обидва або приховати всі. Після зміни повторно відкрий картку.'},onChange:commentsChanged});
        ['intro','credits','source'].forEach(function(kind) {
            api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_skip_'+kind,type:'select',values:{on:'Увімкнено',off:'Вимкнено'},default:'off'},field:{name:kind==='intro' ? 'Пропуск вступу за мітками' : kind==='credits' ? 'Пропуск титрів за мітками' : 'Пропуск за мітками джерела',description:kind==='source' ? 'Відрізки, позначені в самому відео. Кнопка «Пропустити фрагмент» з відліком 7 секунд; Назад — скасувати. Доступно, якщо джерело передає мітки.' : 'Кнопка з відліком 7 секунд на мітці відео. OK — одразу, Назад — скасувати. Без міток нічого не пропускається.'},onChange:function(){if(skipUI)skipUI.start(L.Player.playdata());}});
        });
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_buttons',type:'button'},field:{name:'Порядок кнопок у картці',description:'Переміщення іконок зі збереженням після перезапуску. Також доступне довгим натисканням іконки Faborn.'},onChange:function () { if(interfaceUI) interfaceUI.editButtons(); }});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_torrent_button',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Кнопка торрентів',description:'Штатний пошук Lampa з твоїми налаштуваннями парсера і TorrServer.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_torrent_style',type:'select',values:{on:'Faborn',off:'Стандартна Lampa'},default:'on'},field:{name:'Оформлення торрентів',description:'Бейджі релізу, пріоритет Toloka та «Рекомендуємо» від 50 сідів за даними парсера.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_home',type:'select',values:{on:'Faborn · компактні постери',off:'Стандартна Lampa'},default:'on'},field:{name:'Головний екран',description:'Шість постерів у ряд, оцінки, прогрес і один опис вибраного фільму. Після зміни повторно відкрий головну.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_discover_tab',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Вкладка «Що подивитися»',description:'Окремий пункт меню: три фільми за настроєм, вільним часом і оцінкою.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_catalog_series',type:'select',values:{on:'Faborn · сортування',off:'Звичайна Lampa'},default:'on'},field:{name:'Каталог серіалів',description:'Меню «Серіали» для TMDB: популярні, рейтинг або новинки; поріг оцінок і країни. Типово — всі країни, популярні з 100+ оцінками. Вибір зберігається.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_catalog_movies',type:'select',values:{on:'Faborn · сортування',off:'Звичайна Lampa'},default:'on'},field:{name:'Каталог фільмів',description:'Меню «Фільми» для TMDB: популярні, рейтинг або новинки; поріг оцінок і країни. Типово — всі країни, популярні з 100+ оцінками. Вибір зберігається окремо від серіалів.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_series_tab',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Вкладка «Медіатека»',description:'Фільми й серіали поточного профілю. «+» у картці — додати; після 80% перегляду фільм автоматично потрапляє до «Переглянуто».'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_watched',type:'button'},field:{name:'Переглянуте та перенесення',description:'Позначити серіал / сезон, скасувати відмітки або перенести медіатеку й прогрес іншого профілю на цьому пристрої.'},onChange:function(){if(hubUI)hubUI.progressTools();else notify('Медіатека ще завантажується. Спробуй за мить.');}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_episode_countdown',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Відлік до нової серії',description:'Сьогодні, завтра або кількість днів у картці та медіатеці. Дата виходу за TMDB, без гарантії наявності озвучення.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_episode_notifications',type:'select',values:{on:'Увімкнено',off:'Вимкнено'},default:'on'},field:{name:'Сповіщення про нові серії',description:'У меню Lampa, для серіалів медіатеки. Перевірка раз на 6 годин під час роботи застосунку; без повтору й без переривання відео.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_poster_style',type:'select',values:{glass:'Скляні капсули',cinema:'Кіноплашки',minimal:'Мінімальні значки',off:'Стандартні Lampa'},default:'glass'},field:{name:'Бейджі на постерах',description:'Тип, оцінки, підтверджені якість і мови, позначки перегляду. На головній та в категоріях.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_initial_focus',type:'select',values:{on:'Faborn',off:'Вибір Lampa'},default:'on'},field:{name:'Початкова кнопка в картці',description:'Вибір іконки при відкритті. Після руху пультом фокус залишається під твоїм керуванням.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_studios',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Студії під постерами',description:'Netflix, Apple TV, Prime Video та інші добірки фільмів і серіалів. Для головної Faborn.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_feed',type:'select',values:{compact:'Компактна Faborn',native:'Стандартна Lampa',off:'Приховати в меню'},default:'compact'},field:{name:'Стрічка',description:'Компактні новини з постером, оцінками та коротким описом. Можна повернути стандартний вигляд або прибрати розділ із меню.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_ratings',type:'select',values:{on:'Faborn',off:'Стандартні'},default:'on'},field:{name:'Рейтинги Faborn',description:'IMDb / TMDB на головній і компактна панель у картці. Доступні RT / Metacritic завантажуються автоматично. Твоя оцінка зберігається на цьому пристрої.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_badges',type:'select',values:{on:'Показувати',off:'Приховати'},default:'on'},field:{name:'Бейджі якості Faborn',description:'Кольорові позначки онлайн-джерел і знайдених торрентів. Формат береться з даних конкретного релізу.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_torrent_quality',type:'select',values:{auto:'Автоматично в картці',search:'Лише після пошуку торрентів'},default:'auto'},field:{name:'Якість із торрентів',description:'Шукає метадані через налаштований парсер Lampa. Кеш на добу; завантаження відео не починається.'},onChange:applyAppearance});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_layout', type: 'select', values: {panel:'Панель', cinema:'Кінозал', classic:'Стандартне Lampa'}, default: 'panel'}, field: {name: 'Оформлення модуля', description: 'Стандартне — штатні вікна й нейтральні кольори. Рейтинги, головна, студії та інші функції працюють у всіх трьох режимах і мають власні перемикачі.'}, onChange: applyAppearance});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_theme', type: 'select', values: {on:'Faborn', ios:'iOS · Liquid Glass', off:'Стандартна Lampa'}, default: 'on'}, field: {name: 'Тема всієї Lampa', description: 'iOS — скляні меню, картки та вікна. Застосовується одразу; зі стандартного оформлення переходить у «Панель».'}, onChange: changeTheme});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_glass_transparency',type:'select',values:{solid:'Непрозоре',low:'Низька',standard:'Стандартна',high:'Висока',max:'Максимальна'},default:'standard'},field:{name:'Прозорість скла iOS',description:'Для теми iOS · Liquid Glass. Вища прозорість — краще видно фон крізь меню, кнопки й вікна. Застосовується одразу.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_player_transparency',type:'select',values:{solid:'Непрозоре',low:'Низька',standard:'Стандартна',high:'Висока',max:'Максимальна'},default:'standard'},field:{name:'Прозорість плеєра iOS',description:'Окрема прозорість нижньої панелі й інформації про відео в темі iOS. Меню та вікна зберігають власне налаштування. Застосовується одразу.'},onChange:applyAppearance});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_accent', type: 'select', values: {blue:'Синій', amber:'Бурштиновий', mint:'М’ятний', violet:'Фіолетовий', aurora:'Синій → фіолетовий', lagoon:'Бірюзовий → синій'}, default: 'blue'}, field: {name: 'Колір акценту', description: 'Колір або градієнт для «Панелі» та «Кінозалу». У стандартному оформленні не застосовується.'}, onChange: applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_screensaver',type:'select',values:{on:'Faborn',native:'Стандартна Lampa',off:'Вимкнено'},default:'on'},field:{name:'Заставка під час бездіяльності',description:'Вмикається в меню. Під час перегляду, паузи та завантаження відео не запускається.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_screensaver_style',type:'select',values:{aerial:'Відео · усі сцени', 'aerial-ocean':'Відео · океан','aerial-city':'Відео · міста','aerial-nature':'Відео · природа','aerial-space':'Відео · Земля з космосу', 'clock-flip':'Годинник · перекидний','clock-analog':'Годинник · стрілочний','clock-rings':'Годинник · кільця',clock:'Годинник · мінімальний',aurora:'Аврора',stars:'Нічне небо',warp:'Зоряний політ',nebula:'Туманність',waves:'Океанські хвилі',ribbons:'Світлові стрічки',bokeh:'Боке',fireflies:'Світлячки',rain:'Нічний дощ',matrix:'Цифровий дощ',orbits:'Орбіти',random:'Випадкова анімація'},default:'aurora'},field:{name:'Стиль заставки',description:'114 відеосцен, 4 годинники та 11 анімацій. Відеосцени потребують інтернету.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_screensaver_clock',type:'select',values:{compact:'Компактний',large:'Великий',off:'Без годинника'},default:'compact'},field:{name:'Годинник на заставці',description:'Для анімованих стилів. У стилі «Годинник» час завжди показується.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_screensaver_time',type:'select',values:{'1':'1 хвилина','3':'3 хвилини','5':'5 хвилин','10':'10 хвилин'},default:'3'},field:{name:'Запуск заставки через',description:'Будь-яка кнопка пульта повертає до того самого місця в меню.'},onChange:applyAppearance});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_screensaver_preview',type:'button'},field:{name:'Переглянути заставку',description:'Попередній перегляд вибраного стилю Faborn.'},onChange:function () { if (!saverUI) { loadScreensaver();notify('Заставка ще завантажується або не підтримується цією збіркою Lampa. Спробуй після перезапуску.'); } else if (!saverUI.preview()) notify('Заверши перегляд відео, щоб відкрити заставку.'); }});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_source', type: 'select', values: {uakino:'UAKino', uaserials:'UASerials', uafix:'UAFix', kinobase:'KinoBase', kinoukr:'KinoUkr'}, default: 'uakino'}, field: {name: 'Пріоритет джерела', description: 'Вибір джерела також доступний перед переглядом.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_audio_language',type:'select',values:SOURCE_LANGUAGES,default:'uk'},field:{name:'Мова озвучення',description:'Типово українська. Можна змінити перед переглядом; інша мова не вмикається автоматично.'},onChange:function(){save('quality','best');if(L.Settings&&L.Settings.update)L.Settings.update();}});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_quality', type: 'select', values: {best: 'Найкраща', auto: 'Авто', '2160p': '4K', '1080p': '1080p', '720p': '720p', '480p': '480p'}, default: 'best'}, field: {name: 'Бажана якість', description: '«Найкраща» — максимальна якість кожного озвучення вибраною мовою. Збережений ручний вибір також діє для наступних карток.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_beta',type:'select',values:{off:'Вимкнено',on:'Увімкнено'},default:'off'},field:{name:'UAKinogo · серверна бета',description:'Обробник знаходить посилання UAKinogo та відновлює конфігурацію UAFix після 404. Відео надходить прямо на телевізор. Для Alloha потрібні Tizen Sockets, WebAssembly і сумісний кодек.'},onChange:labChanged});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_doh',type:'select',values:{off:'Вимкнено',on:'Увімкнено · Cloudflare'},default:'off'},field:{name:'Захищений DNS для Alloha',description:'Альтернативний пошук адрес відеосерверів через Cloudflare. Відео надходить напряму. Допомагає при проблемах DNS, але не обходить блокування IP. Діє з наступного запуску Alloha.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_server',type:'button'},field:{name:'Сервер UAKinogo',description:'Можна вставити user:password@server:port. Логін і пароль будуть збережені окремо; тут залишиться лише адреса. HTTPS шифрує облікові дані.'},onRender:function(item){item.append($('<div class="settings-param__value"></div>').text(storage('uakinogo_server','')||'Задати адресу'));},onChange:serverAddress});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_login',type:'button'},field:{name:'Логін сервера',description:'Потрібен, якщо сервер вимагає авторизацію. Локальний доступ без пароля дозволяється окремо на Ubuntu.'},onRender:function(item){item.append($('<div class="settings-param__value"></div>').text(storage('uakinogo_login','')||'Не задано'));},onChange:serverLogin});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_password',type:'button'},field:{name:'Пароль сервера',description:'Редагування із прихованими символами; пароль не додається до історії клавіатури.'},onRender:function(item){item.append('<div class=\"settings-param__value\">'+(storage('uakinogo_password','')?'Задано · змінити':'Задати пароль')+'</div>');},onChange:serverPassword});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_uakinogo_clear_credentials',type:'button'},field:{name:'Очистити логін і пароль',description:'Зберігає адресу. Для локального підключення без авторизації, дозволеного на сервері.'},onChange:clearServerCredentials});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_kino_session',type:'select',values:{auto:'Автоматично',direct:'Лише звичайний запит'},default:'auto'},field:{name:'Сесія KinoBase',description:'Після помилки сесії повторює запит через мережевий API '+(androidApp()?'Android':'Samsung')+', якщо він доступний у застосунку. Окремий сервер не потрібен.'}});
        api.addParam({component:'faborn_ukr',param:{name:'faborn_ukr_legacy4k',type:'select',values:{off:'Вимкнено',on:'Увімкнено · тест сумісності'},default:'off'},field:{name:'4K на старому Tizen',description:'KinoBase 2160p, Tizen 2.3–4.x: вмикає UHD-декодер AVPlay. На Tizen 3 потік H.264 4K запускає через AVPlay навіть при виборі браузерного HLS. Інші потоки зберігають обраний механізм. Не змінює кодек; результат видно у діагностиці.'}});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_refresh', type: 'button'}, field: {name: 'Оновити індекс із GitHub'}, onChange: function () {
            loadCatalog(true, function (error, catalog) { notify(error ? error.message : 'Індекс оновлено: ' + catalog.titles.length + ' назв'); });
        }});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_diagnostic', type: 'button'}, field: {name: 'Версія та діагностика', description: VERSION}, onChange: function () { rememberController(); diagnostics(); }});
        api.addParam({component: 'faborn_ukr', param: {name: 'faborn_ukr_pages', type: 'input', values: '', default: '', placeholder: 'Визначається автоматично'}, field: {name: 'Адреса GitHub Pages', description: 'Необов’язкова власна адреса, має пріоритет. Автоматично: '+DEFAULT_PAGES+' Після зміни перезапусти Lampa.'}});
    }
    var TORRENT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h5v10a3 3 0 0 0 6 0V3h5v10a8 8 0 0 1-16 0Z" fill="#28dbbf"/><path d="M12 16a3 3 0 0 0 3-3V3h5v10a8 8 0 0 1-8 8Z" fill="#369bff"/><path d="M4 3h5v4H4Zm11 0h5v4h-5Z" fill="#d3fff7"/><path d="M6 9v4a6 6 0 0 0 4 5.65" fill="none" stroke="#91ffe4" stroke-width="1.2" stroke-linecap="round"/></svg>';
    function buttonMarkup(kind) {
        var torrent = kind === 'torrent', label = torrent ? 'Торренти' : NAME;
        return '<div class="full-start__button selector view--faborn-'+(torrent ? 'torrent' : 'ukr')+'" role="button" aria-label="'+label+'" data-faborn-action="'+kind+'" data-title="'+label+'" data-subtitle="'+label+'">'+(torrent ? TORRENT_ICON : brandIcon())+'<span aria-hidden="true" style="display:none!important;font-size:0!important;line-height:0!important;width:0!important;height:0!important;overflow:hidden!important">'+label+'</span></div>';
    }
    function torrentRequest(movie,language) {
        var localized=movie.title || movie.name || '', original=movie.original_title || movie.original_name || localized;
        var year=text(movie.first_air_date || movie.release_date || '').slice(0,4), copy={};
        Object.keys(movie).forEach(function (key) { copy[key]=movie[key]; });
        copy.title=localized; copy.original_title=original;
        var combinations={df:original,df_year:original+' '+year,df_lg:original+' '+localized,df_lg_year:original+' '+localized+' '+year,lg:localized,lg_year:localized+' '+year,lg_df:localized+' '+original,lg_df_year:localized+' '+original+' '+year};
        return {url:'',title:'Торренти',component:'torrents',search:text(combinations[language] || combinations.df_lg).trim(),search_one:localized,search_two:original,movie:copy,page:1};
    }
    function openTorrents(movie) {
        if (!L.Activity || !L.Activity.push || L.Component && L.Component.get && !L.Component.get('torrents')) return notify('У цій збірці Lampa немає компонента торрентів.');
        var request=torrentRequest(movie,L.Storage.field('parse_lang'));
        L.Activity.push(request);
    }
    function attach(event) {
        filterNativeComments(event);
        if (!event || event.type !== 'complite' || !event.object || !event.object.activity || !event.data || !event.data.movie) return;
        lastFullEvent = event;
        var render = event.object.activity.render(), button, torrent, anchor;
        if (!render) return;
        button=render.find('.view--faborn-ukr').first();
        if (!button.length) {
            button=$(buttonMarkup('online'));
            button.on('hover:enter',function () { open(event.data.movie); }).on('hover:focus',function () { if(event.link && event.link.items && event.link.items[0]) event.link.items[0].last=this; });
            button.on('hover:long',function () { if (interfaceUI) interfaceUI.editButtons(); });
            anchor=render.find('.full-start-new__buttons .button--play').first();
            if (anchor.length) anchor.after(button);
            else {
                anchor=render.find('.full-start__buttons').first();
                if (anchor.length) anchor.append(button);
                else { anchor=render.find('.full-start__button').last();if(anchor.length) anchor.after(button); }
            }
        }
        torrent=render.find('.view--faborn-torrent').first();
        if (!torrent.length && button.length) {
            torrent=$(buttonMarkup('torrent'));
            torrent.on('hover:enter',function () { openTorrents(event.data.movie); }).on('hover:focus',function () { if(event.link && event.link.items && event.link.items[0]) event.link.items[0].last=this; });
            button.after(torrent);
        }
        torrent.toggleClass('hide',storage('torrent_button','on') !== 'on');
    }
    function install() {
        if (installed || !root.Lampa || !root.jQuery) return;
        L = root.Lampa; $ = root.jQuery;
        if (!L.Listener || !L.Select || !L.Player) return;
        installed = true;
        if(text(storage('uakinogo_server','')).indexOf('@')>=0)serverSetting(storage('uakinogo_server',''));
        save('comments',commentsMode());
        applyCommentsMode();
        save('lab4k','off'); save('lab4k_status','');
        if (storage('uakinogo_beta','off') !== 'on' && storage('source','uakino') === 'uakinogo') save('source','kinobase');
        if (!$('#faborn-ukr-style').length) $('body').append('<style id="faborn-ukr-style">.full-start__button.view--faborn-ukr,.full-start__button.view--faborn-torrent{justify-content:center;border:0!important;outline:0!important;box-shadow:none!important}.full-start__button.view--faborn-ukr>svg,.full-start__button.view--faborn-torrent>svg{margin:0!important;flex-shrink:0}.full-start__button.view--faborn-torrent>:not(svg),.full-start__button.view--faborn-torrent:before,.full-start__button.view--faborn-torrent:after,.full-start__button.view--faborn-ukr>:not(svg),.full-start__button.view--faborn-ukr:before,.full-start__button.view--faborn-ukr:after{display:none!important}</style>');
        L.Listener.follow('full', attach);
        L.Listener.follow('torrent', watchTorrent);
        L.Listener.follow('torrent_file', watchTorrentFile);
        if (L.Timeline && L.Timeline.listener) L.Timeline.listener.follow('update',watchTimelineUpdate);
        if (!$('#faborn-progress-style').length) $('body').append('<style id="faborn-progress-style">.faborn-watch-status{display:table;max-width:100%;box-sizing:border-box;margin-top:.7em;padding:.38em .7em;border-radius:.5em;background:#253c5a;color:#e4efff;font-size:.85em;line-height:1.4;font-weight:600}.faborn-watch-status--done{background:#174b3f;color:#9cffe0}.faborn-has-progress>.torrent-item__viewed{display:none}.faborn-watch-bar{height:.22em;margin-top:.55em;border-radius:.3em;background:rgba(140,176,210,.2);overflow:hidden}.faborn-watch-bar i{display:block;height:100%;background:linear-gradient(90deg,#528dff,#64e9c5);border-radius:inherit}body:not(.faborn-theme) .faborn-watch-status{background:#394453;color:#fff}body:not(.faborn-theme) .faborn-watch-bar i{background:#fff}</style>');
        if (root.addEventListener) { root.addEventListener('pagehide',function () { savePlaybackProgress(true); });root.addEventListener('beforeunload',function () { savePlaybackProgress(true); }); }
        if (root.document.addEventListener) root.document.addEventListener('visibilitychange',function () { if (root.document.hidden) savePlaybackProgress(true); });
        if (L.Player.listener) {
            if (androidApp()) {
                L.Player.listener.follow('create',androidCreate);
                L.Player.listener.follow('external',androidExternal);
            }
            L.Player.listener.follow('start', function (data) {
                // Lampa applies its global quality preference before this event. Preserve the explicit selection only for our streams.
                clearPlaybackWatch();
                androidPicture=androidApp() && data && data.faborn_source==='uafix' && !data.torrent_hash ? {data:data,last:null,played:0} : null;
                kinoRecovery = null;
                cancelRestart();
                cancelVoiceSwitch();
                if (playerVoiceContext && playerVoiceContext.data !== data) playerVoiceContext = null;
                queueStarted(data);
                finishHistory();
                if (data && prepareTorrentProgress(data)) { historyPlayback = data;return; }
                var labOwned = data && data === labPlaybackData && data.faborn_4klab === true;
                if (!data || !data.faborn_title || (!labOwned && !mediaURL(data.faborn_url))) return;
                data.url = data.faborn_url;
                historyPlayback = data;
                if (data.faborn_from_start) { delete data.faborn_from_start; beginRestart(data,false); }
                save('last_' + data.faborn_title, data.faborn_episode);
                if (!labOwned) watchPlayback(data);
            });
            L.Player.listener.follow('ready', function (data) { watchNativeError(data); mountRestartButton(data); });
            L.Player.listener.follow('destroy', function () {
                androidPicture=null;
                if (playbackQueue && !playbackQueue.transition) { playbackQueue.closed=true;playbackQueue.serial++;playbackQueue.loading=false;cancelPending(); }
                cancelRestart(); cancelVoiceSwitch(); playerVoiceContext = null; clearPlaybackWatch(); kinoRecovery = null; finishHistory();
            });
        }
        if (L.PlayerPanel && L.PlayerPanel.listener) L.PlayerPanel.listener.follow('quality',function (event) {
            var context = playerVoiceContext;
            if (!context || !event || L.Player.playdata() !== context.data) return;
            androidPicture=null;
            context.data.faborn_quality = event.name; context.data.faborn_url = event.url;
            rememberQuality(context.catalog.session,event.name);
            kinoRecovery = null;
            context.data.faborn_segments = episodeSegments(context.release,context.episode,event.url);
            if(playbackQueue && playbackQueue.current && playbackQueue.current.data === context.data) {
                playbackQueue.preference=event.name;queueSelection(playbackQueue,playbackQueue.current);
            }
            updateVoiceSelection(context);
            watchPlayback(context.data); watchNativeError(context.data);
        });
        if (L.PlayerVideo && L.PlayerVideo.listener) {
            L.PlayerVideo.listener.follow('loadeddata', function () { playbackStarted(); resumePlayerVoice(); });
            L.PlayerVideo.listener.follow('pause', function () { savePlaybackProgress(true); });
            L.PlayerVideo.listener.follow('timeupdate', function (event) {
                if (androidPicture && checkAndroidPicture(event)) return;
                confirmRestart(event);
                resumePlayerVoice();
                if (watchedPlayback && event && event.current > 0) playbackStarted();
                if (historyPlayback && event && event.current > 0 && event.duration > 0 && historyPlayback.timeline && !historyPlayback.timeline.waiting_for_user) {
                    lastProgressPlayback=historyPlayback;historyPlayback.faborn_watched = true; savePlaybackProgress(false);
                }
            });
            L.PlayerVideo.listener.follow('ended', function () {
                if(historyPlayback === lastProgressPlayback)completePlayback(historyPlayback);
                queueEnded();
            });
            L.PlayerVideo.listener.follow('error', function (event) {
                if (recoverablePlayerEvent(event)) return;
                cancelRestart();
                playbackError(event, watchedPlayback);
            });
        }
        settings();
        if (L.Settings && L.Settings.listener) L.Settings.listener.follow('open',promoteSettings);
        mountHeaderActions();
        L.Listener.follow('app',function (event) { if (event.type === 'ready') mountHeaderActions(); });
        applyAppearance();
        loadInterface();
        loadComments();
        loadHub();
        loadScreensaver();
        loadSkip();
    }
    function boot() {
        var tries = 0;
        function attempt() {
            install();
            if (!installed && tries++ < 120) root.setTimeout(attempt, 500);
        }
        attempt();
    }
    return {
        version: VERSION, name: NAME, boot: boot, open: open, openTorrents:openTorrents, restart:restartPlayback, reload:reloadApp, torrentRequest:torrentRequest, buttonMarkup:buttonMarkup,
        // Pure helpers are also used by the offline package checks.
        normalize: normalize, matchTitles: matchTitles, mediaURL: mediaURL,
        safeBase: safeBase, validCatalog: validCatalog, qualityNames: qualityNames,
        pickURL: pickURL, timelineKey: timelineKey, availablePlaylist: availablePlaylist, escapeHTML: escapeHTML,
        torrentIdentity:torrentIdentity,torrentProgressState:torrentProgressState,prepareTorrentProgress:prepareTorrentProgress,
        audioLanguage:audioLanguage, sourceGroups:sourceGroups, playerVoiceRows:playerVoiceRows, kinoPage:kinoPage, kinoEntries:kinoEntries, kinoDecode:kinoDecode, kinoCandidate:kinoCandidate,
        providers:PROVIDERS, providerSearch:providerSearch, providerPage:providerPage, playerEntries:playerEntries, sameTitle:sameTitle, parseSearch:parseSearch, parseSource:parseSource, addEpisodeRefs:addEpisodeRefs, parseEmbed:parseEmbed, parseMaster:parseMaster, hlsSummary:hlsSummary, uakinoURL:uakinoURL, embedURL:embedURL
    };
}));
