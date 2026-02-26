# Edge Extension: Ad Auto-Muter (YouTube + JioHotstar)

This Microsoft Edge extension automatically mutes the page video when an ad is detected on:

- YouTube
- JioHotstar

When the ad ends, it restores the previous volume/mute state.

## Important limitation

Browser extensions cannot directly change your operating system's **global computer volume** for security reasons.

So this extension mutes the site video element/tab audio instead, which is the closest possible behavior inside Edge.

## Install in Edge (Developer Mode)

1. Open `edge://extensions` in Microsoft Edge.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `edge-ad-muter`.

## How it works

- Runs a content script on YouTube and JioHotstar pages.
- Detects ad-related DOM markers.
- Sets video volume to `0` and `muted=true` during ads.
- Restores your prior volume settings after ads end.
