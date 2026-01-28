document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const deityName = document.getElementById('deity-name');
    const ritualText = document.getElementById('ritual-text');
    const html = document.documentElement;
    const contentDisplay = document.getElementById('main-content');
    const tabBtns = document.querySelectorAll('.tab-btn');

    // State for cached content so we don't refetch on every tab switch
    const contentCache = {
        see: null,
        read: null,
        hear: null,
        speak: null
    };
    let activeTab = 'see';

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
        if (theme === 'horus') {
            themeIcon.textContent = '🌙';  // Button toggles to Night
            deityName.textContent = 'HORUS';
            ritualText.textContent = 'THE DAYLIGHT RITUAL';
            // Set the main brand icon to Eye of Horus
            document.querySelector('.eye-icon').textContent = '𓂀';
        } else {
            themeIcon.textContent = '☀️'; // Button toggles to Day
            deityName.textContent = 'THOTH';
            ritualText.textContent = 'THE MIDNIGHT RITUAL';
            // Set the main brand icon to Thoth (Ibis) or Moon if font missing. 
            // using Unicode Ibis if possible, but fallback to Moon for safety if needed.
            // Let's use the Crescent Moon for Thoth as he's a moon god, or 𓁟 if we want to be fancy.
            // The user asked for "real symbol".
            document.querySelector('.eye-icon').textContent = '𓁟';
        }
    }

    // Tab Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            btn.classList.add('active');

            const tab = btn.getAttribute('data-tab');
            activeTab = tab; // Update global state
            loadContent(tab);
        });
    });

    async function loadContent(tab) {
        // Clear current content temporarily or show loader if not cached
        // Remove strict caching for Art to allow retrying if it failed
        if (tab === 'see' || !contentCache[tab]) {
            contentDisplay.innerHTML = '<div class="loader">Invoking the muse...</div>';
        }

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
            const response = await fetch('https://poetrydb.org/random');
            const data = await response.json();
            const poem = data[0];

            // Join lines into prose paragraphs
            // Split into paragraphs wherever there are blank lines, or group every ~8 lines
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
                    // Drop cap: first letter separate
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
        } catch (e) {
            contentDisplay.innerHTML = '<p>The poet is silent.</p>';
        }
    }

    async function renderMusic() {
        if (contentCache.hear) {
            contentDisplay.innerHTML = contentCache.hear;
            return;
        }

        try {
            const response = await fetch('/get-music/');
            const data = await response.json();

            if (data.video_id) {
                // YouTube embed with privacy-enhanced mode
                const youtubeUrl = `https://www.youtube.com/watch?v=${data.video_id}`;
                const htmlContent = `
                    <h2>${data.title}</h2>
                    <p class="subtitle">${data.channel} • ${data.duration}</p>
                    <div class="youtube-container">
                        <iframe 
                            src="https://www.youtube-nocookie.com/embed/${data.video_id}?autoplay=0&rel=0" 
                            frameborder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    </div>
                    <p class="youtube-fallback">
                        <a href="${youtubeUrl}" target="_blank" rel="noopener">▶ Open on YouTube</a>
                        <span class="note">(if embed is blocked)</span>
                    </p>
                `;
                contentCache.hear = htmlContent;
                contentDisplay.innerHTML = htmlContent;
            } else if (data.error) {
                contentDisplay.innerHTML = `<p>The muse is quiet: ${data.error}</p>`;
            } else {
                contentDisplay.innerHTML = '<p>Silence fills the air.</p>';
            }
        } catch (e) {
            console.error(e);
            contentDisplay.innerHTML = '<p>Could not hear the song.</p>';
        }
    }

    async function renderWisdom() {
        if (contentCache.speak) {
            contentDisplay.innerHTML = contentCache.speak;
            return;
        }

        try {
            const response = await fetch('/get-quote/');
            const data = await response.json();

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
            } else {
                contentDisplay.innerHTML = '<p>Wisdom is silent today.</p>';
            }
        } catch (e) {
            contentDisplay.innerHTML = '<p>The oracle is unreachable.</p>';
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
