/**
 * Veille Technologique - Agrégateur d'actualités informatiques & cybersécurité
 * Sources fiables (RSS/Atom) avec cache local, fallback multi-proxy et rendu sécurisé.
 */
(function () {
    'use strict';

    // =========================================================================
    // 1. CONFIGURATION DES SOURCES FIABLES
    // Vous pouvez ajouter, modifier ou désactiver des sources ici.
    // =========================================================================
    const TRUSTED_SOURCES = [
        {
            id: 'cert-fr',
            name: 'CERT-FR (ANSSI)',
            category: 'Cybersécurité',
            categoryKey: 'cyber',
            url: 'https://www.cert.ssi.gouv.fr/feed/',
            siteUrl: 'https://www.cert.ssi.gouv.fr/',
            description: 'Alertes et avis de sécurité officiels (ANSSI)',
            icon: 'shield',
            accent: 'primary'
        },
        {
            id: 'lmi-secu',
            name: 'Le Monde Informatique',
            category: 'Cybersécurité',
            categoryKey: 'cyber',
            url: 'https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml',
            siteUrl: 'https://www.lemondeinformatique.fr/',
            description: 'Actualités IT professionnelles et sécurité',
            icon: 'security',
            accent: 'primary'
        },
        {
            id: 'developpez',
            name: 'Developpez.com',
            category: 'Développement',
            categoryKey: 'dev',
            url: 'https://www.developpez.com/index/rss',
            siteUrl: 'https://www.developpez.com/',
            description: 'Actualités développement, langages & logiciels',
            icon: 'code',
            accent: 'secondary'
        },
        {
            id: 'korben',
            name: 'Korben',
            category: 'Tech & IT',
            categoryKey: 'tech',
            url: 'https://korben.info/feed',
            siteUrl: 'https://korben.info/',
            description: 'Veille tech, open-source, dev et cybersécurité',
            icon: 'terminal',
            accent: 'tertiary'
        },
        {
            id: 'numerama-cyber',
            name: 'Numerama Cyber',
            category: 'Cybersécurité',
            categoryKey: 'cyber',
            url: 'https://www.numerama.com/cyberguerre/feed/',
            siteUrl: 'https://www.numerama.com/cyberguerre/',
            description: 'Enquêtes et actualités cyber & numérique',
            icon: 'public',
            accent: 'primary'
        },
        {
            id: 'hacker-news',
            name: 'The Hacker News',
            category: 'Cybersécurité',
            categoryKey: 'cyber',
            url: 'https://feeds.feedburner.com/TheHackersNews',
            siteUrl: 'https://thehackernews.com/',
            description: 'Référence internationale en cybersécurité (EN)',
            icon: 'bug_report',
            accent: 'primary'
        }
    ];

    const CACHE_KEY = 'veille_tech_news_cache_v1';
    const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
    const FETCH_TIMEOUT_MS = 9000;
    const MAX_PER_SOURCE = 8;
    const PAGE_SIZE = 9;

    // État applicatif
    const state = {
        articles: [],
        sourceStatuses: {},
        activeCategory: 'all',
        activeSource: 'all',
        searchQuery: '',
        visibleCount: PAGE_SIZE,
        isLoading: false,
        lastUpdated: null,
        currentModalArticle: null
    };

    const UI_STRINGS = {
        fr: {
            locale: 'fr-FR',
            recentDate: 'Date récente',
            unknownDate: 'Date non communiquée',
            justNow: "À l'instant",
            minAgo: (n) => `Il y a ${n} min`,
            hoursAgo: (n) => `Il y a ${n} h`,
            yesterday: 'Hier',
            daysAgo: (n) => `Il y a ${n} jours`,
            defaultSummary: (src) => `Consulter cet article publié par ${src}.`,
            preview: 'Aperçu',
            readArticle: "LIRE L'ARTICLE",
            articlesCount: (n) => (n > 1 ? `${n} articles` : `${n} article`),
            updatedAt: (t) => `Mis à jour à ${t}`,
            offlineTitle: 'Flux temporairement inaccessibles',
            offlineDesc: 'Impossible de récupérer les actualités en direct pour le moment (connexion hors-ligne ou proxy surchargé). Cliquez sur « Actualiser » ou accédez directement aux sources fiables ci-dessous.',
            noMatchTitle: 'Aucun article ne correspond à ce filtre',
            noMatchDesc: 'Essayez un autre mot-clé ou réinitialisez les filtres de catégorie et de source.',
            loadMore: (n) => `Voir plus d'articles (${n} restants)`,
            visitSource: (src) => `Visiter ${src}`,
            categories: {
                cyber: 'Cybersécurité',
                dev: 'Développement',
                tech: 'Tech & IT'
            }
        },
        en: {
            locale: 'en-US',
            recentDate: 'Recent',
            unknownDate: 'Date unavailable',
            justNow: 'Just now',
            minAgo: (n) => `${n}m ago`,
            hoursAgo: (n) => `${n}h ago`,
            yesterday: 'Yesterday',
            daysAgo: (n) => `${n} days ago`,
            defaultSummary: (src) => `Read this article published by ${src}.`,
            preview: 'Preview',
            readArticle: 'READ ARTICLE',
            articlesCount: (n) => (n === 1 ? '1 article' : `${n} articles`),
            updatedAt: (t) => `Updated at ${t}`,
            offlineTitle: 'Feeds temporarily unavailable',
            offlineDesc: 'Unable to fetch live tech news right now (offline connection or busy proxy). Click "Refresh" or visit the trusted sources directly below.',
            noMatchTitle: 'No articles match this filter',
            noMatchDesc: 'Try another keyword or reset the category and source filters.',
            loadMore: (n) => `Load more articles (${n} remaining)`,
            visitSource: (src) => `Visit ${src}`,
            categories: {
                cyber: 'Cybersecurity',
                dev: 'Development',
                tech: 'Tech & IT'
            }
        }
    };

    function getUiStrings() {
        const lang = (window.PortfolioI18n && window.PortfolioI18n.getLang() === 'en') ? 'en' : 'fr';
        return UI_STRINGS[lang];
    }

    // Références DOM
    const dom = {};

    // =========================================================================
    // 2. UTILITAIRES DE SÉCURITÉ & FORMATAGE
    // =========================================================================
    function isSafeHttpUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return false;
        try {
            const parsed = new URL(rawUrl.trim());
            return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
            return false;
        }
    }

    function stripHtml(html) {
        if (!html) return '';
        const parser = new DOMParser();
        const doc = parser.parseFromString(String(html), 'text/html');
        const text = (doc.body && doc.body.textContent) ? doc.body.textContent : '';
        return text.replace(/\s+/g, ' ').trim();
    }

    function extractFirstImageFromHtml(html) {
        if (!html) return null;
        try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(String(html), 'text/html');
            const img = doc.querySelector('img[src]');
            if (img) {
                const src = img.getAttribute('src');
                if (isSafeHttpUrl(src) && !src.includes('feedburner') && !src.includes('pixel')) {
                    return src;
                }
            }
        } catch {
            return null;
        }
        return null;
    }

    function truncateText(text, maxLen) {
        if (!text) return '';
        if (text.length <= maxLen) return text;
        return text.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
    }

    function parseDateSafe(dateStr) {
        if (!dateStr) return 0;
        // Supporte le format "YYYY-MM-DD HH:MM:SS" renvoyé par rss2json
        const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateStr.trim())
            ? dateStr.trim().replace(' ', 'T') + 'Z'
            : dateStr;
        const ts = Date.parse(normalized);
        return Number.isNaN(ts) ? 0 : ts;
    }

    function formatRelativeDate(timestamp) {
        const t = getUiStrings();
        if (!timestamp) return t.recentDate;
        const now = Date.now();
        const diffMs = now - timestamp;
        const diffMin = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMin < 1) return t.justNow;
        if (diffMin < 60) return t.minAgo(diffMin);
        if (diffHours < 24) return t.hoursAgo(diffHours);
        if (diffDays === 1) return t.yesterday;
        if (diffDays < 7) return t.daysAgo(diffDays);

        try {
            return new Intl.DateTimeFormat(t.locale, {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            }).format(new Date(timestamp));
        } catch {
            return new Date(timestamp).toLocaleDateString();
        }
    }

    function formatFullDate(timestamp) {
        const t = getUiStrings();
        if (!timestamp) return t.unknownDate;
        try {
            return new Intl.DateTimeFormat(t.locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).format(new Date(timestamp));
        } catch {
            return new Date(timestamp).toLocaleString();
        }
    }

    function formatClockTime(timestamp) {
        if (!timestamp) return '';
        const t = getUiStrings();
        try {
            return new Intl.DateTimeFormat(t.locale, {
                hour: '2-digit',
                minute: '2-digit'
            }).format(new Date(timestamp));
        } catch {
            return '';
        }
    }

    // =========================================================================
    // 3. RÉCUPÉRATION MULTI-PROXY DES FLUX RSS / ATOM
    // =========================================================================
    async function fetchWithTimeout(url, timeoutMs) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetch(url, {
                signal: controller.signal,
                headers: { 'Accept': 'application/json, application/xml, text/xml, */*' }
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response;
        } finally {
            clearTimeout(timer);
        }
    }

    function parseXmlFeed(xmlText, source) {
        const parser = new DOMParser();
        const xml = parser.parseFromString(xmlText, 'text/xml');
        if (xml.querySelector('parsererror')) {
            throw new Error('XML invalide');
        }

        const rssItems = Array.from(xml.querySelectorAll('item'));
        const atomEntries = rssItems.length ? [] : Array.from(xml.querySelectorAll('entry'));
        const rawNodes = rssItems.length ? rssItems : atomEntries;

        const articles = [];

        for (const node of rawNodes.slice(0, MAX_PER_SOURCE)) {
            const titleEl = node.querySelector('title');
            const title = stripHtml(titleEl ? titleEl.textContent : '');
            if (!title) continue;

            // Lien RSS ou Atom (privilégier rel="alternate" sur les flux Atom)
            let link = '';
            const altLink = node.querySelector('link[rel="alternate"][href]');
            if (altLink && isSafeHttpUrl(altLink.getAttribute('href'))) {
                link = altLink.getAttribute('href');
            }
            if (!isSafeHttpUrl(link)) {
                const linkEl = node.querySelector('link');
                if (linkEl) {
                    link = linkEl.getAttribute('href') || linkEl.textContent || '';
                }
            }
            if (!isSafeHttpUrl(link)) continue;

            // Date
            const dateNode = node.querySelector('pubDate, published, updated') ||
                node.getElementsByTagName('dc:date')[0];
            const timestamp = parseDateSafe(dateNode ? dateNode.textContent : '');

            // Description / résumé
            const descNode = node.querySelector('description, summary, content') ||
                node.getElementsByTagName('content:encoded')[0];
            const rawHtml = descNode ? descNode.textContent : '';
            const summary = stripHtml(rawHtml);

            // Image (media:content, media:thumbnail, enclosure, ou <img> dans la description)
            let image = null;
            const enclosure = node.querySelector('enclosure[url]');
            if (enclosure && (!enclosure.getAttribute('type') || enclosure.getAttribute('type').startsWith('image/'))) {
                const encUrl = enclosure.getAttribute('url');
                if (isSafeHttpUrl(encUrl)) image = encUrl;
            }
            if (!image) {
                const mediaNodes = [
                    ...Array.from(node.getElementsByTagName('media:content')),
                    ...Array.from(node.getElementsByTagName('media:thumbnail'))
                ];
                for (const m of mediaNodes) {
                    const mUrl = m.getAttribute('url');
                    if (isSafeHttpUrl(mUrl)) {
                        image = mUrl;
                        break;
                    }
                }
            }
            if (!image) {
                image = extractFirstImageFromHtml(rawHtml);
            }

            // Auteur
            const authorNode = node.querySelector('author > name, author') ||
                node.getElementsByTagName('dc:creator')[0];
            const author = stripHtml(authorNode ? authorNode.textContent : '');

            articles.push({
                id: `${source.id}-${link}`,
                title,
                link: link.trim(),
                summary: summary || `Consulter cet article publié par ${source.name}.`,
                image,
                author,
                timestamp,
                sourceId: source.id,
                sourceName: source.name,
                sourceSite: source.siteUrl,
                category: source.category,
                categoryKey: source.categoryKey,
                icon: source.icon,
                accent: source.accent
            });
        }

        if (articles.length === 0) {
            throw new Error('Aucun article extrait');
        }
        return articles;
    }

    async function fetchViaRss2Json(source) {
        const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}`;
        const res = await fetchWithTimeout(endpoint, FETCH_TIMEOUT_MS);
        const data = await res.json();

        if (!data || data.status !== 'ok' || !Array.isArray(data.items) || data.items.length === 0) {
            throw new Error('Réponse rss2json invalide');
        }

        const articles = [];
        for (const item of data.items.slice(0, MAX_PER_SOURCE)) {
            const title = stripHtml(item.title || '');
            const link = (item.link || item.guid || '').trim();
            if (!title || !isSafeHttpUrl(link)) continue;

            const rawDesc = item.description || item.content || '';
            const summary = stripHtml(rawDesc);

            let image = null;
            if (isSafeHttpUrl(item.thumbnail)) {
                image = item.thumbnail;
            } else if (item.enclosure && isSafeHttpUrl(item.enclosure.link)) {
                image = item.enclosure.link;
            } else {
                image = extractFirstImageFromHtml(rawDesc);
            }

            articles.push({
                id: `${source.id}-${link}`,
                title,
                link,
                summary: summary || `Consulter cet article publié par ${source.name}.`,
                image,
                author: stripHtml(item.author || ''),
                timestamp: parseDateSafe(item.pubDate),
                sourceId: source.id,
                sourceName: source.name,
                sourceSite: source.siteUrl,
                category: source.category,
                categoryKey: source.categoryKey,
                icon: source.icon,
                accent: source.accent
            });
        }

        if (articles.length === 0) {
            throw new Error('Flux vide');
        }
        return articles;
    }

    async function fetchViaXmlProxy(proxyUrl, source) {
        const res = await fetchWithTimeout(proxyUrl, FETCH_TIMEOUT_MS);
        const xmlText = await res.text();
        return parseXmlFeed(xmlText, source);
    }

    async function fetchSourceArticles(source) {
        const strategies = [
            () => fetchViaRss2Json(source),
            () => fetchViaXmlProxy(`https://api.allorigins.win/raw?url=${encodeURIComponent(source.url)}`, source),
            () => fetchViaXmlProxy(`https://corsproxy.io/?url=${encodeURIComponent(source.url)}`, source)
        ];

        let lastError = null;
        for (const attempt of strategies) {
            try {
                const items = await attempt();
                if (items && items.length > 0) {
                    return items;
                }
            } catch (err) {
                lastError = err;
            }
        }
        throw lastError || new Error(`Impossible de joindre ${source.name}`);
    }

    // =========================================================================
    // 4. CACHE LOCALSTORAGE
    // =========================================================================
    function loadCache() {
        try {
            const raw = localStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.articles) || !parsed.savedAt) return null;
            if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
            return parsed;
        } catch {
            return null;
        }
    }

    function saveCache(articles, sourceStatuses) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                savedAt: Date.now(),
                articles,
                sourceStatuses
            }));
        } catch {
            // Ignorer si le stockage local est indisponible ou plein
        }
    }

    // =========================================================================
    // 5. CHARGEMENT & AGRÉGATION
    // =========================================================================
    async function loadAllFeeds(forceRefresh = false) {
        if (state.isLoading) return;

        if (!forceRefresh) {
            const cached = loadCache();
            if (cached && cached.articles.length > 0) {
                state.articles = cached.articles;
                state.sourceStatuses = cached.sourceStatuses || {};
                state.lastUpdated = cached.savedAt;
                renderAll();
                return;
            }
        }

        state.isLoading = true;
        updateRefreshButton(true);
        renderSkeletons();
        renderSourceStatusPills();

        const results = await Promise.allSettled(
            TRUSTED_SOURCES.map(source => fetchSourceArticles(source))
        );

        const seenLinks = new Set();
        const merged = [];
        const statuses = {};

        results.forEach((result, index) => {
            const source = TRUSTED_SOURCES[index];
            if (result.status === 'fulfilled' && Array.isArray(result.value)) {
                statuses[source.id] = { ok: true, count: result.value.length };
                for (const article of result.value) {
                    const key = article.link.toLowerCase();
                    if (!seenLinks.has(key)) {
                        seenLinks.add(key);
                        merged.push(article);
                    }
                }
            } else {
                statuses[source.id] = { ok: false, count: 0 };
            }
        });

        // Tri chronologique décroissant (les plus récents en premier)
        merged.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        state.articles = merged;
        state.sourceStatuses = statuses;
        state.lastUpdated = Date.now();
        state.isLoading = false;
        state.visibleCount = PAGE_SIZE;

        if (merged.length > 0) {
            saveCache(merged, statuses);
        }

        updateRefreshButton(false);
        renderAll();
    }

    // =========================================================================
    // 6. FILTRAGE & RECHERCHE
    // =========================================================================
    function getFilteredArticles() {
        const q = state.searchQuery.trim().toLowerCase();
        return state.articles.filter(article => {
            if (state.activeCategory !== 'all' && article.categoryKey !== state.activeCategory) {
                return false;
            }
            if (state.activeSource !== 'all' && article.sourceId !== state.activeSource) {
                return false;
            }
            if (q) {
                const haystack = `${article.title} ${article.summary} ${article.sourceName} ${article.category}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }

    // =========================================================================
    // 7. RENDU DOM SÉCURISÉ (SANS INJECTION HTML NON FIABLE)
    // =========================================================================
    function getAccentClasses(accent) {
        switch (accent) {
            case 'secondary':
                return {
                    badgeBg: 'bg-secondary-container/30 text-on-secondary-fixed-variant',
                    iconBg: 'from-secondary/15 via-secondary-container/25 to-primary/10 text-secondary',
                    dot: 'bg-secondary'
                };
            case 'tertiary':
                return {
                    badgeBg: 'bg-tertiary-fixed/80 text-on-tertiary-fixed-variant',
                    iconBg: 'from-tertiary/15 via-tertiary-fixed/40 to-primary/10 text-tertiary',
                    dot: 'bg-tertiary'
                };
            default:
                return {
                    badgeBg: 'bg-primary-fixed/80 text-on-primary-fixed-variant',
                    iconBg: 'from-primary/15 via-primary-fixed/40 to-secondary-container/20 text-primary',
                    dot: 'bg-primary'
                };
        }
    }

    function createBannerPlaceholder(article, accentStyle) {
        const wrap = document.createElement('div');
        wrap.className = `w-full h-full bg-gradient-to-br ${accentStyle.iconBg} flex flex-col items-center justify-center p-6 relative overflow-hidden`;

        const decor = document.createElement('div');
        decor.className = 'absolute -right-6 -bottom-6 opacity-10 pointer-events-none';
        const decorIcon = document.createElement('span');
        decorIcon.className = 'material-symbols-outlined text-[120px]';
        decorIcon.textContent = article.icon || 'article';
        decor.appendChild(decorIcon);

        const mainIcon = document.createElement('span');
        mainIcon.className = 'material-symbols-outlined text-[42px] mb-2';
        mainIcon.textContent = article.icon || 'newspaper';

        const sourceLabel = document.createElement('span');
        sourceLabel.className = 'font-label-caps text-[10px] tracking-widest uppercase opacity-80 text-center';
        sourceLabel.textContent = article.sourceName;

        wrap.appendChild(decor);
        wrap.appendChild(mainIcon);
        wrap.appendChild(sourceLabel);
        return wrap;
    }

    function createArticleCard(article, index) {
        const t = getUiStrings();
        const accentStyle = getAccentClasses(article.accent);
        const categoryLabel = (t.categories && t.categories[article.categoryKey]) || article.category;

        const card = document.createElement('article');
        card.className = 'news-card news-surface group rounded-xl overflow-hidden flex flex-col border border-outline-variant/30 hover:border-primary/40 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300';
        card.style.animationDelay = `${Math.min(index * 45, 360)}ms`;

        // Zone visuelle (image ou bandeau thématique)
        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'relative h-44 bg-surface-container overflow-hidden shrink-0';

        if (article.image) {
            const img = document.createElement('img');
            img.src = article.image;
            img.alt = article.title;
            img.loading = 'lazy';
            img.referrerPolicy = 'no-referrer';
            img.className = 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105';
            img.addEventListener('error', () => {
                mediaWrap.innerHTML = '';
                mediaWrap.appendChild(createBannerPlaceholder(article, accentStyle));
                mediaWrap.appendChild(categoryBadge);
            });
            mediaWrap.appendChild(img);
        } else {
            mediaWrap.appendChild(createBannerPlaceholder(article, accentStyle));
        }

        // Badge catégorie flottant
        const categoryBadge = document.createElement('span');
        categoryBadge.className = `absolute top-3 left-3 px-3 py-1 rounded-full font-label-caps text-[10px] tracking-widest uppercase backdrop-blur-md shadow-sm ${accentStyle.badgeBg}`;
        categoryBadge.textContent = categoryLabel;
        mediaWrap.appendChild(categoryBadge);

        card.appendChild(mediaWrap);

        // Corps de la carte
        const body = document.createElement('div');
        body.className = 'p-6 flex flex-col flex-1';

        // Métadonnées source + date
        const meta = document.createElement('div');
        meta.className = 'flex items-center justify-between gap-2 text-xs text-on-surface-variant mb-3';

        const sourceBadge = document.createElement('span');
        sourceBadge.className = 'inline-flex items-center gap-1.5 font-semibold text-on-surface truncate';
        const verifiedIcon = document.createElement('span');
        verifiedIcon.className = 'material-symbols-outlined text-[15px] text-primary shrink-0';
        verifiedIcon.textContent = 'verified';
        const sourceText = document.createElement('span');
        sourceText.className = 'truncate';
        sourceText.textContent = article.sourceName;
        sourceBadge.appendChild(verifiedIcon);
        sourceBadge.appendChild(sourceText);

        const dateEl = document.createElement('time');
        dateEl.className = 'shrink-0 text-[11px] font-medium text-outline';
        if (article.timestamp) {
            dateEl.dateTime = new Date(article.timestamp).toISOString();
        }
        dateEl.textContent = formatRelativeDate(article.timestamp);

        meta.appendChild(sourceBadge);
        meta.appendChild(dateEl);
        body.appendChild(meta);

        // Titre cliquable
        const titleHeading = document.createElement('h3');
        titleHeading.className = 'font-headline-md text-[19px] leading-snug font-bold text-on-surface mb-3 line-clamp-2';

        const titleLink = document.createElement('a');
        titleLink.href = article.link;
        titleLink.target = '_blank';
        titleLink.rel = 'noopener noreferrer';
        titleLink.className = 'hover:text-primary transition-colors';
        titleLink.textContent = article.title;
        titleHeading.appendChild(titleLink);
        body.appendChild(titleHeading);

        // Résumé
        const excerpt = document.createElement('p');
        excerpt.className = 'font-body-md text-[14px] leading-relaxed text-on-surface-variant mb-6 line-clamp-3 flex-1';
        excerpt.textContent = truncateText(article.summary, 180);
        body.appendChild(excerpt);

        // Pied de carte : Aperçu + Lire l'article
        const footer = document.createElement('div');
        footer.className = 'pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3';

        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors';
        const previewIcon = document.createElement('span');
        previewIcon.className = 'material-symbols-outlined text-[17px]';
        previewIcon.textContent = 'visibility';
        const previewLabel = document.createElement('span');
        previewLabel.textContent = t.preview;
        previewBtn.appendChild(previewIcon);
        previewBtn.appendChild(previewLabel);
        previewBtn.addEventListener('click', () => openArticleModal(article));

        const readLink = document.createElement('a');
        readLink.href = article.link;
        readLink.target = '_blank';
        readLink.rel = 'noopener noreferrer';
        readLink.className = 'inline-flex items-center gap-1 font-label-caps text-[11px] tracking-wider text-primary hover:text-on-primary-fixed-variant transition-colors group';
        const readText = document.createElement('span');
        readText.textContent = t.readArticle;
        const arrowIcon = document.createElement('span');
        arrowIcon.className = 'material-symbols-outlined text-[16px] group-hover:translate-x-0.5 transition-transform';
        arrowIcon.textContent = 'open_in_new';
        readLink.appendChild(readText);
        readLink.appendChild(arrowIcon);

        footer.appendChild(previewBtn);
        footer.appendChild(readLink);
        body.appendChild(footer);

        card.appendChild(body);
        return card;
    }

    function renderSkeletons() {
        if (!dom.grid) return;
        dom.grid.innerHTML = '';
        if (dom.emptyState) dom.emptyState.classList.add('hidden');
        if (dom.loadMoreWrap) dom.loadMoreWrap.classList.add('hidden');

        for (let i = 0; i < 6; i++) {
            const skel = document.createElement('div');
            skel.className = 'news-surface rounded-xl overflow-hidden border border-outline-variant/30 animate-pulse';
            skel.innerHTML = `
                <div class="h-44 bg-surface-container-high"></div>
                <div class="p-6 space-y-4">
                    <div class="flex justify-between">
                        <div class="h-3 w-28 bg-surface-container-highest rounded"></div>
                        <div class="h-3 w-16 bg-surface-container-highest rounded"></div>
                    </div>
                    <div class="space-y-2">
                        <div class="h-5 w-full bg-surface-container-highest rounded"></div>
                        <div class="h-5 w-3/4 bg-surface-container-highest rounded"></div>
                    </div>
                    <div class="space-y-2 pt-1">
                        <div class="h-3 w-full bg-surface-container-high rounded"></div>
                        <div class="h-3 w-5/6 bg-surface-container-high rounded"></div>
                    </div>
                    <div class="pt-4 border-t border-outline-variant/20 flex justify-between">
                        <div class="h-4 w-16 bg-surface-container-high rounded"></div>
                        <div class="h-4 w-24 bg-primary/20 rounded"></div>
                    </div>
                </div>
            `;
            dom.grid.appendChild(skel);
        }
    }

    function renderSourceStatusPills() {
        if (!dom.sourcesBar) return;
        dom.sourcesBar.innerHTML = '';

        TRUSTED_SOURCES.forEach(source => {
            const status = state.sourceStatuses[source.id];
            const isSelected = state.activeSource === source.id;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.title = `${source.name} — ${source.description}`;
            btn.className = [
                'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                isSelected
                    ? 'bg-primary text-on-primary border-primary shadow-sm'
                    : 'bg-surface-container-lowest/80 text-on-surface-variant border-outline-variant/50 hover:border-primary/50 hover:text-primary'
            ].join(' ');

            const dot = document.createElement('span');
            let dotClass = 'bg-outline/40';
            if (state.isLoading) {
                dotClass = 'bg-primary/50 animate-pulse';
            } else if (status) {
                dotClass = status.ok ? 'bg-secondary-fixed-dim' : 'bg-tertiary-fixed-dim';
            }
            dot.className = `w-2 h-2 rounded-full shrink-0 ${dotClass}`;

            const label = document.createElement('span');
            label.textContent = source.name;

            btn.appendChild(dot);
            btn.appendChild(label);

            if (status && status.ok && !state.isLoading) {
                const count = document.createElement('span');
                count.className = isSelected ? 'text-[10px] opacity-80' : 'text-[10px] text-outline';
                count.textContent = `(${status.count})`;
                btn.appendChild(count);
            }

            btn.addEventListener('click', () => {
                state.activeSource = state.activeSource === source.id ? 'all' : source.id;
                state.visibleCount = PAGE_SIZE;
                renderAll();
            });

            dom.sourcesBar.appendChild(btn);
        });
    }

    function renderArticles() {
        if (!dom.grid) return;

        const t = getUiStrings();
        const filtered = getFilteredArticles();
        dom.grid.innerHTML = '';

        if (dom.countBadge) {
            dom.countBadge.textContent = t.articlesCount(filtered.length);
        }

        if (dom.lastUpdatedEl && state.lastUpdated) {
            dom.lastUpdatedEl.textContent = t.updatedAt(formatClockTime(state.lastUpdated));
        }

        if (filtered.length === 0) {
            if (dom.emptyState) {
                dom.emptyState.classList.remove('hidden');
                if (dom.emptyTitle && dom.emptyDesc) {
                    if (state.articles.length === 0) {
                        dom.emptyTitle.textContent = t.offlineTitle;
                        dom.emptyDesc.textContent = t.offlineDesc;
                    } else {
                        dom.emptyTitle.textContent = t.noMatchTitle;
                        dom.emptyDesc.textContent = t.noMatchDesc;
                    }
                }
            }
            if (dom.loadMoreWrap) dom.loadMoreWrap.classList.add('hidden');
            return;
        }

        if (dom.emptyState) dom.emptyState.classList.add('hidden');

        const slice = filtered.slice(0, state.visibleCount);
        const fragment = document.createDocumentFragment();
        slice.forEach((article, idx) => {
            fragment.appendChild(createArticleCard(article, idx));
        });
        dom.grid.appendChild(fragment);

        if (dom.loadMoreWrap && dom.loadMoreBtn) {
            if (filtered.length > state.visibleCount) {
                const remaining = filtered.length - state.visibleCount;
                dom.loadMoreWrap.classList.remove('hidden');
                dom.loadMoreBtn.textContent = t.loadMore(remaining);
            } else {
                dom.loadMoreWrap.classList.add('hidden');
            }
        }
    }

    function updateCategoryButtons() {
        if (!dom.categoryButtons) return;
        dom.categoryButtons.forEach(btn => {
            const cat = btn.getAttribute('data-news-category');
            const active = cat === state.activeCategory;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            if (active) {
                btn.className = 'news-cat-btn px-4 py-2 rounded-lg font-label-caps text-[11px] tracking-wider uppercase transition-all bg-primary text-on-primary shadow-sm';
            } else {
                btn.className = 'news-cat-btn px-4 py-2 rounded-lg font-label-caps text-[11px] tracking-wider uppercase transition-all bg-surface-container-low text-on-surface-variant hover:bg-primary/10 hover:text-primary';
            }
        });
    }

    function updateRefreshButton(loading) {
        if (!dom.refreshBtn || !dom.refreshIcon) return;
        dom.refreshBtn.disabled = loading;
        if (loading) {
            dom.refreshIcon.classList.add('animate-spin');
        } else {
            dom.refreshIcon.classList.remove('animate-spin');
        }
    }

    function renderAll() {
        updateCategoryButtons();
        renderSourceStatusPills();
        renderArticles();
    }

    // =========================================================================
    // 8. MODALE D'APERÇU D'ARTICLE
    // =========================================================================
    function openArticleModal(article) {
        if (!dom.modal) return;
        const t = getUiStrings();
        const accentStyle = getAccentClasses(article.accent);
        const categoryLabel = (t.categories && t.categories[article.categoryKey]) || article.category;
        state.currentModalArticle = article;

        dom.modalCategory.className = `px-3 py-1 rounded-full font-label-caps text-[10px] tracking-widest uppercase ${accentStyle.badgeBg}`;
        dom.modalCategory.textContent = categoryLabel;
        dom.modalSource.textContent = article.sourceName;
        dom.modalDate.textContent = formatFullDate(article.timestamp);
        dom.modalTitle.textContent = article.title;
        dom.modalSummary.textContent = article.summary;
        dom.modalLink.href = article.link;
        dom.modalSourceLink.href = article.sourceSite;
        dom.modalSourceLink.textContent = t.visitSource(article.sourceName);

        if (article.image) {
            dom.modalImageWrap.classList.remove('hidden');
            dom.modalImage.src = article.image;
            dom.modalImage.alt = article.title;
        } else {
            dom.modalImageWrap.classList.add('hidden');
            dom.modalImage.removeAttribute('src');
        }

        dom.modal.classList.remove('hidden');
        dom.modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
    }

    function closeArticleModal() {
        if (!dom.modal) return;
        state.currentModalArticle = null;
        dom.modal.classList.add('hidden');
        dom.modal.classList.remove('flex');
        document.body.style.overflow = '';
    }

    // =========================================================================
    // 9. INITIALISATION
    // =========================================================================
    function init() {
        dom.grid = document.getElementById('veille-articles-grid');
        if (!dom.grid) return;

        dom.sourcesBar = document.getElementById('veille-sources-bar');
        dom.searchInput = document.getElementById('veille-search-input');
        dom.refreshBtn = document.getElementById('veille-refresh-btn');
        dom.refreshIcon = document.getElementById('veille-refresh-icon');
        dom.countBadge = document.getElementById('veille-count-badge');
        dom.lastUpdatedEl = document.getElementById('veille-last-updated');
        dom.emptyState = document.getElementById('veille-empty-state');
        dom.emptyTitle = document.getElementById('veille-empty-title');
        dom.emptyDesc = document.getElementById('veille-empty-desc');
        dom.resetFiltersBtn = document.getElementById('veille-reset-filters-btn');
        dom.loadMoreWrap = document.getElementById('veille-load-more-wrap');
        dom.loadMoreBtn = document.getElementById('veille-load-more-btn');
        dom.categoryButtons = Array.from(document.querySelectorAll('[data-news-category]'));

        // Modale
        dom.modal = document.getElementById('veille-article-modal');
        dom.modalClose = document.getElementById('veille-modal-close');
        dom.modalCategory = document.getElementById('veille-modal-category');
        dom.modalSource = document.getElementById('veille-modal-source');
        dom.modalDate = document.getElementById('veille-modal-date');
        dom.modalTitle = document.getElementById('veille-modal-title');
        dom.modalImageWrap = document.getElementById('veille-modal-image-wrap');
        dom.modalImage = document.getElementById('veille-modal-image');
        dom.modalSummary = document.getElementById('veille-modal-summary');
        dom.modalLink = document.getElementById('veille-modal-link');
        dom.modalSourceLink = document.getElementById('veille-modal-source-link');

        // Événements catégories
        dom.categoryButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                state.activeCategory = btn.getAttribute('data-news-category') || 'all';
                state.visibleCount = PAGE_SIZE;
                renderAll();
            });
        });

        // Recherche en direct
        if (dom.searchInput) {
            dom.searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value || '';
                state.visibleCount = PAGE_SIZE;
                renderArticles();
            });
        }

        // Actualisation forcée
        if (dom.refreshBtn) {
            dom.refreshBtn.addEventListener('click', () => {
                loadAllFeeds(true);
            });
        }

        // Réinitialisation des filtres
        if (dom.resetFiltersBtn) {
            dom.resetFiltersBtn.addEventListener('click', () => {
                state.activeCategory = 'all';
                state.activeSource = 'all';
                state.searchQuery = '';
                state.visibleCount = PAGE_SIZE;
                if (dom.searchInput) dom.searchInput.value = '';
                if (state.articles.length === 0) {
                    loadAllFeeds(true);
                } else {
                    renderAll();
                }
            });
        }

        // Voir plus
        if (dom.loadMoreBtn) {
            dom.loadMoreBtn.addEventListener('click', () => {
                state.visibleCount += PAGE_SIZE;
                renderArticles();
            });
        }

        // Fermeture modale
        if (dom.modalClose) {
            dom.modalClose.addEventListener('click', closeArticleModal);
        }
        if (dom.modal) {
            dom.modal.addEventListener('click', (e) => {
                if (e.target === dom.modal) closeArticleModal();
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeArticleModal();
        });

        // Re-rendre les libellés dynamiques lors d'un changement de langue FR/EN
        window.addEventListener('portfolio:langchange', () => {
            if (!state.isLoading) {
                renderArticles();
                if (state.currentModalArticle && dom.modal && !dom.modal.classList.contains('hidden')) {
                    openArticleModal(state.currentModalArticle);
                }
            }
        });

        // Lancer le chargement initial
        loadAllFeeds(false);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
