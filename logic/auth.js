var TEST_PASSWORD = "123456789";
var TEST_SESSION_KEY = "hotspot_test_logged_in";
var TEST_USER_KEY = "hotspot_test_user";
var TEST_SPEED_KEY = "hotspot_test_speed";
var TEST_UPDATE_KEY = "hotspot_test_update";
var TEST_WHATS_KEY = "hotspot_test_whats";
var TEST_START_KEY = "hotspot_test_start";

var $loginData;
var animating = false;
var submitPhase2 = 0;
var logoutPhase1 = 0;
var $domain = "";
var $login = document.getElementById("login");
var $status = document.getElementById("status");
var $loginSubmit = document.querySelector(".login-submit");
var loggedIn = false;
var intervalStatus = false;
var $passwordField = document.login ? document.login.querySelector("input[password-field]") : null;
var $advImage = document.querySelector("[hot-adv-img]");
var errorCount = 0;
var $errorContainer = document.querySelector(".error-container");
var currentSpeedClass = "";
var $statusflag = true;
var un = "";
var updatevalu = "";

function showParentElement(triggerBtn, targetEl) {
  if (triggerBtn) triggerBtn.classList.add("success");
  setTimeout(function () {
    if (!targetEl) return;
    targetEl.style.display = "block";
    getComputedStyle(targetEl).top;
    targetEl.classList.add("active");
  }, submitPhase2);

  setTimeout(function () {
    if ($status && $status.classList.contains("active") && targetEl !== $status) {
      hideStatusPage();
    } else if ($login) {
      hideLoginPage();
    }
    animating = false;
    if (triggerBtn) {
      triggerBtn.classList.remove("success");
      triggerBtn.classList.remove("processing");
    }
  }, Math.max(0, submitPhase2 - 70));
}

function hideLoginPage() {
  if (!$login) return;
  $login.style.display = "none";
  $login.classList.add("inactive");
}

function hideStatusPage() {
  if (!$status) return;
  $status.style.display = "none";
  $status.classList.remove("active");
}

function enc(b64) {
  var text = atob(b64);
  return decodeURIComponent(escape(text));
}

function showLoginPage() {
  if (loggedIn && $status) {
    showStatusPage();
    return;
  }
  if ($login) {
    $login.style.visibility = "visible";
    $login.style.display = "block";
    getComputedStyle($login).top;
    $login.classList.remove("inactive");
  }
}

function showStatusPage() {
  if ($status) {
    showParentElement(null, $status);
  }
}

function toArabicTime(val) {
  if (val === "") return "";
  var rest = val;
  var d = "", h = "", m = "", s = "";
  if (val.indexOf("d") >= 0) {
    var partsD = rest.split("d");
    d = partsD[0] !== "" ? partsD[0] + " يوم " : "";
    rest = partsD[1] || "";
  }
  if (val.indexOf("h") >= 0) {
    var partsH = rest.split("h");
    h = partsH[0] !== "" ? partsH[0] + " ساعة " : "";
    rest = partsH[1] || "";
  }
  if (val.indexOf("m") >= 0) {
    var partsM = rest.split("m");
    m = partsM[0] !== "" ? partsM[0] + " دقيقة " : "";
    rest = partsM[1] || "";
  }
  if (val.indexOf("s") >= 0) {
    var partsS = rest.split("s");
    s = partsS[0] !== "" ? partsS[0] + " ثانية " : "";
  }
  return d + h + m + s;
}

function toArabicBytes(bytes) {
  var num = Number(bytes);
  if (num < 1024) return num + " بايت ";
  if (num < 1048576) return Math.round(num / 1024) + " كيلوبايت ";
  if (num < 1073741824) return Math.round(num / 1048576) + " ميجابايت ";
  return (num / 1073741824).toFixed(2) + " جيجابايت ";
}

function hideHalfCard(code) {
  code = code.toLowerCase();
  if (code.indexOf("t-") >= 0) return "تجربة مجانية";
  if (code.indexOf(":") >= 0) return "اشتراك";
  var half = Math.ceil(code.length / 2);
  return code.substring(0, half) + "*".repeat(half);
}

