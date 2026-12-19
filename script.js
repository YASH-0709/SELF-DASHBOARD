
"use strict";

/* =========================================
   MY DASHBOARD
   Universal Multiple Accounts + Auto Favicons
========================================= */

const STORAGE_KEY = "my-dashboard-links-v2";
const OLD_STORAGE_KEY = "my-dashboard-links-v1";
const THEME_KEY = "my-dashboard-theme-v1";

const BASE_CATEGORIES = [
  "Main Access",
  "Social",
  "Development",
  "AI Tools",
  "Education",
  "Projects",
  "Entertainment",
  "Productivity & Notes",
  "Cloud Storage",
  "Communication",
  "Design & Creativity",
  "Finance & Banking",
  "Shopping",
  "News & Reading",
  "Career & Jobs",
  "Electronics & Hardware",
  "Government & Services",
  "Health & Fitness",
  "Travel & Maps",
  "Miscellaneous"
];
const CATEGORY_STORAGE_KEY = "my-dashboard-custom-categories-v1";

function loadCustomCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(CATEGORY_STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter(name => typeof name === "string" && name.trim())
      : [];
  } catch {
    return [];
  }
}

let customCategories = loadCustomCategories();
let CATEGORIES = ["All", ...BASE_CATEGORIES, ...customCategories.filter(name => !BASE_CATEGORIES.includes(name))];

function saveCustomCategories() {
  localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(customCategories));
}

function addCustomCategory() {
  const rawName = prompt("Enter a name for your new category:");
  if (rawName === null) return;

  const name = rawName.trim().replace(/\\s+/g, " ");
  if (!name) {
    alert("Category name cannot be empty.");
    return;
  }
  if (name.toLowerCase() === "all" || CATEGORIES.some(item => item.toLowerCase() === name.toLowerCase())) {
    alert("That category already exists.");
    return;
  }
  if (name.length > 32) {
    alert("Please keep category names to 32 characters or fewer.");
    return;
  }

  customCategories.push(name);
  CATEGORIES = ["All", ...BASE_CATEGORIES, ...customCategories];
  saveCustomCategories();
  activeCategory = name;
  renderAll();
  refreshCategorySelect(name);
}

