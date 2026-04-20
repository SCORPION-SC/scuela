// 🔐 Validar sesión (activar cuando quieras proteger la vista)
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://192.168.1.79:3000/api/clientes";
const token = localStorage.getItem("token");

let clientesGlobal = [];

// MENSAJES VISUALES
function mostrarMensaje(mensaje, tipo = "success") {
    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;
    document.body.appendChild(alerta);
    setTimeout(() => {
        alerta.remove();
    }, 2500);
}

// CARGAR CLIENTES
async function cargarClientes() {
    try {
        const res = await fetch(API, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });
        const clientes = await res.json();
        clientesGlobal = clientes;
        const tabla = document.getElementById("tablaClientes");
        tabla.innerHTML = "";
        clientes.forEach(cliente => {
            tabla.innerHTML += `
                <tr>
                    <td data-label="Nombre">${cliente.nombre}</td>
                    <td data-label="Teléfono">${cliente.telefono || ''}</td>
                    <td data-label="Email">${cliente.email || ''}</td>
                    <td data-label="Acciones" class="acciones">
                        <button class="btn btn-warning btn-editar" data-id="${cliente.id_cliente}">Editar</button>
                        <button class="btn btn-danger btn-eliminar" data-id="${cliente.id_cliente}">Eliminar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al cargar clientes", "danger");
    }
}

// GUARDAR CLIENTE
async function guardarCliente() {
    const data = {
        nombre: document.getElementById("nombre").value,
        telefono: document.getElementById("telefono").value,
        email: document.getElementById("email").value,
        direccion: document.getElementById("direccion").value
    };

    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    try {
        await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(data)
        });
        mostrarMensaje("Cliente guardado con éxito");
        limpiarFormulario();
        cargarClientes();
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al guardar cliente", "danger");
    }
}

// ABRIR MODAL EDITAR
function abrirModal(id) {

    const cliente = clientesGlobal.find(c => c.id_cliente === id);
    if (!cliente) return;
        document.getElementById("edit_id").value = cliente.id_cliente;
        document.getElementById("edit_nombre").value = cliente.nombre;
        document.getElementById("edit_telefono").value = cliente.telefono || "";
        document.getElementById("edit_email").value = cliente.email || "";
        document.getElementById("edit_direccion").value = cliente.direccion || "";
        document.getElementById("modalEditar").classList.add("show");
}

// CERRAR MODAL
function cerrarModal() {
    document.getElementById("modalEditar").classList.remove("show");
}

// ACTUALIZAR CLIENTE
async function actualizarCliente() {
    const id = document.getElementById("edit_id").value;
    const data = {
        nombre: document.getElementById("edit_nombre").value,
        telefono: document.getElementById("edit_telefono").value,
        email: document.getElementById("edit_email").value,
        direccion: document.getElementById("edit_direccion").value
    };
    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }
    try {
        await fetch(API + "/" + id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(data)
        });
        mostrarMensaje("Datos actualizados correctamente", "warning");
        cerrarModal();
        cargarClientes();
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al actualizar cliente", "danger");
    }
}

// ELIMINAR CLIENTE
async function eliminarCliente(id) {
    if (!confirm("¿Eliminar cliente?")) return;
    try {
        await fetch(API + "/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });
        mostrarMensaje("Cliente eliminado correctamente", "danger");
        cargarClientes();
    } catch (error) {
        console.error(error);
        mostrarMensaje("Error al eliminar cliente", "danger");
    }
}

// BUSCAR LOCAL
function buscarCliente() {

    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaClientes tr");

    filas.forEach(fila => {
        fila.style.display = fila.innerText.toLowerCase().includes(filtro)
            ? ""
            : "none";
    });
}

// LIMPIAR FORMULARIO
function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("email").value = "";
    document.getElementById("direccion").value = "";
}

// EVENT LISTENER PARA TODOS LOS BOTONES
document.addEventListener('click', function(e) {
    // Botón guardar
    if (e.target && e.target.classList.contains('btn-guardar')) {
        guardarCliente();
    }

    // Botón editar
    if (e.target && e.target.classList.contains('btn-editar')) {
        const id = e.target.getAttribute('data-id');
        abrirModal(id);
    }

    // Botón eliminar
    if (e.target && e.target.classList.contains('btn-eliminar')) {
        const id = e.target.getAttribute('data-id');
        eliminarCliente(id);
    }

    // Botón actualizar
    if (e.target && e.target.classList.contains('btn-actualizar')) {
        actualizarCliente();
    }

    // Botón cerrar modal
    if (e.target && e.target.classList.contains('btn-cerrar-modal')) {
        cerrarModal();
    }
});

// Listener para búsqueda
document.getElementById('buscar').addEventListener('keyup', buscarCliente);
cargarClientes();