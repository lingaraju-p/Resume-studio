/* portfolio.js: builds the portfolio page from the saved resume data */
(function () {
  const $ = (id) => document.getElementById(id);
  const state = loadState();
  const p = state.personal;

  $("btn-pf-print").addEventListener("click", () => window.print());

  const hasData =
    [p.name, p.title, p.summary, state.skills].some((v) => v.trim() !== "") ||
    ["education", "experience", "projects"].some((list) => state[list].some(hasContent));

  if (!hasData) {
    $("portfolio-empty").hidden = false;
    return;
  }
  $("portfolio-content").hidden = false;

  // Header
  const name = p.name.trim() || "Your Name";
  $("pf-name").textContent = name;
  $("pf-initials").textContent = initials(name);
  $("pf-title").textContent = p.title.trim();
  $("pf-links").innerHTML = buildLinks(p);

  // About
  showBlock("pf-about-block", p.summary.trim() !== "");
  $("pf-about").textContent = p.summary.trim();

  // Skills
  const skills = parseSkills(state.skills);
  showBlock("pf-skills-block", skills.length > 0);
  $("pf-skills").innerHTML = skills
    .map((s) => `<span class="chip">${escapeHtml(s)}</span>`)
    .join("");

  // Projects
  const projects = state.projects.filter(hasContent);
  showBlock("pf-projects-block", projects.length > 0);
  $("pf-projects").innerHTML = projects.map(projectCard).join("");

  // Experience
  const experience = state.experience.filter(hasContent);
  showBlock("pf-experience-block", experience.length > 0);
  $("pf-experience").innerHTML = timeline(experience, {
    title: "role", sub: "company", date: "period", body: "description",
  });

  // Education
  const education = state.education.filter(hasContent);
  showBlock("pf-education-block", education.length > 0);
  $("pf-education").innerHTML = timeline(education, {
    title: "degree", sub: "school", date: "year", body: "details",
  });

  /* ---------- helpers ---------- */

  function showBlock(id, visible) {
    $(id).hidden = !visible;
  }

  function initials(fullName) {
    return fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "?";
  }

  function buildLinks(person) {
    const links = [];
    if (person.email.trim()) {
      links.push({ label: "Email", href: `mailto:${person.email.trim()}` });
    }
    [["Website", person.website], ["GitHub", person.github], ["LinkedIn", person.linkedin]]
      .forEach(([label, url]) => {
        const href = safeUrl(url);
        if (href) links.push({ label, href });
      });

    return links
      .map((l) => {
        const external = l.href.startsWith("http")
          ? 'target="_blank" rel="noopener noreferrer"'
          : "";
        return `<a class="pf-link" href="${escapeHtml(l.href)}" ${external}>${escapeHtml(l.label)}</a>`;
      })
      .join("");
  }

  function projectCard(project) {
    const href = safeUrl(project.link);
    return `
      <article class="card-project">
        <h3>${escapeHtml(project.name) || "Untitled project"}</h3>
        ${project.tech ? `<p class="tech">${escapeHtml(project.tech)}</p>` : ""}
        ${project.description ? `<p class="pre">${escapeHtml(project.description)}</p>` : ""}
        ${href ? `<a class="btn btn-ghost btn-small" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">View project →</a>` : ""}
      </article>`;
  }

  function timeline(items, map) {
    return items.map((item) => `
      <div class="tl-item">
        <span class="tl-dot" aria-hidden="true"></span>
        <div class="tl-head">
          <strong>${escapeHtml(item[map.title])}</strong>
          ${item[map.date] ? `<span>${escapeHtml(item[map.date])}</span>` : ""}
        </div>
        ${item[map.sub] ? `<div class="tl-sub">${escapeHtml(item[map.sub])}</div>` : ""}
        ${item[map.body] ? `<p class="pre">${escapeHtml(item[map.body])}</p>` : ""}
      </div>`).join("");
  }
})();