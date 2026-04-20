package com.example.inventario

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import com.example.inventario.adapters.VentaAdapter
import com.example.inventario.databinding.ActivityHistorialVentasBinding
import com.example.inventario.models.Venta
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import com.example.inventario.network.VentaResponse
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class HistorialVentasActivity : AppCompatActivity() {

    private lateinit var binding: ActivityHistorialVentasBinding
    private lateinit var adapter: VentaAdapter
    private lateinit var sessionManager: SessionManager
    private var listaVentas = listOf<Venta>()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityHistorialVentasBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)
        setupToolbar()
        setupRecyclerView()
        setupSearch()

        binding.swipeRefresh.setOnRefreshListener {
            obtenerVentas()
        }

        obtenerVentas()
    }

    private fun setupToolbar() {
        setSupportActionBar(binding.toolbar)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        binding.toolbar.setNavigationOnClickListener { finish() }
    }

    private fun setupRecyclerView() {
        adapter = VentaAdapter(
            ventas = listOf(),
            onVerDetalle = { venta -> verDetalleVenta(venta) },
            onEliminar = { venta -> confirmarEliminacion(venta) }
        )
        binding.rvHistorialVentas.layoutManager = LinearLayoutManager(this)
        binding.rvHistorialVentas.adapter = adapter
    }

    private fun setupSearch() {
        binding.etBuscarVenta.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtrarVentas(s.toString())
            }
            override fun afterTextChanged(s: Editable?) {}
        })
    }

    private fun filtrarVentas(query: String) {
        val filtradas = listaVentas.filter {
            it.cliente?.contains(query, ignoreCase = true) == true ||
            it.id_venta.toString().contains(query)
        }
        adapter.updateList(filtradas)
    }

    private fun obtenerVentas() {
        binding.swipeRefresh.isRefreshing = true
        val token = sessionManager.fetchAuthToken() ?: ""
        
        RetrofitClient.apiService.getVentas(token).enqueue(object : Callback<List<Venta>> {
            override fun onResponse(call: Call<List<Venta>>, response: Response<List<Venta>>) {
                binding.swipeRefresh.isRefreshing = false
                if (response.isSuccessful) {
                    listaVentas = response.body() ?: listOf()
                    adapter.updateList(listaVentas)
                } else {
                    Toast.makeText(this@HistorialVentasActivity, "Error al obtener ventas", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<List<Venta>>, t: Throwable) {
                binding.swipeRefresh.isRefreshing = false
                Toast.makeText(this@HistorialVentasActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun verDetalleVenta(venta: Venta) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getVentaById(token, venta.id_venta!!).enqueue(object : Callback<VentaResponse> {
            override fun onResponse(call: Call<VentaResponse>, response: Response<VentaResponse>) {
                if (response.isSuccessful) {
                    val detalle = response.body()?.detalle
                    mostrarDialogoDetalle(venta, detalle ?: listOf())
                }
            }
            override fun onFailure(call: Call<VentaResponse>, t: Throwable) {}
        })
    }

    private fun mostrarDialogoDetalle(venta: Venta, detalles: List<com.example.inventario.models.DetalleVenta>) {
        val sb = StringBuilder()
        sb.append("Cliente: ${venta.cliente}\n")
        sb.append("Fecha: ${venta.fecha}\n\n")
        sb.append("Productos:\n")
        detalles.forEach {
            sb.append("- ${it.nombre} x${it.cantidad} ($${it.precio_unitario})\n")
        }
        sb.append("\nTOTAL: $${venta.total}")

        AlertDialog.Builder(this)
            .setTitle("Detalle de Venta #${venta.id_venta}")
            .setMessage(sb.toString())
            .setPositiveButton("Cerrar", null)
            .show()
    }

    private fun confirmarEliminacion(venta: Venta) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar Venta")
            .setMessage("¿Estás seguro de eliminar esta venta? El stock se devolverá automáticamente.")
            .setPositiveButton("Eliminar") { _, _ -> eliminarVenta(venta.id_venta!!) }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    private fun eliminarVenta(id: Int) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.deleteVenta(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@HistorialVentasActivity, "Venta eliminada correctamente", Toast.LENGTH_SHORT).show()
                    obtenerVentas()
                } else {
                    Toast.makeText(this@HistorialVentasActivity, "No tienes permisos para eliminar", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@HistorialVentasActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }
}