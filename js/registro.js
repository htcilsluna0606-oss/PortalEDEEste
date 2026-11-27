/* =========================================================
   Registro de usuarios - Portal de Indicadores EDEEste
   Guarda los usuarios en localStorage (proyecto académico,
   no hay servidor ni base de datos).
   Se usa en dos páginas:
   - registro.html : formulario para crear la cuenta
   - index.html    : muestra aviso "cuenta creada" y rellena el usuario
   ========================================================= */

// Nombre de la "tabla" en localStorage
const CLAVE_USUARIOS = "usuariosRegistrados";

// Usuarios de prueba que ya existen en el login (no se pueden repetir)
const USUARIOS_RESERVADOS = ["admin", "consulta"];

// ---------- Funciones para leer y guardar usuarios ----------

// Devuelve la lista de usuarios registrados (arreglo de objetos)
function obtenerUsuarios() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) || [];
    } catch (e) {
        return [];
    }
}

// Guarda la lista completa de usuarios
function guardarUsuarios(lista) {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

// Busca un usuario registrado por usuario y contraseña.
// La usa el login (script.js) para dejar entrar a los usuarios nuevos.
function buscarUsuarioRegistrado(usuario, clave) {
    const nombreUsuario = usuario.trim().toLowerCase();
    return obtenerUsuarios().find(function (u) {
        return u.usuario === nombreUsuario && u.clave === clave;
    }) || null;
}

// ---------- Ayudas para mostrar errores ----------

function marcarError(idCampo, mensaje) {
    const campo = document.getElementById(idCampo);
    const error = document.getElementById("error-" + idCampo);
    campo.classList.add("is-invalid");
    campo.classList.remove("is-valid");
    if (error) {
        error.textContent = mensaje;
        error.classList.add("d-block"); // necesario dentro de input-group
    }
}

function marcarCorrecto(idCampo) {
    const campo = document.getElementById(idCampo);
    const error = document.getElementById("error-" + idCampo);
    campo.classList.remove("is-invalid");
    campo.classList.add("is-valid");
    if (error) {
        error.textContent = "";
        error.classList.remove("d-block");
    }
}

// ---------- Seguridad de la contraseña ----------

// Devuelve un puntaje de 0 a 5
function puntajeClave(clave) {
    let puntos = 0;
    if (clave.length >= 8) puntos++;
    if (/[A-Z]/.test(clave)) puntos++;
    if (/[a-z]/.test(clave)) puntos++;
    if (/[0-9]/.test(clave)) puntos++;
    if (/[^A-Za-z0-9]/.test(clave) || clave.length >= 12) puntos++;
    return puntos;
}

function actualizarMedidor() {
    const clave = document.getElementById("reg-clave").value;
    const barra = document.getElementById("barra-clave");
    const texto = document.getElementById("texto-clave");
    const puntos = puntajeClave(clave);

    const niveles = [
        { ancho: 0, color: "", texto: "Mínimo 8 caracteres, con mayúscula, minúscula y número." },
        { ancho: 20, color: "bg-danger", texto: "Muy débil" },
        { ancho: 40, color: "bg-danger", texto: "Débil" },
        { ancho: 60, color: "bg-warning", texto: "Regular" },
        { ancho: 80, color: "bg-info", texto: "Buena" },
        { ancho: 100, color: "bg-success", texto: "Muy segura" }
    ];
    const nivel = clave.length === 0 ? niveles[0] : niveles[puntos] || niveles[1];

    barra.style.width = nivel.ancho + "%";
    barra.className = "progress-bar " + nivel.color;
    texto.textContent = clave.length === 0 ? nivel.texto : "Seguridad: " + nivel.texto;
}

// ---------- Validación del formulario ----------

function validarRegistro() {
    let valido = true;

    const nombre = document.getElementById("reg-nombre").value.trim();
    const correo = document.getElementById("reg-correo").value.trim();
    const usuario = document.getElementById("reg-usuario").value.trim().toLowerCase();
    const clave = document.getElementById("reg-clave").value;
    const clave2 = document.getElementById("reg-clave2").value;
    const acepto = document.getElementById("reg-acepto").checked;
    const usuarios = obtenerUsuarios();

    // Nombre
    if (nombre.length < 3) {
        marcarError("reg-nombre", "Escriba su nombre completo (mínimo 3 letras).");
        valido = false;
    } else {
        marcarCorrecto("reg-nombre");
    }

    // Correo
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!formatoCorreo.test(correo)) {
        marcarError("reg-correo", "Escriba un correo válido, por ejemplo usuario@correo.com.");
        valido = false;
    } else if (usuarios.some(function (u) { return u.correo === correo.toLowerCase(); })) {
        marcarError("reg-correo", "Ya existe una cuenta con este correo.");
        valido = false;
    } else {
        marcarCorrecto("reg-correo");
    }

    // Usuario
    const formatoUsuario = /^[a-z0-9._]{4,20}$/;
    if (!formatoUsuario.test(usuario)) {
        marcarError("reg-usuario", "Use de 4 a 20 caracteres: letras, números, punto o guion bajo (sin espacios).");
        valido = false;
    } else if (USUARIOS_RESERVADOS.includes(usuario) ||
        usuarios.some(function (u) { return u.usuario === usuario; })) {
        marcarError("reg-usuario", "Ese usuario ya existe. Pruebe con otro.");
        valido = false;
    } else {
        marcarCorrecto("reg-usuario");
    }

    // Contraseña
    if (clave.length < 8 || !/[A-Z]/.test(clave) || !/[a-z]/.test(clave) || !/[0-9]/.test(clave)) {
        marcarError("reg-clave", "La contraseña debe tener 8 caracteres o más, con mayúscula, minúscula y número.");
        valido = false;
    } else {
        marcarCorrecto("reg-clave");
    }

    // Confirmación
    if (clave2 === "" || clave2 !== clave) {
        marcarError("reg-clave2", "Las contraseñas no coinciden.");
        valido = false;
    } else {
        marcarCorrecto("reg-clave2");
    }

    // Aceptación
    if (!acepto) {
        marcarError("reg-acepto", "Debe aceptar para continuar.");
        valido = false;
    } else {
        marcarCorrecto("reg-acepto");
    }

    return valido;
}

