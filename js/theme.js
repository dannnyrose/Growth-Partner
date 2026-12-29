(function () {
  var theme = document.documentElement.getAttribute("data-theme");
  if (!theme) return;

  var params = new URLSearchParams(location.search);
  var marquee = document.querySelector(".theme-marquee");
  var switcher = document.querySelector(".theme-switch");

  if (marquee && theme === "creator") marquee.hidden = false;

  if (switcher && params.get("clean") !== "1") {
    switcher.hidden = false;
    var current = switcher.querySelector('a[href="/?theme=' + theme + '"]');
    if (current) current.setAttribute("aria-current", "page");
  }
})();
