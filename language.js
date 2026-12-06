(() => {
  const root = document.documentElement;
  const picker = document.querySelector(".language-select");
  const video = document.querySelector("video");
  const [mobileVideo, desktopVideo] = video.querySelectorAll("source");
  const mobile = window.matchMedia("(max-width: 540px)");
  const preferenceKey = "clipshare.landing.language";
  const legalBase = "https://uin3566outlook.github.io/screenshot-ios-landing/";
  let language = "en";

  const mediaURL = (file) => `media/${language}/${file}`;
  const updatePoster = () => { video.poster = mediaURL(mobile.matches ? "poster-mobile.webp" : "poster.webp"); };
  updatePoster();
  mobile.addEventListener("change", updatePoster);

  function readPreference() {
    try {
      return localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  }

  function rememberPreference() {
    try {
      localStorage.setItem(preferenceKey, language);
    } catch {
      // A locale in the URL still works when storage is unavailable.
    }
    const url = new URL(window.location.href);
    url.searchParams.set("lang", language);
    window.history.replaceState(window.history.state, "", url);
  }

  const catalog = clipShareLocales;
  const queries = new URLSearchParams(location.search);
  const keys = Object.keys(catalog);
  const normalize = (value) => {
    if (typeof value !== "string") return null;
    const key = value.toLowerCase().replaceAll("_", "-");
    if (/^zh-(tw|hk|mo)(-|$)/.test(key)) return "zh-Hant";
    if (/^pt(-|$)/.test(key)) return "pt-BR";
    return keys.find((locale) => locale.toLowerCase() === key) ??
      (key.startsWith("zh") ? "zh-Hans" : keys.find((locale) => key.startsWith(locale + "-"))) ??
      null;
  };

  function render(selected) {
    const copy = catalog[selected];
    const changed = language !== selected;
    language = selected;
    root.lang = language;
    root.dir = language === "ar" ? "rtl" : "ltr";
    document.title = copy.title;
    document.querySelector('meta[name="description"]').content = copy.hero[2];
    picker.value = language;
    picker.setAttribute("aria-label", copy.language);

    const message = (key) => key.split(".").reduce((value, property) => value[property], copy);
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = message(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll("[data-i18n-alt]")) {
      element.alt = message(element.dataset.i18nAlt);
    }
    for (const element of document.querySelectorAll("[data-i18n-label]")) {
      element.setAttribute("aria-label", message(element.dataset.i18nLabel));
    }
    for (const element of document.querySelectorAll("[data-legal]")) {
      const suffix = language === "en" ? "" : "-" + language;
      element.href = `${legalBase}${element.dataset.legal}${suffix}.html`;
    }

    const playButton = document.querySelector(".toggle-play");
    const soundButton = document.querySelector(".toggle-sound");
    [playButton.dataset.startLabel, playButton.dataset.stopLabel,
      soundButton.dataset.startLabel, soundButton.dataset.stopLabel] = copy.player;
    if (changed) {
      for (const image of document.querySelectorAll("[data-local-media]")) {
        image.src = mediaURL(image.dataset.localMedia + ".webp");
      }
      updatePoster();
      mobileVideo.src = mediaURL("demo-mobile.mp4");
      desktopVideo.src = mediaURL("demo.mp4");
      video.load();
    }
    document.dispatchEvent(new Event("clipshare-language"));
  }

  render(normalize(queries.get("lang")) ?? normalize(readPreference()) ?? "en");
  picker.disabled = false;
  picker.addEventListener("change", () => {
    render(normalize(picker.value) ?? "en");
    rememberPreference();
  });
})();
