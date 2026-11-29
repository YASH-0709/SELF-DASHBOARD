
// ==========================================
// MY DASHBOARD - MAIN JAVASCRIPT
// ==========================================

// DEFAULT WEBSITE SHORTCUTS

const DEFAULT_LINKS = [

    // MAIN ACCESS
    {id:"g1",name:"Google",url:"https://www.google.com",category:"Main Access",icon:"🔎"},
    {id:"g2",name:"Gmail",url:"https://mail.google.com",category:"Main Access",icon:"✉️"},
    {id:"g3",name:"Google Drive",url:"https://drive.google.com",category:"Main Access",icon:"📁"},
    {id:"g4",name:"Google Calendar",url:"https://calendar.google.com",category:"Main Access",icon:"📅"},

    // SOCIAL
    {id:"s1",name:"YouTube",url:"https://www.youtube.com",category:"Social",icon:"▶️"},
    {id:"s2",name:"WhatsApp",url:"https://web.whatsapp.com",category:"Social",icon:"💬"},
    {id:"s3",name:"Instagram",url:"https://www.instagram.com",category:"Social",icon:"📸"},
    {id:"s4",name:"Reddit",url:"https://www.reddit.com",category:"Social",icon:"👽"},

    // DEVELOPMENT
    {id:"d1",name:"GitHub",url:"https://github.com",category:"Development",icon:"💻"},
    {id:"d2",name:"LeetCode",url:"https://leetcode.com",category:"Development",icon:"🧩"},
    {id:"d3",name:"HackerRank",url:"https://www.hackerrank.com",category:"Development",icon:"⌨️"},
    {id:"d4",name:"CodeChef",url:"https://www.codechef.com",category:"Development",icon:"👨‍🍳"},

    // AI TOOLS
    {id:"a1",name:"ChatGPT",url:"https://chatgpt.com",category:"AI Tools",icon:"🤖"},
    {id:"a2",name:"Google Gemini",url:"https://gemini.google.com",category:"AI Tools",icon:"✨"},
    {id:"a3",name:"Perplexity",url:"https://www.perplexity.ai",category:"AI Tools",icon:"🔍"},

    // EDUCATION
    {id:"e1",name:"Coursera",url:"https://www.coursera.org",category:"Education",icon:"🎓"},
    {id:"e2",name:"NPTEL",url:"https://nptel.ac.in",category:"Education",icon:"📚"},

    // ENTERTAINMENT
    {id:"m1",name:"Spotify",url:"https://open.spotify.com",category:"Entertainment",icon:"🎧"},

    // PROJECTS
    {id:"p1",name:"MediQ",url:"https://example.com",category:"Projects",icon:"🩺"},
    {id:"p2",name:"CipherFlow",url:"https://example.com",category:"Projects",icon:"🔐"},
    {id:"p3",name:"AnnaKshetra",url:"https://example.com",category:"Projects",icon:"🍲"}

];


// STORAGE SETTINGS

const STORAGE_KEY = "my-dashboard-links-v1";
const THEME_KEY = "my-dashboard-theme-v1";


// APPLICATION VARIABLES

let links = loadLinks();

let activeCategory = "All";
let searchTerm = "";

const $ = (id) => document.getElementById(id);

const grid = $("linkGrid");
const dialog = $("linkDialog");
const form = $("linkForm");


// LOAD SAVED LINKS

function loadLinks() {

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        return saved ? JSON.parse(saved) : DEFAULT_LINKS;

    } catch {

        return DEFAULT_LINKS;

    }

}


// SAVE LINKS

function saveLinks() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(links)
    );

}


// VALIDATE WEBSITE URL

function safeUrl(value) {

    try {

        const url = new URL(value);

        if (
            url.protocol === "http:" ||
            url.protocol === "https:"
        ) {

            return url.href;

        }

        return null;

    } catch {

        return null;

    }

}


// GET WEBSITE DOMAIN

function hostname(value) {

    try {

        return new URL(value).hostname.replace(/^www\./, "");

    } catch {

        return value;

    }

}


// LIVE CLOCK AND DATE

function updateClock() {

    const now = new Date();

    $("clock").textContent =
        now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

    $("date").textContent =
        now.toLocaleDateString([], {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });


    const hour = now.getHours();

    if (hour < 12) {

        $("greeting").textContent = "Good morning.";

    } else if (hour < 17) {

        $("greeting").textContent = "Good afternoon.";

    } else {

        $("greeting").textContent = "Good evening.";

    }

}


// DARK AND LIGHT THEMES

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    localStorage.setItem(THEME_KEY, theme);

    $("themeToggle").textContent =
        theme === "dark" ? "☀" : "☾";

    $("themeToggle").title =
        theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme";

}


// CATEGORY FILTERS

const CATEGORIES = [

    "All",
    "Main Access",
    "Social",
    "Development",
    "AI Tools",
    "Education",
    "Projects",
    "Entertainment",
    "Miscellaneous"

];


function renderTabs() {

    $("categoryTabs").innerHTML =
        CATEGORIES.map(category => `

            <button
                class="category-tab ${
                    activeCategory === category ? "active" : ""
                }"
                data-category="${category}">

                ${category}

            </button>

        `).join("");


    $("categoryTabs")
        .querySelectorAll("button")
        .forEach(button => {

            button.addEventListener("click", () => {

                activeCategory = button.dataset.category;

                renderTabs();

                renderLinks();

            });

        });

}


// SECURE HTML TEXT DISPLAY

function escapeHtml(value) {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    }[char]));

}


function escapeAttribute(value) {

    return escapeHtml(value);

}


// DISPLAY WEBSITE SHORTCUTS

