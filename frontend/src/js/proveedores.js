// 🔐 Validar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://localhost:3000/api/proveedores";
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario"));
let proveedoresGlobal = [];

// MENSAJES
function mostrarMensaje(mensaje, tipo = "success") {
    const cont = document.getElementById("contenedorMensajes");
    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;
    cont.appendChild(alerta);
    setTimeout(() => alerta.remove(), 2500);
}

// CARGAR PROVEEDORES
async function cargarProveedores() {
    const res = await fetch(API, {
        headers: { "Authorization": "Bearer " + token }
    });
    const proveedores = await res.json();
    proveedoresGlobal = proveedores;
    const tabla = document.getElementById("tablaProveedores");
    tabla.innerHTML = "";
    proveedores.forEach(p => {
        let botones = `
            <button class="btn btn-warning" onclick="editarProveedor(${p.id_proveedor})">
                Editar
            </button>
        `;
        if (usuario.id_rol === 1) {
            botones += `
                <button class="btn btn-danger" onclick="eliminarProveedor(${p.id_proveedor})">
                    Eliminar
                </button>
            `;
        }
        tabla.innerHTML += `
            <tr>
                <td>${p.nombre}</td>
                <td>${p.telefono || ''}</td>
                <td>${p.email || ''}</td>
                <td>${p.rfc || ''}</td>
                <td class="acciones">
                    ${botones}
                </td>
            </tr>
        `;
    });
}

// GUARDAR / ACTUALIZAR
async function guardarProveedor() {
    const id = document.getElementById("id_proveedor").value;
    const data = {
        nombre: document.getElementById("nombre").value,
        telefono: document.getElementById("telefono").value,
        email: document.getElementById("email").value,
        direccion: document.getElementById("direccion").value,
        rfc: document.getElementById("rfc").value
    };
    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    try {
        let res;
        if (id) {
            res = await fetch(API + "/" + id, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify(data)
            });

        } else {
            res = await fetch(API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify(data)
            });
        }
        const resultado = await res.json();
        if (!res.ok) {
            mostrarMensaje(resultado.message || "Error", "danger");
            return;
        }
        mostrarMensaje(resultado.message);
        limpiarFormulario();
        cargarProveedores();
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error de conexión", "danger");
    }
}

// EDITAR
function editarProveedor(id) {
    const p = proveedoresGlobal.find(x => Number(x.id_proveedor) === Number(id));
    if (!p) return;

    document.getElementById("edit_id").value = p.id_proveedor;
    document.getElementById("edit_nombre").value = p.nombre;
    document.getElementById("edit_telefono").value = p.telefono || "";
    document.getElementById("edit_email").value = p.email || "";
    document.getElementById("edit_direccion").value = p.direccion || "";
    document.getElementById("edit_rfc").value = p.rfc || "";

    document.getElementById("modalEditar").style.display = "flex";
}

function cerrarModal() {
    document.getElementById("modalEditar").style.display = "none";

    window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        modal.style.display = "none";
    }
}
}

// ACTUALIZAR
async function actualizarProveedor() {
    const id = document.getElementById("edit_id").value;
    const data = {
        nombre: document.getElementById("edit_nombre").value,
        telefono: document.getElementById("edit_telefono").value,
        email: document.getElementById("edit_email").value,
        direccion: document.getElementById("edit_direccion").value,
        rfc: document.getElementById("edit_rfc").value
    };

    try {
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
            mostrarMensaje(resultado.message || "Error", "danger");
            return;
        }
        mostrarMensaje("Proveedor actualizado correctamente", "warning");
        cerrarModal();
        cargarProveedores();

    } catch (error) {
        mostrarMensaje("Error de conexión", "danger");
    }
}

// ELIMINAR
async function eliminarProveedor(id) {
    if (!confirm("¿Eliminar proveedor?")) return;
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
    cargarProveedores();
}

// BUSCAR
function buscarProveedor() {
    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaProveedores tr");
    filas.forEach(f => {
        f.style.display = f.innerText.toLowerCase().includes(filtro)
            ? ""
            : "none";
    });
}

// LIMPIAR
function limpiarFormulario() {
    document.getElementById("id_proveedor").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("email").value = "";
    document.getElementById("direccion").value = "";
    document.getElementById("rfc").value = "";
}

cargarProveedores();