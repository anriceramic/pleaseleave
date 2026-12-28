// Kuvien ja videoiden suurennus "The art" -osiossa (#sculptures).
// Klikkaus avaa ison näkymän, nuolet tai pyyhkäisy selaavat, Esc / klikkaus taustaan sulkee.
// Muokkaustilassa (?muokkaa) suurennuksessa on lisäksi "Vaihda"-nappi, joka vaihtaa kuvan tai videon.
(function () {
  var OSIO = "#sculptures";
  var muokkaus = /[?&#]muokkaa/.test(location.href);

  function kohteet() {
    return Array.prototype.slice.call(document.querySelectorAll(OSIO + " figure img, " + OSIO + " figure video"));
  }
  function esikatselussa() {
    var p = document.getElementById("muokkaus-palkki");
    return p && p.dataset.esikatselu === "1";
  }

  var tausta = document.createElement("div");
  tausta.id = "katselu";
  tausta.setAttribute("role", "dialog");
  tausta.setAttribute("aria-modal", "true");
  tausta.setAttribute("aria-label", "Enlarged view");
  tausta.hidden = true;
  tausta.innerHTML =
    '<button class="katselu-kiinni" type="button" aria-label="Close">\u00d7</button>' +
    '<button class="katselu-ed" type="button" aria-label="Previous">\u2039</button>' +
    '<figure class="katselu-sisalto"></figure>' +
    '<button class="katselu-seur" type="button" aria-label="Next">\u203a</button>';
  document.body.appendChild(tausta);
  var sisalto = tausta.querySelector(".katselu-sisalto");

  var lista = [], nyt = 0, aiempiFokus = null;

  function nayta(i) {
    nyt = (i + lista.length) % lista.length;
    var lahde = lista[nyt];
    sisalto.textContent = "";
    var el;
    if (lahde.tagName === "VIDEO") {
      el = document.createElement("video");
      el.src = lahde.currentSrc || lahde.src;
      el.autoplay = true; el.loop = true; el.muted = true; el.controls = true;
      el.setAttribute("playsinline", "");
    } else {
      el = document.createElement("img");
      el.src = lahde.currentSrc || lahde.src;
      el.alt = lahde.alt || "";
    }
    sisalto.appendChild(el);
    var kuvateksti = lahde.closest("figure") && lahde.closest("figure").querySelector("figcaption");
    var t = kuvateksti ? kuvateksti.textContent.trim() : "";
    if (t) {
      var fc = document.createElement("figcaption");
      fc.textContent = t;
      sisalto.appendChild(fc);
    }
    if (muokkaus && window.muokkausVaihdaMedia && !esikatselussa()) {
      var vaihda = document.createElement("button");
      vaihda.type = "button";
      vaihda.className = "katselu-vaihda";
      vaihda.textContent = lahde.tagName === "VIDEO" ? "Vaihda video" : "Vaihda kuva";
      vaihda.addEventListener("click", function (e) {
        e.stopPropagation();
        sulje();
        window.muokkausVaihdaMedia(lahde);
      });
      sisalto.appendChild(vaihda);
    }
    var monta = lista.length > 1;
    tausta.querySelector(".katselu-ed").hidden = !monta;
    tausta.querySelector(".katselu-seur").hidden = !monta;
  }
  function avaa(el) {
    lista = kohteet();
    aiempiFokus = document.activeElement;
    tausta.hidden = false;
    document.documentElement.classList.add("katselu-auki");
    nayta(lista.indexOf(el));
    tausta.querySelector(".katselu-kiinni").focus();
  }
  function sulje() {
    tausta.hidden = true;
    sisalto.textContent = "";
    document.documentElement.classList.remove("katselu-auki");
    if (aiempiFokus && aiempiFokus.focus) aiempiFokus.focus();
  }

  document.addEventListener("click", function (e) {
    if (!tausta.hidden) return;
    var el = e.target.closest(OSIO + " figure img, " + OSIO + " figure video");
    if (!el) return;
    e.preventDefault();
    avaa(el);
  });
  tausta.addEventListener("click", function (e) {
    if (e.target.closest(".katselu-ed")) return nayta(nyt - 1);
    if (e.target.closest(".katselu-seur")) return nayta(nyt + 1);
    if (e.target.closest(".katselu-kiinni") || e.target === tausta) sulje();
  });
  document.addEventListener("keydown", function (e) {
    if (tausta.hidden) return;
    if (e.key === "Escape") sulje();
    else if (e.key === "ArrowLeft") nayta(nyt - 1);
    else if (e.key === "ArrowRight") nayta(nyt + 1);
  });
  var alkuX = null;
  tausta.addEventListener("touchstart", function (e) { alkuX = e.touches[0].clientX; }, { passive: true });
  tausta.addEventListener("touchend", function (e) {
    if (alkuX === null) return;
    var dx = e.changedTouches[0].clientX - alkuX;
    alkuX = null;
    if (Math.abs(dx) > 50) nayta(nyt + (dx < 0 ? 1 : -1));
  });

  // Klikattavuus näkyviin.
  document.documentElement.classList.add("katselu-kaytossa");
})();
