/* =========================================================
   sesion.js - Revisa si hay una sesión iniciada
   Se carga en el <head> de cada página, antes de dibujarla.
   ========================================================= */

(function () {
    // Busca la sesión (en localStorage si marcó "Recordarme", si no en sessionStorage)
    const sesion = localStorage.getItem("sesionPortal") || sessionStorage.getItem("sesionPortal");

    // Nombre del archivo de la página actual (ej.: "inicio.html")
    const archivo = window.location.pathname.split("/").pop() || "index.html";
    const paginasPublicas = ["index.html", "registro.html"];

    if (!sesion && !paginasPublicas.includes(archivo)) {
        // Sin sesión no se puede entrar a las páginas internas
        window.location.replace("index.html");
    } else if (sesion && archivo === "index.html") {
        // Si ya inició sesión, no necesita ver el login otra vez
        window.location.replace("inicio.html");
    }
})();
