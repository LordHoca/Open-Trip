/* promo.js — menampilkan bonus gratis 1 drone + 1 kamera + S&K di #promoMount */
(function () {
  var el = document.getElementById("promoMount");
  if (!el) return;
  var tnc = [
    "Bonus gratis 1 drone dan 1 kamera berlaku <strong>khusus untuk 1 trip pertama di hari yang sama</strong>.",
    "Trip pertama ditentukan berdasarkan urutan pemesanan pada tanggal keberangkatan yang sama. Trip berikutnya di hari itu tidak mendapat bonus.",
    "Bonus berlaku untuk seluruh pulau yang tersedia di RFA Trip Pulau Seribu, selama paket dipesan melalui RFA.",
    "Ketersediaan bonus, teknis penggunaan, dan jadwal dikonfirmasi oleh admin RFA saat pemesanan.",
    "Penggunaan drone mengikuti kondisi cuaca serta aturan area di lokasi, sehingga dapat disesuaikan demi keselamatan.",
    "RFA berhak mengubah syarat dan ketentuan sewaktu-waktu. Info terbaru ada pada admin RFA."
  ];
  el.innerHTML =
    '<section class="promo" aria-labelledby="promoTitle">' +
    '<div class="promo__head"><span class="promo__badge">Bonus Gratis</span>' +
    '<h3 id="promoTitle">Free 1 Drone + 1 Kamera di Setiap Pulau</h3></div>' +
    "<p>Setiap pemesanan trip bersama RFA mendapat bonus 1 drone dan 1 kamera untuk mengabadikan momen liburanmu. Bonus berlaku untuk 1 trip pertama di hari yang sama.</p>" +
    "<details><summary>Syarat &amp; Ketentuan</summary><ol>" +
    tnc.map(function (t) { return "<li>" + t + "</li>"; }).join("") +
    "</ol></details></section>";
})();
