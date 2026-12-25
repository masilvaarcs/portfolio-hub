// ========================================
//  Portfolio Hub - Dynamic GitHub Loader
//  Conceito: Caderno interativo
// ========================================

const GITHUB_USER = "masilvaarcs";
const API_BASE = `https://api.github.com/users/${GITHUB_USER}`;
// Curadoria: apenas projetos mais fortes, sem listar todos os repositórios.
const CURATED_PROJECTS = [
  "service-health-dashboard",
  "smart-menu-saas",
  "job-classifier-dotnet",
  "congregation-meeting-scheduler",
  "stack-radar",
  "smart-gallery-maui",
  "banana-auth-api",
  "mural-digital-maui",
];

const CURATED_FALLBACK = [{"name": "service-health-dashboard", "description": "BrApiMonitor — Monitor de saúde em tempo real para APIs públicas brasileiras. Blazor Server .NET 10 + SignalR + SQLite.", "language": "C#", "html_url": "https://github.com/masilvaarcs/service-health-dashboard", "stargazers_count": 0, "updated_at": "2026-04-08T19:19:26Z"}, {"name": "smart-menu-saas", "description": "SmartMenu SaaS — Plataforma de cardapios digitais com QR Code. Blazor WASM .NET 10 + Minimal APIs + SQLite + JWT.", "language": "C#", "html_url": "https://github.com/masilvaarcs/smart-menu-saas", "stargazers_count": 0, "updated_at": "2026-04-08T19:19:27Z"}, {"name": "job-classifier-dotnet", "description": "Servico primario gRPC em .NET (ASP.NET Core) - Job Classifier", "language": "C#", "html_url": "https://github.com/masilvaarcs/job-classifier-dotnet", "stargazers_count": 0, "updated_at": "2026-09-19T07:41:45Z"}, {"name": "congregation-meeting-scheduler", "description": "Programacao Mecanica de Reunioes Congregacionais — FastAPI + Vue.js 3 + MongoDB + Docker. Export Excel/PDF formatado.", "language": "Python", "html_url": "https://github.com/masilvaarcs/congregation-meeting-scheduler", "stargazers_count": 0, "updated_at": "2026-04-11T20:26:33Z"}, {"name": "stack-radar", "description": "PDF → PyMuPDF → RabbitMQ → WebSocket → Live UI | FastAPI + pika + Docker", "language": "HTML", "html_url": "https://github.com/masilvaarcs/stack-radar", "stargazers_count": 0, "updated_at": "2026-04-14T17:34:28Z"}, {"name": "smart-gallery-maui", "description": "Cross-platform .NET MAUI 10 client for Smart Gallery AWS. Gallery, Upload with AI tags, Dashboard, 4 platforms. MVVM + CommunityToolkit.", "language": "C#", "html_url": "https://github.com/masilvaarcs/smart-gallery-maui", "stargazers_count": 0, "updated_at": "2026-04-16T15:28:23Z"}, {"name": "banana-auth-api", "description": "Serviço de autenticação e emissão de tokens JWT — Banana Ltda. Room Booking System", "language": "C#", "html_url": "https://github.com/masilvaarcs/banana-auth-api", "stargazers_count": 0, "updated_at": "2026-05-14T17:39:58Z"}, {"name": "mural-digital-maui", "description": "Gerador de Mural On-Line para WhatsApp - .NET MAUI", "language": "C#", "html_url": "https://github.com/masilvaarcs/mural-digital-maui", "stargazers_count": 2, "updated_at": "2026-04-30T15:16:15Z"}];

// Language color map
const LANG_COLORS = {
  Python: "#3776AB",
  JavaScript: "#F7DF1E",
  "C#": "#68217A",
  TypeScript: "#3178C6",
  HTML: "#e34c26",
  CSS: "#264de4",
  Java: "#b07219",
  Dockerfile: "#384d54",
  Shell: "#89e051",
};

// ========================================
// COVER OPEN ANIMATION
// ========================================
document.getElementById("openBook").addEventListener("click", () => {
  const cover = document.getElementById("cover");
  const notebook = document.getElementById("notebook");

  cover.style.transition = "all 0.7s cubic-bezier(0.4, 0, 0.2, 1)";
  cover.style.transform = "perspective(1200px) rotateY(-90deg) scale(0.8)";
  cover.style.opacity = "0";

  setTimeout(() => {
    cover.style.display = "none";
    notebook.classList.remove("hidden");
    loadGitHubData();
  }, 600);
});

