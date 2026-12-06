document.addEventListener("DOMContentLoaded", function () {
  if (document.login) {
    document.login.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!animating) onLoginSubmitted();
    });

    var submitBtn = document.login.querySelector(".login-submit");
    if (submitBtn && !submitBtn.getAttribute("parent-id")) {
      submitBtn.addEventListener("click", function (e) {
        if (submitBtn.type !== "submit") {
          e.preventDefault();
          if (!animating) onLoginSubmitted();
        }
      });
    }

    setTimeout(function () {
      getRequest("/login?var=callBack");
    }, 50);
  }

  var radioOptions = document.querySelectorAll('input[name="speed_selector"]');
  for (var i = 0; i < radioOptions.length; i++) {
    radioOptions[i].addEventListener("click", function (e) {
      currentSpeedClass = e.target.value;
      setTimeout(function () {
        onLoginSubmitted();
      }, 300);
    });
  }

  var chupdate = document.getElementById("chupdate");
  if (chupdate) {
    chupdate.addEventListener("change", function (e) {
      var err = document.getElementById("error");
      if (e.target.checked) {
        if (err) err.innerText = " تم اختيار أيقاف المتجر و التحديثات *لن يعمل متجر التطبيقات و يمكنك تغيير ذلك لاحقا*";
        e.target.value = "_Uoff";
        $domain = "_Uoff";
      } else {
        if (err) err.innerText = "تم اختيار تفعيل المتجر و التحديثات ";
        e.target.value = "_Uon";
        $domain = "_Uon";
      }
      showErrorPopup();
      updatevalu = $domain;
    });
  }

  var whats = document.getElementById("whats");
  if (whats) {
    whats.addEventListener("change", function (e) {
      var err = document.getElementById("error");
      var hid = document.querySelector(".hidupdate");
      if (e.target.checked) {
        if (err) err.innerText = " ستوقف جميع التطبيقات و المواقع عن العمل عدا تطبيق  فيسبوك و الواتس اب ";
        if (hid) hid.style.display = "block";
        $domain = "_whatsface";
      } else {
        if (hid) hid.style.display = "none";
        $domain = updatevalu;
      }
      showErrorPopup();
    });
  }
});
