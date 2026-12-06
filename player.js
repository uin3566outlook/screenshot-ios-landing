const video = document.querySelector("video");
const consoleBar = document.querySelector(".console");
const chapters = [...document.querySelectorAll("[data-start]")];
const playButton = document.querySelector(".toggle-play");
const soundButton = document.querySelector(".toggle-sound");
const fullscreenButton = document.querySelector(".fullscreen");
const progress = document.querySelector(".progress");
if (!document.querySelector(".language-select") && window.matchMedia("(max-width: 540px)").matches) {
  video.poster = "hd-mobile-poster.jpg";
}
let pendingChapter;

const favoritePicker = document.querySelector(".favorite-picker");
const favoriteButtons = [...favoritePicker.querySelectorAll("[data-favorite]")];
const favoritePreviews = [...document.querySelectorAll("[data-preview]")];
for (const button of favoriteButtons) {
  button.addEventListener("click", () => {
    for (const option of favoriteButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    for (const preview of favoritePreviews) {
      preview.hidden = preview.dataset.preview !== button.dataset.favorite;
    }
  });
}
favoritePicker.hidden = false;

function syncButtons() {
  playButton.textContent = video.paused
    ? (playButton.dataset.startLabel ?? "播放")
    : (playButton.dataset.stopLabel ?? "暂停");
  soundButton.textContent = video.muted
    ? (soundButton.dataset.startLabel ?? "开启声音")
    : (soundButton.dataset.stopLabel ?? "静音");
}

function syncChapters() {
  const current = chapters.findLast((button) => Number(button.dataset.start) <= video.currentTime);
  for (const button of chapters) {
    button.setAttribute("aria-current", String(button === current));
  }
  if (Number.isFinite(video.duration)) progress.style.setProperty("--progress", video.currentTime / video.duration);
}

function play() {
  video.play().catch(syncButtons);
}

function goToChapter() {
  if (pendingChapter === undefined || video.readyState < 1) return;
  video.currentTime = pendingChapter;
  pendingChapter = undefined;
  syncChapters();
}

for (const button of chapters) {
  button.addEventListener("click", () => {
    pendingChapter = Number(button.dataset.start);
    goToChapter();
    play();
  });
}
playButton.addEventListener("click", () => {
  if (video.paused) play();
  else video.pause();
});
soundButton.addEventListener("click", () => {
  video.muted = !video.muted;
  if (!video.muted && video.paused) play();
});
if (document.fullscreenEnabled || typeof video.webkitEnterFullscreen === "function") {
  fullscreenButton.hidden = false;
  fullscreenButton.addEventListener("click", () => {
    if (document.fullscreenEnabled) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen();
  });
}
video.addEventListener("click", () => playButton.click());
video.addEventListener("play", syncButtons);
video.addEventListener("pause", syncButtons);
video.addEventListener("volumechange", syncButtons);
video.addEventListener("loadedmetadata", goToChapter);
video.addEventListener("timeupdate", syncChapters);
video.addEventListener("emptied", () => {
  progress.style.setProperty("--progress", 0);
  syncButtons();
  syncChapters();
});
document.addEventListener("clipshare-language", syncButtons);

consoleBar.hidden = false;
video.controls = false;
syncButtons();