function toArabicError(err) {
  var map = {
    "user&not found": "أن هذا الحساب غير موجود أو قد انتهت صلاحية ، حاول مرة اخرى",
    "simultaneous session limit reached|no more sessions are allowed": "المعذرة ، هذا الكرت مستخدم حالياً في جهاز آخر, او انك كنت متصلا في مودم اخر .. يرجى تعديل اعدادات الوايرلس الى ماك الهاتف",
    "invalid password": "تاكد من كتابة كلمة المرور بشكل صحيح",
    "uptime limit reached|No more online time|uptime limit": "عذراً لقد انتهى الوقت المتاح لك",
    "traffic limit|transfer limit reached": "لقد انتهى رصيد هذا الحساب",
    "invalid username or password|not found": "أسم المستخدم أو كلمة المرور غير صحيحة، الرجاء المحاولة مرة اخرى",
    "no valid profile found": "لقد انتهت صلاحية هذا الكرت",
    "invalid Calling-Station-Id": "هذا الحساب مقترن بجهاز آخر!",
    "server&is&not&responding": "هذا الحساب غير موجود, يرجى التأكد والمحاولة مرة اخرى",
    "web&browser&did&not&send": "يرجى محاولة ادخال الكرت مرة اخرى",
    "allowed to log in from this MAC": "لايحق لك استخدام هذا الكرت, الكرت محجوز لمستخدم اخر!"
  };
  var message = "حصل خطأ: " + err;
  var hasToken = function (tok) { return err.indexOf(tok) !== -1; };

  for (var pattern in map) {
    if (!Object.prototype.hasOwnProperty.call(map, pattern)) continue;
    if (pattern.indexOf("&") !== -1) {
      if (pattern.split("&").every(hasToken)) { message = map[pattern]; break; }
    } else if (pattern.indexOf("|") !== -1) {
      if (pattern.split("|").some(hasToken)) { message = map[pattern]; break; }
    } else if (err.indexOf(pattern) !== -1) {
      message = map[pattern];
      break;
    }
  }
  return message;
}

function toArabicSpeed(speedCode) {
  if (speedCode === "") return "سرعة متوسطة";
  var speedSelect = document.getElementById("speed");
  if (speedSelect) {
    for (var i = 1; i < speedSelect.options.length; i++) {
      if (speedSelect.options[i].value === speedCode) {
        return speedSelect.options[i].text;
      }
    }
  }
  var fallback = {
    economic: "سرعة أقتصادية",
    normal: "سرعة عادية",
    middle: "سرعة متوسطة",
    high: "سرعة عالية",
    very: "سرعة عالية جدا",
    hsuser: "سرعة افتراضية"
  };
  return fallback[speedCode] || "سرعة متوسطة";
}

function toArabicUpdate(code) {
  return code === "Uoff" ? "تم أيقافها" : "تم تفعيلها";
}

function dsplit(str, index) {
  if (!str || str.length < 2) return "";
  var parts = str.split("_");
  return index >= 0 && index < parts.length ? parts[index] : "";
}

function showErrorPopup() {
  if (!$errorContainer) return;
  $errorContainer.classList.add("active");
  setTimeout(function () {
    $errorContainer.classList.add("zoom");
  }, 10);
}

function hideErrorPopup() {
  if (!$errorContainer) return;
  $errorContainer.classList.remove("active");
  $errorContainer.classList.remove("zoom");
}

function getQueryParams(url) {
  var query = url.indexOf("?") !== -1 ? url.split("?")[1] : "";
  var out = {};
  if (!query) return out;
  var pairs = query.split("&");
  for (var i = 0; i < pairs.length; i++) {
    var kv = pairs[i].split("=");
    out[decodeURIComponent(kv[0])] = kv[1] !== undefined ? decodeURIComponent(kv[1]) : "";
  }
  return out;
}

function getTestStatusPayload() {
  var user = sessionStorage.getItem(TEST_USER_KEY) || TEST_PASSWORD;
  var speed = sessionStorage.getItem(TEST_SPEED_KEY) || "very";
  var upd = sessionStorage.getItem(TEST_UPDATE_KEY) || "Uon";
  var whats = sessionStorage.getItem(TEST_WHATS_KEY) === "1";
  var startTs = parseInt(sessionStorage.getItem(TEST_START_KEY) || String(Date.now()), 10);
  var elapsed = Math.max(1, Math.floor((Date.now() - startTs) / 1000) + 821);
  var mins = Math.floor(elapsed / 60);
  var secs = elapsed % 60;
  return {
    logged_in: true,
    username: user,
    bytes_out: String(36700160 + (elapsed - 821) * 4096),
    bytes_in: String(12582912 + (elapsed - 821) * 1024),
    remain_bytes_total: "4241280204",
    uptime: mins + "m" + secs + "s",
    session_time_left: "",
    sps: speed + "_" + (whats ? "whatsface" : upd)
  };
}

