const GITHUB_USERNAME = 'Dev-Arnav95';
const GITHUB_API = 'https://api.github.com';

const FALLBACK_DATA = {
    user: {
        name: 'Arnav',
        bio: 'Building custom software, web applications, and security scripts.',
        public_repos: 4,
        followers: 0,
        following: 0,
        login: 'Dev-Arnav95'
    },
    repos: [
        {
            name: 'Dev-Arnav95.github.io',
            description: 'My developer portfolio website',
            language: 'CSS',
            stargazers_count: 0,
            forks_count: 0,
            html_url: 'https://github.com/Dev-Arnav95/Dev-Arnav95.github.io',
            homepage: ''
        }
    ]
};

const LANG_COLORS = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    Java: '#b07219',
    'C++': '#f34b7d',
    C: '#555555',
    'C#': '#178600',
    Go: '#00ADD8',
    Rust: '#dea584',
    Ruby: '#701516',
    PHP: '#4F5D95',
    Swift: '#F05138',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    HTML: '#e34c26',
    CSS: '#563d7c',
    SCSS: '#c6538c',
    Vue: '#41b883',
    Svelte: '#ff3e00',
    Shell: '#89e051',
    Dockerfile: '#384d54',
    Makefile: '#427819',
    'Jupyter Notebook': '#DA5B0B',
    R: '#198CE7',
    Lua: '#000080',
    Haskell: '#5e5086',
    Elixir: '#6e4a7e',
    Clojure: '#db5855',
    Scala: '#c22d40',
    Perl: '#0298c3',
    MATLAB: '#e16737',
    Assembly: '#6E4C13',
    'Objective-C': '#438eff',
    Zig: '#ec915c',
    Nix: '#7e7eff',
    V: '#4f87c4',
    OCaml: '#3be133',
    FSharp: '#b845fc',
    Erlang: '#B83998',
    Julia: '#a270ba',
    Nim: '#ffc200',
    Crystal: '#000100',
    Terraform: '#7B42BC',
    Hugo: '#ff4081',
    Astro: '#ff5a03'
};

const TECH_STACK = ['Python', 'HTML5/CSS3', 'Git', 'GitHub', 'Linux', 'Burp Suite'];

let allRepos = [];
let charts = {};

async function fetchGitHubData() {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        const [userRes, reposRes] = await Promise.all([
            fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`, {
                signal: controller.signal,
                headers: { 'Accept': 'application/vnd.github.v3+json' }
            }),
            fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, {
                signal: controller.signal,
                headers: { 'Accept': 'application/vnd.github.v3+json' }
            })
        ]);

        clearTimeout(timeout);

        if (!userRes.ok || !reposRes.ok) {
            console.warn('GitHub API returned error, using fallback data');
            return FALLBACK_DATA;
        }

        const user = await userRes.json();
        const repos = await reposRes.json();

        return { user, repos };
    } catch (error) {
        console.warn('Failed to fetch GitHub data, using fallback:', error.message);
        return FALLBACK_DATA;
    }
}

function updateUserProfile(user) {
    const nameEl = document.getElementById('user-name');
    if (nameEl && user.name) nameEl.textContent = user.name;
}

function updateStats(user, repos) {
    const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
    const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];

    const statRepos = document.getElementById('stat-repos');
    const statStars = document.getElementById('stat-stars');
    const statFollowers = document.getElementById('stat-followers');

    if (statRepos) statRepos.textContent = user.public_repos || repos.length;
    if (statStars) statStars.textContent = totalStars;
    if (statFollowers) statFollowers.textContent = user.followers || 0;

    const metricStars = document.getElementById('metric-stars');
    const metricRepos = document.getElementById('metric-repos');
    const metricFollowers = document.getElementById('metric-followers');
    const metricLanguages = document.getElementById('metric-languages');

    if (metricStars) metricStars.textContent = totalStars;
    if (metricRepos) metricRepos.textContent = user.public_repos || repos.length;
    if (metricFollowers) metricFollowers.textContent = user.followers || 0;
    if (metricLanguages) metricLanguages.textContent = languages.length;
}

function createMiniChart(canvasId, data, color) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const canvasCtx = ctx.getContext('2d');
    if (!canvasCtx) return;

    const gradient = canvasCtx.createLinearGradient(0, 0, 0, 60);
    gradient.addColorStop(0, color + '40');
    gradient.addColorStop(1, color + '05');

    charts[canvasId] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => i),
            datasets: [{
                data: data,
                borderColor: color,
                backgroundColor: gradient,
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { display: false },
                y: { display: false }
            },
            interaction: { intersect: false },
        }
    });
}

function createStarDistributionChart(repos) {
    const ctx = document.getElementById('star-distribution-chart');
    if (!ctx) return;

    const topRepos = repos
        .filter(r => r.stargazers_count > 0)
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 10);

    if (topRepos.length === 0) {
        const container = ctx.parentElement;
        if (container) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 40px; font-family: var(--font-mono); font-size: 0.9rem;">Star your repos to see distribution stats</p>';
        }
        return;
    }

    charts['star-distribution'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topRepos.map(r => r.name.length > 15 ? r.name.substring(0, 15) + '...' : r.name),
            datasets: [{
                data: topRepos.map(r => r.stargazers_count),
                backgroundColor: topRepos.map((_, i) => {
                    const hue = (i * 36) % 360;
                    return `hsla(${hue}, 70%, 60%, 0.7)`;
                }),
                borderColor: topRepos.map((_, i) => {
                    const hue = (i * 36) % 360;
                    return `hsla(${hue}, 70%, 60%, 1)`;
                }),
                borderWidth: 1,
                borderRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1a1a1a',
                    titleColor: '#fff',
                    bodyColor: '#a0a0a0',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${context.raw} stars`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { family: 'JetBrains Mono', size: 10 } }
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { family: 'JetBrains Mono', size: 10 } }
                }
            }
        }
    });
}

