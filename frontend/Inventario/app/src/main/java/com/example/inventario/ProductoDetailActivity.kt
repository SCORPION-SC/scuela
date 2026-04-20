package com.example.inventario

import android.os.Bundle
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.inventario.databinding.ActivityProductoDetailBinding
import com.example.inventario.models.Categoria
import com.example.inventario.models.Marca
import com.example.inventario.models.Producto
import com.example.inventario.models.Proveedor
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class ProductoDetailActivity : AppCompatActivity() {

    private lateinit var binding: ActivityProductoDetailBinding
    private lateinit var sessionManager: SessionManager
    private var producto: Producto? = null

    private var listaCategorias: List<Categoria> = emptyList()
    private var listaMarcas: List<Marca> = emptyList()
    private var listaProveedores: List<Proveedor> = emptyList()

    private var idCategoriaSeleccionada: Int? = null
    private var idMarcaSeleccionada: Int? = null
    private var idProveedorSeleccionado: Int? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityProductoDetailBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)
        producto = intent.getSerializableExtra("producto") as? Producto

        setSupportActionBar(binding.toolbar)
        binding.toolbar.setNavigationOnClickListener { finish() }

        cargarCategorias()
        cargarMarcas()
        cargarProveedores()

        if (producto != null) {
            setupEditMode()
        }

        binding.btnGuardar.setOnClickListener { guardarProducto() }
        binding.btnEliminar.setOnClickListener { eliminarProducto() }
    }

    private fun cargarCategorias() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getCategorias(token).enqueue(object : Callback<List<Categoria>> {
            override fun onResponse(call: Call<List<Categoria>>, response: Response<List<Categoria>>) {
                if (response.isSuccessful) {
                    listaCategorias = response.body() ?: emptyList()
                    val nombres = listaCategorias.map { it.nombre }
                    val adapter = ArrayAdapter(this@ProductoDetailActivity, android.R.layout.simple_dropdown_item_1line, nombres)
                    binding.spinnerCategoria.setAdapter(adapter)

                    producto?.id_categoria?.let { id ->
                        val cat = listaCategorias.find { it.id_categoria == id }
                        cat?.let { 
                            binding.spinnerCategoria.setText(it.nombre, false)
                            idCategoriaSeleccionada = it.id_categoria
                        }
                    }
                }
            }
            override fun onFailure(call: Call<List<Categoria>>, t: Throwable) {}
        })

        binding.spinnerCategoria.setOnItemClickListener { _, _, position, _ ->
            idCategoriaSeleccionada = listaCategorias[position].id_categoria
        }
    }

    private fun cargarMarcas() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getMarcas(token).enqueue(object : Callback<List<Marca>> {
            override fun onResponse(call: Call<List<Marca>>, response: Response<List<Marca>>) {
                if (response.isSuccessful) {
                    listaMarcas = response.body() ?: emptyList()
                    val nombres = listaMarcas.map { it.nombre }
                    val adapter = ArrayAdapter(this@ProductoDetailActivity, android.R.layout.simple_dropdown_item_1line, nombres)
                    binding.spinnerMarca.setAdapter(adapter)

                    producto?.id_marca?.let { id ->
                        val marca = listaMarcas.find { it.id_marca == id }
                        marca?.let { 
                            binding.spinnerMarca.setText(it.nombre, false)
                            idMarcaSeleccionada = it.id_marca
                        }
                    }
                }
            }
            override fun onFailure(call: Call<List<Marca>>, t: Throwable) {}
        })

        binding.spinnerMarca.setOnItemClickListener { _, _, position, _ ->
            idMarcaSeleccionada = listaMarcas[position].id_marca
        }
    }

    private fun cargarProveedores() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getProveedores(token).enqueue(object : Callback<List<Proveedor>> {
            override fun onResponse(call: Call<List<Proveedor>>, response: Response<List<Proveedor>>) {
                if (response.isSuccessful) {
                    listaProveedores = response.body() ?: emptyList()
                    val nombres = listaProveedores.map { it.nombre }
                    val adapter = ArrayAdapter(this@ProductoDetailActivity, android.R.layout.simple_dropdown_item_1line, nombres)
                    binding.spinnerProveedor.setAdapter(adapter)

                    producto?.id_proveedor?.let { id ->
                        val prov = listaProveedores.find { it.id_proveedor == id }
                        prov?.let { 
                            binding.spinnerProveedor.setText(it.nombre, false)
                            idProveedorSeleccionado = it.id_proveedor
                        }
                    }
                }
            }
            override fun onFailure(call: Call<List<Proveedor>>, t: Throwable) {}
        })

        binding.spinnerProveedor.setOnItemClickListener { _, _, position, _ ->
            idProveedorSeleccionado = listaProveedores[position].id_proveedor
        }
    }

    private fun setupEditMode() {
        producto?.let {
            binding.etNombre.setText(it.nombre)
            binding.etDescripcion.setText(it.descripcion)
            binding.etPrecioCompra.setText(it.precio_compra.toString())
            binding.etPrecioVenta.setText(it.precio_venta.toString())
            binding.etStock.setText(it.stock.toString())
            binding.etStockMinimo.setText(it.stock_minimo.toString())
            
            binding.btnEliminar.visibility = View.VISIBLE
            binding.btnGuardar.text = "Actualizar Producto"
        }
    }

    private fun guardarProducto() {
        val nombre = binding.etNombre.text.toString()
        val descripcion = binding.etDescripcion.text.toString()
        val precioCompra = binding.etPrecioCompra.text.toString().toDoubleOrNull() ?: 0.0
        val precioVenta = binding.etPrecioVenta.text.toString().toDoubleOrNull() ?: 0.0
        val stock = binding.etStock.text.toString().toIntOrNull() ?: 0
        val stockMinimo = binding.etStockMinimo.text.toString().toIntOrNull() ?: 5

        if (nombre.isEmpty()) {
            binding.etNombre.error = "Nombre requerido"
            return
        }

        val nuevoProducto = Producto(
            id_producto = producto?.id_producto,
            nombre = nombre,
            descripcion = descripcion,
            precio_compra = precioCompra,
            precio_venta = precioVenta,
            stock = stock,
            stock_minimo = stockMinimo,
            id_categoria = idCategoriaSeleccionada,
            id_marca = idMarcaSeleccionada,
            id_proveedor = idProveedorSeleccionado
        )

        if (producto == null) {
            crearProducto(nuevoProducto)
        } else {
            actualizarProducto(producto!!.id_producto!!, nuevoProducto)
        }
    }

    private fun crearProducto(p: Producto) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.createProducto(token, p).enqueue(object : Callback<Producto> {
            override fun onResponse(call: Call<Producto>, response: Response<Producto>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@ProductoDetailActivity, "Producto guardado", Toast.LENGTH_SHORT).show()
                    finish()
                }
            }
            override fun onFailure(call: Call<Producto>, t: Throwable) {
                Toast.makeText(this@ProductoDetailActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun actualizarProducto(id: Int, p: Producto) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.updateProducto(token, id, p).enqueue(object : Callback<Producto> {
            override fun onResponse(call: Call<Producto>, response: Response<Producto>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@ProductoDetailActivity, "Actualizado correctamente", Toast.LENGTH_SHORT).show()
                    finish()
                }
            }
            override fun onFailure(call: Call<Producto>, t: Throwable) {
                Toast.makeText(this@ProductoDetailActivity, "Error al actualizar", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun eliminarProducto() {
        producto?.id_producto?.let { id ->
            val token = sessionManager.fetchAuthToken() ?: ""
            RetrofitClient.apiService.deleteProducto(token, id).enqueue(object : Callback<Void> {
                override fun onResponse(call: Call<Void>, response: Response<Void>) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@ProductoDetailActivity, "Eliminado", Toast.LENGTH_SHORT).show()
                        finish()
                    }
                }
                override fun onFailure(call: Call<Void>, t: Throwable) {
                    Toast.makeText(this@ProductoDetailActivity, "Error", Toast.LENGTH_SHORT).show()
                }
            })
        }
    }
}