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

function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

// --- Supabase ---
const SUPABASE_URL = 'https://bhlmqswnxuwxhdswyaod.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJobG1xc3dueHV3eGhkc3d5YW9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0NzE1OTMsImV4cCI6MjEwMTA0NzU5M30.47JWZojRHAvanT80pEJka-KY1cZ_Auk3kwF34DQHPD0';
let sbClient = null;
let myIP = '';

function getSupabase() {
    if (sbClient) return sbClient;
    if (window.supabase && window.supabase.createClient) {
        sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
        return sbClient;
    }
    return null;
}

async function fetchMyIP() {
    try {
        const res = await fetch('https://api.ipify.org?format=json');
        const data = await res.json();
        myIP = data.ip || '';
    } catch { myIP = ''; }
}

// --- Chat ---
function renderChatMessage(msg) {
    const time = new Date(msg.created_at);
    const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isMine = myIP && msg.ip === myIP;
    return `
        <div class="chat-msg" data-id="${msg.id}">
            <div class="chat-msg-name">${escapeHtml(msg.name)}</div>
            <div class="chat-msg-text">${escapeHtml(msg.message)}</div>
            <div class="chat-msg-footer">
                <span class="chat-msg-time">${timeStr}</span>
                ${isMine ? `<button class="chat-delete" onclick="deleteMessage('${msg.id}')">✕</button>` : ''}
            </div>
        </div>
    `;
}

async function deleteMessage(id) {
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from('messages').delete().eq('id', id);
    if (error) {
        console.warn('Delete error:', error.message);
        return;
    }
    const el = document.querySelector(`.chat-msg[data-id="${id}"]`);
    if (el) el.remove();
}

async function loadMessages() {
    const sb = getSupabase();
    const container = document.getElementById('chat-messages');
    if (!sb || !container) return;

    const { data, error } = await sb
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100);

    if (error) {
        console.warn('Chat load error:', error.message);
        container.innerHTML = '<div class="chat-msg empty-state"><div class="chat-msg-text">UNABLE TO LOAD MESSAGES</div></div>';
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = '<div class="chat-msg empty-state"><div class="chat-msg-text">NO MESSAGES YET. BE THE FIRST!</div></div>';
        return;
    }

    container.innerHTML = data.map(renderChatMessage).join('');
    container.scrollTop = container.scrollHeight;
}

async function sendMessage() {
    const sb = getSupabase();
    const nameInput = document.getElementById('chat-name');
    const msgInput = document.getElementById('chat-msg');
    const container = document.getElementById('chat-messages');
    if (!sb || !nameInput || !msgInput || !container) return;

    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    if (!name || !message) return;

    const { error } = await sb.from('messages').insert({ name, message, ip: myIP });
    if (error) {
        console.warn('Chat send error:', error.message);
        return;
    }

    msgInput.value = '';

    // Optimistic add
    if (container.querySelector('.empty-state')) {
        container.innerHTML = '';
    }
    container.insertAdjacentHTML('beforeend', renderChatMessage({
        id: 'temp-' + Date.now(), name, message, ip: myIP, created_at: new Date().toISOString()
    }));
    container.scrollTop = container.scrollHeight;
}

function setupChat() {
    const toggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const closeBtn = document.getElementById('chat-close');
    const sendBtn = document.getElementById('chat-send');
    const msgInput = document.getElementById('chat-msg');
    const dragHandle = document.getElementById('chat-drag-handle');

    if (!toggle || !chatWindow) return;

    toggle.addEventListener('click', async () => {
        chatWindow.classList.toggle('open');
        if (chatWindow.classList.contains('open')) {
            await loadMessages();
            msgInput?.focus();
        }
    });

    closeBtn?.addEventListener('click', () => chatWindow.classList.remove('open'));
    sendBtn?.addEventListener('click', sendMessage);
    msgInput?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Drag
    if (dragHandle) {
        let isDragging = false, startX, startY, startLeft, startTop;
        dragHandle.addEventListener('mousedown', e => {
            if (e.target === closeBtn) return;
            isDragging = true;
            const rect = chatWindow.getBoundingClientRect();
            startX = e.clientX; startY = e.clientY;
            startLeft = rect.left; startTop = rect.top;
            e.preventDefault();
        });
        document.addEventListener('mousemove', e => {
            if (!isDragging) return;
            chatWindow.style.left = (startLeft + e.clientX - startX) + 'px';
            chatWindow.style.top = (startTop + e.clientY - startY) + 'px';
            chatWindow.style.right = 'auto';
        });
        document.addEventListener('mouseup', () => { isDragging = false; });
    }

    // Realtime subscription
    const sb = getSupabase();
    const chatMsgs = document.getElementById('chat-messages');
    if (sb) {
        sb.channel('messages')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
                if (chatWindow.classList.contains('open')) {
                    const empty = chatMsgs?.querySelector('.empty-state');
                    if (empty) chatMsgs.innerHTML = '';
                    chatMsgs?.insertAdjacentHTML('beforeend', renderChatMessage(payload.new));
                    chatMsgs.scrollTop = chatMsgs.scrollHeight;
                }
            })
            .subscribe();
    }
}

