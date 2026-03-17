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

const TOGGLES = [
  ["shiftFeedDown", "Shift Feed Down"],
  ["hideAds", "Hide Ads"],
  ["hideExplore", "Hide Explore"],
  ["hideReels", "Hide Reels"],
  ["hideComments", "Hide Comments"],
  ["hideLikes", "Hide Likes"],
  ["hideSuggestedPosts", "Hide Suggested Posts"],
  ["hidePosts", "Hide Posts"],
  ["hideStories", "Hide Stories"],
  ["hideMessages", "Hide Messages"],
  ["hideSuggestedAccounts", "Hide Suggested Accounts"],
  ["hideNotificationBadges", "Hide Notification Badges"],
  ["disableAutoplayVideos", "Disable Autoplay Videos"],
  ["limitFeedLength", "Limit Feed Length"],
  ["sessionTimerDisplay", "Session Timer Display"],
  ["intentGate", "Intent Gate"],
  ["messageOnlyMode", "Message Only Mode"],
  ["storyOnlyMode", "Story Only Mode"],
  ["hideStoryNotificationRings", "Hide Story Notification Rings"],
  ["blockAlgorithmicRecommendations", "Block Algorithmic Recommendations"]
];

const controlsEl = document.getElementById("controls");
const template = document.getElementById("toggle-template");
const feedLimitEl = document.getElementById("feedLimit");
const sessionMinutesEl = document.getElementById("sessionMinutes");

async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

async function saveSettings(partial) {
  await chrome.storage.sync.set(partial);
  await notifyActiveInstagramTab();
}

async function notifyActiveInstagramTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.includes("instagram.com")) {
    return;
  }

  try {
    await chrome.tabs.sendMessage(tab.id, { type: "UNHOOK_SETTINGS_UPDATED" });
  } catch (error) {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
    await chrome.tabs.sendMessage(tab.id, { type: "UNHOOK_SETTINGS_UPDATED" });
  }
}

function renderToggles(settings) {
  TOGGLES.forEach(([key, label]) => {
    const row = template.content.firstElementChild.cloneNode(true);
    const input = row.querySelector("input");

    row.querySelector(".toggle-label").textContent = label;
    input.checked = Boolean(settings[key]);
    input.addEventListener("change", () => saveSettings({ [key]: input.checked }));

    controlsEl.appendChild(row);
  });
}

async function init() {
  const settings = await getSettings();
  renderToggles(settings);

  feedLimitEl.value = String(settings.feedLimit);
  sessionMinutesEl.value = String(settings.sessionMinutes);

  feedLimitEl.addEventListener("change", () => {
    saveSettings({ feedLimit: Number(feedLimitEl.value) || DEFAULT_SETTINGS.feedLimit });
  });

  sessionMinutesEl.addEventListener("change", () => {
    const value = Math.min(180, Math.max(1, Number(sessionMinutesEl.value) || DEFAULT_SETTINGS.sessionMinutes));
    sessionMinutesEl.value = String(value);
    saveSettings({ sessionMinutes: value });
  });
}

init();