function refreshCategorySelect(selected = "") {
  const select = document.getElementById("shortcutCategory");
  if (!select) return;
  const current = selected || select.value;
  select.innerHTML = CATEGORIES.filter(category => category !== "All")
    .map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`)
    .join("");
  if (CATEGORIES.includes(current)) select.value = current;
}

const DEFAULT_LINKS = [
  { name: "Google", icon: "🔎", category: "Main Access", accounts: [{ label: "Google", url: "https://www.google.com" }] },
  { name: "Gmail", icon: "✉️", category: "Main Access", accounts: [{ label: "Personal", url: "https://mail.google.com" }] },
  { name: "Google Drive", icon: "📁", category: "Main Access", accounts: [{ label: "Personal", url: "https://drive.google.com" }] },
  { name: "Google Calendar", icon: "📅", category: "Main Access", accounts: [{ label: "Personal", url: "https://calendar.google.com" }] },
  { name: "YouTube", icon: "▶️", category: "Entertainment", accounts: [{ label: "Personal", url: "https://www.youtube.com" }] },
  { name: "WhatsApp", icon: "💬", category: "Social", accounts: [{ label: "Personal", url: "https://web.whatsapp.com" }] },
  { name: "Instagram", icon: "📸", category: "Social", accounts: [{ label: "Personal", url: "https://www.instagram.com" }] },
  { name: "Reddit", icon: "🟠", category: "Social", accounts: [{ label: "Personal", url: "https://www.reddit.com" }] },
  { name: "LinkedIn", icon: "💼", category: "Social", accounts: [{ label: "Personal", url: "https://www.linkedin.com" }] },
  { name: "GitHub", icon: "🐙", category: "Development", accounts: [{ label: "Personal", url: "https://github.com" }] },
  { name: "HackerRank", icon: "👨‍💻", category: "Development", accounts: [{ label: "Personal", url: "https://www.hackerrank.com" }] },
  { name: "CodeChef", icon: "🍳", category: "Development", accounts: [{ label: "Personal", url: "https://www.codechef.com" }] },
  { name: "ChatGPT", icon: "🤖", category: "AI Tools", accounts: [{ label: "Personal", url: "https://chatgpt.com" }] },
  { name: "Gemini", icon: "✨", category: "AI Tools", accounts: [{ label: "Personal", url: "https://gemini.google.com" }] },
  { name: "Perplexity", icon: "🔍", category: "AI Tools", accounts: [{ label: "Personal", url: "https://www.perplexity.ai" }] },
  { name: "Claude", icon: "🧠", category: "AI Tools", accounts: [{ label: "Personal", url: "https://claude.ai" }] },
  { name: "Spotify", icon: "🎵", category: "Entertainment", accounts: [{ label: "Personal", url: "https://open.spotify.com" }] },
];

let links = loadLinks();
let activeCategory = "All";
let searchTerm = "";
let editingId = null;

/* =========================================
   GENERAL HELPERS
========================================= */

function makeId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return "link-" + Date.now() + "-" +
    Math.random().toString(16).slice(2);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function normalizeUrl(value) {
  let url = String(value || "").trim();

  if (!url) {
    throw new Error("Please enter a URL.");
  }

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  let parsed;

  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid URL: " + value);
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS links are allowed.");
  }

  return parsed.href;
}

function normalizeAccount(account, index = 0) {
  return {
    label: String(account.label || `Account ${index + 1}`).trim(),
    url: normalizeUrl(account.url)
  };
}

function normalizeLink(link) {
  let accounts;

  if (Array.isArray(link.accounts)) {
    accounts = link.accounts;
  } else if (link.url) {
    accounts = [{ label: "Default", url: link.url }];
  } else {
    accounts = [];
  }

  return {
    id: link.id || makeId(),
    name: String(link.name || "Untitled").trim(),
    icon: String(link.icon || "🌐").trim(),
    category: CATEGORIES.includes(link.category)
      ? link.category
      : "Miscellaneous",
    accounts: accounts
      .filter(account => account && account.url)
      .map(normalizeAccount)
  };
}

/* =========================================
   LOAD AND SAVE
========================================= */

function loadLinks() {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);

    // Migrate previous dashboard version automatically.
    if (!saved) {
      saved = localStorage.getItem(OLD_STORAGE_KEY);
    }

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        const migrated = parsed
          .map(link => {
            try {
              return normalizeLink(link);
            } catch (error) {
              console.warn("Skipped invalid saved shortcut:", error);
              return null;
            }
          })
          .filter(link => link && link.accounts.length > 0);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch (error) {
    console.error("Could not load saved shortcuts:", error);
  }

  return DEFAULT_LINKS.map(link => normalizeLink(link));
}

function saveLinks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
  } catch (error) {
    console.error("Could not save shortcuts:", error);
    alert("Could not save your shortcuts. Check your browser storage.");
  }
}

function saveAndRender() {
  saveLinks();
  renderAll();
}

/* =========================================
   AUTOMATIC WEBSITE FAVICON
========================================= */

// Uses the first account's domain for the shortcut logo.
// Google favicon service provides the image.
// The fallback emoji is used if the image cannot load.

function getFaviconUrl(link) {
  try {
    const firstUrl = link.accounts[0]?.url;

    if (!firstUrl) return "";

    const domain = new URL(firstUrl).hostname;

    return "https://www.google.com/s2/favicons?domain=" +
      encodeURIComponent(domain) + "&sz=128";
  } catch {
    return "";
  }
}

function showFaviconFallback(img) {
  if (!img || img.dataset.fallbackShown === "true") return;

  img.dataset.fallbackShown = "true";

  const fallback = document.createElement("span");
  fallback.className = "favicon-fallback";
  fallback.textContent = img.dataset.fallback || "🌐";

  img.replaceWith(fallback);
}

/* =========================================
   CLOCK AND GREETING
========================================= */

function updateClock() {
  const now = new Date();

  document.getElementById("clock").textContent =
    now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

  document.getElementById("date").textContent =
    now.toLocaleDateString([], {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  const hour = now.getHours();

  let greeting = "Good evening";

  if (hour < 12) {
    greeting = "Good morning";
  } else if (hour < 17) {
    greeting = "Good afternoon";
  }

  document.getElementById("greeting").textContent = greeting + "!";
}

/* =========================================
   THEME
========================================= */

function initTheme() {
  const theme = localStorage.getItem(THEME_KEY) || "light";

  document.body.classList.toggle("dark", theme === "dark");
  updateThemeButton();
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");

  localStorage.setItem(
    THEME_KEY,
    isDark ? "dark" : "light"
  );

  updateThemeButton();
}

function updateThemeButton() {
  document.getElementById("themeToggle").textContent =
    document.body.classList.contains("dark") ? "🌙" : "☀️";
}

/* =========================================
   CATEGORY TABS
========================================= */

function renderTabs() {
  const container = document.getElementById("categoryTabs");

  container.innerHTML = CATEGORIES.map(category => `
    <button
      class="tab ${activeCategory === category ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("") + `
    <button type="button" class="tab add-category-tab" id="addCategoryButton" aria-label="Add a category" title="Add your own category">＋</button>
  `;

  container.querySelectorAll(".tab[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;

      renderTabs();
      renderLinks();
    });
  });

  document.getElementById("addCategoryButton").addEventListener("click", addCustomCategory);
}

/* =========================================
   SEARCH AND FILTER
========================================= */

function getFilteredLinks() {
  return links.filter(link => {
    const categoryMatch =
      activeCategory === "All" ||
      link.category === activeCategory;

    const query = searchTerm.toLowerCase();

    const searchMatch =
      !query ||
      link.name.toLowerCase().includes(query) ||
      link.category.toLowerCase().includes(query) ||
      link.accounts.some(account =>
        account.label.toLowerCase().includes(query) ||
        account.url.toLowerCase().includes(query)
      );

    return categoryMatch && searchMatch;
  });
}

/* =========================================
   RENDER SHORTCUTS
========================================= */

function renderLinks() {
  const grid = document.getElementById("shortcutGrid");
  const empty = document.getElementById("emptyState");

  const filtered = getFilteredLinks();

  grid.innerHTML = filtered.map(link => {
    const favicon = getFaviconUrl(link);

    return `
      <article
        class="shortcut-card"
        data-id="${escapeHTML(link.id)}"
        tabindex="0"
        role="button"
        aria-label="Open ${escapeHTML(link.name)}">

        <div class="shortcut-top">
          <div class="shortcut-icon">
            <img
              class="website-favicon"
              src="${escapeHTML(favicon)}"
              alt="${escapeHTML(link.name)}"
              data-fallback="${escapeHTML(link.icon || "🌐")}"
              loading="lazy">
          </div>

          <div class="card-actions">
            <button
              type="button"
              data-action="edit"
              title="Edit shortcut"
              aria-label="Edit shortcut">✎</button>

            <button
              type="button"
              data-action="delete"
              title="Delete shortcut"
              aria-label="Delete shortcut">🗑</button>
          </div>
        </div>

        <h3>${escapeHTML(link.name)}</h3>

        <div class="shortcut-bottom">
          <span>${escapeHTML(link.category)}</span>
          <span class="account-count">
            ${link.accounts.length}
            account${link.accounts.length === 1 ? "" : "s"}
          </span>
        </div>
      </article>
    `;
  }).join("");

  // Handle favicon failures.
  grid.querySelectorAll(".website-favicon").forEach(img => {
    img.addEventListener("error", () => {
      showFaviconFallback(img);
    }, { once: true });

    if (!img.getAttribute("src")) {
      showFaviconFallback(img);
    }
  });

  empty.hidden = filtered.length !== 0;

  grid.querySelectorAll(".shortcut-card").forEach(card => {
    card.addEventListener("click", event => {
      const actionButton = event.target.closest("[data-action]");

      if (actionButton) {
        event.stopPropagation();

        const id = card.dataset.id;

        if (actionButton.dataset.action === "edit") {
          editShortcut(id);
        } else if (actionButton.dataset.action === "delete") {
          deleteShortcut(id);
        }

        return;
      }

      openShortcut(card.dataset.id);
    });

    card.addEventListener("keydown", event => {
      if (
        (event.key === "Enter" || event.key === " ") &&
        event.target === card
      ) {
        event.preventDefault();
        openShortcut(card.dataset.id);
      }
    });
  });
}

/* =========================================
   STATISTICS
========================================= */

function renderStats() {
  document.getElementById("shortcutCount").textContent = links.length;

  document.getElementById("accountCount").textContent =
    links.reduce((total, link) => total + link.accounts.length, 0);

  document.getElementById("categoryCount").textContent =
    new Set(links.map(link => link.category)).size;
}

function renderAll() {
  refreshCategorySelect();
  renderTabs();
  renderLinks();
  renderStats();
}

/* =========================================
   MODAL CONTROLS
========================================= */

function openModal(id) {
  document.getElementById(id).classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    closeModal(button.dataset.close);
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.remove("open");
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.open").forEach(modal => {
      modal.classList.remove("open");
    });
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "k"
  ) {
    event.preventDefault();
    document.getElementById("searchInput").focus();
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    event.shiftKey &&
    event.key.toLowerCase() === "l"
  ) {
    event.preventDefault();
    openModal("bulkModal");
  }
});

/* =========================================
   ACCOUNT ROWS
========================================= */

function addAccountRow(label = "", url = "") {
  const container = document.getElementById("accountRows");

  const row = document.createElement("div");
  row.className = "account-row";

  row.innerHTML = `
    <div class="account-row-grid">
      <input
        class="account-label"
        placeholder="Account name"
        maxlength="60"
        value="${escapeHTML(label)}"
        required>

      <input
        class="account-url"
        placeholder="https://example.com"
        type="text"
        value="${escapeHTML(url)}"
        required>

      <button
        type="button"
        class="remove-account"
        title="Remove account"
        aria-label="Remove account">✕</button>
    </div>
  `;

  row.querySelector(".remove-account").addEventListener("click", () => {
    if (container.children.length > 1) {
      row.remove();
    } else {
      row.querySelector(".account-label").value = "";
      row.querySelector(".account-url").value = "";
    }
  });

  container.appendChild(row);
}

function readAccountRows() {
  const rows = [...document.querySelectorAll(".account-row")];

  return rows.map((row, index) => ({
    label: row.querySelector(".account-label").value.trim() ||
      `Account ${index + 1}`,
    url: normalizeUrl(row.querySelector(".account-url").value)
  }));
}

/* =========================================
   ADD SHORTCUT
========================================= */

function resetShortcutForm() {
  editingId = null;

  document.getElementById("shortcutForm").reset();
  document.getElementById("shortcutId").value = "";
  document.getElementById("shortcutIcon").value = "🌐";
  document.getElementById("modalTitle").textContent = "Add Shortcut";
  document.getElementById("accountRows").innerHTML = "";

  addAccountRow("Personal", "");
}

function openAddShortcut() {
  resetShortcutForm();
  openModal("shortcutModal");
  document.getElementById("shortcutName").focus();
}

document.getElementById("addOpen").addEventListener("click", openAddShortcut);

document.getElementById("addAccountRow").addEventListener("click", () => {
  addAccountRow();
});

document.getElementById("shortcutForm").addEventListener("submit", event => {
  event.preventDefault();

  try {
    const name = document.getElementById("shortcutName").value.trim();
    const icon = document.getElementById("shortcutIcon").value.trim() || "🌐";
    const category = document.getElementById("shortcutCategory").value;
    const accounts = readAccountRows();

    if (!name) {
      alert("Please enter a shortcut name.");
      return;
    }

    if (!accounts.length) {
      alert("Please add at least one account URL.");
      return;
    }

    if (editingId) {
      const index = links.findIndex(link => link.id === editingId);

      if (index !== -1) {
        links[index] = {
          ...links[index],
          name,
          icon,
          category,
          accounts
        };
      }
    } else {
      links.push({
        id: makeId(),
        name,
        icon,
        category,
        accounts
      });
    }

    saveAndRender();
    closeModal("shortcutModal");
  } catch (error) {
    alert(error.message);
  }
});

/* =========================================
   EDIT SHORTCUT
========================================= */

function editShortcut(id) {
  const link = links.find(item => item.id === id);

  if (!link) return;

  editingId = id;

  document.getElementById("shortcutId").value = id;
  document.getElementById("shortcutName").value = link.name;
  document.getElementById("shortcutIcon").value = link.icon;
  document.getElementById("shortcutCategory").value = link.category;
  document.getElementById("modalTitle").textContent = "Edit Shortcut";

  const container = document.getElementById("accountRows");
  container.innerHTML = "";

  link.accounts.forEach(account => {
    addAccountRow(account.label, account.url);
  });

  if (!link.accounts.length) {
    addAccountRow();
  }

  openModal("shortcutModal");
}

/* =========================================
   DELETE SHORTCUT
========================================= */

function deleteShortcut(id) {
  const link = links.find(item => item.id === id);

  if (!link) return;

  if (!confirm(`Delete "${link.name}" and all its account links?`)) {
    return;
  }

  links = links.filter(item => item.id !== id);
  saveAndRender();
}

/* =========================================
   OPEN SHORTCUT
========================================= */

function openShortcut(id) {
  const link = links.find(item => item.id === id);

  if (!link || !link.accounts.length) return;

  if (link.accounts.length === 1) {
    window.open(
      link.accounts[0].url,
      "_blank",
      "noopener,noreferrer"
    );
    return;
  }

  showAccountSelector(link);
}

/* =========================================
   ACCOUNT SELECTOR
========================================= */

function showAccountSelector(link) {
  document.getElementById("accountModalTitle").textContent =
    link.name + " — Choose an account";

  const container = document.getElementById("accountChoices");

  container.innerHTML = link.accounts.map((account, index) => `
    <button
      type="button"
      class="account-choice"
      data-account-index="${index}">

      <span>
        <strong>${escapeHTML(account.label)}</strong>
        <small>${escapeHTML(account.url)}</small>
      </span>

      <span>↗</span>
    </button>
  `).join("");

  container.querySelectorAll(".account-choice").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.accountIndex);
      const account = link.accounts[index];

      if (account) {
        window.open(
          account.url,
          "_blank",
          "noopener,noreferrer"
        );

        closeModal("accountModal");
      }
    });
  });

  openModal("accountModal");
}

/* =========================================
   BULK IMPORT HELPERS
========================================= */

document.getElementById("bulkOpen").addEventListener("click", () => {
  document.getElementById("bulkResult").textContent = "";
  openModal("bulkModal");
});

function guessCategory(name, url) {
  const text = (name + " " + url).toLowerCase();

  if (/notion|todoist|evernote|trello|asana|clickup/.test(text)) return "Productivity & Notes";
  if (/dropbox|onedrive|icloud|drive\\.google/.test(text)) return "Cloud Storage";
  if (/discord|slack|teams\\.microsoft|zoom|telegram/.test(text)) return "Communication";
  if (/canva|figma|picsart|adobe|behance|dribbble/.test(text)) return "Design & Creativity";
  if (/paytm|phonepe|gpay|zerodha|groww|cred/.test(text)) return "Finance & Banking";
  if (/amazon|flipkart|myntra|meesho|ajio/.test(text)) return "Shopping";
  if (/medium\\.com|thehindu|indianexpress|timesofindia|bbc\\.com/.test(text)) return "News & Reading";
  if (/internshala|naukri|indeed|glassdoor|wellfound/.test(text)) return "Career & Jobs";
  if (/arduino|raspberrypi|robocraze|robu\\.in/.test(text)) return "Electronics & Hardware";
  if (/digilocker|uidai|passportindia|india\\.gov|mygov/.test(text)) return "Government & Services";
  if (/practo|cult\\.fit|fitbit/.test(text)) return "Health & Fitness";
  if (/maps\\.google|irctc|makemytrip|booking\\.com/.test(text)) return "Travel & Maps";

  if (/github|gitlab|leetcode|hackerrank|codechef|stackoverflow/.test(text)) {
    return "Development";
  }

  if (/chatgpt|openai|gemini|claude|perplexity|copilot/.test(text)) {
    return "AI Tools";
  }

  if (/instagram|facebook|linkedin|reddit|whatsapp|discord|telegram/.test(text)) {
    return "Social";
  }

  if (/coursera|nptel|udemy|edx|khanacademy/.test(text)) {
    return "Education";
  }

  if (/youtube|spotify|netflix|twitch/.test(text)) {
    return "Entertainment";
  }

  if (/gmail|google|drive|calendar|outlook/.test(text)) {
    return "Main Access";
  }

  return "Miscellaneous";
}

function guessIcon(category) {
  const icons = {
    "Main Access": "🌐",
    "Social": "💬",
    "Development": "💻",
    "AI Tools": "🤖",
    "Education": "🎓",
    "Projects": "🚀",
    "Entertainment": "🎬",
    "Productivity & Notes": "📝",
    "Cloud Storage": "☁️",
    "Communication": "📡",
    "Design & Creativity": "🎨",
    "Finance & Banking": "💳",
    "Shopping": "🛍️",
    "News & Reading": "📰",
    "Career & Jobs": "💼",
    "Electronics & Hardware": "🔌",
    "Government & Services": "🏛️",
    "Health & Fitness": "❤️",
    "Travel & Maps": "🧭",
    "Miscellaneous": "🔗"
  };

  return icons[category] || "🌐";
}

function findExistingShortcut(name) {
  return links.find(link =>
    link.name.toLowerCase() === name.toLowerCase()
  );
}

/* =========================================
   BULK IMPORT
========================================= */

function importBulkLinks() {
  const input = document.getElementById("bulkInput").value;

  const lines = input
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  let addedAccounts = 0;
  let newShortcuts = 0;
  let skipped = 0;
  let invalid = 0;

  for (const line of lines) {
    const parts = line.split("|").map(part => part.trim());

    if (parts.length < 2) {
      invalid++;
      continue;
    }

    const name = parts[0];
    const rawUrl = parts[1];

    if (!name || !rawUrl) {
      invalid++;
      continue;
    }

    try {
      const url = normalizeUrl(rawUrl);

      const category = CATEGORIES.includes(parts[2])
        ? parts[2]
        : guessCategory(name, url);

      const customIcon = parts[3];
      const label = parts[4] || null;

      let existing = findExistingShortcut(name);

      if (!existing) {
        existing = {
          id: makeId(),
          name,
          icon: customIcon || guessIcon(category),
          category,
          accounts: []
        };

        links.push(existing);
        newShortcuts++;
      } else if (customIcon) {
        existing.icon = customIcon;
      }

      const duplicate = existing.accounts.some(account => {
        try {
          const oldUrl = new URL(account.url);
          const newUrl = new URL(url);

          return oldUrl.href.replace(/\/+$/, "").toLowerCase() ===
            newUrl.href.replace(/\/+$/, "").toLowerCase();
        } catch {
          return false;
        }
      });

      if (duplicate) {
        skipped++;
        continue;
      }

      existing.accounts.push({
        label: label || `Account ${existing.accounts.length + 1}`,
        url
      });

      addedAccounts++;

    } catch (error) {
      invalid++;
    }
  }

  if (addedAccounts > 0) {
    saveAndRender();
  }

  document.getElementById("bulkResult").textContent =
    `Imported ${addedAccounts} account link(s), created ${newShortcuts} shortcut(s), skipped ${skipped} duplicate(s), and found ${invalid} invalid line(s).`;

  if (addedAccounts > 0) {
    document.getElementById("bulkInput").value = "";
  }
}

document.getElementById("bulkImport").addEventListener("click", importBulkLinks);

/* =========================================
   SEARCH
========================================= */

document.getElementById("searchInput").addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderLinks();
});

/* =========================================
   ATOM ANIMATION
========================================= */

function toggleAtomAnimation() {
  document.getElementById("atom").classList.toggle("fast");
}

document.getElementById("atom").addEventListener("click", toggleAtomAnimation);

document.getElementById("atom").addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleAtomAnimation();
  }
});

/* =========================================
   INITIALIZE DASHBOARD
========================================= */

document.getElementById("themeToggle").addEventListener("click", toggleTheme);

initTheme();
updateClock();
setInterval(updateClock, 1000);
renderAll();
