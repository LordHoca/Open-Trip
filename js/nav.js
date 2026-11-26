/* ===========================================================
   nav.js — menu mobile, dropdown "Destination", warna menu aktif,
   titik hero, dan efek navbar saat scroll
   =========================================================== */
(function () {
  // Extend the same photo into the margins of its widescreen frame.
  for (const photo of document.querySelectorAll(".ip-hero__media > img")) {
    photo.parentElement.style.setProperty("--photo-backdrop", `url("${photo.src}")`);
  }
  // --- menu hamburger (mobile) ---
  const hamburger = document.getElementById("hamburger");
  const navlinks = document.getElementById("navlinks");

  function setMenuOpen(isOpen) {
    if (!hamburger || !navlinks) return;
    navlinks.classList.toggle("is-open", isOpen);
    hamburger.classList.toggle("is-open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    hamburger.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  }

  if (hamburger && navlinks) {
    hamburger.addEventListener("click", () => {
      setMenuOpen(!navlinks.classList.contains("is-open"));
    });

    navlinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (
        navlinks.classList.contains("is-open") &&
        !navlinks.contains(event.target) &&
        !hamburger.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // --- dropdown "Destination": klik untuk buka pilihan pulau ---
  const destToggle = document.getElementById("destToggle");
  const destPanel = document.getElementById("destPanel");
  const destDropdown = document.getElementById("destDropdown");

  function closeDestPanel() {
    destPanel && destPanel.classList.remove("is-open");
    destToggle && destToggle.classList.remove("is-active");
  }

  destToggle &&
    destToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      const willOpen = !destPanel.classList.contains("is-open");
      destPanel.classList.toggle("is-open", willOpen);
      if (willOpen) {
        document
          .querySelectorAll(".navlink")
          .forEach((l) => l.classList.remove("is-active"));
        destToggle.classList.add("is-active");
      } else {
        destToggle.classList.remove("is-active");
      }
    });

  // tutup dropdown kalau klik di luar area menu
  document.addEventListener("click", function (e) {
    if (destDropdown && !destDropdown.contains(e.target)) {
      closeDestPanel();
    }
  });

  // --- link navbar biasa (bukan tombol dropdown): beri warna biru saat diklik ---
  const allNavLinks = document.querySelectorAll(".navlink");
  const plainNavLinks = document.querySelectorAll(".navlink:not(.navlink--dropdown)");
  plainNavLinks.forEach((link) => {
    link.addEventListener("click", function () {
      allNavLinks.forEach((l) => l.classList.remove("is-active"));
      this.classList.add("is-active");
    });
  });

  // pilihan pulau di dalam dropdown juga ikut menutup menu & dropdown
  destPanel &&
    destPanel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function () {
    setMenuOpen(false);
        closeDestPanel();
        document
          .querySelectorAll(".navlink")
          .forEach((l) => l.classList.remove("is-active"));
        destToggle && destToggle.classList.add("is-active");
      });
    });

  navlinks &&
    navlinks.querySelectorAll(":scope > a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

  // Pick contrast at each label, since a single row can cross a photo and its margin.
  const navbar = document.getElementById("navbar");
  const navLabels = navbar?.querySelectorAll(".brand__mark, .brand__text, .navlink, .hamburger") || [];
  const mobileMenu = matchMedia("(max-width: 900px)");
  const samples = new WeakMap();
  let contrastFrame = 0;

  function photoBrightness(image, x, y) {
    if (!image.complete || !image.naturalWidth) return null;
    let sample = samples.get(image);
    if (!sample || sample.src !== image.currentSrc) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 24;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      sample = { src: image.currentSrc, pixels: null };
      try {
        ctx.drawImage(image, 0, 0, 24, 24);
        sample.pixels = ctx.getImageData(0, 0, 24, 24).data;
      } catch { /* Local-file previews can restrict canvas reads. */ }
      samples.set(image, sample);
    }
    const box = image.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const fit = getComputedStyle(image).objectFit === "contain" ? Math.min : Math.max;
    const scale = fit(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const offsetX = x - box.left - box.width / 2;
    const offsetY = y - box.top - box.height / 2;
    let u = .5 + offsetX / (scale * image.naturalWidth);
    let v = .5 + offsetY / (scale * image.naturalHeight);
    if (u < 0 || u >= 1 || v < 0 || v >= 1) {
      // The widescreen frames fill their margins with a blurred cover of this photo.
      if (!image.closest(".ip-hero__media") ||
          x < box.left || x >= box.right || y < box.top || y >= box.bottom) return null;
      const cover = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
      u = .5 + offsetX / (cover * image.naturalWidth);
      v = .5 + offsetY / (cover * image.naturalHeight);
    }
    if (!sample.pixels) return 110;
    const i = 4 * (Math.floor(v * 24) * 24 + Math.floor(u * 24));
    let value = .299 * sample.pixels[i] + .587 * sample.pixels[i + 1] + .114 * sample.pixels[i + 2];
    // The banners and destination cards have dark scrims over the photograph.
    if (image.closest(".hero, .ip-hero")) value *= .8 - .5 * v;
    if (image.closest(".cta-banner")) value *= .12 + .55 * u;
    if (image.closest(".dest-card")) value *= 1 - .75 * Math.max(0, 2 * v - 1);
    return value;
  }

  function backdropAt(x, y) {
    for (const layer of document.elementsFromPoint(x, y)) {
      if (navbar.contains(layer)) continue;
      const image = layer.matches("img") ? layer :
        layer.matches(".ip-hero, .dest-card, .orbit-card") && layer.querySelector("img");
      if (image && !image.matches(".hero__media img:not(.is-active)")) {
        const brightness = photoBrightness(image, x, y);
        if (brightness !== null) return brightness < 129 ? "dark" : "light";
      }
      const rgb = getComputedStyle(layer).backgroundColor.match(/[\d.]+/g);
      if (rgb && (rgb[3] === undefined || Number(rgb[3]) >= .5)) {
        return .299 * rgb[0] + .587 * rgb[1] + .114 * rgb[2] < 129 ? "dark" : "light";
      }
    }
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function scheduleNavContrast() {
    if (!navbar || contrastFrame) return;
    contrastFrame = requestAnimationFrame(() => {
      contrastFrame = 0;
      const bar = navbar.getBoundingClientRect();
      const photos = document.querySelectorAll(".ip-hero__media, .hero__media, .dest-card, .sp-ph");
      const overPhoto = Array.from(photos).some(photo => {
        const rect = photo.getBoundingClientRect();
        return rect.bottom > bar.top && rect.top < bar.bottom && rect.height > 0;
      });
      navbar.classList.toggle("has-backdrop-blur", !overPhoto);
      for (const label of navLabels) {
        if (mobileMenu.matches && label.matches(".navlink")) {
          label.removeAttribute("data-backdrop"); // The open mobile menu has its own surface.
          continue;
        }
        const box = label.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const tone = backdropAt(box.left + box.width / 2, box.top + box.height / 2);
        if (label.dataset.backdrop !== tone) label.dataset.backdrop = tone;
      }
    });
  }
  window.addEventListener("scroll", scheduleNavContrast, { passive: true });
  window.addEventListener("resize", scheduleNavContrast);
  window.addEventListener("pageshow", scheduleNavContrast);
  document.addEventListener("load", scheduleNavContrast, true);
  new MutationObserver(scheduleNavContrast).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"]
  });
  scheduleNavContrast();

  // --- slideshow hero: foto berganti setiap lima detik ---
  const heroImage = document.getElementById("heroImage");
  const heroImageNext = document.getElementById("heroImageNext");
  const heroTitle = document.getElementById("heroTitle");
  const heroDescription = document.getElementById("heroDescription");
  const heroDots = Array.from(document.querySelectorAll("#heroDots button"));
  const heroSlides = [
    {
      image: "assets/images/home-01.png",
      alt: "Liburan di Kepulauan Seribu",
      title: "See the beauty<br>in a beautiful ways",
      description: "Setiap pulau punya keindahan dan ceritanya sendiri.<br>Bersama RFA, nikmati perjalanan privat yang lebih mudah, menyenangkan, dan penuh kenangan."
    },
    {
      image: "assets/images/home-02.png",
      alt: "Perjalanan menyusuri hutan mangrove Kepulauan Seribu",
      title: "Setiap Momen<br>Punya Cerita.",
      description: "Lihat berbagai keseruan perjalanan bersama RFA.<br>Dari indahnya pemandangan laut hingga momen sederhana yang selalu ingin dikenang."
     
    },
    {
      image: "assets/images/home-03.png",
      alt: "Menikmati matahari terbenam di Kepulauan Seribu",
      title: "Liburan Sesukamu,<br>Cerita Milikmu.",
      description: "Punya rencana liburan sendiri? Tentukan destinasi, tanggal, dan aktivitas yang kamu inginkan.<br>RFA siap membantu mewujudkan perjalanan versimu"
      
    },
    {
      image: "assets/images/home-04.jpg",
      alt: "Keseruan perjalanan bersama RFA di pantai",
      title: "Sunset, Sea,<br>and Endless Memories.",
      description: "Nikmati hangatnya matahari yang perlahan tenggelam di balik lautan.<br>Karena terkadang, momen paling sederhana justru menjadi kenangan yang paling sulit dilupakan."
    }
  ].slice(0, heroDots.length);
  if (heroImage && heroImageNext && heroTitle && heroDescription && heroDots.length) {
    let activeSlide = 0;
    let activeImage = heroImage;
    let transitionRequest = 0;

    function showSlide(index) {
      activeSlide = index;
      const request = ++transitionRequest;
      const slide = heroSlides[activeSlide];
      heroDots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === activeSlide;
        dot.classList.toggle("is-active", isActive);
        if (isActive) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });

      const preloadedImage = new Image();
      preloadedImage.onload = () => {
        if (request !== transitionRequest) return;

        const incomingImage = activeImage === heroImage ? heroImageNext : heroImage;
        incomingImage.src = slide.image;
        incomingImage.alt = slide.alt;
        heroTitle.innerHTML = slide.title;
        heroDescription.innerHTML = slide.description;
        requestAnimationFrame(() => {
          if (request !== transitionRequest) return;
          incomingImage.classList.add("is-active");
          activeImage.classList.remove("is-active");
          activeImage = incomingImage;
          scheduleNavContrast();
        });
      };
      preloadedImage.onerror = () => {
        console.error(`Gagal memuat foto hero: ${slide.image}`);
      };
      preloadedImage.src = slide.image;
    }

    heroDots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        showSlide(index);
        clearInterval(slideshow);
        slideshow = setInterval(advanceSlide, 5000);
      });
    });

    function advanceSlide() {
      showSlide((activeSlide + 1) % heroSlides.length);
    }

    let slideshow = setInterval(advanceSlide, 5000);
  }
})();
