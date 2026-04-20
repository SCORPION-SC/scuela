// 🔐 Validar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://192.168.1.79:3000/api/categorias";
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario"));

let categoriasGlobal = [];

// =============================
// MENSAJES VISUALES
// =============================
function mostrarMensaje(mensaje, tipo = "success") {
    const contenedor = document.getElementById("contenedorMensajes");
    if (!contenedor) return;

    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;

    contenedor.appendChild(alerta);
    setTimeout(() => alerta.remove(), 2500);
}

// =============================
// CARGAR CATEGORÍAS
// =============================
async function cargarCategorias() {
    try {
        const res = await fetch(API, {
            headers: { "Authorization": "Bearer " + token }
        });
        const categorias = await res.json();
        categoriasGlobal = categorias;

        const tabla = document.getElementById("tablaCategorias");
        if (!tabla) return;
        
        tabla.innerHTML = "";

        categorias.forEach(cat => {
            let botones = `
                <button class="btn btn-warning btn-editar" data-id="${cat.id_categoria}">
                    Editar
                </button>
            `;
            
            if (usuario.id_rol === 1) {
                botones += `
                    <button class="btn btn-danger btn-eliminar" data-id="${cat.id_categoria}">
                        Eliminar
                    </button>
                `;
            }

            tabla.innerHTML += `
                <tr>
                    <td>${cat.nombre}</td>
                    <td>${cat.descripcion || ''}</td>
                    <td class="acciones">
                        ${botones}
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar:", error);
        mostrarMensaje("Error al conectar con el servidor", "danger");
    }
}

// =============================
// GUARDAR NUEVA CATEGORÍA
// =============================
async function guardarCategoria() {
    const data = {
        nombre: document.getElementById("nombre").value.trim(),
        descripcion: document.getElementById("descripcion").value.trim()
    };

    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    try {
        const res = await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(data)
        });

        const resultado = await res.json();
        if (!res.ok) throw new Error(resultado.message || "Error al guardar");

        mostrarMensaje("Categoría creada correctamente", "success");
        limpiarFormulario();
        cargarCategorias();
    } catch (error) {
        mostrarMensaje(error.message, "danger");
    }
}

// =============================
// MODAL DE EDICIÓN
// =============================
function abrirModal(id) {
    const idBuscar = parseInt(id);
    const cat = categoriasGlobal.find(c => c.id_categoria === idBuscar);

    if (!cat) {
        console.error("No se encontró la categoría:", id);
        return;
    }

    document.getElementById("edit_id").value = cat.id_categoria;
    document.getElementById("edit_nombre").value = cat.nombre;
    document.getElementById("edit_descripcion").value = cat.descripcion || '';

    document.getElementById("modalEditar").classList.add("show");
}

function cerrarModal() {
    document.getElementById("modalEditar").classList.remove("show");
}

// =============================
// ACTUALIZAR EN BASE DE DATOS
// =============================
async function actualizarCategoria() {
    const id = document.getElementById("edit_id").value;
    const data = {
        nombre: document.getElementById("edit_nombre").value.trim(),
        descripcion: document.getElementById("edit_descripcion").value.trim()
    };

    if (!data.nombre) {
        mostrarMensaje("El nombre no puede estar vacío", "danger");
        return;
    }

    try {
        const res = await fetch(`${API}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(data)
        });

        const resultado = await res.json();
        if (!res.ok) throw new Error(resultado.message || "Error al actualizar");

        mostrarMensaje("Categoría actualizada", "warning");
        cerrarModal();
        cargarCategorias();
    } catch (error) {
        mostrarMensaje(error.message, "danger");
    }
}

// =============================
// ELIMINAR REGISTRO
// =============================
async function eliminarCategoria(id) {
    if (!confirm("¿Estás seguro de eliminar esta categoría?")) return;

    try {
        const res = await fetch(`${API}/${id}`, {
            method: "DELETE",
            headers: { "Authorization": "Bearer " + token }
        });

        const resultado = await res.json();
        if (!res.ok) throw new Error(resultado.message || "Error al eliminar");

        mostrarMensaje("Categoría eliminada", "danger");
        cargarCategorias();
    } catch (error) {
        mostrarMensaje(error.message, "danger");
    }
}

// =============================
// DELEGACIÓN DE EVENTOS (CLICK)
// =============================
document.addEventListener('click', function(e) {
    // Editar
    const btnEditar = e.target.closest('.btn-editar');
    if (btnEditar) {
        abrirModal(btnEditar.getAttribute('data-id'));
    }

    // Eliminar
    const btnEliminar = e.target.closest('.btn-eliminar');
    if (btnEliminar) {
        eliminarCategoria(btnEliminar.getAttribute('data-id'));
    }

    // Guardar (formulario principal)
    if (e.target.classList.contains('btn-primary') && !e.target.closest('.modal')) {
        guardarCategoria();
    }

    // Actualizar (dentro del modal)
    if (e.target.classList.contains('btn-warning') && e.target.closest('.modal')) {
        actualizarCategoria();
    }

    // Cancelar/Cerrar Modal
    if (e.target.classList.contains('btn-danger') && e.target.closest('.modal')) {
        cerrarModal();
    }
});

// =============================
// BÚSQUEDA Y UTILIDADES
// =============================
function buscarCategoria() {
    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaCategorias tr");
    filas.forEach(fila => {
        fila.style.display = fila.innerText.toLowerCase().includes(filtro) ? "" : "none";
    });
}

function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
}

// Cerrar modal al hacer clic fuera del recuadro blanco
window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        cerrarModal();
    }
}

// Inicializar
cargarCategorias();