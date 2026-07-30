const GITHUB_USERNAME = 'Dev-Arnav95';
const GITHUB_API = 'https://api.github.com';

const TECH_STACK = ['Python', 'HTML5/CSS3', 'Git', 'GitHub', 'Linux', 'Burp Suite'];

const LANG_COLORS = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
    Java: '#b07219', 'C++': '#f34b7d', C: '#555555', 'C#': '#178600',
    Go: '#00ADD8', Rust: '#dea584', Ruby: '#701516', PHP: '#4F5D95',
    Swift: '#F05138', Kotlin: '#A97BFF', Dart: '#00B4AB', HTML: '#e34c26',
    CSS: '#563d7c', SCSS: '#c6538c', Vue: '#41b883', Svelte: '#ff3e00',
    Shell: '#89e051', Dockerfile: '#384d54', Makefile: '#427819',
    'Jupyter Notebook': '#DA5B0B', R: '#198CE7', Lua: '#000080',
    Haskell: '#5e5086', Elixir: '#6e4a7e', Clojure: '#db5855',
    Scala: '#c22d40', Perl: '#0298c3', MATLAB: '#e16737', Assembly: '#6E4C13',
    'Objective-C': '#438eff', Zig: '#ec915c', Astro: '#ff5a03',
    Terraform: '#7B42BC', Hugo: '#ff4081'
};

let allRepos = [];

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getLangColor(lang) {
    return LANG_COLORS[lang] || '#888888';
}

// --- GitHub API ---
async function fetchGitHubData() {
    try {
        const userRes = await fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`);
        const reposRes = await fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`);

        if (!userRes.ok || !reposRes.ok) {
            console.warn('API error, status:', userRes.status, reposRes.status);
            return null;
        }

        const user = await userRes.json();
        const repos = await reposRes.json();
        return { user, repos };
    } catch (err) {
        console.warn('Fetch failed:', err.message);
        return null;
    }
}

// --- Profile ---
function updateUserProfile(user) {
    const el = document.getElementById('user-name');
    if (el && user.name) el.textContent = user.name;
}

// --- Stats ---
function updateStats(user, repos) {
    const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];

    setText('stat-repos', user.public_repos || repos.length);
    setText('stat-stars', totalStars);
    setText('stat-followers', user.followers || 0);
    setText('metric-stars', totalStars);
    setText('metric-repos', user.public_repos || repos.length);
    setText('metric-followers', user.followers || 0);
    setText('metric-languages', languages.length);
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

// --- Charts (optional, only if Chart.js loaded) ---
function updateCharts(repos) {
    if (typeof Chart === 'undefined') {
        document.querySelectorAll('.metric-chart').forEach(el => {
            el.innerHTML = '<p style="color:#666;font-size:0.75rem;text-align:center;">Chart.js not loaded</p>';
        });
        return;
    }

    const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    const repoCount = repos.length;
    const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];

    makeLineChart('stars-chart', [0, 0, 0, 0, totalStars], '#fbbf24');
    makeLineChart('repos-chart', [1, 2, 3, Math.floor(repoCount * 0.7), repoCount], '#60a5fa');
    makeLineChart('followers-chart', [0, 0, 0, 0, 0], '#34d399');
    makeLineChart('languages-chart', [1, 2, 3, Math.max(languages.length - 1, 0), languages.length], '#a78bfa');

    // Star distribution
    const ctx = document.getElementById('star-distribution-chart');
    if (!ctx) return;

    const topRepos = repos
        .filter(r => r.stargazers_count > 0)
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 10);

    if (topRepos.length === 0) {
        ctx.parentElement.innerHTML = '<p style="color:#666;text-align:center;padding:40px;font-size:0.85rem;">No starred repos yet - star your projects to see stats!</p>';
        return;
    }

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topRepos.map(r => r.name.length > 12 ? r.name.substring(0, 12) + '..' : r.name),
            datasets: [{
                data: topRepos.map(r => r.stargazers_count),
                backgroundColor: topRepos.map((_, i) => `hsla(${i * 36}, 70%, 60%, 0.7)`),
                borderColor: topRepos.map((_, i) => `hsla(${i * 36}, 70%, 60%, 1)`),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#666', font: { size: 10 } } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#666', font: { size: 10 } } }
            }
        }
    });
}

function makeLineChart(id, data, color) {
    const ctx = document.getElementById(id);
    if (!ctx) return;

    const g = ctx.getContext('2d').createLinearGradient(0, 0, 0, 60);
    g.addColorStop(0, color + '40');
    g.addColorStop(1, color + '05');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => i),
            datasets: [{
                data: data,
                borderColor: color,
                backgroundColor: g,
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { display: false }, y: { display: false } },
            interaction: { intersect: false }
        }
    });
}

