// Verificar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

// Mostrar nombre
const usuario = JSON.parse(localStorage.getItem("usuario"));
document.getElementById("bienvenida").innerText =
    "Bienvenido, " + usuario.nombre;

// 🔥 FUNCIÓN CERRAR SESIÓN
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    // Redirigir al login
    window.location.href = "../index.html";
}

// EVENT LISTENER PARA BOTÓN LOGOUT
document.addEventListener('click', function(e) {
    if (e.target && e.target.classList.contains('btn-logout')) {
        logout();
    }
});

window.history.pushState(null, null, window.location.href);
window.onpopstate = function () {
    window.history.go(1);
};