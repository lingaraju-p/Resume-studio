const sharedHelpers = {
  STORAGE_KEY: "readonly",
  TEMPLATES: "readonly",
  DEFAULT_PERSONAL: "readonly",
  DEFAULT_SETTINGS: "readonly",
  LIST_FIELDS: "readonly",
  blankItem: "readonly",
  emptyState: "readonly",
  normalizeState: "readonly",
  loadState: "readonly",
  saveState: "readonly",
  escapeHtml: "readonly",
  safeUrl: "readonly",
  linkItem: "readonly",
  parseSkills: "readonly",
  hasContent: "readonly",
  renderItem: "readonly",
  showToast: "readonly",
};

export default [
  {
    files: ["static/js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: {
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        console: "readonly",
        confirm: "readonly",
        FileReader: "readonly",
        Blob: "readonly",
        URL: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        ...sharedHelpers,
      },
    },
    rules: {
      "no-unused-vars": "warn",
      "no-undef": "error",
    },
  },
];
