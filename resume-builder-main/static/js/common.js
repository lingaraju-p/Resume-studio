/* common.js: helpers shared by the builder and portfolio pages */

const STORAGE_KEY = "resumeStudio.v1";
const TEMPLATES = ["modern", "classic", "minimal"];

const DEFAULT_PERSONAL = {
  name: "", title: "", email: "", phone: "", location: "",
  website: "", github: "", linkedin: "", summary: "",
};

const DEFAULT_SETTINGS = { template: "modern", accent: "#1f4e79" };

// Fields stored for each repeatable section
const LIST_FIELDS = {
  education: ["school", "degree", "year", "details"],
  experience: ["role", "company", "period", "description"],
  projects: ["name", "link", "tech", "description"],
};

function blankItem(listName) {
  return Object.fromEntries(LIST_FIELDS[listName].map((key) => [key, ""]));
}

function emptyState() {
  return {
    personal: { ...DEFAULT_PERSONAL },
    skills: "",
    education: [],
    experience: [],
    projects: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

// Keep only string values for known keys (protects against bad imports)
function pickStrings(source, defaults) {
  const out = {};
  for (const key of Object.keys(defaults)) {
    out[key] = typeof source?.[key] === "string" ? source[key] : defaults[key];
  }
  return out;
}

function normalizeState(data) {
  const safe = data && typeof data === "object" ? data : {};
  const result = {
    personal: pickStrings(safe.personal, DEFAULT_PERSONAL),
    skills: typeof safe.skills === "string" ? safe.skills : "",
    settings: pickStrings(safe.settings, DEFAULT_SETTINGS),
  };

  if (!TEMPLATES.includes(result.settings.template)) {
    result.settings.template = DEFAULT_SETTINGS.template;
  }
  if (!/^#[0-9a-f]{6}$/i.test(result.settings.accent)) {
    result.settings.accent = DEFAULT_SETTINGS.accent;
  }

  for (const listName of Object.keys(LIST_FIELDS)) {
    const items = Array.isArray(safe[listName]) ? safe[listName] : [];
    result[listName] = items
      .filter((item) => item && typeof item === "object")
      .map((item) => pickStrings(item, blankItem(listName)));
  }
  return result;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : emptyState();
  } catch (err) {
    console.warn("Saved data could not be read. Starting with an empty resume.", err);
    return emptyState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.error(err);
    showToast("Could not save changes. Browser storage may be full.");
    return false;
  }
}

// Escape user text before putting it into HTML (prevents XSS)
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

// Only allow http and https links
function safeUrl(value) {
  const text = String(value ?? "").trim();
  if (!text) return "";
  const candidate = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function linkItem(url, label) {
  const href = safeUrl(url);
  if (!href) return "";
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

function parseSkills(text) {
  return String(text ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

function hasContent(item) {
  return Object.values(item).some((v) => String(v ?? "").trim() !== "");
}

// Renders one resume entry (used by the live preview)
function renderItem(item, map) {
  const title = escapeHtml(item[map.title]);
  const link = map.link ? safeUrl(item[map.link]) : "";
  return `
    <div class="r-item">
      <div class="r-item-head">
        <strong>${link
          ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${title}</a>`
          : title}</strong>
        ${map.date && item[map.date] ? `<span class="r-date">${escapeHtml(item[map.date])}</span>` : ""}
      </div>
      ${map.sub && item[map.sub] ? `<div class="r-sub">${escapeHtml(item[map.sub])}</div>` : ""}
      ${map.body && item[map.body] ? `<p class="r-body">${escapeHtml(item[map.body])}</p>` : ""}
    </div>`;
}

function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}