// ---------- Página de registro ----------

function iniciarRegistro() {
    const formulario = document.getElementById("form-registro");

    // Medidor de seguridad mientras se escribe
    document.getElementById("reg-clave").addEventListener("input", actualizarMedidor);

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        if (!validarRegistro()) {
            // Lleva el cursor al primer campo con error
            const primerError = formulario.querySelector(".is-invalid");
            if (primerError) primerError.focus();
            return;
        }

        // Crea el nuevo usuario
        const nuevo = {
            nombre: document.getElementById("reg-nombre").value.trim(),
            correo: document.getElementById("reg-correo").value.trim().toLowerCase(),
            usuario: document.getElementById("reg-usuario").value.trim().toLowerCase(),
            clave: document.getElementById("reg-clave").value,
            fechaRegistro: new Date().toISOString()
        };

        const usuarios = obtenerUsuarios();
        usuarios.push(nuevo);
        guardarUsuarios(usuarios);

        // Muestra el mensaje de éxito y bloquea el botón
        const aviso = document.getElementById("registro-exito");
        aviso.querySelector("span").textContent =
            "¡Cuenta creada, " + nuevo.nombre + "! Le llevamos al inicio de sesión...";
        aviso.classList.remove("d-none");
        document.getElementById("btn-registrar").disabled = true;

        // Regresa al login con el usuario ya escrito
        setTimeout(function () {
            window.location.href = "index.html?registrado=" + encodeURIComponent(nuevo.usuario);
        }, 2000);
    });
}

// ---------- Página de login (index.html) ----------

// Si viene de registrarse, muestra un aviso y rellena el campo usuario
function avisoEnLogin() {
    const parametros = new URLSearchParams(window.location.search);
    const registrado = parametros.get("registrado");
    if (!registrado) return;

    const campoUsuario = document.getElementById("usuario");
    if (campoUsuario) {
        campoUsuario.value = registrado;
        document.getElementById("clave").focus();
    }

    const aviso = document.getElementById("login-exito");
    if (aviso) {
        aviso.querySelector("span").textContent =
            "Cuenta creada correctamente. Escriba su contraseña para entrar.";
        aviso.classList.remove("d-none");
    }
}

// ---------- Botones "mostrar contraseña" (solo en registro.html) ----------

function iniciarVerClave() {
    document.querySelectorAll(".ver-clave").forEach(function (boton) {
        boton.addEventListener("click", function () {
            const campo = document.getElementById(boton.dataset.objetivo);
            const icono = boton.querySelector("i");
            const mostrar = campo.type === "password";
            campo.type = mostrar ? "text" : "password";
            icono.className = mostrar ? "bi bi-eye-slash" : "bi bi-eye";
        });
    });
}

// ---------- Arranque ----------

document.addEventListener("DOMContentLoaded", function () {
    const pagina = document.body.dataset.pagina;

    if (pagina === "registro") {
        iniciarRegistro();
        iniciarVerClave();
        // Tooltips de Bootstrap
        document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
            new bootstrap.Tooltip(el);
        });
    }

    if (pagina === "login") {
        avisoEnLogin();
    }
});
