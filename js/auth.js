(() => {
  const TOKEN_KEY = "token";

  const isInPagesDir = window.location.pathname.includes("/pages/");
  const pagesPrefix = isInPagesDir ? "" : "pages/";

  function isLoggedIn() {
    return Boolean(sessionStorage.getItem(TOKEN_KEY));
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.assign(`${pagesPrefix}prijava.html`);
  }

  function protectNastavniPlan() {
    const isNastavniPlanPage = window.location.pathname.endsWith("/nastavni-plan.html");
    if (isNastavniPlanPage && !isLoggedIn()) {
      window.location.replace("prijava.html");
    }
  }

  function updateNavbar() {
    const nastavniPlanItem = document.querySelector("#nav-nastavni-plan");
    const authLink = document.querySelector("#nav-auth-link");
    if (!authLink) return;

    if (isLoggedIn()) {
      if (nastavniPlanItem) nastavniPlanItem.style.display = "";
      authLink.textContent = "Odjavi se";
      authLink.href = "#";
      authLink.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          logout();
        },
        { once: true }
      );
    } else {
      if (nastavniPlanItem) nastavniPlanItem.style.display = "none";
      authLink.textContent = "Prijavi se";
      authLink.href = `${pagesPrefix}prijava.html`;
    }
  }

  protectNastavniPlan();
  updateNavbar();
})();
