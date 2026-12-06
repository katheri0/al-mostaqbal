var BLOCKED_TIME = "hot_blocker_blocked_time";
var BLOCKED_FORE = "hot_blocker_block_minutes";
var FAIL_COUNTER = "hot_blocker_counter";
var $block = document.getElementById("block");

function incrementCounter() {
  var blockMinutes = hotspotConfig["block-time"] != null ? hotspotConfig["block-time"] : 5;
  var current = getCookieOrNull(FAIL_COUNTER);
  var next = parseInt(current != null ? current : 0, 10) + 1;
  setCookie(FAIL_COUNTER, next, blockMinutes);
  return next;
}

function checkFailsCount(err, fails) {
  var blockMinutes = hotspotConfig["block-time"] != null ? hotspotConfig["block-time"] : 5;
  var warnWhen = hotspotConfig["warn-when"] != null ? hotspotConfig["warn-when"] : 3;
  var tryCount = hotspotConfig["try-count"] != null ? hotspotConfig["try-count"] : 5;
  var remaining = tryCount - fails;

  if (fails >= warnWhen && remaining > 0) {
    var msg = hotspotConfig["warn-message"] != null ? hotspotConfig["warn-message"] : "";
    msg = msg
      .split("{{restTryCount}}").join(String(remaining))
      .split("{{tryCount}}").join(String(tryCount))
      .split("{{warnWhen}}").join(String(warnWhen))
      .split("{{tryCounter}}").join(String(fails))
      .split("{{blockTime}}").join(String(blockMinutes));
    var errEl = document.getElementById("error");
    if (errEl) errEl.innerText = msg;
    if (typeof showErrorPopup === "function") showErrorPopup();
  } else if (fails >= tryCount) {
    var now = timeStamp();
    setCookie(BLOCKED_TIME, now, blockMinutes);
    setCookie(BLOCKED_FORE, blockMinutes, blockMinutes);
    redirectToBlockPage();
  }
}

function resetCounter() {
  setCookie(BLOCKED_TIME, "", 0);
  setCookie(FAIL_COUNTER, "", 0);
}

function redirectToBlockPage() {
  if ($block != null) {
    if (typeof showParentElement === "function") {
      showParentElement(typeof $loginSubmit !== "undefined" ? $loginSubmit : null, $block);
    }
    initCountDown(document.querySelector("span[count-down-span]"));
  } else if (window.location.pathname.indexOf("/pages/") !== -1) {
    window.location.href = "error.html?blocked=1";
  }
}

function checkIsBlocked() {
  if (getCookieOrNull(BLOCKED_TIME) == null) return false;
  redirectToBlockPage();
  return true;
}

function setCookie(name, value, minutes) {
  var d = new Date();
  d.setTime(d.getTime() + 60000 * minutes);
  document.cookie = name + "=" + value + ";expires=" + d.toUTCString() + ";path=/";
}

function getCookieOrNull(name) {
  var cookies = document.cookie.split(";");
  for (var i = 0; i < cookies.length; i++) {
    var parts = cookies[i].trim().split("=");
    if (parts[0] === name) return parts[1];
  }
  return null;
}

function timeStamp() {
  return Math.floor(new Date().getTime());
}

function initCountDown(targetSpan) {
  if (!targetSpan) return;
  var blockedAt = getCookieOrNull(BLOCKED_TIME);
  if (blockedAt === null) {
    if (typeof showLoginPage === "function") showLoginPage();
    hideBlockPage();
    return;
  }

  var unblockAt = 60000 * getCookieOrNull(BLOCKED_FORE) + parseInt(blockedAt, 10);
  var updateTimer = function () {
    var diff = unblockAt - timeStamp();
    var mins = Math.floor((diff % 3600000) / 60000);
    var secs = Math.floor((diff % 60000) / 1000);
    targetSpan.innerHTML = (mins < 0 ? 0 : mins) + " دقائق و " + (secs < 0 ? 0 : secs) + " ثانية";
    if (diff < 0) {
      clearInterval(intervalId);
      if (typeof showLoginPage === "function") showLoginPage();
      hideBlockPage();
    }
  };
  updateTimer();
  var intervalId = setInterval(updateTimer, 1000);
}

function hideBlockPage() {
  if ($block != null) {
    $block.style.display = "none";
    $block.classList.add("inactive");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  $block = document.getElementById("block");
  checkIsBlocked();
}, false);
