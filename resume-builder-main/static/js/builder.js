/* builder.js: resume form, live preview, templates, import and export */

// UI definition for each repeatable section
const LIST_CONFIG = {
  education: {
    label: "Education",
    fields: [
      { key: "school", label: "School / College" },
      { key: "degree", label: "Degree / Course" },
      { key: "year", label: "Year", placeholder: "2021 – 2025" },
      { key: "details", label: "Details (optional)", type: "textarea" },
    ],
    preview: { title: "degree", sub: "school", date: "year", body: "details" },
  },
  experience: {
    label: "Experience",
    fields: [
      { key: "role", label: "Job title" },
      { key: "company", label: "Company" },
      { key: "period", label: "Period", placeholder: "Jun 2023 – Present" },
      { key: "description", label: "What you did (one point per line)", type: "textarea" },
    ],
    preview: { title: "role", sub: "company", date: "period", body: "description" },
  },
  projects: {
    label: "Projects",
    fields: [
      { key: "name", label: "Project name" },
      { key: "link", label: "Link (GitHub or live URL)", placeholder: "https://" },
      { key: "tech", label: "Tech stack", placeholder: "Flask, Docker, GitHub Actions" },
      { key: "description", label: "Description", type: "textarea" },
    ],
    preview: { title: "name", link: "link", sub: "tech", body: "description" },
  },
};

let state = loadState();

const preview = document.getElementById("resume-preview");
const importInput = document.getElementById("import-file");
const saveStatus = document.getElementById("save-status");

/* ---------- Form rendering ---------- */

function syncForm() {
  document.querySelectorAll('[data-scope="personal"]').forEach((el) => {
    el.value = state.personal[el.dataset.field] || "";
  });
  document.querySelector('[data-scope="skills"]').value = state.skills;
  document.querySelectorAll('[data-setting="template"]').forEach((el) => {
    el.checked = el.value === state.settings.template;
  });
  document.querySelector('[data-setting="accent"]').value = state.settings.accent;
}

function renderAllLists() {
  Object.keys(LIST_CONFIG).forEach((listName) => renderList(listName));
}

function renderList(listName) {
  const container = document.getElementById(`${listName}-list`);
  const items = state[listName];

  if (items.length === 0) {
    container.innerHTML = '<p class="empty">Nothing added yet. Use the button below to add one.</p>';
    return;
  }
  container.innerHTML = items.map((item, i) => entryCard(listName, i, item)).join("");
}

function entryCard(listName, index, item) {
  const config = LIST_CONFIG[listName];

  const fields = config.fields.map((f) => {
    const isTextarea = f.type === "textarea";
    const attrs = `data-scope="list" data-list="${listName}" data-index="${index}" data-field="${f.key}"`;
    const value = escapeHtml(item[f.key]);
    const placeholder = escapeHtml(f.placeholder);

    const input = isTextarea
      ? `<textarea rows="3" ${attrs} placeholder="${placeholder}">${value}</textarea>`
      : `<input type="text" ${attrs} value="${value}" placeholder="${placeholder}">`;

    return `<label class="${isTextarea ? "span-2" : ""}">${f.label}${input}</label>`;
  }).join("");

  return `
    <article class="entry">
      <header class="entry-head">
        <span class="entry-no">#${index + 1}</span>
        <button type="button" class="icon-btn" data-action="remove"
                data-list="${listName}" data-index="${index}"
                aria-label="Remove ${config.label} entry ${index + 1}">Remove</button>
      </header>
      <div class="grid-2">${fields}</div>
    </article>`;
}

/* ---------- Live preview ---------- */

function applySettings() {
  const { template, accent } = state.settings;
  preview.className = `resume template-${template}`;
  preview.style.setProperty("--accent", accent);
}

function renderPreview() {
  const p = state.personal;

  const contact = [
    p.email.trim() && `<span>${escapeHtml(p.email)}</span>`,
    p.phone.trim() && `<span>${escapeHtml(p.phone)}</span>`,
    p.location.trim() && `<span>${escapeHtml(p.location)}</span>`,
    linkItem(p.website, "Website"),
    linkItem(p.github, "GitHub"),
    linkItem(p.linkedin, "LinkedIn"),
  ].filter(Boolean).join(" · ");

  const chips = parseSkills(state.skills)
    .map((skill) => `<span class="r-chip">${escapeHtml(skill)}</span>`)
    .join("");

  const section = (title, body) =>
    body ? `<section class="r-section"><h2>${title}</h2>${body}</section>` : "";

  const entries = (listName) =>
    state[listName]
      .filter(hasContent)
      .map((item) => renderItem(item, LIST_CONFIG[listName].preview))
      .join("");

  preview.innerHTML = `
    <header class="r-header">
      <h1>${escapeHtml(p.name.trim()) || "Your Name"}</h1>
      ${p.title.trim() ? `<p class="r-title">${escapeHtml(p.title)}</p>` : ""}
      ${contact ? `<p class="r-contact">${contact}</p>` : ""}
    </header>
    ${section("Profile", p.summary.trim() ? `<p class="r-body">${escapeHtml(p.summary)}</p>` : "")}
    ${section("Skills", chips ? `<div class="r-chips">${chips}</div>` : "")}
    ${section("Experience", entries("experience"))}
    ${section("Projects", entries("projects"))}
    ${section("Education", entries("education"))}
  `;
}

/* ---------- State changes ---------- */

function commit() {
  if (saveState(state)) {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    saveStatus.textContent = `All changes saved at ${time}`;
  } else {
    saveStatus.textContent = "Not saved";
  }
  applySettings();
  renderPreview();
}

function handleFieldChange(event) {
  const el = event.target;
  const { scope, field, list, index, setting } = el.dataset;

  if (scope === "personal") state.personal[field] = el.value;
  else if (scope === "skills") state.skills = el.value;
  else if (scope === "list") state[list][Number(index)][field] = el.value;
  else if (setting) state.settings[setting] = el.value;
  else return;

  commit();
}

function handleAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, list, index } = button.dataset;

  if (action === "add") {
    state[list].push(blankItem(list));
    renderList(list);
    commit();
    document
      .querySelector(`#${list}-list .entry:last-child input, #${list}-list .entry:last-child textarea`)
      ?.focus();
  }

  if (action === "remove" && confirm("Remove this entry?")) {
    state[list].splice(Number(index), 1);
    renderList(list);
    commit();
  }
}

/* ---------- Import, export, reset ---------- */

function exportJson() {
  const slug = (state.personal.name.trim() || "resume")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug || "resume"}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Resume exported as JSON");
}

function importJson(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = normalizeState(JSON.parse(reader.result));
      syncForm();
      renderAllLists();
      commit();
      showToast("Resume imported");
    } catch (err) {
      console.error(err);
      showToast("That file is not a valid resume JSON.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function resetAll() {
  if (!confirm("Clear everything? This cannot be undone.")) return;
  state = emptyState();
  syncForm();
  renderAllLists();
  commit();
  showToast("Resume cleared");
}

/* ---------- Setup ---------- */

function bindEvents() {
  document.addEventListener("input", handleFieldChange);
  document.addEventListener("change", handleFieldChange);
  document.addEventListener("click", handleAction);

  document.getElementById("btn-print").addEventListener("click", () => window.print());
  document.getElementById("btn-export").addEventListener("click", exportJson);
  document.getElementById("btn-import").addEventListener("click", () => importInput.click());
  importInput.addEventListener("change", importJson);
  document.getElementById("btn-reset").addEventListener("click", resetAll);
}

syncForm();
renderAllLists();
bindEvents();
commit();