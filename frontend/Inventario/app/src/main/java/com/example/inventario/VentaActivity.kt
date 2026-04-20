package com.example.inventario

import android.os.Bundle
import android.util.Log
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventario.adapters.CarritoAdapter
import com.example.inventario.databinding.ActivityVentaBinding
import com.example.inventario.models.*
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import com.example.inventario.network.VentaResponse
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class VentaActivity : AppCompatActivity() {

    private lateinit var binding: ActivityVentaBinding
    private lateinit var sessionManager: SessionManager
    private lateinit var carritoAdapter: CarritoAdapter
    
    private var listaClientes = listOf<Cliente>()
    private var listaProductos = listOf<Producto>()
    private var carrito = mutableListOf<DetalleVenta>()
    private var totalVenta = 0.0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityVentaBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)
        setupToolbar()
        setupRecyclerView()
        cargarDatos()

        binding.btnAgregarProducto.setOnClickListener { agregarAlCarrito() }
        binding.btnFinalizarVenta.setOnClickListener { finalizarVenta() }
    }

    private fun setupToolbar() {
        setSupportActionBar(binding.toolbar)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        binding.toolbar.setNavigationOnClickListener { finish() }
    }

    private fun setupRecyclerView() {
        // Aseguramos que pasamos la lista 'carrito' al adaptador
        carritoAdapter = CarritoAdapter(carrito) { position ->
            carrito.removeAt(position)
            actualizarCarritoUI()
        }
        binding.rvCarrito.layoutManager = LinearLayoutManager(this)
        binding.rvCarrito.adapter = carritoAdapter
    }

    private fun cargarDatos() {
        val token = sessionManager.fetchAuthToken() ?: ""

        // Cargar Clientes
        RetrofitClient.apiService.getClientes(token).enqueue(object : Callback<List<Cliente>> {
            override fun onResponse(call: Call<List<Cliente>>, response: Response<List<Cliente>>) {
                if (response.isSuccessful) {
                    listaClientes = response.body() ?: listOf()
                    val nombres = listaClientes.map { it.nombre }
                    val adapter = ArrayAdapter(this@VentaActivity, android.R.layout.simple_spinner_item, nombres)
                    adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
                    binding.spinnerClientes.adapter = adapter
                }
            }
            override fun onFailure(call: Call<List<Cliente>>, t: Throwable) {}
        })

        // Cargar Productos
        RetrofitClient.apiService.getProductos(token).enqueue(object : Callback<List<Producto>> {
            override fun onResponse(call: Call<List<Producto>>, response: Response<List<Producto>>) {
                if (response.isSuccessful) {
                    listaProductos = response.body() ?: listOf()
                    val nombres = listaProductos.map { "${it.nombre} ($${it.precio_venta})" }
                    val adapter = ArrayAdapter(this@VentaActivity, android.R.layout.simple_spinner_item, nombres)
                    adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
                    binding.spinnerProductos.adapter = adapter
                }
            }
            override fun onFailure(call: Call<List<Producto>>, t: Throwable) {}
        })
    }

    private fun agregarAlCarrito() {
        val productoPos = binding.spinnerProductos.selectedItemPosition
        if (productoPos < 0) return

        val producto = listaProductos[productoPos]
        val cantidadStr = binding.etCantidad.text.toString()
        val cantidad = if (cantidadStr.isEmpty()) 1 else cantidadStr.toInt()

        if (cantidad > producto.stock) {
            Toast.makeText(this, "Stock insuficiente (${producto.stock} disponibles)", Toast.LENGTH_SHORT).show()
            return
        }

        val subtotal = producto.precio_venta * cantidad
        
        // Verificar si ya existe en el carrito
        val itemExistente = carrito.find { it.id_producto == producto.id_producto }
        if (itemExistente != null) {
            Toast.makeText(this, "El producto ya está en el carrito", Toast.LENGTH_SHORT).show()
        } else {
            val detalle = DetalleVenta(
                id_producto = producto.id_producto!!,
                cantidad = cantidad,
                precio_unitario = producto.precio_venta,
                subtotal = subtotal,
                nombre = producto.nombre
            )
            carrito.add(detalle)
            actualizarCarritoUI()
        }
    }

    private fun actualizarCarritoUI() {
        carritoAdapter.updateList(carrito)
        totalVenta = carrito.sumOf { it.subtotal ?: 0.0 }
        binding.tvTotalVenta.text = "$${String.format("%.2f", totalVenta)}"
    }

    private fun finalizarVenta() {
        if (carrito.isEmpty()) {
            Toast.makeText(this, "El carrito está vacío", Toast.LENGTH_SHORT).show()
            return
        }

        val clientePos = binding.spinnerClientes.selectedItemPosition
        if (clientePos < 0) return
        val cliente = listaClientes[clientePos]

        val venta = Venta(
            id_cliente = cliente.id_cliente!!,
            productos = carrito
        )

        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.createVenta(token, venta).enqueue(object : Callback<VentaResponse> {
            override fun onResponse(call: Call<VentaResponse>, response: Response<VentaResponse>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@VentaActivity, "Venta realizada con éxito", Toast.LENGTH_LONG).show()
                    finish()
                } else {
                    val errorBody = response.errorBody()?.string()
                    Log.e("VENTA_ERROR", errorBody ?: "Error desconocido")
                    Toast.makeText(this@VentaActivity, "Error: ${response.message()}", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<VentaResponse>, t: Throwable) {
                Toast.makeText(this@VentaActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }
}