function renderLinks() {

    const filtered = links.filter(link => {

        const matchesCategory =
            activeCategory === "All" ||
            link.category === activeCategory;

        const haystack =
            `${link.name} ${link.url} ${link.category}`.toLowerCase();

        return matchesCategory &&
            haystack.includes(searchTerm);

    });


    // UPDATE STATISTICS

    $("linkCount").textContent = links.length;

    $("categoryCount").textContent =
        new Set(links.map(link => link.category)).size;

    $("resultsLabel").textContent =
        `${filtered.length} ${
            filtered.length === 1 ? "shortcut" : "shortcuts"
        }`;


    $("emptyState").hidden = filtered.length !== 0;


    // GENERATE WEBSITE CARDS

    grid.innerHTML = filtered.map(link => `

        <article class="link-card">

            <div class="card-top">

                <span class="link-icon">
                    ${escapeHtml(link.icon || "🌐")}
                </span>

                <div class="card-actions">

                    <button
                        class="mini-action"
                        data-edit="${escapeAttribute(link.id)}"
                        title="Edit shortcut">

                        ✎

                    </button>

                    <button
                        class="mini-action"
                        data-delete="${escapeAttribute(link.id)}"
                        title="Delete shortcut">

                        ×

                    </button>

                </div>

            </div>

            <a class="link-name"
                href="${escapeAttribute(link.url)}"
                target="_blank"
                rel="noopener noreferrer">

                ${escapeHtml(link.name)} ↗

            </a>

            <a class="link-url"
                href="${escapeAttribute(link.url)}"
                target="_blank"
                rel="noopener noreferrer">

                ${escapeHtml(hostname(link.url))}

            </a>

            <span class="card-category">

                ${escapeHtml(link.category)}

            </span>

        </article>

    `).join("");


    // EDIT BUTTON EVENTS

    grid.querySelectorAll("[data-edit]")
        .forEach(button => {

            button.addEventListener("click", () => {

                openEdit(button.dataset.edit);

            });

        });


    // DELETE BUTTON EVENTS

    grid.querySelectorAll("[data-delete]")
        .forEach(button => {

            button.addEventListener("click", () => {

                deleteLink(button.dataset.delete);

            });

        });

}


// OPEN ADD SHORTCUT WINDOW

function openAdd() {

    form.reset();

    $("linkId").value = "";

    $("linkIcon").value = "🌐";

    $("dialogTitle").textContent = "Add a shortcut";

    $("saveLinkButton").textContent = "Save shortcut";

    dialog.showModal();

    $("linkName").focus();

}


// OPEN EDIT SHORTCUT WINDOW

function openEdit(id) {

    const link = links.find(item => item.id === id);

    if (!link) return;


    $("linkId").value = link.id;

    $("linkName").value = link.name;

    $("linkUrl").value = link.url;

    $("linkCategory").value = link.category;

    $("linkIcon").value = link.icon || "🌐";


    $("dialogTitle").textContent = "Edit shortcut";

    $("saveLinkButton").textContent = "Save changes";


    dialog.showModal();

}


// DELETE SHORTCUT

function deleteLink(id) {

    const link = links.find(item => item.id === id);

    if (!link) return;


    if (!confirm(`Delete "${link.name}" from your dashboard?`)) {

        return;

    }


    links = links.filter(item => item.id !== id);

    saveLinks();

    renderTabs();

    renderLinks();

}


// SAVE NEW OR EDITED SHORTCUT

form.addEventListener("submit", event => {

    event.preventDefault();


    const id = $("linkId").value;

    const name = $("linkName").value.trim();

    const url = safeUrl(
        $("linkUrl").value.trim()
    );

    const category = $("linkCategory").value;

    const icon = $("linkIcon").value.trim() || "🌐";


    if (!url) {

        alert(
            "Please enter a valid website address starting with http:// or https://"
        );

        $("linkUrl").focus();

        return;

    }


    const item = {

        id: id || `custom-${Date.now()}`,

        name,

        url,

        category,

        icon

    };


    if (id) {

        links = links.map(link =>
            link.id === id ? item : link
        );

    } else {

        links.unshift(item);

    }


    saveLinks();

    dialog.close();

    renderTabs();

    renderLinks();

});


// BUTTON EVENTS

$("addLinkButton").addEventListener("click", openAdd);


$("closeDialog").addEventListener("click", () => {

    dialog.close();

});


$("cancelDialog").addEventListener("click", () => {

    dialog.close();

});


// THEME TOGGLE

$("themeToggle").addEventListener("click", () => {

    const current =
        document.documentElement.dataset.theme || "dark";

    applyTheme(
        current === "dark" ? "light" : "dark"
    );

});


// SEARCH FUNCTIONALITY

$("searchInput").addEventListener("input", event => {

    searchTerm = event.target.value.trim().toLowerCase();

    renderLinks();

});


// KEYBOARD SHORTCUT: CTRL + K

document.addEventListener("keydown", event => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        $("searchInput").focus();

    }


    if (event.key === "Escape" && dialog.open) {

        dialog.close();

    }

});


// INITIALIZE DASHBOARD

applyTheme(
    localStorage.getItem(THEME_KEY) || "dark"
);

updateClock();

setInterval(updateClock, 1000);

renderTabs();

renderLinks();
// INTERACTIVE WELCOME ATOM

const interactiveAtom = document.getElementById("interactiveAtom");

if (interactiveAtom) {

    interactiveAtom.addEventListener("click", () => {

        interactiveAtom.classList.toggle("active");

        const isActive =
            interactiveAtom.classList.contains("active");

        interactiveAtom.querySelector(".atom-hint").textContent =
            isActive ? "ATOM ACTIVATED ✦" : "CLICK TO ACTIVATE";

        interactiveAtom.querySelectorAll(".atom-ring").forEach(ring => {

            ring.style.animationDuration =
                isActive ? "1.2s" : "5s";

        });

    });

}
