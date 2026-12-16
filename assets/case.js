(function () {
  var q = new URLSearchParams(location.search);
  if (q.get("static") != null) document.documentElement.classList.add("static");
  var nav = document.getElementById("nav"), pg = document.getElementById("progress");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 20);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    pg.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setBars(el) {
    el.querySelectorAll("[data-w]").forEach(function (f) { f.style.width = f.getAttribute("data-w") + "%"; });
    el.querySelectorAll("[data-h]").forEach(function (f) { f.style.height = f.getAttribute("data-h") + "px"; });
  }
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  if (q.get("static") != null || !("IntersectionObserver" in window)) { rv.forEach(function (e) { e.classList.add("in"); setBars(e); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); setBars(e.target); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    rv.forEach(function (e) { io.observe(e); });
  }
  var lb = document.getElementById("lb"), lbi = lb.querySelector("img");
  document.querySelectorAll(".zoom").forEach(function (z) {
    z.addEventListener("click", function () { var im = z.querySelector("img"); lbi.src = im.getAttribute("data-full") || im.src; lb.classList.add("on"); });
  });
  lb.addEventListener("click", function () { lb.classList.remove("on"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.classList.remove("on"); });
})();
