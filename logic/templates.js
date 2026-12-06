function both() {
  var pwWrapper = document.querySelector(".password-field");
  if (pwWrapper) pwWrapper.classList.remove("password-field");
  if (document.login && document.login.password) {
    document.login.password.setAttribute("password-field", "");
    document.login.password.setAttribute("type", "password");
  }
}

function passwordAsUser() {
  if (document.login && document.login.username) {
    document.login.username.setAttribute("password-field", "");
  }
}

var loginType = typeof hotspotConfig !== "undefined" && hotspotConfig["login-type"] != null
  ? hotspotConfig["login-type"]
  : "";

if (loginType === "both") {
  both();
} else if (loginType === "passwordAsUser") {
  passwordAsUser();
}

setTemplateElement(
  "\n    {{#sell-points}}\n    <tr>\n         <td>\n               {{name}}\n         </td>\n    </tr>\n    {{/sell-points}}\n    ",
  "sell-points"
);

setTemplateElement(
  "\n    {{#profiles}}\n    <tr>\n           <td>{{price}}</td>\n           <td>{{time}}</td>\n           <td>{{transfer}}</td>\n           <td>{{validity}}</td>\n    </tr>\n    {{/profiles}}\n    ",
  "profiles"
);
