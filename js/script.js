/* =========================================================
   script.js - JavaScript principal del Portal EDEEste
   Funciona en todas las páginas; cada parte revisa si
   los elementos existen antes de usarlos.
   ========================================================= */

// ---------- Usuarios ----------

// Usuarios de prueba (fijos)
const USUARIOS_PRUEBA = [
    { usuario: "admin", clave: "Edeeste2026", nombre: "Administrador" },
    { usuario: "consulta", clave: "Consulta2026", nombre: "Usuario Consulta" }
];

// Usuarios creados en registro.html (guardados en localStorage)
function usuariosRegistrados() {
    try {
        return JSON.parse(localStorage.getItem("usuariosRegistrados")) || [];
    } catch (e) {
        return [];
    }
}

// Busca un usuario por usuario y contraseña (prueba + registrados)
function validarCredenciales(usuario, clave) {
    const nombreUsuario = usuario.trim().toLowerCase();
    const todos = USUARIOS_PRUEBA.concat(usuariosRegistrados());
    return todos.find(function (u) {
        return u.usuario === nombreUsuario && u.clave === clave;
    }) || null;
}

// ---------- Sesión ----------

function obtenerSesion() {
    const datos = localStorage.getItem("sesionPortal") || sessionStorage.getItem("sesionPortal");
    try {
        return datos ? JSON.parse(datos) : null;
    } catch (e) {
        return null;
    }
}

function guardarSesion(usuario, recordar) {
    const sesion = JSON.stringify({
        usuario: usuario.usuario,
        nombre: usuario.nombre,
        correo: usuario.correo || ""
    });
    if (recordar) {
        localStorage.setItem("sesionPortal", sesion);
    } else {
        sessionStorage.setItem("sesionPortal", sesion);
    }
}

function cerrarSesion() {
    localStorage.removeItem("sesionPortal");
    sessionStorage.removeItem("sesionPortal");
    window.location.href = "index.html";
}

// ---------- Login (index.html) ----------

function iniciarLogin() {
    const formulario = document.getElementById("form-login");
    if (!formulario) return;

    const error = document.getElementById("login-error");

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const usuario = document.getElementById("usuario").value;
        const clave = document.getElementById("clave").value;
        const recordar = document.getElementById("recordar").checked;

        if (usuario.trim() === "" || clave === "") {
            mostrarErrorLogin("Escriba su usuario y su contraseña.");
            return;
        }

        const encontrado = validarCredenciales(usuario, clave);
        if (!encontrado) {
            mostrarErrorLogin("Usuario o contraseña incorrectos.");
            return;
        }

        guardarSesion(encontrado, recordar);
        // Después de entrar, primero se muestra la página de bienvenida
        window.location.href = "bienvenida.html";
    });

    function mostrarErrorLogin(texto) {
        const exito = document.getElementById("login-exito");
        if (exito) exito.classList.add("d-none");
        error.querySelector("span").textContent = texto;
        error.classList.remove("d-none");
    }

    // Botón para mostrar u ocultar la contraseña
    const verClave = document.getElementById("ver-clave");
    if (verClave) {
        verClave.addEventListener("click", function () {
            const campo = document.getElementById("clave");
            const mostrar = campo.type === "password";
            campo.type = mostrar ? "text" : "password";
            verClave.querySelector("i").className = mostrar ? "bi bi-eye-slash" : "bi bi-eye";
        });
    }
}

// ---------- Datos del usuario en la barra superior ----------

function mostrarUsuario() {
    const sesion = obtenerSesion();
    if (!sesion) return;

    const nombre = sesion.nombre || sesion.usuario;
    const partes = nombre.trim().split(/\s+/);
    const iniciales = (partes[0][0] + (partes[1] ? partes[1][0] : "")).toUpperCase();

    const elNombre = document.getElementById("usuario-nombre");
    const elIniciales = document.getElementById("usuario-iniciales");
    const elSaludo = document.getElementById("saludo");
    const elBienvenida = document.getElementById("bienvenida");

    if (elNombre) elNombre.textContent = partes[0];
    if (elIniciales) elIniciales.textContent = iniciales;
    if (elBienvenida) elBienvenida.textContent = nombre;
    if (elSaludo) {
        const hora = new Date().getHours();
        const saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
        elSaludo.textContent = saludo + ", " + nombre;
    }

    const btnSalir = document.getElementById("btn-salir");
    if (btnSalir) btnSalir.addEventListener("click", cerrarSesion);
}

// ---------- Fechas ----------

