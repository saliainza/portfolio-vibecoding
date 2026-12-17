const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const currentYear = document.querySelector("#current-year");
const scrollProgress = document.querySelector(".scroll-progress");
const heroArt = document.querySelector(".hero-art");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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