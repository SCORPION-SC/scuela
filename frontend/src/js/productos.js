// 🔐 VALIDAR SESIÓN
if (!localStorage.getItem("token")) {
    window.location.href = "../index.html";
}

const API = "http://192.168.1.79:3000/api/productos";
const API_CATEGORIAS = "http://192.168.1.79:3000/api/categorias";
const API_MARCAS = "http://192.168.1.79:3000/api/marcas";
const API_PROVEEDORES = "http://192.168.1.79:3000/api/proveedores";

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

    // Verificar que los elementos existen antes de usarlos
    if (selectCat) {
        selectCat.innerHTML = `<option value="">Categoría</option>`;
        categorias.forEach(c =>
            selectCat.innerHTML += `<option value="${c.id_categoria}">${c.nombre}</option>`
        );
    }

    if (selectMarca) {
        selectMarca.innerHTML = `<option value="">Marca</option>`;
        marcas.forEach(m =>
            selectMarca.innerHTML += `<option value="${m.id_marca}">${m.nombre}</option>`
        );
    }

    if (selectProv) {
        selectProv.innerHTML = `<option value="">Proveedor</option>`;
        proveedores.forEach(p =>
            selectProv.innerHTML += `<option value="${p.id_proveedor}">${p.nombre}</option>`
        );
    }
}

// =============================
// CARGAR PRODUCTOS
// =============================
async function cargarProductos() {
    try {
        const res = await fetch(API, {
            headers: { "Authorization": "Bearer " + token }
        });

        if (!res.ok) {
            console.error("Error en la respuesta de la API:", res.status, res.statusText);
            mostrarMensaje("Error al cargar productos", "danger");
            return;
        }

        const productos = await res.json();
        console.log("Productos cargados:", productos); // Debug
        productosGlobal = productos;

        const tabla = document.getElementById("tablaProductos");
        if (!tabla) {
            console.error("No se encontró la tabla con id 'tablaProductos'");
            return;
        }

        tabla.innerHTML = "";

        productos.forEach(p => {
            console.log("Producto:", p); // Debug

            const stockClase = p.stock <= p.stock_minimo
                ? "style='color:red;font-weight:bold;'"
                : "";

            let botones = `
                <button class="btn btn-warning btn-editar" data-id="${p.id_producto}">
                    Editar
                </button>
            `;

            if (usuario.id_rol === 1) {
                botones += `
                    <button class="btn btn-danger btn-eliminar" data-id="${p.id_producto}">
                        Eliminar
                    </button>
                `;
            }

            tabla.innerHTML += `
                <tr>
                    <td>${p.nombre || 'N/A'}</td>
                    <td>$${p.precio_venta || 0}</td>
                    <td ${stockClase}>${p.stock || 0}</td>
                    <td>${p.categoria || p.nombre_categoria || 'N/A'}</td>
                    <td>${p.marca || p.nombre_marca || 'N/A'}</td>
                    <td>${p.proveedor || p.nombre_proveedor || 'N/A'}</td>
                    <td>${botones}</td>
                </tr>
            `;
        });

        console.log("Tabla actualizada con", productos.length, "productos");
    } catch (error) {
        console.error("Error al cargar productos:", error);
        mostrarMensaje("Error de conexión al cargar productos", "danger");
    }
}

// =============================
// GUARDAR PRODUCTO (CREATE)
// =============================
async function guardarProducto() {

    const data = {
        nombre: document.getElementById("nombre").value,
        precio_venta: document.getElementById("precio_venta").value,
        stock: document.getElementById("stock").value,
        id_categoria: document.getElementById("categoria").value,
        id_marca: document.getElementById("marca").value,
        // Valores por defecto para campos no visibles en el formulario principal
        descripcion: "",
        precio_compra: 0,
        stock_minimo: 1,
        id_proveedor: null
    };

    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    if (!data.precio_venta || data.precio_venta <= 0) {
        mostrarMensaje("El precio de venta debe ser mayor a 0", "danger");
        return;
    }

    if (!data.stock || data.stock < 0) {
        mostrarMensaje("El stock debe ser mayor o igual a 0", "danger");
        return;
    }

    if (!data.id_categoria) {
        mostrarMensaje("Debe seleccionar una categoría", "danger");
        return;
    }

    if (!data.id_marca) {
        mostrarMensaje("Debe seleccionar una marca", "danger");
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

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({ message: 'Error desconocido' }));
            mostrarMensaje(errorData.message || "Error al guardar producto", "danger");
            return;
        }

        const resultado = await res.json();
        mostrarMensaje("Producto creado correctamente");
        console.log("Producto guardado, llamando a cargarProductos...");
        limpiarFormulario();
        await cargarProductos();
        console.log("cargarProductos completado después de guardar");
    } catch (error) {
        console.error("Error al guardar producto:", error);
        mostrarMensaje("Error de conexión con el servidor", "danger");
    }
}

