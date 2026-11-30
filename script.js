
/* =========================================
   BLACK AURUM — INTERACTION ENGINE
   ========================================= */

(() => {
  "use strict";

  const BA = {
    version: "2.0",
    storage: "blackAurum_v2"
  };

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  function notify(message) {
    let toast = $("#ba-notification");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "ba-notification";
      toast.setAttribute("role", "status");

      Object.assign(toast.style, {
        position: "fixed",
        bottom: "22px",
        right: "22px",
        zIndex: "99999",
        padding: "14px 20px",
        background: "#171b20",
        color: "#f0d9a3",
        border: "1px solid #80673c",
        borderRadius: "8px",
        opacity: "0",
        transition: ".25s"
      });

      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = "1";

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 2600);
  }

  function loadData() {
    try {
      return JSON.parse(
        localStorage.getItem(BA.storage) || "{}"
      );
    } catch {
      return {};
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(
        BA.storage,
        JSON.stringify(data)
      );
      return true;
    } catch {
      notify("Não foi possível guardar os dados.");
      return false;
    }
  }

  // SEARCH

  function initializeSearch() {
    const inputs = $$(
      'input[type="search"], .search, .search-box'
    );

    inputs.forEach(input => {
      input.addEventListener("input", () => {
        const query = normalize(input.value);

        const scope =
          input.closest("section") ||
          input.parentElement.parentElement ||
          document;

        const cards = $$(
          ".company, .card, .company-card",
          scope
        );

        cards.forEach(card => {
          card.hidden =
            !normalize(card.textContent).includes(query);
        });
      });
    });
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  // WATCHLIST

  function getWatchlist() {
    return loadData().watchlist || [];
  }

  function renderWatchlist() {
    const container = $("#watchlist");

    if (!container) return;

    container.replaceChildren();

    getWatchlist().forEach(symbol => {
      const row = document.createElement("div");
      row.className = "ba-watch-row";

      const name = document.createElement("strong");
      name.textContent = symbol;

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Remover";

      button.addEventListener("click", () => {
        const data = loadData();

        data.watchlist = getWatchlist().filter(
          item => item !== symbol
        );

        saveData(data);
        renderWatchlist();
        notify("Ativo removido.");
      });

      row.append(name, button);
      container.appendChild(row);
    });
  }

  function addToWatchlist(symbol) {
    symbol = String(symbol || "")
      .trim()
      .toUpperCase();

    if (!/^[A-Z0-9.^-]{1,20}$/.test(symbol)) {
      notify("Símbolo inválido.");
      return;
    }

    const data = loadData();
    data.watchlist = data.watchlist || [];

    if (data.watchlist.includes(symbol)) {
      notify("Ativo já adicionado.");
      return;
    }

    if (data.watchlist.length >= 30) {
      notify("Limite de 30 ativos atingido.");
      return;
    }

    data.watchlist.push(symbol);

    if (saveData(data)) {
      renderWatchlist();
      notify("Ativo adicionado.");
    }
  }

  // PORTFOLIO SIMULATOR

  function simulatePortfolio(capital, percentage) {
    capital = Number(capital);
    percentage = Number(percentage);

    if (
      !Number.isFinite(capital) ||
      !Number.isFinite(percentage) ||
      capital < 0 ||
      Math.abs(percentage) > 10000
    ) {
      notify("Valores inválidos.");
      return null;
    }

    return {
      initial: capital,
      change: capital * percentage / 100,
      final: capital * (1 + percentage / 100)
    };
  }

  function initializeSimulator() {
    const button = $("#simulatePortfolio");
    if (!button) return;

    button.addEventListener("click", () => {
      const result = simulatePortfolio(
        $("#portfolioCapital")?.value,
        $("#portfolioChange")?.value
      );

      if (!result) return;

      const output = $("#portfolioResult");
      if (!output) return;

      output.textContent =
        "Capital inicial: " +
        result.initial.toFixed(2) +
        " € | Variação: " +
        result.change.toFixed(2) +
        " € | Total: " +
        result.final.toFixed(2) + " €";
    });
  }

  // NAVIGATION

  function initializeNavigation() {
    $$(".nav a, .sidebar a").forEach(link => {
      link.addEventListener("click", () => {
        $$(".nav a, .sidebar a").forEach(item => {
          item.classList.remove("active");
        });

        link.classList.add("active");
      });
    });
  }

  // MOBILE MENU

  function initializeMobileMenu() {
    const toggle = $("#menuToggle");
    const sidebar = $(".sidebar");

    if (!toggle || !sidebar) return;

    toggle.addEventListener("click", () => {
      sidebar.classList.toggle("mobile-open");

      toggle.setAttribute(
        "aria-expanded",
        sidebar.classList.contains("mobile-open")
      );
    });
  }

  // THEME-SAFE BUTTON FEEDBACK

  function initializeButtons() {
    $$("[data-notice]").forEach(button => {
      button.addEventListener("click", () => {
        notify(button.dataset.notice);
      });
    });
  }

  // KEYBOARD SUPPORT

  function initializeKeyboard() {
    document.addEventListener("keydown", event => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        const search = $(
          'input[type="search"], .search'
        );

        if (search) {
          event.preventDefault();
          search.focus();
        }
      }

      if (event.key === "Escape") {
        $(".sidebar.mobile-open")?.classList.remove(
          "mobile-open"
        );
      }
    });
  }

  // MARKET DATA STATUS

  function initializeMarketStatus() {
    const status = $("#marketStatus");

    if (!status) return;

    status.textContent =
      "Dados de mercado dependem de uma fonte externa.";

    status.setAttribute("title",
      "Não existem cotações reais sem integração com uma API."
    );
  }

  // INITIALIZATION

  function initialize() {
    initializeSearch();
    initializeNavigation();
    initializeMobileMenu();
    initializeSimulator();
    initializeButtons();
    initializeKeyboard();
    initializeMarketStatus();
    renderWatchlist();

    console.info(
      "BLACK AURUM v" + BA.version + " initialized."
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize
    );
  } else {
    initialize();
  }

  // Public interface

  window.BlackAurum = {
    notify,
    addToWatchlist,
    renderWatchlist,
    simulatePortfolio,
    version: BA.version
  };

})();
