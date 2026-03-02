// 🔐 VALIDAR SESIÓN
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://localhost:3000/api/productos";
const API_CATEGORIAS = "http://localhost:3000/api/categorias";
const API_MARCAS = "http://localhost:3000/api/marcas";
const API_PROVEEDORES = "http://localhost:3000/api/proveedores";

const token = localStorage.getItem("token");
const usuario = JSON.parse(localStorage.getItem("usuario"));

let productosGlobal = [];

// =============================
// MENSAJES
// =============================
function mostrarMensaje(mensaje, tipo = "success") {
    const cont = document.getElementById("contenedorMensajes");
    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;
    cont.appendChild(alerta);
    setTimeout(() => alerta.remove(), 2500);
}

// =============================
// CARGAR COMBOS (FORMULARIO PRINCIPAL)
// =============================
async function cargarCombos() {

    const headers = { "Authorization": "Bearer " + token };

    const [catRes, marRes, proRes] = await Promise.all([
        fetch(API_CATEGORIAS, { headers }),
        fetch(API_MARCAS, { headers }),
        fetch(API_PROVEEDORES, { headers })
    ]);

    const categorias = await catRes.json();
    const marcas = await marRes.json();
    const proveedores = await proRes.json();

    const selectCat = document.getElementById("categoria");
    const selectMarca = document.getElementById("marca");
    const selectProv = document.getElementById("proveedor");

    selectCat.innerHTML = `<option value="">Categoría</option>`;
    selectMarca.innerHTML = `<option value="">Marca</option>`;
    selectProv.innerHTML = `<option value="">Proveedor</option>`;

    categorias.forEach(c =>
        selectCat.innerHTML += `<option value="${c.id_categoria}">${c.nombre}</option>`
    );

    marcas.forEach(m =>
        selectMarca.innerHTML += `<option value="${m.id_marca}">${m.nombre}</option>`
    );

    proveedores.forEach(p =>
        selectProv.innerHTML += `<option value="${p.id_proveedor}">${p.nombre}</option>`
    );
}

// =============================
// CARGAR PRODUCTOS
// =============================
async function cargarProductos() {

    const res = await fetch(API, {
        headers: { "Authorization": "Bearer " + token }
    });

    const productos = await res.json();
    productosGlobal = productos;

    const tabla = document.getElementById("tablaProductos");
    tabla.innerHTML = "";

    productos.forEach(p => {

        const stockClase = p.stock <= p.stock_minimo
            ? "style='color:red;font-weight:bold;'"
            : "";

        let botones = `
            <button class="btn btn-warning" onclick="editarProducto(${p.id_producto})">
                Editar
            </button>
        `;

        if (usuario.id_rol === 1) {
            botones += `
                <button class="btn btn-danger" onclick="eliminarProducto(${p.id_producto})">
                    Eliminar
                </button>
            `;
        }

        tabla.innerHTML += `
            <tr>
                <td>${p.nombre}</td>
                <td>$${p.precio_venta}</td>
                <td ${stockClase}>${p.stock}</td>
                <td>${p.categoria}</td>
                <td>${p.marca}</td>
                <td>${p.proveedor}</td>
                <td>${botones}</td>
            </tr>
        `;
    });
}

