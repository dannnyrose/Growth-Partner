(function () {
  var theme = document.documentElement.getAttribute("data-theme") || "creator";
  var marquee = document.querySelector(".theme-marquee");
  if (marquee) marquee.hidden = theme !== "creator";
})();
