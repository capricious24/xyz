const DEFAULT_SETTINGS = {
  shiftFeedDown: false,
  hideAds: false,
  hideExplore: false,
  hideReels: false,
  hideComments: false,
  hideLikes: false,
  hideSuggestedPosts: false,
  hidePosts: false,
  hideStories: false,
  hideMessages: false,
  hideSuggestedAccounts: false,
  hideNotificationBadges: false,
  disableAutoplayVideos: false,
  limitFeedLength: false,
  feedLimit: 20,
  sessionTimerDisplay: false,
  sessionMinutes: 30,
  intentGate: false,
  messageOnlyMode: false,
  storyOnlyMode: false,
  hideStoryNotificationRings: false,
  blockAlgorithmicRecommendations: false
};

let settings = { ...DEFAULT_SETTINGS };
let observer;
let sessionStart = Date.now();
let timerInterval;
let styleEl;
let intentGateShown = false;

const RECOMMENDATION_TEXT = [
  "suggested for you",
  "because you watched",
  "related posts",
  "recommended",
  "you might like"
];

function textIncludes(node, options) {
  const text = node?.innerText?.toLowerCase() || "";
  return options.some((opt) => text.includes(opt));
}

function hideElement(el) {
  if (!el) return;
  el.style.setProperty("display", "none", "important");
}

function removeSponsoredPosts() {
  if (!settings.hideAds) return;
  document.querySelectorAll("article, div[role='presentation']").forEach((item) => {
    if (textIncludes(item, ["sponsored"])) {
      hideElement(item.closest("article") || item);
    }
  });
}

function removeRecommendedSections() {
  if (!(settings.hideSuggestedPosts || settings.hideSuggestedAccounts || settings.blockAlgorithmicRecommendations)) {
    return;
  }

  document.querySelectorAll("section, article, div").forEach((node) => {
    if (
      (settings.hideSuggestedPosts && textIncludes(node, ["suggested posts"])) ||
      (settings.hideSuggestedAccounts && textIncludes(node, ["suggested for you", "follow"])) ||
      (settings.blockAlgorithmicRecommendations && textIncludes(node, RECOMMENDATION_TEXT))
    ) {
      hideElement(node);
    }
  });
}

function enforceFeedLimit() {
  const posts = [...document.querySelectorAll("main article")];

  posts.forEach((post, index) => {
    if (settings.hidePosts) {
      hideElement(post);
      return;
    }

    if (settings.limitFeedLength && index >= settings.feedLimit) {
      hideElement(post);
    } else {
      post.style.removeProperty("display");
    }
  });
}

function disableAutoplay() {
  if (!settings.disableAutoplayVideos) return;
  document.querySelectorAll("video").forEach((video) => {
    video.autoplay = false;
    video.loop = false;
    video.pause();
  });
}

function ensureIntentGate() {
  const existing = document.getElementById("unhook-intent-gate");
  if (!settings.intentGate) {
    existing?.remove();
    return;
  }

  if (intentGateShown || existing) return;
  intentGateShown = true;

  const overlay = document.createElement("div");
  overlay.id = "unhook-intent-gate";
  overlay.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:2147483647",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "background:rgba(0,0,0,0.75)"
  ].join(";");

  overlay.innerHTML = `
    <div style="background:#fff;padding:20px;border-radius:12px;max-width:360px;width:90%;font-family:Arial,sans-serif;">
      <h2 style="margin:0 0 8px 0;font-size:18px;">Why are you opening Instagram?</h2>
      <p style="margin:0 0 12px 0;font-size:14px;color:#333;">Set an intention before continuing.</p>
      <input id="unhook-intent-input" placeholder="Reply to messages, check a profile, etc." style="width:100%;padding:10px;box-sizing:border-box;margin-bottom:10px;" />
      <button id="unhook-intent-continue" style="width:100%;padding:10px;background:#0095f6;color:#fff;border:none;border-radius:8px;cursor:pointer;">Continue</button>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector("#unhook-intent-continue").addEventListener("click", () => {
    const value = overlay.querySelector("#unhook-intent-input").value.trim();
    if (!value) return;
    overlay.remove();
  });
}

function ensureSessionTimer() {
  let badge = document.getElementById("unhook-session-timer");

  if (!settings.sessionTimerDisplay) {
    badge?.remove();
    clearInterval(timerInterval);
    timerInterval = undefined;
    return;
  }

  if (!badge) {
    badge = document.createElement("div");
    badge.id = "unhook-session-timer";
    badge.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#111;color:#fff;padding:8px 10px;border-radius:18px;font-size:12px;font-family:Arial,sans-serif;";
    document.body.appendChild(badge);
  }

  const render = () => {
    const elapsedMs = Date.now() - sessionStart;
    const elapsedMinutes = Math.floor(elapsedMs / 60000);
    const remaining = Math.max(0, settings.sessionMinutes - elapsedMinutes);
    badge.textContent = `Session left: ${remaining}m`;
    badge.style.background = remaining > 0 ? "#111" : "#b00020";
  };

  render();

  if (!timerInterval) {
    timerInterval = setInterval(render, 1000);
  }
}

function buildStyleText() {
  const rules = [];
  if (settings.shiftFeedDown) rules.push("main[role='main'] { margin-top: 100vh !important; }");
  if (settings.hideExplore) rules.push("a[href='/explore/'], a[href*='/explore/'] { display: none !important; }");
  if (settings.hideReels) rules.push("a[href='/reels/'], a[href*='/reels/'] { display: none !important; }");
  if (settings.hideComments) rules.push("section[role='group'] button[aria-label*='Comment'] { display: none !important; }");
  if (settings.hideLikes) rules.push("section[role='group'] button[aria-label*='Like'], section[role='group'] span { visibility: hidden !important; }");
  if (settings.hideStories) rules.push("header + div, [aria-label='Stories'] { display: none !important; }");
  if (settings.hideMessages) rules.push("a[href='/direct/inbox/'], a[href*='/direct/inbox/'] { display: none !important; }");
  if (settings.hideNotificationBadges) rules.push("[aria-label*='notifications'] span, [aria-label*='unread'] { display: none !important; }");
  if (settings.hideStoryNotificationRings) rules.push("canvas, [style*='linear-gradient'][style*='border'] { display: none !important; }");

  if (settings.messageOnlyMode) {
    rules.push("main, nav a:not([href*='/direct/inbox/']) { display:none !important; }");
    rules.push("a[href*='/direct/inbox/'] { display:flex !important; }");
  }

  if (settings.storyOnlyMode) {
    rules.push("main article, nav a[href*='/direct/inbox/'], nav a[href*='/explore/'], nav a[href*='/reels/'] { display:none !important; }");
  }

  return rules.join("\n");
}

function applyCssRules() {
  const css = buildStyleText();
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "unhook-style";
    document.documentElement.appendChild(styleEl);
  }

  styleEl.textContent = css;
}

function applyAll() {
  applyCssRules();
  removeSponsoredPosts();
  removeRecommendedSections();
  enforceFeedLimit();
  disableAutoplay();
  ensureIntentGate();
  ensureSessionTimer();
}

async function refreshSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  settings = { ...DEFAULT_SETTINGS, ...stored };
  applyAll();
}

function startObserver() {
  if (observer) observer.disconnect();

  observer = new MutationObserver(() => {
    applyAll();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "UNHOOK_SETTINGS_UPDATED") {
    refreshSettings();
  }
});

refreshSettings();
startObserver();
