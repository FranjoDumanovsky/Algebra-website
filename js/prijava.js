(() => {
  const TOKEN_KEY = "token";
  const form = document.querySelector("#auth-form");
  const messageEl = document.querySelector("#form-message");

  if (!form || !messageEl) return;

  if (sessionStorage.getItem(TOKEN_KEY)) {
    window.location.replace("nastavni-plan.html");
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');

  function showMessage(type, text) {
    messageEl.className = `form-message ${type}`;
    messageEl.textContent = text;
    messageEl.style.display = "block";
  }

  function clearMessage() {
    messageEl.style.display = "none";
    messageEl.textContent = "";
    messageEl.className = "form-message";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessage();

    const username = String(form.username?.value ?? "").trim();
    const password = String(form.password?.value ?? "");

    if (!username || !password) {
      showMessage("error", "Unesi korisničko ime i lozinku.");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch("https://www.fulek.com/data/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json().catch(() => null);

      if (result?.isSuccess && result?.data?.token) {
        sessionStorage.setItem(TOKEN_KEY, result.data.token);
        showMessage("success", "Uspješna prijava!");
        setTimeout(() => window.location.assign("nastavni-plan.html"), 400);
        return;
      }

      const apiError =
        result?.errorMessages?.[0] ||
        (response.ok ? null : "Greška pri prijavi. Pokušaj ponovno.") ||
        "Neispravan username ili lozinka.";
      showMessage("error", apiError);
    } catch {
      showMessage("error", "Mrežna greška. Provjeri vezu i pokušaj ponovno.");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();
