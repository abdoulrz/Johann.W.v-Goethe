document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const html = document.documentElement;
    const contentDisplay = document.getElementById('main-content');
    const tabBtns = document.querySelectorAll('.tab-btn:not(.history-toggle)');

    // State for cached content so we don't refetch on every tab switch
    const contentCache = {
        see: null,
        read: null,
        hear: null,
        speak: null
    };
    let activeTab = 'see';

    // ============================================
    // HISTORY SYSTEM (localStorage)
    // ============================================
    const HISTORY_KEY = 'goethe_history';
    const MAX_HISTORY = 50;

    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem(HISTORY_KEY)) || { see: [], read: [], hear: [], speak: [] };
        } catch {
            return { see: [], read: [], hear: [], speak: [] };
        }
    }

    function addToHistory(tab, item) {
        const history = getHistory();
        // Add to front, remove duplicates by title
        history[tab] = [item, ...history[tab].filter(h => h.title !== item.title)].slice(0, MAX_HISTORY);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }

    function renderHistoryPanel() {
        const history = getHistory();
        const panel = document.getElementById('history-panel');
        if (!panel) return;

        const tabs = ['see', 'read', 'hear', 'speak'];
        const icons = { see: '🖼️', read: '📜', hear: '🎵', speak: '💬' };
        const labels = { see: 'Art', read: 'Poems', hear: 'Music', speak: 'Quotes' };

        let html = '<h2>History</h2><button class="close-history" onclick="window.closeHistory()">×</button>';

        tabs.forEach(tab => {
            const items = history[tab];
            if (items.length > 0) {
                html += `<div class="history-section"><h3>${icons[tab]} ${labels[tab]}</h3>`;
                items.slice(0, 10).forEach((item, idx) => {
                    html += `<div class="history-item" onclick="window.loadHistoryItem('${tab}', ${idx})">
                        ${item.thumbnail ? `<img src="${item.thumbnail}" alt="">` : ''}
                        <div class="history-text">
                            <strong>${item.title}</strong>
                            <small>${item.subtitle || ''}</small>
                        </div>
                    </div>`;
                });
                html += '</div>';
            }
        });

        if (tabs.every(t => history[t].length === 0)) {
            html += '<p class="history-empty">No history yet. Explore some content!</p>';
        }

        panel.innerHTML = html;
    }

    window.openHistory = function () {
        renderHistoryPanel();
        document.getElementById('history-panel').classList.add('open');
    };

    window.closeHistory = function () {
        document.getElementById('history-panel').classList.remove('open');
    };

    window.loadHistoryItem = function (tab, idx) {
        const history = getHistory();
        const item = history[tab][idx];
        if (item && item.html) {
            // Switch to that tab
            tabBtns.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
                if (btn.getAttribute('data-tab') === tab) {
                    btn.classList.add('active');
                    btn.setAttribute('aria-selected', 'true');
                }
            });
            activeTab = tab;
            contentCache[tab] = item.html;
            contentDisplay.innerHTML = item.html;
            contentDisplay.insertAdjacentHTML('beforeend', createRefreshButton());
            window.closeHistory();
        }
    };

    // Theme Logic
    const savedTheme = localStorage.getItem('theme') || 'horus';
    applyTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'horus' ? 'thoth' : 'horus';
        applyTheme(newTheme);
    });

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);

        // Update aria-pressed for accessibility
        const isNightMode = theme === 'thoth';
        themeToggle.setAttribute('aria-pressed', isNightMode.toString());

        if (theme === 'horus') {
            // Horus - Day theme, show Thoth symbol to switch
            themeIcon.textContent = '𓁟';
        } else {
            // Thoth - Night theme, show Horus symbol to switch
            themeIcon.textContent = '𓂀';
        }
    }

    // ============================================
    // FETCH WITH RETRY & TIMEOUT
    // ============================================
    async function fetchWithRetry(url, options = {}, retries = 3, timeout = 4000) {
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);

                const response = await fetch(url, {
                    ...options,
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                return await response.json();
            } catch (error) {
                console.warn(`Attempt ${attempt}/${retries} failed for ${url}:`, error.message);

                if (attempt === retries) {
                    throw error; // Give up after final retry
                }

                // Wait before retrying (exponential backoff)
                await new Promise(r => setTimeout(r, 500 * attempt));
            }
        }
    }

    // Elegant error display helper
    function showError(message, emoji = '✦') {
        return `
            <div class="error-message">
                <span class="error-icon">${emoji}</span>
                <p>${message}</p>
            </div>
        `;
    }

    // ============================================
    // REFRESH BUTTON
    // ============================================
    function createRefreshButton() {
        return `
            <button class="refresh-btn" onclick="window.refreshContent()" aria-label="Get new content" title="Get new content">
                ↻
            </button>
        `;
    }

    // Global function for refresh button click
    window.refreshContent = async function () {
        const refreshBtn = document.querySelector('.refresh-btn');
        if (refreshBtn) {
            refreshBtn.classList.add('spinning');
            refreshBtn.disabled = true;
        }

        // Clear cache for current tab
        contentCache[activeTab] = null;

        // Reload content
        await loadContent(activeTab);

        // Remove spinning animation
        const newRefreshBtn = document.querySelector('.refresh-btn');
        if (newRefreshBtn) {
            newRefreshBtn.classList.remove('spinning');
            newRefreshBtn.disabled = false;
        }
    };

    // Tab Logic with Keyboard Navigation
    tabBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            activateTab(btn);
        });

        // Keyboard navigation for tabs (arrow keys, Home, End)
        btn.addEventListener('keydown', (e) => {
            let targetIndex = index;

            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                targetIndex = (index + 1) % tabBtns.length;
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                targetIndex = (index - 1 + tabBtns.length) % tabBtns.length;
            } else if (e.key === 'Home') {
                e.preventDefault();
                targetIndex = 0;
            } else if (e.key === 'End') {
                e.preventDefault();
                targetIndex = tabBtns.length - 1;
            }

            if (targetIndex !== index) {
                tabBtns[targetIndex].focus();
                activateTab(tabBtns[targetIndex]);
            }
        });
    });

    function activateTab(btn) {
        // Remove active class and aria-selected from all
        tabBtns.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        // Add to clicked
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const tab = btn.getAttribute('data-tab');
        activeTab = tab;
        loadContent(tab);
    }

    // Skeleton templates for each content type
    const skeletons = {
        see: `
            <div class="skeleton-container">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-subtitle"></div>
                <div class="skeleton skeleton-image"></div>
            </div>
        `,
        read: `
            <div class="skeleton-container">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-subtitle"></div>
                <div class="skeleton skeleton-line"></div>
                <div class="skeleton skeleton-line medium"></div>
                <div class="skeleton skeleton-line"></div>
                <div class="skeleton skeleton-line short"></div>
                <div class="skeleton skeleton-line medium"></div>
                <div class="skeleton skeleton-line"></div>
            </div>
        `,
        hear: `
            <div class="skeleton-container">
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-subtitle"></div>
                <div class="skeleton skeleton-player"></div>
            </div>
        `,
        speak: `
            <div class="skeleton-container">
                <div class="skeleton skeleton-quote"></div>
                <div class="skeleton skeleton-subtitle"></div>
            </div>
        `
    };

    async function loadContent(tab) {
        // If content is already cached, show it immediately
        if (contentCache[tab]) {
            contentDisplay.innerHTML = contentCache[tab];

            // Add refresh button if not already present
            if (!contentDisplay.querySelector('.refresh-btn')) {
                contentDisplay.insertAdjacentHTML('beforeend', createRefreshButton());
            }

            // Re-attach click handler for art images
            if (tab === 'see') {
                const artImg = contentDisplay.querySelector('.artwork-image');
                if (artImg) {
                    artImg.style.cursor = 'zoom-in';
                    const imgSrc = artImg.src;
                    const imgAlt = artImg.alt;
                    artImg.addEventListener('click', () => openFullscreen(imgSrc, imgAlt));
                }
            }
            return;
        }

        // Show skeleton loader for this content type
        contentDisplay.innerHTML = skeletons[tab] || '<div class="loader">Loading...</div>';

        switch (tab) {
            case 'see':
                await renderArt();
                break;
            case 'read':
                await renderPoem();
                break;
            case 'hear':
                await renderMusic();
                break;
            case 'speak':
                await renderWisdom();
                break;
        }

        // Add refresh button after content loads
        if (!contentDisplay.querySelector('.refresh-btn')) {
            contentDisplay.insertAdjacentHTML('beforeend', createRefreshButton());
        }
    }

    // Using the Metropolitan Museum of Art Open Access API
    // This API provides direct image URLs that work without a proxy

    async function renderArt(retryCount = 0) {
        if (activeTab !== 'see') return;

        if (retryCount > 3) {
            contentDisplay.innerHTML = '<p>The gallery is closed today.</p>';
            return;
        }

        try {
            // Step 1: Search for public domain paintings with images
            const searchUrl = 'https://collectionapi.metmuseum.org/public/collection/v1/search?departmentId=11&hasImages=true&isHighlight=true&q=painting';
            const searchResp = await fetch(searchUrl);
            if (activeTab !== 'see') return;
            const searchJson = await searchResp.json();

            if (!searchJson.objectIDs || searchJson.objectIDs.length === 0) {
                renderArt(retryCount + 1);
                return;
            }

            // Pick a random object from the results
            const randomId = searchJson.objectIDs[Math.floor(Math.random() * Math.min(searchJson.objectIDs.length, 100))];

            // Step 2: Fetch the object details
            const objectUrl = `https://collectionapi.metmuseum.org/public/collection/v1/objects/${randomId}`;
            const objectResp = await fetch(objectUrl);
            if (activeTab !== 'see') return;
            const art = await objectResp.json();

            if (art && art.primaryImage) {
                const htmlContent = `
                    <h2>${art.title}</h2>
                    <p class="subtitle">${art.artistDisplayName || 'Unknown Artist'}${art.objectDate ? ', ' + art.objectDate : ''}</p>
                    <img src="${art.primaryImage}" alt="${art.title}" class="artwork-image" title="Click to view fullscreen">
                    <p class="description">${art.medium || ''}</p>
                `;
                contentCache.see = htmlContent;
                contentDisplay.innerHTML = htmlContent;

                // Add to history
                addToHistory('see', {
                    title: art.title,
                    subtitle: art.artistDisplayName || 'Unknown Artist',
                    thumbnail: art.primaryImageSmall || art.primaryImage,
                    html: htmlContent
                });

                // Add fullscreen click handler
                const artImg = contentDisplay.querySelector('.artwork-image');
                if (artImg) {
                    artImg.style.cursor = 'zoom-in';
                    artImg.addEventListener('click', () => openFullscreen(art.primaryImage, art.title));
                }
            } else {
                // This object has no image, try another
                renderArt(retryCount + 1);
            }

        } catch (e) {
            console.error('Met API Error:', e);
            renderArt(retryCount + 1);
        }
    }

    // Stub for compatibility
    async function fetchArtById(id) { return; }

    async function renderPoem() {
        if (contentCache.read) {
            contentDisplay.innerHTML = contentCache.read;
            return;
        }

        try {
            const data = await fetchWithRetry('https://poetrydb.org/random');
            const poem = data[0];

            if (!poem || !poem.lines) {
                throw new Error('Invalid poem data');
            }

            // Join lines into prose paragraphs
            let paragraphs = [];
            let currentPara = [];

            poem.lines.forEach(line => {
                if (line.trim() === '') {
                    if (currentPara.length > 0) {
                        paragraphs.push(currentPara.join(' '));
                        currentPara = [];
                    }
                } else {
                    currentPara.push(line.trim());
                }
            });
            if (currentPara.length > 0) {
                paragraphs.push(currentPara.join(' '));
            }

            // Format with drop cap on first paragraph
            let proseHtml = '';
            paragraphs.forEach((para, idx) => {
                if (idx === 0 && para.length > 0) {
                    const firstLetter = para.charAt(0);
                    const rest = para.slice(1);
                    proseHtml += `<p class="prose-paragraph first-para"><span class="drop-cap">${firstLetter}</span>${rest}</p>`;
                } else {
                    proseHtml += `<p class="prose-paragraph">${para}</p>`;
                }
            });

            const htmlContent = `
                <h2>${poem.title}</h2>
                <p class="subtitle">by ${poem.author}</p>
                <div class="reading-container">
                    ${proseHtml}
                </div>
            `;
            contentCache.read = htmlContent;
            contentDisplay.innerHTML = htmlContent;

            // Add to history
            addToHistory('read', {
                title: poem.title,
                subtitle: `by ${poem.author}`,
                html: htmlContent
            });
        } catch (e) {
            console.error('Poem fetch failed:', e);
            contentDisplay.innerHTML = showError('The poet is resting. Please try again.', '📜');
        }
    }

    async function renderMusic() {

        try {
            const data = await fetchWithRetry('/get-music/');

            if (data.preview_url) {
                // Only show album name if different from track title
                const showAlbum = data.album && data.album !== data.title;

                const htmlContent = `
                    <div class="music-player">
                        <div class="music-artwork">
                            <img src="${data.album_art}" alt="${data.album}" loading="lazy">
                        </div>
                        <div class="music-info">
                            <h2>${data.title}</h2>
                            <p class="subtitle">${data.artist}${showAlbum ? ` • ${data.album}` : ''}</p>
                        </div>
                        <audio controls>
                            <source src="${data.preview_url}" type="audio/mpeg">
                        </audio>
                        <a href="${data.youtube_url}" target="_blank" rel="noopener" class="youtube-link">
                            ▶ Listen Full on YouTube
                        </a>
                    </div>
                `;
                contentCache.hear = htmlContent;
                contentDisplay.innerHTML = htmlContent;

                // Add to history
                addToHistory('hear', {
                    title: data.title,
                    subtitle: data.artist,
                    thumbnail: data.album_art,
                    html: htmlContent
                });
            } else if (data.error) {
                contentDisplay.innerHTML = showError(`The muse is quiet: ${data.error}`, '🎵');
            } else {
                contentDisplay.innerHTML = showError('Silence fills the air.', '🎵');
            }
        } catch (e) {
            console.error('Music fetch failed:', e);
            contentDisplay.innerHTML = showError('The musicians are tuning. Please try again.', '🎵');
        }
    }

    async function renderWisdom() {

        try {
            // Add timestamp to prevent browser caching
            const data = await fetchWithRetry(`/get-quote/?t=${Date.now()}`);

            if (data.q) {
                const htmlContent = `
                    <div style="font-size: 2rem; margin-bottom: 2rem;">"</div>
                    <blockquote style="font-size: 2rem; max-width: 800px; margin: 0 auto; line-height: 1.4;">
                        ${data.q}
                    </blockquote>
                    <div style="font-size: 2rem; margin-top: 2rem;">"</div>
                    <p class="subtitle" style="margin-top: 2rem;">— ${data.a}</p>
                `;
                contentCache.speak = htmlContent;
                contentDisplay.innerHTML = htmlContent;

                // Add to history
                addToHistory('speak', {
                    title: data.q.substring(0, 50) + (data.q.length > 50 ? '...' : ''),
                    subtitle: `— ${data.a}`,
                    html: htmlContent
                });
            } else {
                contentDisplay.innerHTML = showError('Wisdom is silent today.', '💭');
            }
        } catch (e) {
            console.error('Quote fetch failed:', e);
            contentDisplay.innerHTML = showError('The oracle is meditating. Please try again.', '💭');
        }
    }

    // Fullscreen Image Viewer
    function openFullscreen(imageSrc, title) {
        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'fullscreen-overlay';
        overlay.innerHTML = `
            <button class="close-fullscreen" title="Close">&times;</button>
            <img src="${imageSrc}" alt="${title}">
        `;
        document.body.appendChild(overlay);

        // Close on click or escape
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target.classList.contains('close-fullscreen')) {
                overlay.remove();
            }
        });
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                overlay.remove();
                document.removeEventListener('keydown', escHandler);
            }
        });
    }

    // Initial Load
    loadContent('see'); // Default to See as per screenshot
});
