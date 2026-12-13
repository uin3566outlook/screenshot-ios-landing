(() => {
  const root = document.documentElement;
  const picker = document.querySelector(".language-select");
  const video = document.querySelector("video");
  const mobile = window.matchMedia("(max-width: 540px)");
  const preferenceKey = "clipshare.landing.language";
  let language = "en";

  const mediaURL = (file) => `media/${language}/${file}`;
  const demoVersion = "?v=demo-highlights-1";
  function updateDemo({ preservePlayback = false } = {}) {
    const time = preservePlayback ? video.currentTime : 0;
    const wasPlaying = preservePlayback && !video.paused;
    const suffix = mobile.matches ? "-mobile" : "";
    video.poster = mediaURL(`poster${suffix}.webp`) + demoVersion;
    const source = new URL(mediaURL(`demo${suffix}.mp4`) + demoVersion, location.href).href;
    if (video.src === source) return;
    video.src = source;
    if (time > 0) video.currentTime = time;
    if (wasPlaying) video.play().catch(() => {});
  }
  mobile.addEventListener("change", () => updateDemo({ preservePlayback: true }));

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
    if (location.protocol !== "file:") window.history.replaceState(window.history.state, "", url);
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
    document.querySelector('meta[name="description"]').content = copy.more.intro;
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
      element.href = `${element.dataset.legal}${suffix}.html`;
    }

    const playButton = document.querySelector(".toggle-play");
    const soundButton = document.querySelector(".toggle-sound");
    [playButton.dataset.startLabel, playButton.dataset.stopLabel,
      soundButton.dataset.startLabel, soundButton.dataset.stopLabel] = copy.player;
    if (changed) {
      for (const image of document.querySelectorAll("[data-local-media]")) {
        image.src = mediaURL(image.dataset.localMedia + ".webp");
      }
    }
    updateDemo();
    document.dispatchEvent(new Event("clipshare-language"));
  }

  render(normalize(queries.get("lang")) ?? normalize(readPreference()) ?? normalize(navigator.language) ?? "en");
  picker.disabled = false;
  picker.addEventListener("change", () => {
    render(normalize(picker.value) ?? "en");
    rememberPreference();
  });
})();