// --- GitHub API ---
async function fetchGitHubData() {
    try {
        const [userRes, reposRes] = await Promise.all([
            fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}`),
            fetch(`${GITHUB_API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`)
        ]);
        if (!userRes.ok || !reposRes.ok) return null;
        const user = await userRes.json();
        const repos = await reposRes.json();
        return { user, repos };
    } catch (err) {
        console.warn('Fetch failed:', err.message);
        return null;
    }
}

// --- Render repos ---
function renderRepoCards(repos) {
    const grid = document.getElementById('repos-grid');
    if (!grid) return;
    if (!repos.length) {
        grid.innerHTML = '<div class="loading-state"><p class="loading-text">NO REPOS FOUND</p></div>';
        return;
    }
    grid.innerHTML = repos.map(r => {
        const lang = r.language || 'N/A';
        const langColor = LANG_COLORS[lang] || '#888';
        return `
            <a href="${escapeHtml(r.html_url)}" target="_blank" class="repo-card">
                <div class="repo-name">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
                    ${escapeHtml(r.name)}
                </div>
                <div class="repo-desc">${escapeHtml(r.description || 'No description')}</div>
                <div class="repo-footer">
                    <span class="repo-lang"><span class="lang-dot" style="background:${langColor}"></span>${escapeHtml(lang)}</span>
                    ${r.stargazers_count > 0 ? `<span class="repo-stat">★ ${r.stargazers_count}</span>` : ''}
                </div>
            </a>
        `;
    }).join('');
}

// --- Filters ---
function createFilters(repos) {
    const langs = [...new Set(repos.map(r => r.language).filter(Boolean))];
    const container = document.getElementById('language-filters');
    if (!container) return;
    container.innerHTML = langs.map(l =>
        `<button class="filter-btn" data-lang="${escapeHtml(l)}">${escapeHtml(l.toUpperCase())}</button>`
    ).join('');
}

function setupFilters() {
    document.addEventListener('click', e => {
        if (!e.target.classList.contains('filter-btn')) return;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const lang = e.target.dataset.lang;
        const filtered = lang === 'all' ? allRepos : allRepos.filter(r => r.language === lang);
        renderRepoCards(filtered);
    });
}

// --- Stats ---
function updateStats(user, repos) {
    setText('stat-repos', user.public_repos);
    setText('stat-followers', user.followers);
    const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    setText('stat-stars', stars);
    const langs = [...new Set(repos.map(r => r.language).filter(Boolean))].length;
    setText('stat-languages', langs);
}

// --- Skills ---
function renderSkillTags() {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;
    grid.innerHTML = TECH_STACK.map(t => `<div class="skill-tag">${escapeHtml(t)}</div>`).join('');
}

// --- Init ---
async function init() {
    renderSkillTags();
    setupChat();
    fetchMyIP();

    const data = await fetchGitHubData();
    if (!data) {
        const grid = document.getElementById('repos-grid');
        if (grid) grid.innerHTML = '<div class="loading-state"><p class="loading-text">UNABLE TO LOAD</p></div>';
        return;
    }

    const { user, repos } = data;
    allRepos = repos;
    updateStats(user, repos);
    renderRepoCards(repos);
    createFilters(repos);
    setupFilters();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