function saveTestSession(username, domain) {
  try {
    sessionStorage.setItem(TEST_SESSION_KEY, "1");
    sessionStorage.setItem(TEST_USER_KEY, username || TEST_PASSWORD);
    if (!sessionStorage.getItem(TEST_START_KEY)) {
      sessionStorage.setItem(TEST_START_KEY, String(Date.now()));
    }
    var spd = dsplit(domain, 0) || "middle";
    var mode = dsplit(domain, 1);
    sessionStorage.setItem(TEST_SPEED_KEY, spd);
    if (mode === "whatsface") {
      sessionStorage.setItem(TEST_WHATS_KEY, "1");
    } else if (mode === "Uoff" || mode === "Uon") {
      sessionStorage.setItem(TEST_WHATS_KEY, "0");
      sessionStorage.setItem(TEST_UPDATE_KEY, mode);
    } else {
      sessionStorage.setItem(TEST_WHATS_KEY, "0");
    }
  } catch (e) {}
}

function clearTestSession() {
  try {
    sessionStorage.removeItem(TEST_SESSION_KEY);
    sessionStorage.removeItem(TEST_USER_KEY);
    sessionStorage.removeItem(TEST_START_KEY);
  } catch (e) {}
}

function isTestLoggedIn() {
  try {
    return sessionStorage.getItem(TEST_SESSION_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function handleOfflineFallback(url) {
  var path = url.split("?")[0];
  var params = getQueryParams(url);

  if (path === "/login" || path === "login") {
    if (!("username" in params)) {
      if (isTestLoggedIn()) {
        onLoggedIn(true);
        onStatusQuery(getTestStatusPayload());
      } else {
        onLoginStart({});
      }
      return;
    }

    if (params.username === TEST_PASSWORD || params.password === TEST_PASSWORD) {
      saveTestSession(params.username, params.domain || "middle_Uon");
      onLoggedIn(true);
      onStatusQuery(getTestStatusPayload());
      if (!$status && window.location.pathname.indexOf("/pages/") !== -1) {
        window.location.href = "status.html";
      }
    } else {
      onLoginError({ error: "invalid username or password" });
    }
    return;
  }

  if (path === "/status" || path === "status") {
    if (isTestLoggedIn()) {
      onStatusQuery(getTestStatusPayload());
    } else if ($login) {
      loggedIn = false;
      hideStatusPage();
      showLoginPage();
    }
    return;
  }

  if (path === "/logout" || path === "logout") {
    clearTestSession();
    onLoggedOut("");
    if (url.indexOf("erase-cookie=yes") !== -1 && typeof clearCookies === "function") {
      clearCookies();
    }
    if (!$login && window.location.pathname.indexOf("/pages/") !== -1) {
      window.location.href = "logout.html";
    }
  }
}

function getRequest(url) {
  if (window.location.protocol === "file:") {
    handleOfflineFallback(url);
    return;
  }
  var xhr = new XMLHttpRequest();
  xhr.open("GET", url, true);
  xhr.onreadystatechange = function () {
    if (this.readyState !== 4) return;
    if (this.status >= 200 && this.status < 300) {
      try {
        var res = JSON.parse(this.responseText);
        if (res && res.action && typeof window[res.action] === "function") {
          window[res.action](res);
        } else {
          onStatusQuery(res);
        }
        return;
      } catch (err) {}
    }
    handleOfflineFallback(url);
  };
  xhr.send();
}

function onLoginStart(data) {
  $loginData = data;
  if ($login) $login.style.visibility = "visible";
  if (typeof cookieLogin === "function") cookieLogin();
  setTimeout(function () {
    if (document.login && document.login.username) {
      document.login.username.focus();
    }
  }, 50);
}

function onLoginError(data) {
  if (document.login) document.login.reset();
  setTimeout(function () {
    if ($loginSubmit) {
      $loginSubmit.classList.remove("success");
      $loginSubmit.classList.remove("processing");
    }
  }, 500);
  animating = false;

  if (!data || !data.error || data.error.indexOf("already authorizing, retry later") !== -1) return;

  var errEl = document.getElementById("error");
  if (errEl) {
    errEl.innerText = toArabicError(data.error);
  }
  showErrorPopup();

  if (typeof hotspotConfig !== "undefined" && hotspotConfig["enable-hot-blocker"] === 1) {
    if (typeof incrementCounter === "function" && typeof checkFailsCount === "function") {
      var fails = incrementCounter(data);
      checkFailsCount(data, fails);
    }
  }
  if (typeof clearCookies === "function") clearCookies();
}

function onLoggedIn(data) {
  loggedIn = true;
  if (typeof remember === "function") remember();
  if ($status) {
    showParentElement($loginSubmit, $status);
  }
  if (data != null) {
    if (typeof resetCounter === "function") resetCounter();
    startStatusQuery();
  }
}

function onLoggedOut() {
  loggedIn = false;
}

function onStatusQuery(data) {
  un = data;
  if (!data || !data.logged_in) {
    loggedIn = false;
    return;
  }

  for (var key in data) {
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    var val = data[key];
    if (typeof val !== "string" || key === "logged_in") continue;

    var el = document.getElementById(key);
    if (!el) continue;

    if (val === "") {
      el.innerText = "";
    } else if (key === "username") {
      el.innerText = val;
    } else if (key.indexOf("bytes") !== -1) {
      el.innerText = toArabicBytes(val);
    } else if (key.indexOf("time") !== -1) {
      el.innerText = toArabicTime(val);
    } else if (key.indexOf("sps") !== -1) {
      el.innerText = toArabicSpeed(dsplit(val, 0));
      var sup = document.getElementById("sup");
      var updateState = document.getElementById("updatestate");
      var swhats = document.getElementById("swhats");
      var mode = dsplit(val, 1);

      if (mode === "whatsface") {
        if (updateState) updateState.style.display = "none";
        if (swhats) swhats.checked = true;
      } else {
        if (updateState) updateState.style.display = "flex";
        if (swhats) swhats.checked = false;
        updatevalu = "_" + mode;
        if (sup) sup.innerText = toArabicUpdate(mode);
      }
    } else {
      el.innerText = val;
    }
  }
}

function Ulogin(username, password, domain) {
  var dom = domain !== "" ? "&domain=" + domain : "";
  getRequest("/login?username=" + encodeURIComponent(username) + "&password=" + encodeURIComponent(password) + "&var=callBack" + dom);
}

function userLogin() {
  if (!document.login) return;
  var usernameInput = document.login.querySelector("input[username-field]");
  var passwordInput = document.login.querySelector("input[password-field]");
  var username = usernameInput ? usernameInput.value : "";
  var password = passwordInput ? passwordInput.value : "";
  var domain = currentSpeedClass + $domain;

  getRequest("/login?username=" + encodeURIComponent(username) + "&password=" + encodeURIComponent(password) + "&var=callBack&domain=" + domain);

  var d = new Date();
  d.setTime(d.getTime() + 2592000000);
  document.cookie = "domain=" + domain + ";expires=" + d.toUTCString() + ";path=/";
  currentSpeedClass = "";
}

function userLogout(eraseCookie) {
  onLoggedOut("");
  getRequest(eraseCookie ? "/logout?erase-cookie=yes&var=callBack" : "/logout?var=callBack");
}

function startStatusQuery() {
  if (!$statusflag || intervalStatus || !loggedIn) return;
  intervalStatus = true;
  getRequest("/status?var=callBack");
  var timer = setInterval(function () {
    if (loggedIn) {
      getRequest("/status?var=callBack");
    } else {
      intervalStatus = false;
      clearInterval(timer);
    }
  }, 1000);
}

function onLoginSubmitted() {
  if (!document.login) return;
  var errEl = document.getElementById("error");
  var usernameVal = document.login.username ? document.login.username.value : "";
  var speedSelect = document.getElementById("speed");

  if (usernameVal.length < 1) {
    if (errEl) errEl.innerText = "يجب إدخال رقم الكرت!";
    showErrorPopup();
    animating = false;
    return;
  }

  if (currentSpeedClass === "" && speedSelect) {
    currentSpeedClass = speedSelect.value;
  }

  if (currentSpeedClass === "default") {
    var choseSpeed = document.getElementById("chose-speed");
    if (choseSpeed) choseSpeed.style.display = "block";
    return;
  }

  if (currentSpeedClass === "hsuser") {
    currentSpeedClass = "";
  }

  var choseModal = document.getElementById("chose-speed");
  if (choseModal) choseModal.style.display = "none";

  if (usernameVal.length >= 1) {
    if ($loginSubmit) $loginSubmit.classList.add("processing");
    userLogin();
  }
}

function onLogoutSubmitted(btn) {
  userLogout(btn && btn.hasAttribute("erase-cookie"));
}

function initHotspotEvents(triggerBtn, targetEl) {
  var backButtons = targetEl.querySelectorAll(".app-logout");
  triggerBtn.addEventListener("click", function () {
    if (animating) return;
    animating = true;
    if (targetEl.id === "status") {
      onLoginSubmitted();
    } else {
      if (targetEl.id === "app-store") {
        loadScript("js/store.min.js");
      }
      this.classList.add("processing");
      showParentElement(this, targetEl);
    }
  });

  for (var i = 0; i < backButtons.length; i++) {
    backButtons[i].addEventListener("click", function () {
      if (animating) return;
      animating = true;
      var btn = this;
      if (targetEl.id === "status") {
        onLogoutSubmitted(btn);
      }
      btn.classList.add("processing");
      setTimeout(function () {
        targetEl.classList.remove("active");
        showLoginPage();
      }, submitPhase2 + 120);
      setTimeout(function () {
        targetEl.style.display = "none";
        animating = false;
        btn.classList.remove("processing");
      }, submitPhase2);
    });
  }
}

function getDeviceType() {
  var ua = navigator.userAgent || navigator.vendor || window.opera;
  var captive = false;
  try {
    localStorage.setItem("test", "test");
    localStorage.removeItem("test");
    sessionStorage.setItem("test", "test");
    sessionStorage.removeItem("test");
  } catch (e) {
    captive = true;
  }
  if (/windows phone/i.test(ua)) return captive ? "WindowsPhoneCaptive" : "WindowsPhone";
  if (/android/i.test(ua)) return captive ? "AndroidCaptive" : "Android";
  if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) {
    return !/safari/i.test(ua) || captive ? "ISOCaptive" : "IOS";
  }
  return captive ? "Captive" : "unknown";
}

if (!Function.prototype.appendFunction) {
  Function.prototype.appendFunction = function (fn) {
    var name = this.name;
    if (typeof window[name] !== "function") return;
    var orig = window[name];
    window[name] = function () {
      orig.apply(null, arguments);
      fn.apply(null, arguments);
    };
  };
}

document.write(
  enc(
    "ICA8YSBocmVmPSJodHRwczovL3dhLm1lLzk2Nzc3MzU4NDAxMSI+DQogIDxkaXYgc3R5bGU9ImNvbG9yOiAjZmZmO3RleHQtYWxpZ246IGNlbnRlcjsgZm9udC1zaXplOiAxMnB4OyI+ICANCiAgICDYqNix2YXYrNipINmI2KrYt9mI2YrYsSDYp9mE2LTYqNmD2Kk8YnI+INmFLyDYp9mK2YXZhiDYrNmF2KfZhCDYp9mE2KjYudiv2KfZhtmKICA3NzM1ODQwMTEgIDxicj4NCiAgICAo2KPZitmF2YYg2LPZiNmB2KogLSBBWW1hblNPRnQgKQ0KICA8L2Rpdj48L2E+"
  )
);

document.addEventListener("DOMContentLoaded", function () {
  $login = document.getElementById("login");
  $status = document.getElementById("status");
  $loginSubmit = document.querySelector(".login-submit");
  $errorContainer = document.querySelector(".error-container");

  if ($errorContainer) {
    $errorContainer.addEventListener("click", hideErrorPopup);
  }

  var parentButtons = document.querySelectorAll("button[parent-id]");
  for (var i = 0; i < parentButtons.length; i++) {
    var btn = parentButtons[i];
    var targetId = btn.getAttribute("parent-id");
    var targetEl = document.getElementById(targetId);
    if (targetEl) {
      initHotspotEvents(btn, targetEl);
    }
  }
});