// --- Repos ---
function renderRepoCards(repos) {
    const grid = document.getElementById('repos-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (!repos.length) {
        grid.innerHTML = '<div class="loading-state"><p>No repositories found</p></div>';
        return;
    }

    const sorted = [...repos].sort((a, b) =>
        ((b.stargazers_count || 0) * 2 + (b.forks_count || 0)) -
        ((a.stargazers_count || 0) * 2 + (a.forks_count || 0))
    );

    sorted.forEach((repo, i) => {
        const card = document.createElement('a');
        card.href = repo.homepage || repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.className = 'repo-card glass fade-in';
        card.style.animationDelay = `${i * 60}ms`;
        card.dataset.lang = repo.language || 'Other';

        card.innerHTML = `
            <div class="repo-card-header">
                <div class="repo-name">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>
                        <path d="M9 18c-4.51 2-5-2-7-2"/>
                    </svg>
                    ${escapeHtml(repo.name)}
                </div>
            </div>
            <p class="repo-description">${escapeHtml(repo.description || 'No description provided')}</p>
            <div class="repo-footer">
                ${repo.language ? `
                <div class="repo-lang">
                    <span class="lang-dot" style="background:${getLangColor(repo.language)}"></span>
                    ${escapeHtml(repo.language)}
                </div>` : ''}
                <div class="repo-stat">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    ${repo.stargazers_count || 0}
                </div>
                <div class="repo-stat">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/></svg>
                    ${repo.forks_count || 0}
                </div>
            </div>`;

        grid.appendChild(card);
    });
}

// --- Language Filters ---
function createFilters(repos) {
    const langs = {};
    repos.forEach(r => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });

    const container = document.getElementById('language-filters');
    if (!container) return;
    container.innerHTML = '';

    Object.entries(langs).sort((a, b) => b[1] - a[1]).forEach(([lang, count]) => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.lang = lang;
        btn.textContent = `${lang} (${count})`;
        container.appendChild(btn);
    });
}

function setupFilters() {
    document.addEventListener('click', e => {
        if (!e.target.classList.contains('filter-btn')) return;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const lang = e.target.dataset.lang;
        document.querySelectorAll('.repo-card').forEach(card => {
            card.style.display = (lang === 'all' || card.dataset.lang === lang) ? '' : 'none';
        });
    });
}

// --- Skills ---
function renderSkillTags() {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;
    grid.innerHTML = '';
    TECH_STACK.forEach(tech => {
        const tag = document.createElement('div');
        tag.className = 'skill-tag';
        tag.textContent = tech;
        grid.appendChild(tag);
    });
}

// --- Init ---
async function init() {
    renderSkillTags();

    const data = await fetchGitHubData();

    if (!data) {
        const grid = document.getElementById('repos-grid');
        if (grid) grid.innerHTML = '<div class="loading-state"><p>Unable to load GitHub data. Check your connection.</p></div>';
        return;
    }

    const { user, repos } = data;
    allRepos = repos;

    updateUserProfile(user);
    updateStats(user, repos);
    renderRepoCards(repos);
    createFilters(repos);
    setupFilters();

    // Charts after a tick to ensure DOM is ready
    setTimeout(() => updateCharts(repos), 100);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// --- Draggable Windows ---
function setupDraggable(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const handle = el.querySelector('.drag-handle');
    if (!handle) return;

    let isDragging = false;
    let startX, startY, startLeft, startTop;

    function onMouseDown(e) {
        if (e.target.closest('.notes-close')) return;
        isDragging = true;
        el.classList.add('dragging');

        const rect = el.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;

        // Convert current right/bottom positioning to left/top
        if (elementId === 'terminal-window') {
            startLeft = rect.left;
            startTop = rect.top;
        } else {
            startLeft = rect.left;
            startTop = rect.top;
        }

        e.preventDefault();
    }

    function onMouseMove(e) {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        el.style.left = (startLeft + dx) + 'px';
        el.style.top = (startTop + dy) + 'px';
        el.style.right = 'auto';
        el.style.transform = 'none';
    }

    function onMouseUp() {
        if (!isDragging) return;
        isDragging = false;
        el.classList.remove('dragging');
    }

    handle.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
}

// --- Notes Window ---
function setupNotes() {
    const toggle = document.getElementById('notes-toggle');
    const notesWindow = document.getElementById('notes-window');
    const closeBtn = document.getElementById('notes-close');
    const textarea = document.getElementById('notes-textarea');

    if (!toggle || !notesWindow || !closeBtn || !textarea) return;

    // Load saved notes
    const saved = localStorage.getItem('arnav-notes');
    if (saved) textarea.value = saved;

    toggle.addEventListener('click', () => {
        notesWindow.classList.toggle('open');
        if (notesWindow.classList.contains('open')) {
            textarea.focus();
        }
    });

    closeBtn.addEventListener('click', () => {
        notesWindow.classList.remove('open');
    });

    textarea.addEventListener('input', () => {
        localStorage.setItem('arnav-notes', textarea.value);
    });
}

// Init draggables and notes
document.addEventListener('DOMContentLoaded', () => {
    setupDraggable('terminal-window');
    setupDraggable('notes-window');
    setupNotes();
});
