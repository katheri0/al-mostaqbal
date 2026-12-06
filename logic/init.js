var hotspotConfig = {};

function Config(cfg) {
  hotspotConfig = cfg || {};
}

function setTemplateElement(template, elementId, configKey) {
  configKey = typeof configKey === "undefined" ? null : configKey;
  var el = document.getElementById(elementId);
  if (!el) return;
  if (configKey !== null && hotspotConfig[configKey] == null) {
    el.remove();
    return;
  }
  if (typeof Mustache !== "undefined") {
    el.innerHTML = Mustache.to_html(template, hotspotConfig);
  }
}

function loadScript(src, callback) {
  if (document.querySelector('script[src="' + src + '"]')) {
    if (typeof callback === "function") callback();
    return;
  }
  var script = document.createElement("script");
  script.type = "text/javascript";
  script.src = src;
  if (typeof callback === "function") {
    script.onreadystatechange = callback;
    script.onload = callback;
  }
  document.head.appendChild(script);
}

function onConfigLoaded() {
  for (var key in hotspotConfig) {
    if (!Object.prototype.hasOwnProperty.call(hotspotConfig, key)) continue;
    var value = hotspotConfig[key];
    if (Array.isArray(value)) continue;

    if (key.indexOf("redirect-to-") === 0) {
      var attrKey = key.replace("redirect-to-", "");
      var targetEl = document.querySelector("[data-" + attrKey + "]");
      if (!targetEl) continue;
      if (value === "") {
        targetEl.style.visibility = "hidden";
      } else {
        (function (url) {
          targetEl.addEventListener("click", function () {
            window.location.href = url;
          });
        })(value);
      }
    } else if (key.indexOf("input-") === 0) {
      if ((typeof value === "number" && value > 0) || typeof value === "string") {
        var inputAttr = key.replace("input-", "");
        if (document.login && document.login.username) {
          document.login.username.setAttribute(inputAttr, value);
        }
        if (document.login && document.login.password) {
          document.login.password.setAttribute(inputAttr, value);
        }
      }
    } else {
      var nodes = document.querySelectorAll("[data-" + key + "]");
      if (!nodes || !nodes.length) continue;

      if (typeof value === "boolean") {
        for (var i = 0; i < nodes.length; i++) {
          if (!value) {
            nodes[i].style.visibility = "hidden";
          }
        }
      } else {
        var firstDigits = String(value).split("-")[0].replace(/\D/g, "");
        for (var j = 0; j < nodes.length; j++) {
          var node = nodes[j];
          if (value === "") {
            node.style.display = "none";
          } else {
            node.innerHTML = node.innerHTML
              .split("{{" + key + "}}")
              .join(value)
              .split("{{" + key + "-first}}")
              .join(firstDigits);
          }
        }
      }
    }
  }

  try {
    if (typeof startFitText === "function") startFitText();
  } catch (e) {}
}

function onMusLoaded() {
  if (!document.querySelector('script[src$="templates.js"]')) {
    var base = document.querySelector('script[src*="logic/init.js"]');
    var prefix = base && base.getAttribute("src").indexOf("../") === 0 ? "../logic/" : "logic/";
    loadScript(prefix + "templates.js");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  if (hotspotConfig && Object.keys(hotspotConfig).length > 0) {
    onConfigLoaded();
  }
});
