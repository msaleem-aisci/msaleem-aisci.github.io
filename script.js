document.addEventListener("DOMContentLoaded", () => {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function activateTab(tabId) {
    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === tabId;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === tabId;
      panel.classList.toggle("active", isMatch);
      panel.hidden = !isMatch;
    });

    history.replaceState(null, "", `#${tabId}`);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab);
    });
  });

  function renderProfile(profile) {
    const hero = document.getElementById("profile-section");
    const linksHtml = profile.links
      .map((link) => {
        const isMail = link.url.startsWith("mailto:");
        const attrs = isMail ? "" : 'target="_blank" rel="noopener noreferrer"';
        return `<a href="${link.url}" ${attrs}>${link.label}</a>`;
      })
      .join('<span class="dot">&middot;</span>');

    const imgHtml = profile.photo
      ? `<img src="${profile.photo}" alt="${profile.name}" class="profile-img" />`
      : "";

    hero.innerHTML = `
      ${imgHtml}
      <div class="hero-content">
        <h1>${profile.name}</h1>
        <p class="subtitle">${profile.subtitle}</p>
        <p class="summary">${profile.summary}</p>
        <div class="contact-links">${linksHtml}</div>
      </div>
    `;
  }

  function renderStructuredCards(containerId, items) {
    const container = document.getElementById(containerId);
    container.innerHTML = items
      .map(
        (item) => `
      <article class="card">
        <div class="card-header">
          <div>
            <h2>${item.title}</h2>
            <p class="meta">${item.meta}</p>
          </div>
          ${item.badge ? `<span class="badge">${item.badge}</span>` : ""}
        </div>
        <dl class="structured-details">
          <dt>Problem</dt>
          <dd>${item.problem}</dd>
          <dt>What I Did</dt>
          <dd>${item.what_i_did}</dd>
          <dt>Results</dt>
          <dd>${item.results}</dd>
        </dl>
      </article>
    `,
      )
      .join("");
  }

  function renderTeaching(items) {
    const container = document.getElementById("teaching");
    container.innerHTML = items
      .map(
        (item) => `
      <article class="card">
        <div class="card-header">
          <div>
            <h2>${item.role}</h2>
            <p class="meta">${item.meta}</p>
          </div>
        </div>
        <ul class="bullet-list">
          ${item.points.map((pt) => `<li>${pt}</li>`).join("")}
        </ul>
      </article>
    `,
      )
      .join("");
  }

  function renderAchievements(items) {
    const container = document.getElementById("achievements");
    container.innerHTML = `
      <article class="card">
        <ul class="bullet-list achievements-list">
          ${items
            .map(
              (item) =>
                `<li><strong>${item.title}:</strong> ${item.detail}</li>`,
            )
            .join("")}
        </ul>
      </article>
    `;
  }

  fetch("data.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      renderProfile(data.profile);
      renderStructuredCards("research", data.research);
      renderStructuredCards("projects", data.projects);
      renderTeaching(data.teaching);
      renderAchievements(data.achievements);

      const initialHash = window.location.hash.replace("#", "");
      if (initialHash && document.getElementById(initialHash)) {
        activateTab(initialHash);
      }
    })
    .catch((err) => {
      const main = document.querySelector("main");
      main.innerHTML = `<div class="error-msg">Failed to load <code>data.json</code> (${err.message}). If viewing locally, run a local server (e.g., <code>python -m http.server</code>) or deploy to GitHub Pages.</div>`;
    });
});
