var $enableHotCookie = document.querySelector("[enable-hot-cookie]");

function remember() {
  if (!document.login) return;
  var usernameInput = document.login.querySelector("input[username-field]");
  var passwordInput = document.login.querySelector("input[password-field]");
  var usedInput = document.querySelector("input[used]");
  var shouldRemember = usedInput == null ? true : usedInput.checked;

  if (usernameInput && usernameInput.value !== "") {
    var username = usernameInput.value;
    var password = passwordInput ? passwordInput.value : "";
    if (shouldRemember) {
      setLoginCardCookie(username, password);
    }
  }
}

function setLoginCardCookie(username, password) {
  saveValueToCookie(username);
  password = typeof password === "undefined" ? "" : password;
  if (!username) return;
  var d = new Date();
  d.setTime(d.getTime() + 2592000000);
  var expires = d.toUTCString();
  document.cookie = "username=" + username + ";expires=" + expires + ";path=/";
  if (password !== "") {
    document.cookie = "password=" + password + ";expires=" + expires + ";path=/";
  }
}

function getLoginCardCookie() {
  var cookies = document.cookie.split(";");
  var result = { username: "", domain: "", password: "" };
  for (var i = 0; i < cookies.length; i++) {
    var parts = cookies[i].trim().split("=");
    if (parts[0]) {
      result[parts[0]] = parts[1] || "";
    }
  }
  return result;
}

function cookieLogin() {
  var cookie = getLoginCardCookie();
  if (cookie.username !== "") {
    var url = cookie.password === ""
      ? "/login?username=" + cookie.username + "&domain=" + cookie.domain + "&var=callBack"
      : "/login?username=" + cookie.username + "&password=" + cookie.password + "&domain=" + cookie.domain + "&var=callBack";
    return getRequest(url);
  }
  if (document.login) {
    var usernameField = document.login.querySelector("input[username-field]");
    if (usernameField) usernameField.value = cookie.username;
  }
}

function clearCookies() {
  var keys = ["username", "password"];
  for (var i = 0; i < keys.length; i++) {
    document.cookie = keys[i] + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    document.cookie = keys[i] + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
  }
}

function isEnable() {
  return !($enableHotCookie === null || hotspotConfig["enable-hot-cookie"] !== 1);
}

function registerClearCookieButton() {
  var buttons = document.querySelectorAll("[clear-hot-cookie]");
  if (!buttons.length) return false;
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      clearCookies();
    });
  }
  return true;
}

function registerLoginButton() {
  var btn = document.querySelector("[enable-hot-cookie]");
  if (btn === null) return false;
  btn.addEventListener("click", function () {
    remember(this);
  });
  return true;
}

function getStoredValuesFromCookie() {
  var cookies = document.cookie;
  if (!cookies) return [];
  var parts = cookies.split(";");
  for (var i = 0; i < parts.length; i++) {
    var item = parts[i].trim();
    if (item.indexOf("storedValues=") === 0) {
      try {
        return JSON.parse(item.substring("storedValues=".length));
      } catch (e) {
        return [];
      }
    }
  }
  return [];
}

function saveValueToCookie(val) {
  var stored = getStoredValuesFromCookie();
  var idx = stored.indexOf(val);
  var d = new Date();
  d.setTime(d.getTime() + 2592000000);
  var expires = d.toUTCString();

  if (idx !== -1) {
    stored.splice(idx, 1);
    stored.push(val);
    document.cookie = "storedValues=" + JSON.stringify(stored) + ";expires=" + expires + ";path=/";
    return;
  }

  stored.push(val);
  if (stored.length > 4) {
    stored = stored.slice(-4);
  }
  document.cookie = "storedValues=" + JSON.stringify(stored) + ";expires=" + expires + ";path=/";
}

function populateSelectWithOptions() {
  var select = document.getElementById("se");
  if (!select) return;
  var reversed = getStoredValuesFromCookie().slice().reverse();
  var usernameInput = document.querySelector("input[username-field]");
  if (reversed[0] != null && usernameInput) {
    usernameInput.value = reversed[0];
  }

  select.innerHTML = '<option value="" selected disabled>دخول بكرت سابق</option>';
  for (var i = 0; i < reversed.length; i++) {
    var option = document.createElement("option");
    option.value = reversed[i];
    option.text = i === 0 ? "اخر كرت :" + reversed[i] : reversed[i];
    select.appendChild(option);
  }
  select.innerHTML += '<option value="relod">تحديث</option>';
}

document.addEventListener("DOMContentLoaded", function () {
  registerClearCookieButton();
  registerLoginButton();
  populateSelectWithOptions();

  var select = document.getElementById("se");
  if (select) {
    select.addEventListener("change", function (e) {
      if (e.target.value !== "relod") {
        if (document.login) {
          var field = document.login.querySelector("input[username-field]");
          if (field) field.value = e.target.value;
        }
        e.target.selectedIndex = 0;
      } else {
        window.location.reload();
      }
    });
  }
});
