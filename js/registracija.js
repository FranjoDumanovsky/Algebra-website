(() => {
    const TOKEN_KEY = "token";
    const form = document.querySelector("#registerForm");
    const messageEl = document.querySelector("#registerResult");
  
    if (!form || !messageEl) return;
  
    // Redirect if already logged in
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
  
      if (username.length < 3 || password.length < 3) {
        showMessage("error", "Korisničko ime i lozinka moraju imati najmanje 3 znaka.");
        return;
      }
  
      if (submitBtn) submitBtn.disabled = true;
  
      try {
        const response = await fetch("https://www.fulek.com/data/api/user/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
  
        const result = await response.json().catch(() => null);
  
        if (result?.isSuccess) {
          showMessage("success", "Registracija uspješna! Sada se prijavite.");
          form.reset();
          setTimeout(() => window.location.assign("prijava.html"), 1500);
          return;
        }
  
        const apiError =
          result?.errorMessages?.[0] ||
          (response.ok ? null : "Greška pri registraciji. Pokušaj ponovno.") ||
          "Registracija nije uspjela.";
        showMessage("error", apiError);
      } catch {
        showMessage("error", "Mrežna greška. Provjeri vezu i pokušaj ponovno.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  })();