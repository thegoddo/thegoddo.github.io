document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // 1. Page-load moment: panels slam in one after another, like a comic page
  if (window.anime && !reduceMotion) {
    anime({
      targets: ".comic-page .panel",
      scale: [1.25, 1],
      duration: 550,
      delay: anime.stagger(140, { start: 80 }),
      easing: "easeOutExpo",
    });
  }

  // 2. Logo Rotation Animation
  const logo = document.querySelector(".logo-img-cls");
  if (logo && !reduceMotion && window.gsap) {
    gsap.set(".logo-img-cls", { transformPerspective: 1000 });
    gsap.to(".logo-img-cls", {
      rotationY: 360,
      duration: 4,
      repeat: -1,
      ease: "none",
    });
  }

  // 3. Modal Elements
  const modal = document.getElementById("myModal");
  const launchBtn = document.getElementById("launch-btn");
  const closeBtn = document.querySelector(".close");
  const modalContent = document.querySelector(".modal-content");
  const arcadeBtns = document.querySelectorAll(".arcade-play-btn");

  // Without gsap the menu still opens and closes, just without the animation
  if (modal && launchBtn && !window.gsap) {
    const hideMenu = () => {
      modal.style.display = "none";
    };

    launchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      modal.style.display = "flex";
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", hideMenu);
    }

    window.addEventListener("click", (e) => {
      if (e.target === modal) {
        hideMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hideMenu();
      }
    });
  } else if (modal && launchBtn) {
    const openModalTl = gsap.timeline({ paused: true });

    openModalTl
      .to(modal, {
        display: "flex",
        opacity: 1,
        duration: 0.25,
        ease: "power2.out",
      })
      .fromTo(
        modalContent,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.5)" },
        "-=0.1",
      )
      .fromTo(
        arcadeBtns,
        { y: -30, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.35,
          stagger: 0.12,
          ease: "back.out(1.7)",
        },
        "-=0.15",
      );

    // Click handler to open modal
    launchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      openModalTl.restart();
    });

    // Close Modal Handler
    const closeModal = () => {
      gsap.to(modal, {
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(modal, { display: "none" });
        },
      });
    };

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    window.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    // Escape closes the menu, as keyboard users expect
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.style.display === "flex") {
        closeModal();
      }
    });
  }
});
