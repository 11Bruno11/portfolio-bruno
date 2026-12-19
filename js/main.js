// Portfólio Bruno Henrique — melhoria progressiva.
// Sem JavaScript, todo o conteúdo continua visível.
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Revelação por rolagem
  var alvos = document.querySelectorAll(".reveal");
  if (reduzMovimento || !("IntersectionObserver" in window)) {
    alvos.forEach(function (el) { el.classList.add("visivel"); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach(function (el) { observador.observe(el); });
  }

  // Barra de progresso de leitura
  var barra = document.getElementById("progresso-barra");
  if (barra) {
    var atualizar = function () {
      var altura = document.documentElement.scrollHeight - window.innerHeight;
      var pct = altura > 0 ? (window.scrollY / altura) * 100 : 0;
      barra.style.width = pct.toFixed(2) + "%";
    };
    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    atualizar();
  }
})();

// Tilt 3D nos cartões + parallax da cena do hero (só mouse/trackpad)
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  document.querySelectorAll(".tilt").forEach(function (card) {
    card.addEventListener("mousemove", function (ev) {
      var r = card.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      card.style.transform = "perspective(950px) rotateY(" + (x * 9).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg) translateY(-6px)";
    });
    card.addEventListener("mouseleave", function () { card.style.transform = ""; });
  });

  var cena = document.getElementById("cena-3d");
  var hero = document.querySelector(".hero");
  if (cena && hero) {
    var camadas = cena.querySelectorAll("[data-depth]");
    hero.addEventListener("mousemove", function (ev) {
      var r = hero.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      cena.style.transform = "rotateY(" + (x * 12).toFixed(2) + "deg) rotateX(" + (-y * 9).toFixed(2) + "deg)";
      camadas.forEach(function (el) {
        var d = Number(el.dataset.depth) || 0;
        el.style.translate = (x * d).toFixed(1) + "px " + (y * d).toFixed(1) + "px";
      });
    });
    hero.addEventListener("mouseleave", function () {
      cena.style.transform = "";
      camadas.forEach(function (el) { el.style.translate = ""; });
    });
  }
})();
