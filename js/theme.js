/*
 * Runs before the page is drawn: marks that scripts run, so the page may hide what it reveals later, puts back the
 * theme chosen last time, so the page never flashes the other one first, and picks the visitor's language
 * (docs/LANGUAGES.md): on an English page, the language chosen in the menu before, else the first of the browser's
 * languages that Crypten has, opens that language's page instead. A page in another language is never left by itself:
 * a link to it was chosen by someone. Both choices stay in this browser alone.
 */
(function () {
    "use strict";

    // languages:start (the codes of Language.java, in its order: written by WebsitePages, docs/LANGUAGES.md)
    const LANGUAGES = ["ar", "bn-BD", "zh-CN", "nl-NL", "en-US", "fi-FI", "fr-FR", "de-DE", "el-GR", "hi-IN", "hu-HU", "id-ID", "it-IT", "ja-JP", "ko-KR", "ar-LB", "nb-NO", "pl-PL", "pt-BR", "pt-PT", "ro-RO", "ru-RU", "es-ES", "sv-SE", "th-TH", "tr-TR", "ur-PK", "vi-VN"];
    // languages:end
    const LANGUAGE_KEY = "crypten-language";

    const root = document.documentElement;
    root.classList.remove("no-js");
    root.classList.add("js");

    function stored(key) {
        try {
            return localStorage.getItem(key);
        } catch (blocked) {
            // No storage (a private window, or blocked): the theme follows the system, the language the browser.
            return null;
        }
    }

    const theme = stored("crypten-theme");
    if (theme === "light" || theme === "dark") {
        root.dataset.theme = theme;
    }

    /** Language.match: the first of the browser's languages Crypten has, by code, else by language; else English. */
    function match(tags) {
        for (const raw of tags) {
            if (!raw) {
                continue;
            }
            const tag = String(raw).trim().replace(/_/g, "-");
            const exact = LANGUAGES.find((code) => code.toLowerCase() === tag.toLowerCase());
            if (exact) {
                return exact;
            }
            const parts = tag.split("-");
            const language = parts[0].toLowerCase();
            const part = parts.slice(1).find((p) => /^[A-Za-z]{2}$/.test(p));
            const region = part ? part.toUpperCase() : "";
            if (language === "pt") {
                return region === "" || region === "BR" ? "pt-BR" : "pt-PT";
            }
            if (language === "ar") {
                return region === "LB" ? "ar-LB" : "ar";
            }
            if (language === "no" || language === "nb" || language === "nn") {
                return "nb-NO";
            }
            const found = LANGUAGES.find((code) => code.split("-")[0] === language);
            if (found) {
                return found;
            }
        }
        return "en-US";
    }

    if (root.lang === "en-US") {
        const chosen = stored(LANGUAGE_KEY);
        const wanted = LANGUAGES.includes(chosen) ? chosen
            : match(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);
        if (wanted !== "en-US") {
            const page = location.pathname.endsWith("privacy.html") ? "privacy.html" : "";
            location.replace(new URL(wanted + "/" + page + location.hash, location.href).href);
        }
    }

    // A language picked in the menu is remembered (and wins from then on); a click elsewhere or Esc closes the menu.
    document.addEventListener("click", (event) => {
        const link = event.target instanceof Element ? event.target.closest("[data-language]") : null;
        if (link) {
            try {
                localStorage.setItem(LANGUAGE_KEY, link.dataset.language);
            } catch (blocked) {
                // Not remembered: the menu still leads there.
            }
        }
        for (const menu of document.querySelectorAll("[data-language-menu][open]")) {
            if (!menu.contains(event.target)) {
                menu.open = false;
            }
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            for (const menu of document.querySelectorAll("[data-language-menu][open]")) {
                menu.open = false;
                menu.querySelector("summary").focus();
            }
        }
    });
}());
