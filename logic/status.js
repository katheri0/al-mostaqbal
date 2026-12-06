document.addEventListener("DOMContentLoaded", function () {
  var isStandaloneStatus = Boolean(document.getElementById("status") && !document.getElementById("login"));

  if (isStandaloneStatus) {
    if (isTestLoggedIn()) {
      loggedIn = true;
      onStatusQuery(getTestStatusPayload());
      startStatusQuery();
    } else {
      getRequest("/status?var=callBack");
    }

    var logoutBtns = document.querySelectorAll("#status .app-logout");
    for (var i = 0; i < logoutBtns.length; i++) {
      logoutBtns[i].addEventListener("click", function () {
        onLogoutSubmitted(this);
      });
    }
  }

  var sch = document.getElementById("sch");
  if (sch) {
    sch.addEventListener("change", function (e) {
      $statusflag = false;
      if (e.target.value !== "cancel") {
        var username = un && un.username ? un.username : "";
        if (username !== "") {
          getRequest("/logout");
          setTimeout(function () {
            Ulogin(username, "", e.target.value + "_" + dsplit(un.sps, 1));
            e.target.selectedIndex = 0;
            $statusflag = true;
          }, 500);
        }
      } else {
        e.target.selectedIndex = 0;
        $statusflag = true;
      }
    });
  }

  var uch = document.getElementById("uch");
  if (uch) {
    uch.addEventListener("change", function (e) {
      $statusflag = false;
      if (e.target.value !== "cancel") {
        var username = un && un.username ? un.username : "";
        if (username !== "") {
          getRequest("/logout");
          setTimeout(function () {
            Ulogin(username, "", dsplit(un.sps, 0) + e.target.value);
            e.target.selectedIndex = 0;
            $statusflag = true;
          }, 500);
        }
      } else {
        e.target.selectedIndex = 0;
        $statusflag = true;
      }
    });
  }

  var wback = document.getElementById("wback");
  if (wback) {
    wback.addEventListener("click", function () {
      var modal = document.querySelector(".whatschek");
      var swhats = document.getElementById("swhats");
      if (modal) modal.style.display = "none";
      if (swhats) swhats.checked = false;
    });
  }

  var wenable = document.getElementById("wenable");
  if (wenable) {
    wenable.addEventListener("click", function () {
      var modal = document.querySelector(".whatschek");
      if (modal) modal.style.display = "none";
      var username = un && un.username ? un.username : "";
      if (username !== "") {
        getRequest("/logout");
        setTimeout(function () {
          Ulogin(username, "", dsplit(un.sps, 0) + "_whatsface");
          $statusflag = true;
        }, 500);
      }
      $statusflag = true;
    });
  }

  var swhats = document.getElementById("swhats");
  if (swhats) {
    swhats.addEventListener("change", function (e) {
      if (e.target.checked) {
        var modal = document.querySelector(".whatschek");
        if (modal) modal.style.display = "block";
      } else {
        var username = un && un.username ? un.username : "";
        if (username !== "") {
          getRequest("/logout");
          setTimeout(function () {
            Ulogin(username, "", dsplit(un.sps, 0) + updatevalu);
            $statusflag = true;
          }, 500);
        }
      }
    });
  }
});
