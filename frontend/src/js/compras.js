// 🔐 Validar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API_COMPRAS = "http://192.168.1.79:3000/api/compras";
const API_PROVEEDORES = "http://192.168.1.79:3000/api/proveedores";
const API_PRODUCTOS = "http://192.168.1.79:3000/api/productos";

const token = localStorage.getItem("token");

let carrito = [];
let productosGlobal = [];

// ================= MENSAJES =================
function mostrarMensaje(mensaje, tipo = "success") {
    const cont = document.getElementById("contenedorMensajes");
    const alerta = document.createElement("div");
    alerta.className = `alert alert-${tipo}`;
    alerta.innerText = mensaje;
    cont.appendChild(alerta);
    setTimeout(() => alerta.remove(), 2500);
}

// ================= CARGAR PROVEEDORES =================
async function cargarProveedores() {
    const res = await fetch(API_PROVEEDORES, {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    const select = document.getElementById("proveedor");
    select.innerHTML = "";

    data.forEach(p => {
        select.innerHTML += `
            <option value="${p.id_proveedor}">
                ${p.nombre}
            </option>
        `;
    });
}

// ================= CARGAR PRODUCTOS =================
async function cargarProductos() {
    const res = await fetch(API_PRODUCTOS, {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    productosGlobal = data;

    const select = document.getElementById("producto");
    select.innerHTML = "";

    data.forEach(p => {
        select.innerHTML += `
            <option value="${p.id_producto}">
                ${p.nombre} - $${p.precio_compra}
            </option>
        `;
    });
}

// ================= AGREGAR PRODUCTO =================
function agregarProducto() {

    const id = document.getElementById("producto").value;
    const cantidad = parseInt(document.getElementById("cantidad").value);

    if (!cantidad || cantidad <= 0) {
        mostrarMensaje("Cantidad inválida", "danger");
        return;
    }

    const producto = productosGlobal.find(p => p.id_producto == id);

    const existente = carrito.find(p => p.id_producto == id);

    if (existente) {
        existente.cantidad += cantidad;
    } else {
        carrito.push({
            id_producto: producto.id_producto,
            nombre: producto.nombre,
            precio: producto.precio_compra,
            cantidad: cantidad
        });
    }

    renderCarrito();
}

// ================= RENDER CARRITO =================
function renderCarrito() {

    const tabla = document.getElementById("tablaCarrito");
    tabla.innerHTML = "";
    let total = 0;
    
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        tabla.innerHTML += `
            <tr>
                <td>${item.nombre}</td>
                <td>$${item.precio}</td>
                <td>${item.cantidad}</td>
                <td>$${subtotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-eliminar-carrito" data-index="${index}">
                        X
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById("total").innerText = total.toFixed(2);
}

// ================= ELIMINAR PRODUCTO =================
function eliminarProducto(index) {
    carrito.splice(index, 1);
    renderCarrito();
}

// ================= FINALIZAR COMPRA =================
async function finalizarCompra() {

    if (carrito.length === 0) {
        mostrarMensaje("Carrito vacío", "danger");
        return;
    }
    const id_proveedor = document.getElementById("proveedor").value;
    const productos = carrito.map(p => ({
        id_producto: p.id_producto,
        cantidad: p.cantidad,
        precio_unitario: p.precio
    }));

    const res = await fetch(API_COMPRAS, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ id_proveedor, productos })
    });

    const data = await res.json();
    if (!res.ok) {
        mostrarMensaje(data.message, "danger");
        return;
    }

    mostrarMensaje("Compra registrada correctamente");

    carrito = [];
    renderCarrito();
    cargarCompras();
}

// ================= HISTORIAL =================
async function cargarCompras() {

    const res = await fetch(API_COMPRAS, {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    const tabla = document.getElementById("tablaCompras");
    tabla.innerHTML = "";

    data.forEach(c => {
        tabla.innerHTML += `
            <tr>
                <td>${c.id_compra}</td>
                <td>${c.proveedor}</td>
                <td>$${c.total}</td>
                <td>${new Date(c.fecha).toLocaleString()}</td>
                <td>
                    <button class="btn btn-danger btn-eliminar" data-id="${c.id_compra}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });
}

// ================= ELIMINAR COMPRA =================
async function eliminarCompra(id) {

    if (!confirm("¿Eliminar compra?")) return;
    const res = await fetch(API_COMPRAS + "/" + id, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    if (!res.ok) {
        mostrarMensaje(data.message, "danger");
        return;
    }
    mostrarMensaje("Compra eliminada correctamente", "warning");
    cargarCompras();
}

// ================= CERRAR MODAL =================
function cerrarModal() {
    document.getElementById("modalEditar").classList.remove("show");
}

// ================= INICIALIZAR =================
// EVENT LISTENER PARA TODOS LOS BOTONES
document.addEventListener('click', function(e) {
    // Botón agregar producto
    if (e.target && e.target.classList.contains('btn-agregar')) {
        agregarProducto();
    }

    // Botón finalizar compra
    if (e.target && e.target.classList.contains('btn-finalizar')) {
        finalizarCompra();
    }

    // Botón cerrar modal
    if (e.target && e.target.classList.contains('btn-cerrar-modal')) {
        cerrarModal();
    }

    // Botón eliminar del carrito
    if (e.target && e.target.classList.contains('btn-eliminar-carrito')) {
        const index = e.target.getAttribute('data-index');
        eliminarProducto(index);
    }

    // Botón eliminar compra
    if (e.target && e.target.classList.contains('btn-eliminar')) {
        const id = e.target.getAttribute('data-id');
        eliminarCompra(id);
    }
});

// Cerrar modal al hacer clic afuera
window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        cerrarModal();
    }
}

cargarProveedores();
cargarProductos();
cargarCompras();