(() => {
  const TOKEN_KEY = "token";
  const API_BASE = "https://www.fulek.com/data/api/supit";

  // Get DOM elements
  const npApp = document.getElementById("npApp");
  const npSearch = document.getElementById("npSearch");
  const npSuggestions = document.getElementById("npSuggestions");
  const npTableBody = document.getElementById("npTableBody");
  const npTotalEcts = document.getElementById("npTotalEcts");
  const npTotalSati = document.getElementById("npTotalSati");
  const npTotalPredavanja = document.getElementById("npTotalPredavanja");
  const npTotalVjezbe = document.getElementById("npTotalVjezbe");
  const npTotalTip = document.getElementById("npTotalTip");

  // State
  let allKolegiji = [];
  let selectedKolegiji = [];

  // Utility functions
  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  function show(el) {
    if (el) el.hidden = false;
  }

  function hide(el) {
    if (el) el.hidden = true;
  }

  // Normalize API response to handle different field name formats
  function normalizeKolegij(item) {
    if (!item || typeof item !== "object") return null;

    return {
      id: Number(item.id ?? item.Id ?? item.ID),
      kolegij: String(item.kolegij ?? item.Kolegij ?? "").trim(),
      ects: Number(item.ects ?? item.ECTS ?? 0) || 0,
      sati: Number(item.sati ?? item.Sati ?? 0) || 0,
      predavanja: Number(item.predavanja ?? item.Predavanja ?? 0) || 0,
      vjezbe: Number(item.vjezbe ?? item.Vjezbe ?? 0) || 0,
      tip: String(item.tip ?? item.Tip ?? "").trim()
    };
  }

  // Fetch all kolegiji from API
  async function fetchKolegiji() {
    try {
      const response = await fetch(`${API_BASE}/curriculum-list/hr`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          "Content-Type": "application/json"
        }
      });

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem(TOKEN_KEY);
        hide(npApp);
        window.location.href = "prijava.html";
        return;
      }

      const result = await response.json();
      const data = Array.isArray(result.data) ? result.data : [];
      
      allKolegiji = data
        .map(normalizeKolegij)
        .filter(k => k && k.kolegij);

      if (allKolegiji.length === 0) {
        console.warn("curriculum-list raw:", result);
      }
    } catch (error) {
      console.error("Error fetching kolegiji:", error);
    }
  }

  // Render autocomplete suggestions
  function renderSuggestions(matches) {
    if (!npSuggestions) return;

    if (!matches || matches.length === 0) {
      hide(npSuggestions);
      npSuggestions.innerHTML = "";
      return;
    }

    npSuggestions.innerHTML = matches
      .map(k => {
        const safe = k.kolegij.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<div class="nastavni-plan-suggestion-item" data-id="${k.id}">${safe}</div>`;
      })
      .join("");

    show(npSuggestions);
  }

  // Add kolegij to selection
  function addKolegij(kolegij) {
    // Check if already added
    if (selectedKolegiji.some(k => k.id === kolegij.id)) {
      return;
    }

    selectedKolegiji.push(kolegij);
    renderTable();
    updateTotals();
  }

  // Remove kolegij from selection
  function removeKolegij(id) {
    selectedKolegiji = selectedKolegiji.filter(k => k.id !== id);
    renderTable();
    updateTotals();
  }

  // Render the table with selected kolegiji
  function renderTable() {
    if (!npTableBody) return;

    if (selectedKolegiji.length === 0) {
      npTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="nastavni-plan-empty-state">
            <p>Nema odabranih kolegija. Koristite pretragu za dodavanje.</p>
          </td>
        </tr>
      `;
      return;
    }

    npTableBody.innerHTML = selectedKolegiji
      .map(k => `
        <tr>
          <td>${k.kolegij}</td>
          <td>${k.ects}</td>
          <td>${k.sati}</td>
          <td>${k.predavanja}</td>
          <td>${k.vjezbe}</td>
          <td>${k.tip || "Obavezni"}</td>
          <td>
            <button 
              type="button" 
              class="nastavni-plan-btn-delete" 
              data-remove="${k.id}"
            >
              Delete
            </button>
          </td>
        </tr>
      `)
      .join("");
  }

  // Update totals in the footer
  function updateTotals() {
    const sum = (key) => selectedKolegiji.reduce((acc, k) => acc + (Number(k[key]) || 0), 0);

    if (npTotalEcts) npTotalEcts.textContent = sum("ects");
    if (npTotalSati) npTotalSati.textContent = sum("sati");
    if (npTotalPredavanja) npTotalPredavanja.textContent = sum("predavanja");
    if (npTotalVjezbe) npTotalVjezbe.textContent = sum("vjezbe");
    if (npTotalTip) npTotalTip.textContent = selectedKolegiji.length;
  }

  // Event: Search input
  if (npSearch) {
    npSearch.addEventListener("input", () => {
      const term = npSearch.value.trim().toLowerCase();

      if (!term) {
        renderSuggestions([]);
        return;
      }

      const matches = allKolegiji
        .filter(k => k.kolegij.toLowerCase().includes(term))
        .slice(0, 10);

      renderSuggestions(matches);
    });
  }

  // Event: Click on suggestion
  if (npSuggestions) {
    npSuggestions.addEventListener("click", (e) => {
      const item = e.target.closest(".nastavni-plan-suggestion-item");
      if (!item) return;

      const id = Number(item.getAttribute("data-id"));
      const chosen = allKolegiji.find(k => k.id === id);

      if (chosen) {
        addKolegij(chosen);
        npSearch.value = "";
        renderSuggestions([]);
      }
    });
  }

  // Event: Click outside to close suggestions
  document.addEventListener("click", (e) => {
    if (!npSuggestions || npSuggestions.hidden) return;
    
    const clickedInside = npSuggestions.contains(e.target) || 
                         (npSearch && npSearch.contains(e.target));
    
    if (!clickedInside) {
      hide(npSuggestions);
    }
  });

  // Event: Remove button click (event delegation)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-remove]");
    if (!btn) return;

    const id = Number(btn.getAttribute("data-remove"));
    removeKolegij(id);
  });

  // Initialize the app
  function init() {
    if (!npApp) return;

    const token = getToken();

    if (!token) {
      window.location.href = "prijava.html";
      return;
    }

    show(npApp);
    
    // Initialize table and totals
    renderTable();
    updateTotals();

    // Fetch kolegiji data
    fetchKolegiji();
  }

  // Run initialization when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
