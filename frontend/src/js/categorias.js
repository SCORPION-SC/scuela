// 🔐 Validar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://localhost:3000/api/categorias";
const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario"));

let categoriasGlobal = [];

// =============================
// MENSAJES
// =============================
function mostrarMensaje(mensaje, tipo = "success") {
    const contenedor = document.getElementById("contenedorMensajes");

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

    const res = await fetch(API, {
        headers: { "Authorization": "Bearer " + token }
    });

    const categorias = await res.json();
    categoriasGlobal = categorias;

    const tabla = document.getElementById("tablaCategorias");
    tabla.innerHTML = "";

    categorias.forEach(cat => {

        let botones = `
            <button class="btn btn-warning" onclick="abrirModal(${cat.id_categoria})">
                Editar
            </button>
        `;

        // Solo admin puede eliminar
        if (usuario.id_rol === 1) {
            botones += `
                <button class="btn btn-danger" onclick="eliminarCategoria(${cat.id_categoria})">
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
}

// =============================
// GUARDAR
// =============================
async function guardarCategoria() {

    const data = {
        nombre: document.getElementById("nombre").value,
        descripcion: document.getElementById("descripcion").value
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
        if (!res.ok) {
            console.error("Error backend:", resultado);
            mostrarMensaje(resultado.message || "Error al guardar", "danger");
            return;
        }
        mostrarMensaje("Categoría creada correctamente", "success");
        limpiarFormulario();
        cargarCategorias();
    } catch (error) {
        console.error("Error fetch:", error);
        mostrarMensaje("Error de conexión con el servidor", "danger");
    }
}

// =============================
// EDITAR
// =============================
function abrirModal(id) {

    const cat = categoriasGlobal.find(c => c.id_categoria === id);

    document.getElementById("edit_id").value = cat.id_categoria;
    document.getElementById("edit_nombre").value = cat.nombre;
    document.getElementById("edit_descripcion").value = cat.descripcion || "";

    document.getElementById("modalEditar").style.display = "flex";
}

function cerrarModal() {
    document.getElementById("modalEditar").style.display = "none";
}

// =============================
// ACTUALIZAR
// =============================
async function actualizarCategoria() {

    const id = document.getElementById("edit_id").value;

    const data = {
        nombre: document.getElementById("edit_nombre").value,
        descripcion: document.getElementById("edit_descripcion").value
    };

    await fetch(API + "/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(data)
    });

    mostrarMensaje("Categoría actualizada correctamente", "warning");
    cerrarModal();
    cargarCategorias();
}

// =============================
// ELIMINAR
// =============================
async function eliminarCategoria(id) {
    if (!confirm("¿Eliminar categoría?")) return;
    await fetch(API + "/" + id, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
    });

    mostrarMensaje("Categoría eliminada", "danger");
    cargarCategorias();
}

// =============================
// BUSCAR
// =============================
function buscarCategoria() {
    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaCategorias tr");

    filas.forEach(fila => {
        fila.style.display = fila.innerText.toLowerCase().includes(filtro)
            ? "" : "none";
    });
}

function limpiarFormulario() {
    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
}

cargarCategorias();