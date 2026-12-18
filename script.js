const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const currentYear = document.querySelector("#current-year");
const scrollProgress = document.querySelector(".scroll-progress");
const heroArt = document.querySelector(".hero-art");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const contactEmail = "saliainza@gmail.com";
const whatsappNumber = "2250556352079";

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

if (menuToggle && navigation) {
    const closeMenu = () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
        navigation.classList.remove("is-open");
    };

    menuToggle.addEventListener("click", () => {
        const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isExpanded));
        menuToggle.setAttribute("aria-label", isExpanded ? "Ouvrir le menu" : "Fermer le menu");
        navigation.classList.toggle("is-open", !isExpanded);
    });

    navigation.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest("a")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
            closeMenu();
            menuToggle.focus();
        }
    });
}

document.querySelectorAll(".message-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const formKind = form.dataset.messageKind;
        const channel = event.submitter instanceof HTMLButtonElement ? event.submitter.value : "email";
        const name = String(formData.get("name") || "").trim();
        const message = String(formData.get("message") || "").trim();
        const status = form.querySelector(".form-status");

        if (!(status instanceof HTMLElement)) {
            console.error("Le formulaire doit contenir un élément de statut.");
            return;
        }

        if (!["contact", "review"].includes(formKind)) {
            status.textContent = "Ce formulaire ne peut pas préparer le message.";
            return;
        }

        let subject;
        let body;

        if (formKind === "review") {
            const service = String(formData.get("service") || "");
            const rating = String(formData.get("rating") || "");
            const canPublish = formData.has("publishConsent");

            subject = "Avis client — Quick Work Agency";
            body = [
                "Bonjour Salia,",
                "",
                "Je souhaite partager mon avis sur Quick Work Agency.",
                `Nom : ${name || "Anonyme"}`,
                `Service : ${service}`,
                `Note : ${rating}`,
                "",
                "Mon avis :",
                message,
                "",
                `Autorisation de publication : ${canPublish ? "Oui" : "Non, avis privé"}`,
            ].join("\n");
        } else {
            const email = String(formData.get("email") || "").trim();

            subject = "Demande de contact — Quick Work Agency";
            body = [
                "Bonjour Salia,",
                "",
                `Nom : ${name}`,
                ...(email ? [`Adresse e-mail : ${email}`] : []),
                "",
                message,
            ].join("\n");
        }

        let destination;

        if (channel === "whatsapp") {
            destination = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(body)}`;
        } else if (channel === "email") {
            const params = new URLSearchParams({
                view: "cm",
                fs: "1",
                to: contactEmail,
                su: subject,
                body,
            });
            destination = `https://mail.google.com/mail/?${params.toString()}`;
        } else {
            status.textContent = "Le canal d’envoi sélectionné n’est pas reconnu.";
            return;
        }

        const fallbackLink = document.createElement("a");
        fallbackLink.href = destination;
        fallbackLink.target = "_blank";
        fallbackLink.rel = "noopener noreferrer";
        fallbackLink.textContent = channel === "whatsapp" ? "Ouvrir WhatsApp" : "Ouvrir Gmail";
        status.replaceChildren(
            document.createTextNode("Si l’application ne s’ouvre pas, "),
            fallbackLink,
            document.createTextNode(". Relisez votre message puis confirmez son envoi.")
        );

        window.open(destination, "_blank", "noopener,noreferrer");
    });
});

if (scrollProgress) {
    let updateQueued = false;

    const updateScrollProgress = () => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        if (heroArt && !reducedMotion) {
            heroArt.style.setProperty("--parallax-y", `${Math.max(-80, -window.scrollY * 0.08)}px`);
        }
        updateQueued = false;
    };

    window.addEventListener("scroll", () => {
        if (!updateQueued) {
            updateQueued = true;
            window.requestAnimationFrame(updateScrollProgress);
        }
    }, { passive: true });

    updateScrollProgress();
}

const motionTargets = document.querySelectorAll(".motion-reveal");

if (motionTargets.length && !reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion-ready");

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.14, rootMargin: "0px 0px -32px 0px" });

    motionTargets.forEach((target) => revealObserver.observe(target));
}