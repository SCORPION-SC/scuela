// 🔐 Validar sesión
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API_VENTAS = "http://localhost:3000/api/ventas";
const API_CLIENTES = "http://localhost:3000/api/clientes";
const API_PRODUCTOS = "http://localhost:3000/api/productos";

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

// ================= CARGAR CLIENTES =================
async function cargarClientes() {
    const res = await fetch(API_CLIENTES, {
        headers: { Authorization: "Bearer " + token }
    });
    const data = await res.json();
    const select = document.getElementById("cliente");
    select.innerHTML = "";
    data.forEach(c => {
        select.innerHTML += `<option value="${c.id_cliente}">${c.nombre}</option>`;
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
                ${p.nombre} - $${p.precio_venta}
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
            precio: producto.precio_venta,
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
                    <button class="btn btn-danger"
                        onclick="eliminarProducto(${index})">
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

// ================= FINALIZAR VENTA =================
async function finalizarVenta() {
    if (carrito.length === 0) {
        mostrarMensaje("Carrito vacío", "danger");
        return;
    }

    const id_cliente = document.getElementById("cliente").value;
    const productos = carrito.map(p => ({
        id_producto: p.id_producto,
        cantidad: p.cantidad
    }));

    const res = await fetch(API_VENTAS, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ id_cliente, productos })
    });
    const data = await res.json();
    if (!res.ok) {
        mostrarMensaje(data.message, "danger");
        return;
    }

    mostrarMensaje("Venta realizada correctamente");
    carrito = [];
    renderCarrito();
    cargarVentas();
}

// ================= CARGAR VENTAS =================
async function cargarVentas() {
    const res = await fetch(API_VENTAS, {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    const tabla = document.getElementById("tablaVentas");
    tabla.innerHTML = "";

    data.forEach(v => {
        tabla.innerHTML += `
            <tr>
                <td>${v.id_venta}</td>
                <td>${v.cliente}</td>
                <td>$${v.total}</td>
                <td>${new Date(v.fecha).toLocaleString()}</td>
                <td>
                    <button class="btn btn-warning"
                        onclick="abrirModal(${v.id_venta})">
                        Ver / Editar
                    </button>
                </td>
            </tr>
        `;
    });
}

// ================= ABRIR MODAL =================
async function abrirModal(id) {

    const res = await fetch(API_VENTAS + "/" + id, {
        headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();
    document.getElementById("edit_id_venta").value = id;
    let html = "";
    data.detalle.forEach(d => {
        html += `
            <div style="margin-bottom:10px">
                ${d.nombre} -
                Cantidad:
                <input type="number"
                       value="${d.cantidad}"
                       data-producto="${d.id_producto}">
            </div>
        `;
    });

    document.getElementById("editDetalle").innerHTML = html;
    document.getElementById("modalEditar").style.display = "flex";
}

function cerrarModal() {
    document.getElementById("modalEditar").style.display = "none";
}

// ================= GUARDAR ACTUALIZACIÓN =================
async function guardarActualizacion() {
    const id = document.getElementById("edit_id_venta").value;
    const inputs = document.querySelectorAll("#editDetalle input");
    const productos = [];

    inputs.forEach(input => {
        productos.push({
            id_producto: input.dataset.producto,
            cantidad: parseInt(input.value)
        });
    });

    const res = await fetch(API_VENTAS + "/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token
        },
        body: JSON.stringify({ productos })
    });

    const data = await res.json();

    if (!res.ok) {
        mostrarMensaje(data.message, "danger");
        return;
    }
    mostrarMensaje("Venta actualizada correctamente");
    cerrarModal();
    cargarVentas();
}

cargarClientes();
cargarProductos();
cargarVentas();