function updateCharts(repos) {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not loaded, skipping charts');
        return;
    }

    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const repoCount = repos.length;
    const languages = [...new Set(repos.map(r => r.language).filter(Boolean))];

    const starsData = totalStars > 0
        ? [totalStars * 0.3, totalStars * 0.5, totalStars * 0.7, totalStars * 0.85, totalStars]
        : [0, 0, 0, 0, 0];

    createMiniChart('stars-chart', starsData, '#fbbf24');
    createMiniChart('repos-chart', [1, 2, 3, Math.floor(repoCount * 0.7), repoCount], '#60a5fa');
    createMiniChart('followers-chart', [0, 0, 0, 0, 0], '#34d399');
    createMiniChart('languages-chart', [1, 2, 3, Math.max(languages.length - 1, 0), languages.length], '#a78bfa');

    createStarDistributionChart(repos);
}

function renderRepoCards(repos) {
    const grid = document.getElementById('repos-grid');
    if (!grid) return;

    grid.innerHTML = '';

    if (repos.length === 0) {
        grid.innerHTML = '<div class="loading-state"><p>No repositories found</p></div>';
        return;
    }

    const sortedRepos = [...repos].sort((a, b) => {
        const scoreA = (a.stargazers_count || 0) * 2 + (a.forks_count || 0);
        const scoreB = (b.stargazers_count || 0) * 2 + (b.forks_count || 0);
        return scoreB - scoreA;
    });

    sortedRepos.forEach((repo, index) => {
        const card = document.createElement('a');
        card.href = repo.homepage || repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.className = 'repo-card glass fade-in';
        card.style.animationDelay = `${index * 50}ms`;
        card.dataset.lang = repo.language || 'Other';

        const langColor = LANG_COLORS[repo.language] || '#888888';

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
                    <span class="lang-dot" style="background: ${langColor}"></span>
                    ${escapeHtml(repo.language)}
                </div>
                ` : ''}
                <div class="repo-stat">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    ${repo.stargazers_count || 0}
                </div>
                <div class="repo-stat">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/>
                        <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/>
                        <path d="M12 12v3"/>
                    </svg>
                    ${repo.forks_count || 0}
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function createLanguageFilters(repos) {
    const languages = {};
    repos.forEach(repo => {
        if (repo.language) {
            languages[repo.language] = (languages[repo.language] || 0) + 1;
        }
    });

    const container = document.getElementById('language-filters');
    if (!container) return;

    container.innerHTML = '';
    const sorted = Object.entries(languages).sort((a, b) => b[1] - a[1]);

    sorted.forEach(([lang, count]) => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.lang = lang;
        btn.textContent = `${lang} (${count})`;
        container.appendChild(btn);
    });
}

function setupFilters() {
    document.addEventListener('click', (e) => {
        if (!e.target.classList.contains('filter-btn')) return;

        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        const lang = e.target.dataset.lang;
        document.querySelectorAll('.repo-card').forEach(card => {
            if (lang === 'all' || card.dataset.lang === lang) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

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

async function init() {
    renderSkillTags();

    const data = await fetchGitHubData();

    if (!data) {
        document.getElementById('repos-grid').innerHTML = `
            <div class="loading-state">
                <p>Unable to load data. Please try again later.</p>
            </div>
        `;
        return;
    }

    const { user, repos } = data;
    allRepos = repos;

    updateUserProfile(user);
    updateStats(user, repos);
    updateCharts(repos);
    renderRepoCards(repos);
    createLanguageFilters(repos);
    setupFilters();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
