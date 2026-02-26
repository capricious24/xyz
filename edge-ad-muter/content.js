(() => {
  const PRE_AD_VOLUME_KEY = "__edge_ad_muter_pre_ad_volume";
  const PRE_AD_MUTED_KEY = "__edge_ad_muter_pre_ad_muted";

  function getMainVideo() {
    return document.querySelector("video");
  }

  function isYouTubeAdPlaying() {
    const player = document.querySelector(".html5-video-player");
    if (player?.classList.contains("ad-showing")) {
      return true;
    }

    return Boolean(
      document.querySelector(".ytp-ad-player-overlay, .ytp-ad-text, .ytp-ad-duration-remaining")
    );
  }

  function isJioHotstarAdPlaying() {
    const adClassHints = [
      "[class*='ad-playing']",
      "[class*='adPlaying']",
      "[class*='ad-break']",
      "[class*='adBreak']",
      "[class*='vast']",
      "[id*='ad']"
    ];

    if (document.querySelector(adClassHints.join(","))) {
      return true;
    }

    const adLabel = Array.from(document.querySelectorAll("span,div,p")).some((node) => {
      const text = node.textContent?.trim().toLowerCase();
      return text === "ad" || text === "advertisement" || text === "ads";
    });

    return adLabel;
  }

  function isAdPlaying() {
    const host = window.location.hostname;

    if (host.includes("youtube.com")) {
      return isYouTubeAdPlaying();
    }

    if (host.includes("jiohotstar.com")) {
      return isJioHotstarAdPlaying();
    }

    return false;
  }

  function muteForAd(video) {
    if (!(PRE_AD_VOLUME_KEY in video)) {
      video[PRE_AD_VOLUME_KEY] = video.volume;
      video[PRE_AD_MUTED_KEY] = video.muted;
    }

    video.volume = 0;
    video.muted = true;
  }

  function restoreAfterAd(video) {
    if (!(PRE_AD_VOLUME_KEY in video)) {
      return;
    }

    const previousVolume = video[PRE_AD_VOLUME_KEY];
    const previousMuted = video[PRE_AD_MUTED_KEY];

    delete video[PRE_AD_VOLUME_KEY];
    delete video[PRE_AD_MUTED_KEY];

    video.volume = typeof previousVolume === "number" ? previousVolume : 1;
    video.muted = Boolean(previousMuted);
  }

  function tick() {
    const video = getMainVideo();
    if (!video) {
      return;
    }

    if (isAdPlaying()) {
      muteForAd(video);
    } else {
      restoreAfterAd(video);
    }
  }

  tick();
  setInterval(tick, 500);

  const observer = new MutationObserver(tick);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true
  });
})();
