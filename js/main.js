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
