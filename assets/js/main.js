/**
 * Wyndham Natal Pitangui — Interações & Motor de Reservas Omnibees
 */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky Header on Home
  const homeHeader = document.querySelector(".site-header-home");
  if (homeHeader) {
    const onScroll = () => {
      if (window.scrollY > 60) {
        homeHeader.classList.add("is-fixed");
      } else {
        homeHeader.classList.remove("is-fixed");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Drawer Menu
  const drawerOpenBtns = document.querySelectorAll("[data-drawer-open]");
  const drawerCloseBtns = document.querySelectorAll("[data-drawer-close]");
  const drawer = document.getElementById("mobile-drawer");
  const drawerBackdrop = document.getElementById("mobile-drawer-backdrop");

  const toggleDrawer = (open) => {
    if (!drawer || !drawerBackdrop) return;
    if (open) {
      drawer.classList.remove("translate-x-full");
      drawerBackdrop.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    } else {
      drawer.classList.add("translate-x-full");
      drawerBackdrop.classList.add("hidden");
      document.body.style.overflow = "";
    }
  };

  drawerOpenBtns.forEach((btn) => btn.addEventListener("click", () => toggleDrawer(true)));
  drawerCloseBtns.forEach((btn) => btn.addEventListener("click", () => toggleDrawer(false)));
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", () => toggleDrawer(false));

  // 3. Omnibees Booking Bar (Default Dates, Guest Stepper & Redirect)
  const bookingForms = document.querySelectorAll("[data-booking-form]");
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const fmtDate = (d) => d.toISOString().split("T")[0];

  bookingForms.forEach((form) => {
    const checkinInput = form.querySelector("[name='checkin']");
    const checkoutInput = form.querySelector("[name='checkout']");
    const adultsDisplay = form.querySelector("[data-adults-count]");
    const minusBtn = form.querySelector("[data-adults-minus]");
    const plusBtn = form.querySelector("[data-adults-plus]");
    const promoInput = form.querySelector("[name='promo']");

    if (checkinInput && !checkinInput.value) {
      checkinInput.value = fmtDate(today);
      checkinInput.min = fmtDate(today);
    }
    if (checkoutInput && !checkoutInput.value) {
      checkoutInput.value = fmtDate(tomorrow);
      checkoutInput.min = fmtDate(tomorrow);
    }

    if (checkinInput && checkoutInput) {
      checkinInput.addEventListener("change", () => {
        const inDate = new Date(checkinInput.value + "T00:00:00");
        const nextDay = new Date(inDate);
        nextDay.setDate(inDate.getDate() + 1);
        checkoutInput.min = fmtDate(nextDay);
        if (checkoutInput.value <= checkinInput.value) {
          checkoutInput.value = fmtDate(nextDay);
        }
      });
    }

    let adults = 2;
    const updateAdults = () => {
      if (adultsDisplay) {
        adultsDisplay.textContent = `${adults} ${adults === 1 ? "Hóspede" : "Hóspedes"}`;
      }
    };
    if (minusBtn) {
      minusBtn.addEventListener("click", () => {
        if (adults > 1) {
          adults -= 1;
          updateAdults();
        }
      });
    }
    if (plusBtn) {
      plusBtn.addEventListener("click", () => {
        if (adults < 6) {
          adults += 1;
          updateAdults();
        }
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ci = checkinInput ? checkinInput.value : fmtDate(today);
      const co = checkoutInput ? checkoutInput.value : fmtDate(tomorrow);
      const promo = promoInput ? promoInput.value.trim() : "";
      const params = new URLSearchParams({
        CheckIn: ci.split("-").reverse().join(""),
        CheckOut: co.split("-").reverse().join(""),
        ad: String(adults),
      });
      if (promo) params.set("c", promo);
      const url = `https://reservas.wyndhamnatalpitangui.com/?${params.toString()}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  });

  // 4. Carousel Arrow Controls
  document.querySelectorAll("[data-carousel-controls]").forEach((ctrl) => {
    const targetId = ctrl.getAttribute("data-carousel-controls");
    const track = document.getElementById(targetId);
    if (!track) return;
    const prevBtn = ctrl.querySelector("[data-prev]");
    const nextBtn = ctrl.querySelector("[data-next]");
    const scrollAmount = () => Math.max(track.clientWidth * 0.72, 320);

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        track.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        track.scrollBy({ left: scrollAmount(), behavior: "smooth" });
      });
    }
  });

  // 5. Room Filters on acomodacoes.html
  const roomCards = document.querySelectorAll("[data-room-card]");
  const filterViewBtns = document.querySelectorAll("[data-filter-view]");
  const filterPcdCheckbox = document.getElementById("filter-pcd");
  const filterCapacitySelect = document.getElementById("filter-capacity");
  const roomCountBadge = document.getElementById("room-count-badge");

  if (roomCards.length > 0) {
    let activeView = "all";

    const applyRoomFilters = () => {
      const pcdOnly = filterPcdCheckbox ? filterPcdCheckbox.checked : false;
      const minCap = filterCapacitySelect ? parseInt(filterCapacitySelect.value, 10) : 0;
      let visible = 0;

      roomCards.forEach((card) => {
        const view = card.getAttribute("data-view");
        const isPcd = card.getAttribute("data-pcd") === "true";
        const cap = parseInt(card.getAttribute("data-capacity") || "4", 10);

        const matchView = activeView === "all" || view === activeView;
        const matchPcd = !pcdOnly || isPcd;
        const matchCap = cap >= minCap;

        if (matchView && matchPcd && matchCap) {
          card.classList.remove("hidden");
          visible += 1;
        } else {
          card.classList.add("hidden");
        }
      });

      if (roomCountBadge) {
        roomCountBadge.textContent = `${visible} ${visible === 1 ? "acomodação encontrada" : "acomodações encontradas"}`;
      }
    };

    filterViewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeView = btn.getAttribute("data-filter-view");
        filterViewBtns.forEach((b) => {
          b.classList.remove("bg-[#006DB7]", "text-white", "shadow-md");
          b.classList.add("bg-white", "text-[#006DB7]");
        });
        btn.classList.add("bg-[#006DB7]", "text-white", "shadow-md");
        btn.classList.remove("bg-white", "text-[#006DB7]");
        applyRoomFilters();
      });
    });

    if (filterPcdCheckbox) filterPcdCheckbox.addEventListener("change", applyRoomFilters);
    if (filterCapacitySelect) filterCapacitySelect.addEventListener("change", applyRoomFilters);
  }

  // 6. Gallery Category Filter & Lightbox
  const galleryBtns = document.querySelectorAll("[data-gallery-filter]");
  const galleryItems = document.querySelectorAll("[data-gallery-item]");
  if (galleryBtns.length > 0) {
    galleryBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-gallery-filter");
        galleryBtns.forEach((b) => {
          b.classList.remove("bg-[#006DB7]", "text-white");
          b.classList.add("bg-white", "text-[#006DB7]");
        });
        btn.classList.add("bg-[#006DB7]", "text-white");
        btn.classList.remove("bg-white", "text-[#006DB7]");

        galleryItems.forEach((item) => {
          const itemCat = item.getAttribute("data-category");
          if (cat === "all" || itemCat === cat) {
            item.classList.remove("hidden");
          } else {
            item.classList.add("hidden");
          }
        });
      });
    });
  }

  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (lightbox && lightboxImg) {
    document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lightboxImg.src = trigger.getAttribute("data-lightbox-src");
        if (lightboxCaption) {
          lightboxCaption.textContent = trigger.getAttribute("data-lightbox-caption") || "";
        }
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });

    const closeLb = () => {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    };
    if (lightboxClose) lightboxClose.addEventListener("click", closeLb);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) closeLb();
    });
  }

  // 7. FAQ Accordion
  document.querySelectorAll("[data-faq-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest("[data-faq-item]");
      const content = item.querySelector("[data-faq-content]");
      const icon = trigger.querySelector("[data-faq-icon]");
      const isOpen = !content.classList.contains("hidden");

      // Close siblings
      const parent = item.parentElement;
      parent.querySelectorAll("[data-faq-item]").forEach((sibling) => {
        sibling.querySelector("[data-faq-content]").classList.add("hidden");
        const sIcon = sibling.querySelector("[data-faq-icon]");
        if (sIcon) sIcon.classList.remove("rotate-90", "text-[#FFAA0D]");
      });

      if (!isOpen) {
        content.classList.remove("hidden");
        if (icon) icon.classList.add("rotate-90", "text-[#FFAA0D]");
      }
    });
  });

  // 8. Contact & Newsletter Forms
  document.querySelectorAll("[data-feedback-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector("[data-form-status]");
      if (status) {
        status.classList.remove("hidden");
      }
      form.reset();
    });
  });
});