// =============================
// ABRIR MODAL EDITAR
// =============================
async function abrirModal(id) {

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

    document.getElementById("modalEditar").classList.add("show");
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

    if (selectCat) {
        selectCat.innerHTML = "";
        categorias.forEach(c =>
            selectCat.innerHTML += `<option value="${c.id_categoria}">${c.nombre}</option>`
        );
        selectCat.value = producto.id_categoria;
    }

    if (selectMarca) {
        selectMarca.innerHTML = "";
        marcas.forEach(m =>
            selectMarca.innerHTML += `<option value="${m.id_marca}">${m.nombre}</option>`
        );
        selectMarca.value = producto.id_marca;
    }

    if (selectProv) {
        selectProv.innerHTML = "";
        proveedores.forEach(p =>
            selectProv.innerHTML += `<option value="${p.id_proveedor}">${p.nombre}</option>`
        );
        selectProv.value = producto.id_proveedor;
    }
}

// =============================
// ACTUALIZAR PRODUCTO (PUT)
// =============================
async function actualizarProducto() {

    const id = document.getElementById("edit_id").value;
    console.log("ID del producto a actualizar:", id);

    if (!id) {
        mostrarMensaje("Error: ID del producto no encontrado", "danger");
        return;
    }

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

    console.log("Datos a enviar:", data);

    // Validaciones
    if (!data.nombre) {
        mostrarMensaje("El nombre es obligatorio", "danger");
        return;
    }

    if (!data.precio_venta || data.precio_venta <= 0) {
        mostrarMensaje("El precio de venta debe ser mayor a 0", "danger");
        return;
    }

    if (!data.id_categoria) {
        mostrarMensaje("Debe seleccionar una categoría", "danger");
        return;
    }

    if (!data.id_marca) {
        mostrarMensaje("Debe seleccionar una marca", "danger");
        return;
    }

    try {
        const res = await fetch(API + "/" + id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({ message: 'Error desconocido' }));
            console.error("Error del servidor:", errorData);
            mostrarMensaje(errorData.message || "Error al actualizar producto", "danger");
            return;
        }

        const resultado = await res.json();
        console.log("Respuesta del servidor:", resultado);
        mostrarMensaje("Producto actualizado correctamente", "warning");

        cerrarModal();
        console.log("Producto actualizado, llamando a cargarProductos...");
        await cargarProductos();
        console.log("cargarProductos completado después de actualizar");
    } catch (error) {
        console.error("Error al actualizar producto:", error);
        mostrarMensaje("Error de conexión con el servidor", "danger");
    }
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
    console.log("Producto eliminado, llamando a cargarProductos...");
    await cargarProductos();
    console.log("cargarProductos completado después de eliminar");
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
    document.getElementById("modalEditar").classList.remove("show");
}

// EVENT LISTENER PARA TODOS LOS BOTONES
document.addEventListener('click', function(e) {
    // Botón guardar
    if (e.target && e.target.classList.contains('btn-guardar')) {
        guardarProducto();
    }

    // Botón editar
    if (e.target && e.target.classList.contains('btn-editar')) {
        const id = e.target.getAttribute('data-id');
        abrirModal(id);
    }

    // Botón eliminar
    if (e.target && e.target.classList.contains('btn-eliminar')) {
        const id = e.target.getAttribute('data-id');
        eliminarProducto(id);
    }

    // Botón actualizar
    if (e.target && e.target.classList.contains('btn-actualizar')) {
        actualizarProducto();
    }

    // Botón cerrar modal
    if (e.target && e.target.classList.contains('btn-cerrar-modal')) {
        cerrarModal();
    }
});

// Listener para búsqueda
document.getElementById('buscar').addEventListener('keyup', function() {
    const filtro = document.getElementById("buscar").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaProductos tr");
    filas.forEach(f => {
        f.style.display = f.innerText.toLowerCase().includes(filtro) ? "" : "none";
    });
});

window.onclick = function(event) {
    const modal = document.getElementById("modalEditar");
    if (event.target === modal) {
        cerrarModal();
    }
}

// =============================
cargarCombos();
cargarProductos();