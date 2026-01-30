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
    // CULTURAL ALIGNMENT SYSTEM
    // ============================================
    // Regional content mapping for unified daily exploration
    // Each region has 20+ references spanning ancient to modern for quality variety
    // Universal poets list - PoetryDB only has English-language poets
    // Cultural alignment is maintained through Art, Music, and Wisdom sections
    const UNIVERSAL_POETS = [
        'William Shakespeare', 'John Milton', 'William Blake', 'William Wordsworth',
        'John Keats', 'Percy Bysshe Shelley', 'Emily Dickinson', 'Walt Whitman',
        'Edgar Allan Poe', 'Robert Frost', 'Christina Rossetti', 'Oscar Wilde',
        'Lord Alfred Tennyson', 'Robert Burns', 'John Donne', 'George Herbert',
        'Samuel Coleridge', 'George Gordon, Lord Byron', 'Alexander Pope', 'Ben Jonson'
    ];

    const CULTURAL_REGIONS = {
        african: {
            name: 'African Art & Culture',
            artDeptId: 5,
            artTerms: ['mask', 'figure', 'sculpture', 'textile', 'painting', 'carving', 'bronze', 'terracotta', 'portrait', 'relief', 'statue', 'vessel', 'headrest', 'stool', 'staff', 'jewelry', 'ceremonial', 'ritual', 'royal', 'ancestral'],
            poets: UNIVERSAL_POETS,
            musicArtists: ['Toumani Diabaté', 'Ballaké Sissoko', 'Ali Farka Touré', 'Sona Jobarteh', 'Youssou N\'Dour', 'Salif Keita', 'Angelique Kidjo', 'Baaba Maal', 'Tinariwen', 'Bombino', 'Fatoumata Diawara', 'Rokia Traoré', 'Vieux Farka Touré', 'Bassekou Kouyate', 'Habib Koité', 'Oumou Sangaré', 'Amadou & Mariam', 'Anouar Brahem', 'Ibrahim Maalouf', 'Mulatu Astatke'],
            wisdomThemes: ['african proverb', 'ubuntu', 'community']
        },
        asian: {
            name: 'Asian Art & Philosophy',
            artDeptId: 6,
            artTerms: ['painting', 'scroll', 'sculpture', 'ceramic', 'porcelain', 'landscape', 'calligraphy', 'jade', 'bronze', 'lacquer', 'ink', 'silk', 'woodblock', 'hanging', 'screen', 'vase', 'Buddha', 'Bodhisattva', 'temple', 'garden'],
            poets: UNIVERSAL_POETS,
            musicArtists: ['Ryuichi Sakamoto', 'Joe Hisaishi', 'Yiruma', 'Ravi Shankar', 'Anoushka Shankar', 'Yoshida Brothers', 'Kitaro', 'Anoushka Shankar', 'Nitin Sawhney', 'Zakir Hussain', 'Hariprasad Chaurasia', 'Ali Akbar Khan', 'Shivkumar Sharma', 'Talvin Singh', 'Susheela Raman', 'Wu Man', 'Liu Fang', 'Yo-Yo Ma', 'Tan Dun', 'Chen Yi'],
            wisdomThemes: ['zen', 'dao', 'buddha', 'confucius']
        },
        islamic: {
            name: 'Islamic Art & Wisdom',
            artDeptId: 14,
            artTerms: ['painting', 'miniature', 'portrait', 'landscape', 'sculpture', 'relief', 'bronze', 'marble', 'tile', 'mosaic', 'geometric', 'arabesque', 'garden', 'architecture', 'vessel', 'basin', 'bowl', 'dish', 'jug', 'bottle'],
            poets: UNIVERSAL_POETS,
            musicArtists: ['Anouar Brahem', 'Le Trio Joubran', 'Munir Bashir', 'Mercan Dede', 'Rabih Abou-Khalil', 'Omar Faruk Tekbilek', 'Hassan Hakmoun', 'Natacha Atlas', 'Yasmin Levy', 'Kayhan Kalhor', 'Shahram Nazeri', 'Hossein Alizadeh', 'Mohammad Reza Shajarian', 'Marcel Khalife', 'Naseer Shamma', 'Dhafer Youssef', 'Ibrahim Maalouf', 'Aynur Doğan', 'Sezen Aksu', 'Fairuz'],
            wisdomThemes: ['sufi', 'wisdom', 'peace', 'love']
        },
        european: {
            name: 'European Art & Literature',
            artDeptId: 11,
            artTerms: ['painting', 'portrait', 'landscape', 'still life', 'genre', 'religious', 'mythological', 'historical', 'sculpture', 'marble', 'bronze', 'relief', 'bust', 'figure', 'drawing', 'sketch', 'study', 'watercolor', 'fresco', 'altarpiece'],
            poets: UNIVERSAL_POETS,
            musicArtists: ['Nils Frahm', 'Ólafur Arnalds', 'Max Richter', 'Ludovico Einaudi', 'Erik Satie', 'Claude Debussy', 'Frédéric Chopin', 'Yann Tiersen', 'Michael Nyman', 'Philip Glass', 'Arvo Pärt', 'Henryk Górecki', 'John Tavener', 'Giya Kancheli', 'Valentin Silvestrov', 'Hania Rani', 'Fabrizio Paterlini', 'Goldmund', 'Peter Broderick', 'Dustin O\'Halloran'],
            wisdomThemes: ['philosophy', 'reason', 'beauty']
        },
        ancient: {
            name: 'Ancient Civilizations',
            artDeptId: 10, // Egyptian Art
            artTerms: ['statue', 'relief', 'bust', 'vase', 'amphora', 'krater', 'kylix', 'sarcophagus', 'stele', 'column', 'frieze', 'pediment', 'sphinx', 'obelisk', 'papyrus', 'mummy', 'amulet', 'scarab', 'hieroglyph', 'cartouche'],
            poets: UNIVERSAL_POETS,
            musicArtists: ['Gustavo Santaolalla', 'Egberto Gismonti', 'Astor Piazzolla', 'Inti-Illimani', 'Los Jaivas', 'Mercedes Sosa', 'Atahualpa Yupanqui', 'Violeta Parra', 'Victor Jara', 'Silvio Rodríguez', 'Pablo Milanés', 'Compay Segundo', 'Buena Vista Social Club', 'Ibrahim Ferrer', 'Omara Portuondo', 'Eliades Ochoa', 'Rubén González', 'Chucho Valdés', 'Paco de Lucía', 'Diego El Cigala'],
            wisdomThemes: ['ancient', 'wisdom', 'philosophy', 'stoic']
        }
    };

    // ============================================
    // REGIONAL WISDOM DATABASE
    // ============================================
    const REGIONAL_WISDOM = {
        african: [
            { q: "If you want to go fast, go alone. If you want to go far, go together.", a: "African Proverb" },
            { q: "Smooth seas do not make skillful sailors.", a: "African Proverb" },
            { q: "Until the lion learns to write, every story will glorify the hunter.", a: "African Proverb" },
            { q: "The best time to plant a tree was 20 years ago. The second best time is now.", a: "African Proverb" },
            { q: "When there is no enemy within, the enemies outside cannot hurt you.", a: "African Proverb" },
            { q: "If there is no struggle, there is no progress.", a: "Frederick Douglass" },
            { q: "The time is always right to do what is right.", a: "Martin Luther King Jr." },
            { q: "Hold fast to dreams, for if dreams die, life is a broken-winged bird that cannot fly.", a: "Langston Hughes" }
        ],
        asian: [
            { q: "The journey of a thousand miles begins with a single step.", a: "Lao Tzu" },
            { q: "When the winds of change blow, some build walls, others build windmills.", a: "Chinese Proverb" },
            { q: "Fall seven times, stand up eight.", a: "Japanese Proverb" },
            { q: "The bamboo that bends is stronger than the oak that resists.", a: "Japanese Proverb" },
            { q: "Do not seek to follow in the footsteps of the wise. Seek what they sought.", a: "Matsuo Bashō" },
            { q: "A single arrow is easily broken, but not ten in a bundle.", a: "Japanese Proverb" },
            { q: "Vision without action is a daydream. Action without vision is a nightmare.", a: "Japanese Proverb" },
            { q: "To know that you do not know is the best. To think you know when you do not is a disease.", a: "Lao Tzu" }
        ],
        islamic: [
            { q: "The wound is the place where the Light enters you.", a: "Rumi" },
            { q: "Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.", a: "Rumi" },
            { q: "Raise your words, not voice. It is rain that grows flowers, not thunder.", a: "Rumi" },
            { q: "The quieter you become, the more you can hear.", a: "Rumi" },
            { q: "What you seek is seeking you.", a: "Rumi" },
            { q: "Be like a tree and let the dead leaves drop.", a: "Rumi" },
            { q: "Set your life on fire. Seek those who fan your flames.", a: "Rumi" }
        ],
        european: [
            { q: "Know thyself.", a: "Socrates" },
            { q: "The only true wisdom is in knowing you know nothing.", a: "Socrates" },
            { q: "It is not that we have a short time to live, but that we waste a lot of it.", a: "Seneca" },
            { q: "That which does not kill us makes us stronger.", a: "Friedrich Nietzsche" },
            { q: "The unexamined life is not worth living.", a: "Socrates" },
            { q: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", a: "Aristotle" },
            { q: "In the middle of difficulty lies opportunity.", a: "Albert Einstein" },
            { q: "The cave you fear to enter holds the treasure you seek.", a: "Joseph Campbell" }
        ],
        ancient: [
            { q: "The obstacle is the way.", a: "Marcus Aurelius" },
            { q: "You have power over your mind - not outside events. Realize this, and you will find strength.", a: "Marcus Aurelius" },
            { q: "Waste no more time arguing about what a good man should be. Be one.", a: "Marcus Aurelius" },
            { q: "It's not what happens to you, but how you react to it that matters.", a: "Epictetus" },
            { q: "First say to yourself what you would be; and then do what you have to do.", a: "Epictetus" },
            { q: "The measure of a man is what he does with power.", a: "Plato" },
            { q: "No man ever steps in the same river twice.", a: "Heraclitus" },
            { q: "Character is destiny.", a: "Heraclitus" }
        ]
    };

    //Select a random daily region on page load
    let currentRegion = null;

    function selectDailyRegion() {
        const regionKeys = Object.keys(CULTURAL_REGIONS);
        const randomKey = regionKeys[Math.floor(Math.random() * regionKeys.length)];
        currentRegion = CULTURAL_REGIONS[randomKey];
        console.log(`Today's Cultural Journey: ${currentRegion.name}`);
        return currentRegion;
    }

    // Initialize on page load
    selectDailyRegion();

    // ============================================
    // HISTORY & FAVORITES SYSTEM (localStorage)
    // ============================================
    const HISTORY_KEY = 'goethe_history';
    const FAVORITES_KEY = 'goethe_favorites';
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

    // Favorites management
    function getFavorites() {
        try {
            return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || { see: [], read: [], hear: [], speak: [] };
        } catch {
            return { see: [], read: [], hear: [], speak: [] };
        }
    }

    function addToFavorites(tab, item) {
        const favorites = getFavorites();
        // Check if already favorited
        const exists = favorites[tab].some(f => f.title === item.title);
        if (!exists) {
            favorites[tab] = [item, ...favorites[tab]];
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        }
    }

    function removeFromFavorites(tab, itemTitle) {
        const favorites = getFavorites();
        favorites[tab] = favorites[tab].filter(f => f.title !== itemTitle);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }

    function isFavorited(tab, itemTitle) {
        const favorites = getFavorites();
        return favorites[tab].some(f => f.title === itemTitle);
    }

    function renderHistoryPanel() {
        const favorites = getFavorites(); // Show favorites instead of all history
        const panel = document.getElementById('history-panel');
        if (!panel) return;

        const tabs = ['see', 'read', 'hear', 'speak'];
        const icons = { see: '🖼️', read: '📜', hear: '🎵', speak: '💬' };
        const labels = { see: 'Art', read: 'Poems', hear: 'Music', speak: 'Quotes' };

        let html = '<h2>♥ Favorites</h2><button class="close-history" onclick="window.closeHistory()">×</button>';

        tabs.forEach(tab => {
            const items = favorites[tab];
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

        if (tabs.every(t => favorites[t].length === 0)) {
            html += '<p class="history-empty">No favorites yet. Like some content to see it here!</p>';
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
    // SOCIAL SHARING & LIKING
    // ============================================
    window.toggleLike = function (btn) {
        btn.classList.toggle('liked');
        const isLiked = btn.classList.contains('liked');
        btn.innerHTML = isLiked ? '♥' : '♡';

        // Get current content info to save to favorites
        const currentTab = activeTab;
        const titleEl = document.querySelector('.art-header h2, h2');
        const subtitleEl = document.querySelector('.subtitle');
        const imgEl = document.querySelector('.artwork-image');

        if (titleEl) {
            const item = {
                title: titleEl.textContent,
                subtitle: subtitleEl ? subtitleEl.textContent : '',
                thumbnail: imgEl ? imgEl.src : '',
                html: document.querySelector('.content-display').innerHTML
            };

            if (isLiked) {
                addToFavorites(currentTab, item);
            } else {
                removeFromFavorites(currentTab, item.title);
            }
        }

        // Simple animation
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => btn.style.transform = 'scale(1)', 200);
    };

    window.copyToClipboard = async function (text, btn) {
        try {
            await navigator.clipboard.writeText(text);

            // Visual feedback - change icon temporarily
            if (btn) {
                const originalIcon = btn.innerHTML;
                btn.innerHTML = '✓'; // Checkmark
                btn.style.transform = 'scale(1.2)';
                btn.style.color = 'var(--accent-color)';

                setTimeout(() => {
                    btn.innerHTML = originalIcon;
                    btn.style.transform = 'scale(1)';
                    btn.style.color = '';
                }, 1500);
            }
        } catch (err) {
            console.error('Failed to copy', err);
            if (btn) {
                btn.innerHTML = '✗';
                setTimeout(() => {
                    btn.innerHTML = '↗';
                }, 1500);
            }
        }
    };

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

        if (retryCount > 5) {
            contentDisplay.innerHTML = showError('The gallery is momentarily closed. Please try again.', '🏛️');
            return;
        }

        try {
            // ============================================
            // CULTURAL ALIGNMENT - Use Daily Region
            // ============================================
            // Use the pre-selected daily region instead of random selection
            const deptId = currentRegion.artDeptId;
            const searchTerms = currentRegion.artTerms;
            const searchTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];

            console.log(`Exploring: ${currentRegion.name} (${searchTerm})`);

            // Step 1: Search for objects
            const searchUrl = `https://collectionapi.metmuseum.org/public/collection/v1/search?departmentId=${deptId}&hasImages=true&q=${searchTerm}`;

            const searchJson = await fetchWithRetry(searchUrl);

            if (activeTab !== 'see') return;

            if (!searchJson.objectIDs || searchJson.objectIDs.length < 5) {
                console.warn(`Few results for ${currentRegion.name}, retrying...`);
                renderArt(retryCount + 1);
                return;
            }

            // Pick a random object from the results
            // We take from the top 100 to ensure *some* relevance if the API returns relevance-sorted lists,
            // but since we want discovery, taking from a larger pool is also fine. 
            // The Met API 'search' returns IDs. Randomness here is key.
            const randomIndex = Math.floor(Math.random() * Math.min(searchJson.objectIDs.length, 200));
            const randomId = searchJson.objectIDs[randomIndex];

            // Step 2: Fetch the object details
            const objectUrl = `https://collectionapi.metmuseum.org/public/collection/v1/objects/${randomId}`;

            // fetchWithRetry returns the parsed JSON
            const art = await fetchWithRetry(objectUrl);

            if (activeTab !== 'see') return;

            if (art && art.primaryImage) {
                const htmlContent = `
                    <div class="art-header">
                        <h2>${art.title}</h2>
                    </div>
                    <p class="subtitle">${art.artistDisplayName || art.culture || 'Unknown Artist'}${art.objectDate ? ', ' + art.objectDate : ''}</p>
                    <img src="${art.primaryImage}" alt="${art.title}" class="artwork-image" title="Click to view fullscreen">
                    
                    <div class="art-footer">
                        <button class="action-btn like-btn" onclick="toggleLike(this)" aria-label="Like">
                            ♥
                        </button>
                        <p class="description">${art.medium || ''}</p>
                        <button class="action-btn share-btn" onclick="copyToClipboard('${art.objectURL}', this)" aria-label="Share artwork" title="Copy link to share">
                            ↗
                        </button>
                    </div>
                `;
                contentCache.see = htmlContent;
                contentDisplay.innerHTML = htmlContent;

                // Add to history
                addToHistory('see', {
                    title: art.title,
                    subtitle: art.artistDisplayName || art.culture || 'Unknown Artist',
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
                // This object has no image (despite query params sometimes) or filtered out
                renderArt(retryCount + 1);
            }

        } catch (e) {
            console.error('Met API Error:', e);
            renderArt(retryCount + 1);
        }
    }

    // Stub for compatibility
    async function fetchArtById(id) { return; }

    async function renderPoem(retryCount = 0) {
        if (contentCache.read) {
            contentDisplay.innerHTML = contentCache.read;
            return;
        }

        if (retryCount > 3) {
            contentDisplay.innerHTML = showError('The poet is resting. Please try again.', '📜');
            return;
        }

        try {
            // CULTURAL ALIGNMENT - Filter by regional poets
            const regionalPoets = currentRegion.poets;
            const randomPoet = regionalPoets[Math.floor(Math.random() * regionalPoets.length)];

            console.log(`Fetching poem from: ${randomPoet} (${currentRegion.name})`);

            // Try to fetch by specific author first
            let data;
            try {
                data = await fetchWithRetry(`https://poetrydb.org/author/${encodeURIComponent(randomPoet)}/title`);
                if (data && data.length > 0) {
                    // Pick random poem from this author
                    const randomPoem = data[Math.floor(Math.random() * Math.min(data.length, 50))];
                    // Fetch full poem text
                    data = await fetchWithRetry(`https://poetrydb.org/title/${encodeURIComponent(randomPoem.title)}`);
                }
            } catch (err) {
                console.warn(`Specific poet ${randomPoet} not found, trying another...`);
                renderPoem(retryCount + 1);
                return;
            }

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
                <div class="reading-container">
                    ${proseHtml}
                </div>
                <div class="art-footer">
                     <button class="action-btn like-btn" onclick="toggleLike(this)" aria-label="Like">
                        ♥
                    </button>
                    <p class="subtitle">by ${poem.author}</p>
                    <button class="action-btn share-btn" onclick="copyToClipboard('${poem.title} by ${poem.author}', this)" aria-label="Share poem" title="Copy info to share">
                        ↗
                    </button>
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
            // CULTURAL ALIGNMENT - Pass region artists to backend
            const artistList = currentRegion.musicArtists.join(',');
            console.log(`Fetching music from ${currentRegion.name}...`);
            const data = await fetchWithRetry(`/get-music/?artists=${encodeURIComponent(artistList)}`);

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
                        </div>
                        <audio controls>
                            <source src="${data.preview_url}" type="audio/mpeg">
                        </audio>
                        <a href="${data.youtube_url}" target="_blank" rel="noopener" class="youtube-link">
                            ▶ Listen Full on YouTube
                        </a>
                    </div>
                    <div class="art-footer">
                        <button class="action-btn like-btn" onclick="toggleLike(this)" aria-label="Like">
                            ♥
                        </button>
                        <p class="subtitle">${data.artist}${showAlbum ? ` • ${data.album}` : ''}</p>
                        <button class="action-btn share-btn" onclick="copyToClipboard('${data.title} by ${data.artist} - ${data.youtube_url}', this)" aria-label="Share music" title="Copy link to share">
                            ↗
                        </button>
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
            // CULTURAL ALIGNMENT - Use regional wisdom
            const regionalQuotes = REGIONAL_WISDOM[Object.keys(CULTURAL_REGIONS).find(key => CULTURAL_REGIONS[key] === currentRegion)];
            const quote = regionalQuotes[Math.floor(Math.random() * regionalQuotes.length)];

            const htmlContent = `
            <div style="font-size: 2rem; margin-bottom: 2rem;">"</div>
            <blockquote style="font-size: 2rem; max-width: 800px; margin: 0 auto; line-height: 1.4;">
                ${quote.q}
            </blockquote>
            <div style="font-size: 2rem; margin-top: 2rem;">"</div>
            
            <div class="art-footer">
                 <button class="action-btn like-btn" onclick="toggleLike(this)" aria-label="Like">
                    ♥
                </button>
                <p class="subtitle" style="margin-top: 0;">— ${quote.a}</p>
                <button class="action-btn share-btn" onclick="copyToClipboard('${quote.q} — ${quote.a}', this)" aria-label="Share quote" title="Copy quote to share">
                    ↗
                </button>
            </div>
        `;
            contentCache.speak = htmlContent;
            contentDisplay.innerHTML = htmlContent;

            // Add to history
            addToHistory('speak', {
                title: quote.q.substring(0, 50) + (quote.q.length > 50 ? '...' : ''),
                subtitle: `— ${quote.a}`,
                html: htmlContent
            });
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