function mostrarFechas() {
    const anio = document.getElementById("anio");
    if (anio) anio.textContent = new Date().getFullYear();

    const hoy = document.getElementById("fecha-hoy");
    if (hoy) {
        hoy.textContent = new Date().toLocaleDateString("es-DO", { day: "2-digit", month: "short" });
    }
}

// ---------- Botón "Volver arriba" ----------

function iniciarBotonArriba() {
    const boton = document.getElementById("btn-arriba");
    if (!boton) return;

    function revisar() {
        boton.style.display = window.scrollY > 300 ? "inline-flex" : "none";
    }
    window.addEventListener("scroll", revisar);
    revisar();

    boton.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// ---------- Buscador de informes (inicio.html) ----------

function iniciarBuscador() {
    const buscador = document.getElementById("buscar");
    if (!buscador) return;

    const filas = document.querySelectorAll(".informe-buscable");
    const resultado = document.getElementById("resultado-busqueda");
    const sinResultados = document.getElementById("sin-resultados");

    // Quita tildes para que "ordenes" encuentre "Órdenes"
    function normalizar(texto) {
        return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    }

    buscador.addEventListener("input", function () {
        const texto = normalizar(buscador.value.trim());
        let visibles = 0;

        filas.forEach(function (fila) {
            const coincide = normalizar(fila.dataset.buscar).includes(texto);
            fila.classList.toggle("d-none", !coincide);
            if (coincide) visibles++;
        });

        resultado.textContent = visibles + (visibles === 1 ? " informe" : " informes");
        sinResultados.classList.toggle("d-none", visibles > 0);
    });
}

// ---------- Formulario de consulta (consulta.html) ----------

function iniciarConsulta() {
    const formulario = document.getElementById("formulario");
    if (!formulario) return;

    const mensaje = document.getElementById("mensaje");
    const contador = document.getElementById("contador");

    // Si viene de "Solicitar información", selecciona la sección
    const seccion = new URLSearchParams(window.location.search).get("seccion");
    if (seccion) document.getElementById("seccion").value = seccion;

    // Rellena nombre y correo con los datos del usuario (si los tiene)
    const sesion = obtenerSesion();
    if (sesion) {
        if (sesion.nombre && sesion.correo) document.getElementById("nombre").value = sesion.nombre;
        if (sesion.correo) document.getElementById("correo").value = sesion.correo;
    }

    // Contador de caracteres
    mensaje.addEventListener("input", function () {
        contador.textContent = mensaje.value.length;
    });

    function error(id, texto) {
        const campo = document.getElementById(id);
        campo.classList.add("is-invalid");
        campo.classList.remove("is-valid");
        document.getElementById("error-" + id).textContent = texto;
    }

    function correcto(id) {
        const campo = document.getElementById(id);
        campo.classList.remove("is-invalid");
        campo.classList.add("is-valid");
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        let valido = true;

        const nombre = document.getElementById("nombre").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const sec = document.getElementById("seccion").value;
        const texto = mensaje.value.trim();

        if (nombre.length < 3) { error("nombre", "Escriba su nombre completo."); valido = false; } else correcto("nombre");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { error("correo", "Escriba un correo válido."); valido = false; } else correcto("correo");
        if (sec === "") { error("seccion", "Seleccione una sección."); valido = false; } else correcto("seccion");
        if (texto.length < 10) { error("mensaje", "Describa su solicitud (mínimo 10 caracteres)."); valido = false; } else correcto("mensaje");

        if (!valido) return;

        document.getElementById("mensaje-exito").textContent =
            "Gracias, " + nombre.split(" ")[0] + ". Su consulta fue enviada correctamente.";
        bootstrap.Toast.getOrCreateInstance(document.getElementById("aviso")).show();

        formulario.reset();
        limpiarConsulta();
    });

    formulario.addEventListener("reset", limpiarConsulta);

    function limpiarConsulta() {
        formulario.querySelectorAll(".is-valid, .is-invalid").forEach(function (campo) {
            campo.classList.remove("is-valid", "is-invalid");
        });
        contador.textContent = "0";
    }
}

// ---------- Tooltips de Bootstrap ----------

function iniciarTooltips() {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
        new bootstrap.Tooltip(el);
    });
}

// ---------- Arranque ----------

document.addEventListener("DOMContentLoaded", function () {
    iniciarLogin();
    mostrarUsuario();
    mostrarFechas();
    iniciarBotonArriba();
    iniciarBuscador();
    iniciarConsulta();
    iniciarTooltips();
});
