/* sepa.js — merender halaman Pulau Sepa dari window.RFA_SEPA */
(function () {
  var D = window.RFA_SEPA, $ = function (id) { return document.getElementById(id); };
  if (!D) return;
  function rp(n) { return "Rp" + n.toLocaleString("id-ID"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function photo(src, alt) {
    return '<div class="sp-ph"><img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.parentNode.classList.add(\'is-empty\');this.remove()"></div>';
  }
  function wa(text) { return "https://wa.me/" + D.wa + "?text=" + encodeURIComponent(text); }

  /* favorit disimpan di browser dan dipakai bersama antar-paket */
  var favorites = new Set();
  var favoriteStorageKey = "rfa-sepa-favorites";
  try {
    var savedFavorites = JSON.parse(window.localStorage.getItem(favoriteStorageKey) || "[]");
    if (Array.isArray(savedFavorites)) savedFavorites.forEach(function (key) {
      if (typeof key === "string") favorites.add(key);
    });
  } catch (e) { /* Favorit tetap bisa digunakan jika penyimpanan tidak tersedia. */ }

  function favoriteLabel(active, name) {
    return (active ? "Hapus " : "Tambahkan ") + name + (active ? " dari favorit" : " ke favorit");
  }

  function favoriteButton(key, name) {
    var active = favorites.has(key);
    return '<button type="button" class="sp-suite-favorite' + (active ? ' is-active' : '') + '" data-favorite="' + esc(key) + '" data-favorite-name="' + esc(name) + '" aria-pressed="' + active + '" aria-label="' + esc(favoriteLabel(active, name)) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg></button>';
  }

  function toggleFavorite(button) {
    var key = button.dataset.favorite, active = !favorites.has(key);
    if (active) favorites.add(key);
    else favorites.delete(key);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active);
    button.setAttribute("aria-label", favoriteLabel(active, button.dataset.favoriteName));
    try { window.localStorage.setItem(favoriteStorageKey, JSON.stringify(Array.from(favorites))); }
    catch (e) { /* Status aktif tetap tersimpan selama halaman terbuka. */ }
  }

  /* daya tarik */
  $("spAttractions").innerHTML = D.attractions.map(function (a) {
    var media = a.images ? photoGallery(a.images, a.title) : photo(a.img, a.title + " Pulau Sepa");
    return '<article class="sp-card"><div class="sp-suite-media">' + media +
      '<div class="sp-suite-badges">' + favoriteButton("attraction:" + a.title, a.title) + '</div></div>' +
      '<div class="sp-card__body"><h3>' + esc(a.title) + "</h3><p>" + esc(a.text) + "</p></div></article>";
  }).join("");

  /* fasilitas */
  $("spFacilities").innerHTML = D.facilities.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
  $("spFacNote").textContent = D.facilityNote;

  /* paket */
  var state = { pkg: D.packages[0].id, villa: null };
  var autoSlideCleanups = [];
  var autoSlideDelay = 4500;
  function pkgOf(id) { return D.packages.filter(function (p) { return p.id === id; })[0]; }

  function rundown(pkg) {
    return pkg.rundown.map(function (d) {
      return '<div class="sp-day"><h4>' + esc(d.day) + "</h4><ul>" +
        d.items.map(function (i) { return "<li><b>" + esc(i[0]) + "</b><span>" + esc(i[1]) + "</span></li>"; }).join("") +
        "</ul></div>";
    }).join("") + '<p class="sp-note">' + esc(D.rundownNote) + "</p>";
  }

  function photoGallery(images, title) {
    var slides = [images[images.length - 1]].concat(images, [images[0]]);
    return '<div class="sp-gallery" data-slide-count="' + images.length + '" role="group" tabindex="0" aria-label="Foto ' + esc(title) + ', geser untuk melihat foto lainnya">' +
      slides.map(function (image, index) {
        var clone = index === 0 || index === slides.length - 1;
        return '<div class="sp-gallery-slide' + (clone ? " is-clone" : "") + '"' + (clone ? ' aria-hidden="true"' : "") + '>' +
          photo(image.src, clone ? "" : image.alt) + "</div>";
      }).join("") + "</div>";
  }

  function suiteCarousel(v, capacity, key) {
    return '<div class="sp-suite-media">' + photoGallery(v.images, v.name) +
      '<div class="sp-suite-badges">' + favoriteButton("villa:" + key, v.name) +
      (capacity ? '<span class="sp-suite-badge">Min. ' + esc(capacity[1]) + "</span>" : "") +
      '</div><div class="sp-gallery-dots" aria-label="Pilih foto">' + v.images.map(function (image, index) {
        return '<button type="button" class="sp-gallery-dot" data-gallery-index="' + index + '" aria-label="Foto ' + (index + 1) + ' dari ' + v.images.length + '" aria-current="' + (index === 0) + '"></button>';
      }).join("") + "</div></div>";
  }

  function villaCard(pkg, key) {
    var v = D.villas[key];
    if (v.images && v.images.length) {
      var capacity = v.info.filter(function (r) { return r[0] === "Kapasitas minimal"; })[0];
      var price = v.prices[pkg.id], label = pkg.id === "2d1n" ? "Mulai " : "";
      var msg = "Halo RFA, saya ingin booking Pulau Sepa paket " + pkg.label + " - " + v.name + ".";
      return '<article class="sp-villa sp-villa--carousel' + (state.villa === key ? ' is-active' : '') + '" data-villa-card="' + esc(key) + '"><div class="sp-suite-frame">' +
        suiteCarousel(v, capacity, key) +
        '<div class="sp-suite-caption"><h3>' + esc(v.name) + '</h3><p><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Kapasitas minimal ' + esc(capacity[1]) + "</span></p></div>" +
        '<div class="sp-suite-booking"><strong>' + label + rp(price) + '</strong><a class="btn btn--dark" target="_blank" rel="noopener" href="' + wa(msg) + '">Pesan</a></div>' +
        '<button type="button" class="sp-villa-detail-toggle" data-villa="' + esc(key) + '" aria-expanded="' + (state.villa === key) + '" aria-label="' + (state.villa === key ? 'Tutup detail ' : 'Lihat detail ') + esc(v.name) + '"' + (state.villa === key ? ' aria-controls="spDetail"' : '') + '>' + (state.villa === key ? 'Tutup detail' : 'Lihat detail') + '</button></div></article>';
    }
    return '<button type="button" class="sp-villa' + (state.villa === key ? " is-active" : "") + '" data-villa="' + key + '" aria-expanded="' + (state.villa === key) + '">' +
      photo(v.img, v.name + " Pulau Sepa") +
      '<span class="sp-villa__body"><span class="sp-villa__copy"><strong>' + esc(v.name) +
      '</strong><span class="sp-villa__tagline">' + esc(v.tagline) + '</span></span>' +
      '<span class="sp-villa__action">Lihat detail →</span></span></button>';
  }

  function villaPackageDetails(pkg, v) {
    var detail = v.packageDetails && v.packageDetails[pkg.id];
    if (!detail) return "";
    var caption = detail.rateCaption || "Harga paket " + pkg.label + " per orang";
    var prefix = detail.ratePrefix === undefined ? "Mulai " : detail.ratePrefix;
    return '<div class="sp-rates-wrap"><table class="sp-rates"><caption>' + esc(caption) + '</caption>' +
      '<thead><tr><th scope="col">Kategori</th><th scope="col">Weekday</th><th scope="col">Weekend</th></tr></thead><tbody>' +
      detail.rates.map(function (rate) {
        var unit = rate.unit ? " " + esc(rate.unit) : "";
        return '<tr><th scope="row">' + esc(rate.guest) + '</th><td>' + esc(prefix) + rp(rate.weekday) + unit + '</td><td>' + esc(prefix) + rp(rate.weekend) + unit + '</td></tr>';
      }).join("") + '</tbody></table></div><p class="sp-note">' + esc(detail.note) + '</p>' +
      '<h3>Termasuk dalam paket</h3><ul class="sp-list">' + detail.includes.map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join("") + '</ul>';
  }

  function villaDetail(pkg, key) {
    var v = D.villas[key], price = v.prices[pkg.id], unit = v.unit || "";
    var label = pkg.id === "2d1n" ? "Mulai " : "";
    var info = v.info.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
    var feats = v.features.length
      ? '<h3>Fasilitas kamar</h3><ul class="sp-list">' + v.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>"
      : '<h3>Fasilitas kamar</h3><p class="sp-note">Detail fasilitas kamar dikonfirmasi oleh admin RFA saat pemesanan.</p>';
    var msg = "Halo RFA, saya ingin booking Pulau Sepa paket " + pkg.label + " - " + v.name + ".";
    return '<div class="sp-detail" id="spDetail">' +
      '<p class="sp-price">' + label + rp(price) + " <small>" + esc(unit) + "</small></p>" +
      '<p class="sp-note" style="margin:0">' + esc(v.name) + " · paket " + esc(pkg.label) + "</p>" +
      "<h3>Informasi kamar</h3><dl class=\"sp-info\">" + info + "</dl>" + villaPackageDetails(pkg, v) + feats +
      "<h3>Rundown " + esc(pkg.label) + "</h3>" + rundown(pkg) +
      '<a class="btn btn--dark sp-cta" target="_blank" rel="noopener" href="' + wa(msg) + '">Pesan via WhatsApp</a></div>';
  }

  function setupAutoSlide(card, gallery) {
    var timer = null, wrapTimer = null, hovered = false, interacting = false, focused = false;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function stop() {
      clearTimeout(timer);
      timer = null;
    }

    function canPlay() {
      return gallery.isConnected && !document.hidden && !hovered && !interacting && !focused && !reducedMotion.matches;
    }

    function schedule(delay) {
      stop();
      if (!canPlay()) return;
      timer = setTimeout(advance, delay || autoSlideDelay);
    }

    function advance() {
      if (!canPlay()) return;
      var count = Number(gallery.dataset.slideCount);
      var position = Math.round(gallery.scrollLeft / gallery.clientWidth);
      var current = position === 0 || position === count + 1 ? count : position;
      var next = current < count ? current + 1 : count + 1;
      gallery.scrollTo({ left: next * gallery.clientWidth, behavior: "smooth" });
      setGalleryCurrent(gallery, next);
      if (next === count + 1) {
        clearTimeout(wrapTimer);
        wrapTimer = setTimeout(function () { resetGalleryClone(gallery); }, 800);
      }
      schedule(autoSlideDelay);
    }

    function onPointerEnter(e) {
      if (e.pointerType !== "mouse") return;
      hovered = true;
      stop();
    }

    function onPointerLeave(e) {
      if (e.pointerType !== "mouse") return;
      hovered = false;
      schedule(autoSlideDelay);
    }

    function onPointerDown() {
      interacting = true;
      stop();
    }

    function onPointerUp() {
      interacting = false;
      schedule(autoSlideDelay);
    }

    function onFocusIn(e) {
      focused = e.target.matches(":focus-visible");
      if (focused) stop();
    }

    function onFocusOut(e) {
      if (card.contains(e.relatedTarget)) return;
      focused = false;
      schedule(autoSlideDelay);
    }

    function onVisibilityChange() {
      if (document.hidden) stop();
      else schedule(autoSlideDelay);
    }

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointerleave", onPointerLeave);
    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointerup", onPointerUp);
    card.addEventListener("pointercancel", onPointerUp);
    card.addEventListener("focusin", onFocusIn);
    card.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVisibilityChange);
    schedule(autoSlideDelay);

    return function () {
      stop();
      clearTimeout(wrapTimer);
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointerleave", onPointerLeave);
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointerup", onPointerUp);
      card.removeEventListener("pointercancel", onPointerUp);
      card.removeEventListener("focusin", onFocusIn);
      card.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }

  function render() {
    autoSlideCleanups.forEach(function (cleanup) { cleanup(); });
    autoSlideCleanups = [];
    var pkg = pkgOf(state.pkg);
    $("spTabs").innerHTML = D.packages.map(function (p) {
      return '<button type="button" class="sp-tab' + (p.id === state.pkg ? " is-active" : "") + '" data-pkg="' + p.id + '">' + esc(p.label) + "</button>";
    }).join("");

    var html = "";
    if (!pkg.villas) {
      var msg = "Halo RFA, saya ingin booking Pulau Sepa paket One Day Trip.";
      html = '<p class="sp-price">Mulai ' + rp(pkg.price) + " <small>" + esc(pkg.unit) + "</small></p>" +
        "<h3>Termasuk</h3><ul class=\"sp-list\">" + pkg.includes.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
        "<h3>Rundown One Day Trip</h3>" + rundown(pkg) +
        '<a class="btn btn--dark sp-cta" target="_blank" rel="noopener" href="' + wa(msg) + '">Pesan via WhatsApp</a>';
    } else {
      html = '<h3 style="margin-top:0">Pilihan Villa</h3>' +
        '<div class="sp-villas is-' + pkg.villas.length + '">' + pkg.villas.map(function (k) {
          return villaCard(pkg, k);
        }).join("") + "</div>" +
        '<div id="spDetailSlot">' + (state.villa ? villaDetail(pkg, state.villa) : "") + '</div>';
    }
    $("spPanel").innerHTML = html;
    $("spPanel").querySelectorAll(".sp-gallery").forEach(function (gallery) {
      autoSlideCleanups.push(initGallery(gallery));
    });
  }

  function toggleVilla(key) {
    var pkg = pkgOf(state.pkg);
    if (!pkg.villas || pkg.villas.indexOf(key) === -1) return;
    state.villa = state.villa === key ? null : key;
    // Perbarui detail saja agar foto dan tombol favorit tidak dibuat ulang.
    $("spDetailSlot").innerHTML = state.villa ? villaDetail(pkg, state.villa) : "";
    $("spPanel").querySelectorAll("[data-villa-card]").forEach(function (card) {
      card.classList.toggle("is-active", card.dataset.villaCard === state.villa);
    });
    $("spPanel").querySelectorAll("[data-villa]").forEach(function (button) {
      var expanded = button.dataset.villa === state.villa;
      var label = expanded ? "Tutup detail" : "Lihat detail";
      button.setAttribute("aria-expanded", expanded);
      button.setAttribute("aria-label", label + " " + D.villas[button.dataset.villa].name);
      if (expanded) button.setAttribute("aria-controls", "spDetail");
      else button.removeAttribute("aria-controls");
      if (button.classList.contains("sp-villa-detail-toggle")) button.textContent = label;
      else {
        button.classList.toggle("is-active", expanded);
        button.querySelector(".sp-villa__action").textContent = label;
      }
    });
    var toggle = $("spPanel").querySelector('button[data-villa="' + key + '"]');
    if (toggle) toggle.focus({ preventScroll: true });
    var detail = $("spDetail");
    if (detail) detail.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "nearest"
    });
  }

  $("spPanel").addEventListener("keydown", function (e) {
    if (!e.target.matches(".sp-villa") || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    const copy = e.target.querySelector(".sp-villa__copy");
    const before = copy.scrollTop;
    copy.scrollTop += e.key === "ArrowUp" ? -32 : 32;
    if (copy.scrollTop !== before) e.preventDefault();
  });

  function resetGalleryClone(gallery) {
    if (!gallery || !gallery.clientWidth) return;
    var count = Number(gallery.dataset.slideCount);
    var position = Math.round(gallery.scrollLeft / gallery.clientWidth);
    var target = position === 0 ? count : position === count + 1 ? 1 : 0;
    setGalleryCurrent(gallery, position);
    if (!target) return;
    gallery.classList.add("is-loop-resetting");
    gallery.offsetWidth;
    gallery.scrollLeft = target * gallery.clientWidth;
    setGalleryCurrent(gallery, target);
    requestAnimationFrame(function () { gallery.classList.remove("is-loop-resetting"); });
  }
  function setGalleryCurrent(gallery, position) {
    var count = Number(gallery.dataset.slideCount);
    var current = position === 0 ? count - 1 : position === count + 1 ? 0 : position - 1;
    gallery.parentNode.querySelectorAll(".sp-gallery-dot").forEach(function (dot, index) {
      dot.setAttribute("aria-current", index === current);
    });
    gallery.querySelectorAll(".sp-gallery-slide").forEach(function (slide, index) {
      slide.classList.toggle("is-current", index === position);
    });
  }
  function initGallery(gallery) {
    var card = gallery.closest("article");
    var manualTouch = card.classList.contains("sp-card");
    var drag = null, gesture = null, suppressClick = false, wrapTimer;
    gallery.scrollLeft = gallery.clientWidth;
    setGalleryCurrent(gallery, 1);

    function scheduleWrap() {
      clearTimeout(wrapTimer);
      if (!drag) wrapTimer = setTimeout(function () { resetGalleryClone(gallery); }, 140);
    }

    gallery.addEventListener("scroll", function () {
      if (gesture && Math.abs(gallery.scrollLeft - gesture.scrollLeft) > 6) suppressClick = true;
      setGalleryCurrent(gallery, Math.round(gallery.scrollLeft / gallery.clientWidth));
      scheduleWrap();
    }, { passive: true });

    // Klik foto membuka detail, tetapi drag/swipe hanya menggeser foto.
    gallery.addEventListener("click", function (e) {
      if (!suppressClick || e.detail === 0) return;
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
    }, true);

    function trackGesture(e) {
      if (!gesture || gesture.id !== e.pointerId) return;
      if (Math.abs(e.clientX - gesture.x) > 6 || Math.abs(e.clientY - gesture.y) > 6) suppressClick = true;
    }

    gallery.addEventListener("pointerdown", function (e) {
      if (!e.isPrimary || e.button !== 0) return;
      suppressClick = false;
      gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, scrollLeft: gallery.scrollLeft };
      if (!manualTouch && e.pointerType !== "mouse") return;
      clearTimeout(wrapTimer);
      drag = { id: e.pointerId, lastX: e.clientX };
      gallery.setPointerCapture(e.pointerId);
    });

    gallery.addEventListener("pointermove", function (e) {
      trackGesture(e);
      if (!drag || drag.id !== e.pointerId) return;
      var delta = drag.lastX - e.clientX;
      if (!gallery.classList.contains("is-dragging") && Math.abs(delta) < 4) return;
      suppressClick = true;
      gallery.classList.add("is-dragging");
      var width = gallery.clientWidth;
      var cycle = Number(gallery.dataset.slideCount) * width;
      var offset = gallery.scrollLeft + delta - width;
      gallery.scrollLeft = width + ((offset % cycle) + cycle) % cycle;
      drag.lastX = e.clientX;
    });

    function endDrag(e) {
      trackGesture(e);
      if (gesture && gesture.id === e.pointerId) {
        if (e.type === "pointercancel") suppressClick = true;
        gesture = null;
      }
      if (!drag || drag.id !== e.pointerId) return;
      drag = null;
      gallery.classList.remove("is-dragging");
      scheduleWrap();
    }
    gallery.addEventListener("pointerup", endDrag);
    gallery.addEventListener("pointercancel", endDrag);
    gallery.addEventListener("lostpointercapture", endDrag);
    var stopAutoSlide = setupAutoSlide(card, gallery);
    return function () {
      clearTimeout(wrapTimer);
      stopAutoSlide();
    };
  }

  $("spAttractions").querySelectorAll(".sp-gallery").forEach(initGallery);
  $("spPanel").addEventListener("click", function (e) {
    var dot = e.target.closest("[data-gallery-index]");
    if (!dot) return;
    var gallery = dot.closest(".sp-suite-media").querySelector(".sp-gallery");
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var position = Number(dot.dataset.galleryIndex) + 1;
    gallery.scrollTo({ left: position * gallery.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
    setGalleryCurrent(gallery, position);
  });
  document.addEventListener("click", function (e) {
    var favorite = e.target.closest("[data-favorite]");
    if (favorite && ($("spAttractions").contains(favorite) || $("spPanel").contains(favorite))) {
      toggleFavorite(favorite);
      return;
    }
    var tab = e.target.closest("[data-pkg]");
    if (tab && $("spPackages").contains(tab)) {
      state.pkg = tab.dataset.pkg;
      state.villa = null;
      render();
      $("spTabs").querySelector('[data-pkg="' + state.pkg + '"]').focus({ preventScroll: true });
      return;
    }
    var button = e.target.closest("[data-villa]");
    var card = e.target.closest("[data-villa-card]");
    var target = button || card;
    if (!target || !$("spPackages").contains(target)) return;
    if (!button && e.target.closest('a, button, input, select, textarea, [contenteditable="true"]')) return;
    toggleVilla(button ? button.dataset.villa : card.dataset.villaCard);
  });
  render();
})();
