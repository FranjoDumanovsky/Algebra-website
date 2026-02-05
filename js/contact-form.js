document.querySelector("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const submitBtn = form.querySelector('.form-submit');
    
    // Remove any existing message
    const existingMsg = form.querySelector('.form-message');
    if (existingMsg) existingMsg.remove();
    
    submitBtn.disabled = true;
    submitBtn.textContent = 'Šaljem...';
    
    fetch("https://www.fulek.com/mvc/supit/project-contact-form", {
        method: "POST",
        body: formData
    })
    .then(response => {
        if (response.ok) {
            const msg = document.createElement('div');
            msg.className = 'form-message success';
            msg.textContent = 'Poruka uspješno poslana! Kontaktirat ćemo vas uskoro.';
            form.appendChild(msg);
            form.reset();
        } else {
            throw new Error('Greška pri slanju');
        }
    })
    .catch(error => {
        const msg = document.createElement('div');
        msg.className = 'form-message error';
        msg.textContent = 'Greška pri slanju poruke. Pokušajte ponovo.';
        form.appendChild(msg);
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Pošalji';
    });
});
