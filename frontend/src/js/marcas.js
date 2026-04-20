if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://192.168.1.79:3000/api/marcas";
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario"));

let marcasGlobal = [];

// Mensajes
function mostrarMensaje(mensaje, tipo = "success") {
    const cont = document.getElementById("contenedorMensajes");
    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;
    cont.appendChild(alerta);
    setTimeout(() => alerta.remove(), 2500);
}

// Cargar marcas
async function cargarMarcas() {
    const res = await fetch(API, {
        headers: { "Authorization": "Bearer " + token }
    });

    const marcas = await res.json();
    marcasGlobal = marcas;

    const tabla = document.getElementById("tablaMarcas");
    tabla.innerHTML = "";

    marcas.forEach(m => {

        let botones = `
            <button class="btn btn-warning btn-editar" data-id="${m.id_marca}">
                Editar
            </button>
        `;

        if (usuario.id_rol === 1) {
            botones += `
                <button class="btn btn-danger btn-eliminar" data-id="${m.id_marca}">
                    Eliminar
                </button>
            `;
        }

        tabla.innerHTML += `
            <tr>
                <td>${m.nombre}</td>
                <td>${m.descripcion || ''}</td>
                <td>${botones}</td>
            </tr>
        `;
    });
}

// Guardar
async function guardarMarca() {

    const data = {
        nombre: document.getElementById("nombre").value,
        descripcion: document.getElementById("descripcion").value
    };

    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    const res = await fetch(API, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(data)
    });

    const resultado = await res.json();

    if (!res.ok) {
        mostrarMensaje(resultado.message, "danger");
        return;
    }

    mostrarMensaje(resultado.message);
    limpiarFormulario();
    cargarMarcas();
}

// Modal
function abrirModal(id) {
    const m = marcasGlobal.find(x => Number(x.id_marca) === Number(id));
    if (!m) return;

    document.getElementById("edit_id").value = m.id_marca;
    document.getElementById("edit_nombre").value = m.nombre;
    document.getElementById("edit_descripcion").value = m.descripcion || "";
    document.getElementById("modalEditar").classList.add("show");
}

function cerrarModal() {
    document.getElementById("modalEditar").classList.remove("show");
}

// Actualizar
async function actualizarMarca() {
    const id = document.getElementById("edit_id").value;

    const data = {
        nombre: document.getElementById("edit_nombre").value,
        descripcion: document.getElementById("edit_descripcion").value
    };

    const res = await fetch(API + "/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(data)
    });
    const resultado = await res.json();
    if (!res.ok) {
        mostrarMensaje(resultado.message, "danger");
        return;
    }

    mostrarMensaje("Marca actualizada correctamente", "warning");
    cerrarModal();
    cargarMarcas();
}

// Eliminar
async function eliminarMarca(id) {
    if (!confirm("¿Eliminar marca?")) return;
    const res = await fetch(API + "/" + id, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
    });
    const resultado = await res.json();
    if (!res.ok) {
        mostrarMensaje(resultado.message, "danger");
        return;
    }
    mostrarMensaje(resultado.message, "danger");
    cargarMarcas();
}

function buscarMarca() {
    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaMarcas tr");
    filas.forEach(f => {
        f.style.display = f.innerText.toLowerCase().includes(filtro)
            ? ""
            : "none";
    });
}

function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
}

window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        modal.classList.remove("show");
    }
}

// EVENT LISTENER PARA BOTONES
document.addEventListener('click', function(e) {
    // Botón guardar
    if (e.target && e.target.classList.contains('btn-guardar')) {
        guardarMarca();
    }

    // Botón editar
    if (e.target && e.target.classList.contains('btn-editar')) {
        const id = e.target.getAttribute('data-id');
        abrirModal(id);
    }

    // Botón eliminar
    if (e.target && e.target.classList.contains('btn-eliminar')) {
        const id = e.target.getAttribute('data-id');
        eliminarMarca(id);
    }

    // Botón actualizar en modal
    if (e.target && e.target.classList.contains('btn-actualizar')) {
        actualizarMarca();
    }

    // Botón cerrar modal
    if (e.target && e.target.classList.contains('btn-cerrar-modal')) {
        cerrarModal();
    }
});

// EVENT LISTENER PARA BÚSQUEDA
document.getElementById('buscar').addEventListener('keyup', buscarMarca);

cargarMarcas();