// =============================
// GUARDAR PRODUCTO (CREATE)
// =============================
async function guardarProducto() {

    const data = {
        nombre: document.getElementById("nombre").value,
        descripcion: document.getElementById("descripcion").value,
        precio_compra: document.getElementById("precio_compra").value,
        precio_venta: document.getElementById("precio_venta").value,
        stock: document.getElementById("stock").value,
        stock_minimo: document.getElementById("stock_minimo").value,
        id_categoria: document.getElementById("categoria").value,
        id_marca: document.getElementById("marca").value,
        id_proveedor: document.getElementById("proveedor").value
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

    mostrarMensaje("Producto creado correctamente");
    limpiarFormulario();
    cargarProductos();
}

// =============================
// ABRIR MODAL EDITAR
// =============================
async function editarProducto(id) {

    const p = productosGlobal.find(x => x.id_producto === id);
    if (!p) return;

    document.getElementById("edit_id").value = p.id_producto;
    document.getElementById("edit_nombre").value = p.nombre;
    document.getElementById("edit_descripcion").value = p.descripcion;
    document.getElementById("edit_precio_compra").value = p.precio_compra;
    document.getElementById("edit_precio_venta").value = p.precio_venta;
    document.getElementById("edit_stock").value = p.stock;
    document.getElementById("edit_stock_minimo").value = p.stock_minimo;

    await cargarCombosEditar(p);

    document.getElementById("modalEditar").style.display = "flex";
}

// =============================
// CARGAR COMBOS EN MODAL
// =============================
async function cargarCombosEditar(producto) {

    const headers = { "Authorization": "Bearer " + token };

    const [catRes, marRes, proRes] = await Promise.all([
        fetch(API_CATEGORIAS, { headers }),
        fetch(API_MARCAS, { headers }),
        fetch(API_PROVEEDORES, { headers })
    ]);

    const categorias = await catRes.json();
    const marcas = await marRes.json();
    const proveedores = await proRes.json();

    const selectCat = document.getElementById("edit_categoria");
    const selectMarca = document.getElementById("edit_marca");
    const selectProv = document.getElementById("edit_proveedor");

    selectCat.innerHTML = "";
    selectMarca.innerHTML = "";
    selectProv.innerHTML = "";

    categorias.forEach(c =>
        selectCat.innerHTML += `<option value="${c.id_categoria}">${c.nombre}</option>`
    );

    marcas.forEach(m =>
        selectMarca.innerHTML += `<option value="${m.id_marca}">${m.nombre}</option>`
    );

    proveedores.forEach(p =>
        selectProv.innerHTML += `<option value="${p.id_proveedor}">${p.nombre}</option>`
    );

    selectCat.value = producto.id_categoria;
    selectMarca.value = producto.id_marca;
    selectProv.value = producto.id_proveedor;
}

// =============================
// ACTUALIZAR PRODUCTO (PUT)
// =============================
async function actualizarProducto() {

    const id = document.getElementById("edit_id").value;

    const data = {
        nombre: document.getElementById("edit_nombre").value,
        descripcion: document.getElementById("edit_descripcion").value,
        precio_compra: document.getElementById("edit_precio_compra").value,
        precio_venta: document.getElementById("edit_precio_venta").value,
        stock: document.getElementById("edit_stock").value,
        stock_minimo: document.getElementById("edit_stock_minimo").value,
        id_categoria: document.getElementById("edit_categoria").value,
        id_marca: document.getElementById("edit_marca").value,
        id_proveedor: document.getElementById("edit_proveedor").value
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

    mostrarMensaje("Producto actualizado correctamente", "warning");

    cerrarModal();
    cargarProductos();
}

// =============================
// ELIMINAR PRODUCTO
// =============================
async function eliminarProducto(id) {

    if (!confirm("¿Eliminar producto?")) return;

    await fetch(API + "/" + id, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
    });

    mostrarMensaje("Producto eliminado", "danger");
    cargarProductos();
}

// =============================
// BUSCAR
// =============================
function buscarProducto() {

    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaProductos tr");

    filas.forEach(f => {
        f.style.display = f.innerText.toLowerCase().includes(filtro)
            ? ""
            : "none";
    });
}

// =============================
// LIMPIAR FORMULARIO
// =============================
function limpiarFormulario() {
    document.querySelectorAll(".form-container input").forEach(i => i.value = "");
}

// =============================
// CERRAR MODAL
// =============================
function cerrarModal() {
    document.getElementById("modalEditar").style.display = "none";
}

window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        modal.style.display = "none";
    }
}

// =============================
cargarCombos();
cargarProductos();