// ========================================
// TAB NAVIGATION
// ========================================
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));

    tab.classList.add("active");
    const pageId = `page-${tab.dataset.page}`;
    document.getElementById(pageId).classList.add("active");
  });
});

// ========================================
// LOAD GITHUB DATA
// ========================================
async function loadGitHubData() {
  try {
    // Load profile
    const profileRes = await fetch(API_BASE);
    const profile = await profileRes.json();

    // Set avatar (fallback estático já está no HTML)
    const avatar = document.getElementById("avatarImg");
    if (profile.avatar_url) avatar.src = profile.avatar_url;

    // Load repos
    const reposRes = await fetch(`${API_BASE}/repos?per_page=100&sort=updated`);
    const repos = await reposRes.json();

    // Apenas seleção curada, na ordem definida acima
    const byName = new Map(repos.map((r) => [r.name, r]));
    const publicRepos = CURATED_PROJECTS.map((name) => byName.get(name)).filter((r) => r && !r.fork && !r.private);

    // Count unique languages
    const languages = new Set(publicRepos.map((r) => r.language).filter(Boolean));

    // Count stars
    const totalStars = 29; // anos de experiência

    // Animate counters
    animateCounter("repoCount", publicRepos.length);
    animateCounter("langCount", languages.size);
    animateCounter("starCount", totalStars);

    // Render projects
    renderProjects(publicRepos);

    // Setup filters
    setupFilters(publicRepos);
  } catch (err) {
    console.error("Error loading GitHub data:", err);
    // Contadores estáticos: nunca deixar zerado se a API falhar/limitar
    document.getElementById("repoCount").textContent = CURATED_PROJECTS.length;
    document.getElementById("langCount").textContent = 3;
    document.getElementById("starCount").textContent = 29;
    renderProjects(CURATED_FALLBACK);
    setupFilters(CURATED_FALLBACK);
    return;
    document.getElementById("projectsGrid").innerHTML =
      '<p style="color:#c0392b; font-family: var(--font-hand); font-size: 1.2rem;">Erro ao carregar projetos. Tente novamente.</p>';
  }
}

// ========================================
// RENDER PROJECTS
// ========================================
function renderProjects(repos) {
  const grid = document.getElementById("projectsGrid");
  grid.innerHTML = "";

  if (repos.length === 0) {
    grid.innerHTML = '<p class="handwritten" style="font-size:1.3rem; color:#888;">Nenhum projeto encontrado.</p>';
    return;
  }

  repos.forEach((repo, i) => {
    const lang = repo.language || "Other";
    const color = LANG_COLORS[lang] || "#999";
    const desc = repo.description || "Sem descrição";
    const updated = new Date(repo.updated_at).toLocaleDateString("pt-BR");

    const card = document.createElement("div");
    card.className = "project-card";
    card.dataset.lang = lang;
    card.style.animationDelay = `${i * 0.05}s`;
    card.style.animation = "pageFlip 0.4s ease both";

    card.innerHTML = `
      <div class="project-name">${repo.name}</div>
      <div class="project-desc">${escapeHtml(desc)}</div>
      <div class="project-meta">
        <span class="project-lang">
          <span class="lang-dot" style="background:${color}"></span>
          ${lang}
        </span>
        <span><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
        <span><i class="fas fa-clock"></i> ${updated}</span>
        <a href="${repo.html_url}" target="_blank" rel="noopener" class="project-link">
          <i class="fab fa-github"></i> Abrir
        </a>
      </div>
    `;

    grid.appendChild(card);
  });
}

// ========================================
// FILTERS
// ========================================
function setupFilters(allRepos) {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      const filtered =
        filter === "all" ? allRepos : allRepos.filter((r) => r.language === filter);

      renderProjects(filtered);
    });
  });
}

// ========================================
// UTILS
// ========================================
function animateCounter(id, target) {
  const el = document.getElementById(id);
  const duration = 1200;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
