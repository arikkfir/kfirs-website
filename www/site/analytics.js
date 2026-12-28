// Counts visits with Google Analytics, only once the visitor agrees: until then Google's script isn't loaded, so nothing
// reaches Google and no cookie is set. The answer is remembered, and a button in the footer asks again.
(function () {
  "use strict";
  // Any other host, a branch's preview included, counts nothing and asks nothing.
  var measurementID = {
    "www.kfirs.com": "G-JCFCEMMMBX",
    "arikkfir.dev": "G-D12069W3W6",
    "arikkfir.me": "G-W08646JEJZ",
    "art-cbt.com": "G-3FFPN28GCQ"
  }[location.hostname];
  if (!measurementID) {
    return;
  }

  var texts = {
    en: {
      question: "Count your visit? If you agree, Google Analytics uses cookies to show how this site is used. If not, nothing is sent to Google.",
      accept: "Accept",
      decline: "Decline",
      reopen: "Cookies"
    },
    he: {
      question: "לספור את הביקור שלכם? אם תסכימו, Google Analytics ישתמש בעוגיות כדי להראות איך משתמשים באתר. אם לא, שום דבר לא יישלח ל-Google.",
      accept: "מסכימים",
      decline: "לא מסכימים",
      reopen: "עוגיות"
    }
  }[document.documentElement.lang];
  var banner = null;

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function startCounting() {
    window["ga-disable-" + measurementID] = false;
    if (window.dataLayer) {
      return;
    }
    window.dataLayer = [];
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", measurementID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // Not the parent domain, whose other subdomains would get the cookies too.
      cookie_domain: location.hostname
    });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementID;
    document.head.append(script);
  }

  function stopCounting() {
    window["ga-disable-" + measurementID] = true;
    document.cookie.split("; ").forEach(function (cookie) {
      var cookieName = cookie.split("=")[0];
      if (cookieName.indexOf("_ga") === 0) {
        document.cookie = cookieName + "=; path=/; max-age=0; domain=" + location.hostname;
      }
    });
  }

  function answer(value) {
    try {
      localStorage.setItem("analytics", value);
    } catch (storageErr) {
      // Storage is blocked: the answer holds until the page is left.
    }
    banner.remove();
    banner = null;
    if (value === "accepted") {
      startCounting();
    } else {
      stopCounting();
    }
  }

  function button(text, className, onClick) {
    var element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = text;
    element.addEventListener("click", onClick);
    return element;
  }

  function ask() {
    if (banner) {
      return;
    }
    banner = document.createElement("section");
    banner.className = "consent";
    banner.setAttribute("aria-label", texts.reopen);
    var question = document.createElement("p");
    question.textContent = texts.question;
    var actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      button(texts.accept, "btn btn-ghost", function () { answer("accepted"); }),
      button(texts.decline, "btn btn-ghost", function () { answer("declined"); })
    );
    banner.append(question, actions);
    document.body.append(banner);
  }

  // Google's script reports the address of every link out that is clicked, and these carry the message a visitor wrote.
  // It listens on the document, which such a click never reaches.
  function hideMessageLink(event) {
    if (event.target.closest('a[href^="https://wa.me/"], a[href^="mailto:"]')) {
      event.stopPropagation();
    }
  }
  document.body.addEventListener("click", hideMessageLink);
  document.body.addEventListener("auxclick", hideMessageLink);

  document.querySelector("footer p:last-child").append(" · ", button(texts.reopen, "consent-reopen", ask));

  var savedAnswer = null;
  try {
    savedAnswer = localStorage.getItem("analytics");
  } catch (storageErr) {
    // Storage is blocked: the visitor is asked on every page.
  }
  if (savedAnswer === "accepted") {
    startCounting();
  } else if (savedAnswer !== "declined") {
    ask();
  }
})();
