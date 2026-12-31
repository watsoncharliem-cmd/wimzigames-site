// Friend invite page: wimzigames.com/f/CODE (also /f/?c=CODE). Used by /f/index.html and /404.html.
// The game makes these links (FriendLinks.cs) and adds the friend automatically:
//  - app installed: the "Open Wimzi Solitaire" button opens wimzi://friend/CODE
//  - Android: the page jumps straight to the game (installed) or Google Play (the code rides along
//    and the game reads it on first launch); add ?stay to the link to see the page itself
//  - iPhone: the App Store button works once APP_STORE_LIVE is true in /store.js (until then: "Coming soon")
//  - iPhone, not installed: the App Store passes nothing through, so the page shows the code to type in
(function () {
  // The App Store switch is shared with the home page: /store.js (loaded before this file)
  var APP_STORE_URL = window.APP_STORE_LIVE ? (window.APP_STORE_URL || "") : "";
  var PACKAGE = "com.wimzigames.solitaire";

  function codeFromLocation() {
    var q = new URLSearchParams(location.search).get("c");
    var m = location.pathname.match(/^\/f\/([A-Za-z0-9]{4,10})\/?$/);
    var c = (q || (m && m[1]) || "").trim().toUpperCase();
    return /^[A-Z0-9]{4,10}$/.test(c) ? c : "";
  }

  var code = /^\/f\/(?:[A-Za-z0-9]{4,10}\/?)?$/.test(location.pathname) ? codeFromLocation() : "";
  var invite = document.getElementById("invite");
  var notFound = document.getElementById("notfound");
  var isFriendPath = /^\/f(\/|$)/.test(location.pathname);
  if (!code) {
    if (invite) invite.hidden = true;
    if (notFound) notFound.hidden = false;
    if (notFound && isFriendPath) {
      var h = notFound.querySelector("h1"); if (h) h.textContent = "This invite link isn't complete";
      var p = notFound.querySelector("p"); if (p) p.textContent = "Ask your friend to send it again, or add them in the game with their friend code.";
    }
    return;
  }
  if (notFound) notFound.hidden = true;
  if (invite) invite.hidden = false;
  document.title = "Join me on Wimzi Solitaire!";

  document.querySelectorAll("[data-code]").forEach(function (el) { el.textContent = code; });

  var ua = navigator.userAgent || "";
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  var referrer = encodeURIComponent("utm_source=friend&utm_medium=referral&utm_campaign=friend_invite&utm_content=" + code);
  var playUrl = "https://play.google.com/store/apps/details?id=" + PACKAGE + "&referrer=" + referrer;
  var play = document.getElementById("google-play");
  play.href = playUrl;

  // Android: one link that opens the game if it's installed (friend added), else Google Play (code kept).
  var intentUrl = "intent://friend/" + code + "#Intent;scheme=wimzi;package=" + PACKAGE +
                  ";S.browser_fallback_url=" + encodeURIComponent(playUrl) + ";end";
  var open = document.getElementById("open-app");
  open.href = isAndroid ? intentUrl : "wimzi://friend/" + code;

  var apple = document.getElementById("app-store");
  if (APP_STORE_URL) apple.href = APP_STORE_URL;
  else { apple.removeAttribute("href"); apple.classList.add("soon"); apple.querySelector("small").textContent = "Coming soon"; }

  // Put this phone's store first
  var stores = document.getElementById("stores");
  if (isAndroid && stores) stores.insertBefore(play, stores.firstChild);
  document.getElementById("ios-steps").hidden = isAndroid;
  document.getElementById("android-note").hidden = isIOS;

  // The OS handles verified links before this page loads. Keep a manual app link
  // for older clients and browsers that open invitations in a web view.
  var auto = !new URLSearchParams(location.search).has("stay");
  if (auto && isAndroid && document.visibilityState !== "hidden") location.replace(playUrl);
  if (isIOS) {
    var instructions = document.querySelector("#invite > p");
    if (instructions) instructions.textContent = "Already playing? Tap Open it. New to Wimzi? Save your friend code first, then use it in Friends → Add friend after installing.";
  }

  var copy = document.getElementById("copy-code");
  function manualCopy() {
    var range = document.createRange();
    range.selectNodeContents(document.querySelector("[data-code]"));
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = "Select the code and copy";
  }
  copy.addEventListener("click", function () {
    var done = function () { copy.textContent = "Copied!"; setTimeout(function () { copy.textContent = "Copy code"; }, 1600); };
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, manualCopy);
      else manualCopy();
    } catch (_) { manualCopy(); }
  });
})();
