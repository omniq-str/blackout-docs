/* ==========================================================================
   Blackout Legal Docs — Script de Navegação e Localização
   Zero cookies, zero rastreamento e zero chamadas de rede.
   Toda a navegação, conteúdo e leitura funcionam sem JavaScript.
   ========================================================================== */
(function () {
  "use strict";

  var SUPPORTED_LANGS = ["de", "en", "es", "fr", "it", "pt-br", "pt-pt", "ja", "ko"];

  /**
   * Mapeia o código de idioma do navegador para um dos 9 códigos suportados.
   */
  function detectPreferredLang() {
    var candidates = [];
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      candidates = navigator.languages;
    } else if (navigator.language) {
      candidates = [navigator.language];
    }

    for (var i = 0; i < candidates.length; i++) {
      var raw = String(candidates[i] || "").toLowerCase().trim();
      if (!raw) continue;

      if (raw === "pt-pt" || raw.indexOf("pt-pt-") === 0) return "pt-pt";
      if (raw === "pt-br" || raw === "pt" || raw.indexOf("pt-") === 0) return "pt-br";

      var base = raw.split("-")[0];
      if (SUPPORTED_LANGS.indexOf(base) !== -1) {
        return base;
      }
    }
    return "en";
  }

  /**
   * Navega imediatamente ao escolher outro idioma no seletor superior das páginas de documento.
   */
  function initLanguageSelect() {
    var select = document.getElementById("lang-select");
    if (!select) return;

    select.addEventListener("change", function () {
      var target = select.value;
      if (target && target.indexOf(".html") !== -1) {
        window.location.href = target;
      }
    });
  }

  /**
   * Destaca o tópico ativo no sumário lateral e fecha o sumário retrátil mobile após clique.
   */
  function initToc() {
    var mobileToc = document.querySelector(".toc-mobile");
    if (mobileToc) {
      var mobileLinks = mobileToc.querySelectorAll("a");
      for (var i = 0; i < mobileLinks.length; i++) {
        mobileLinks[i].addEventListener("click", function () {
          mobileToc.removeAttribute("open");
        });
      }
    }

    var desktopLinks = document.querySelectorAll(".toc-desktop a[href^='#']");
    if (desktopLinks.length === 0 || typeof window.IntersectionObserver !== "function") {
      return;
    }

    var linkMap = {};
    var sections = [];
    for (var j = 0; j < desktopLinks.length; j++) {
      var hash = desktopLinks[j].getAttribute("href");
      if (!hash || hash.length < 2) continue;
      var el = document.getElementById(hash.slice(1));
      if (el) {
        linkMap[el.id] = desktopLinks[j];
        sections.push(el);
      }
    }

    function setActive(id) {
      for (var k = 0; k < desktopLinks.length; k++) {
        desktopLinks[k].classList.remove("is-active");
      }
      if (linkMap[id]) {
        linkMap[id].classList.add("is-active");
      }
    }

    if (sections.length > 0) {
      setActive(sections[0].id);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            setActive(entries[e].target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-18% 0px -68% 0px",
        threshold: 0
      }
    );

    for (var s = 0; s < sections.length; s++) {
      observer.observe(sections[s]);
    }
  }

  /**
   * Personaliza os links principais da Central Legal (index.html) para o idioma detectado ou escolhido.
   */
  function initHubPage() {
    if (document.body.getAttribute("data-page") !== "hub") return;
    var dataEl = document.getElementById("hub-i18n");
    if (!dataEl) return;

    var i18n = null;
    try {
      i18n = JSON.parse(dataEl.textContent || "{}");
    } catch (_e) {
      return;
    }

    var select = document.getElementById("hub-lang-select");
    var subtitleEl = document.getElementById("hub-subtitle");
    var leadEl = document.getElementById("hub-lead");
    var privacyCard = document.getElementById("hub-card-privacy");
    var privacyTitle = document.getElementById("hub-privacy-title");
    var privacyDesc = document.getElementById("hub-privacy-desc");
    var privacyCta = document.getElementById("hub-privacy-cta");
    var termsCard = document.getElementById("hub-card-terms");
    var termsTitle = document.getElementById("hub-terms-title");
    var termsDesc = document.getElementById("hub-terms-desc");
    var termsCta = document.getElementById("hub-terms-cta");
    var langsHeadingEl = document.getElementById("hub-langs-title");

    function applyHubLang(lang) {
      var copy = i18n[lang] || i18n.en;
      if (!copy) return;

      if (select && select.value !== lang) select.value = lang;
      if (subtitleEl) subtitleEl.textContent = copy.subtitle;
      if (leadEl) leadEl.textContent = copy.lead;
      if (privacyTitle) privacyTitle.textContent = copy.privacyTitle;
      if (privacyDesc) privacyDesc.textContent = copy.privacyDesc;
      if (privacyCta) privacyCta.textContent = copy.readDoc + " →";
      if (privacyCard) privacyCard.setAttribute("href", "./" + lang + "/privacy.html");

      if (termsTitle) termsTitle.textContent = copy.termsTitle;
      if (termsDesc) termsDesc.textContent = copy.termsDesc;
      if (termsCta) termsCta.textContent = copy.readDoc + " →";
      if (termsCard) termsCard.setAttribute("href", "./" + lang + "/terms.html");

      if (langsHeadingEl) langsHeadingEl.textContent = copy.allLangs;

      var rows = document.querySelectorAll(".lang-row[data-lang]");
      for (var t = 0; t < rows.length; t++) {
        if (rows[t].getAttribute("data-lang") === lang) {
          rows[t].classList.add("is-current");
        } else {
          rows[t].classList.remove("is-current");
        }
      }
    }

    var initialLang = detectPreferredLang();
    applyHubLang(initialLang);

    if (select) {
      select.addEventListener("change", function () {
        applyHubLang(select.value);
      });
    }
  }

  initLanguageSelect();
  initToc();
  initHubPage();
})();
