package com.example.inventario

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.widget.SearchView
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.appcompat.app.AppCompatDelegate
import com.example.inventario.adapters.ProductoAdapter
import com.example.inventario.databinding.ActivityMainBinding
import com.example.inventario.models.Producto
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var adapter: ProductoAdapter
    private lateinit var sessionManager: SessionManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_NO)

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        setSupportActionBar(binding.toolbar)
        binding.toolbar.setNavigationOnClickListener { 
            val intent = Intent(this, MenuActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            startActivity(intent)
            finish()
        }

        setupRecyclerView()
        setupSearch()

        binding.fabAdd.setOnClickListener {
            val intent = Intent(this, ProductoDetailActivity::class.java)
            startActivity(intent)
        }
    }

    override fun onResume() {
        super.onResume()
        obtenerProductos()
    }

    private fun setupRecyclerView() {
        adapter = ProductoAdapter(
            productos = emptyList(),
            onEditClick = { producto ->
                val intent = Intent(this, ProductoDetailActivity::class.java)
                intent.putExtra("producto", producto)
                startActivity(intent)
            },
            onDeleteClick = { producto ->
                mostrarDialogoConfirmacion(producto)
            }
        )
        binding.rvProductos.layoutManager = LinearLayoutManager(this)
        binding.rvProductos.adapter = adapter
    }

    private fun mostrarDialogoConfirmacion(producto: Producto) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar Producto")
            .setMessage("¿Estás seguro de que deseas eliminar ${producto.nombre}?")
            .setPositiveButton("Eliminar") { _, _ ->
                eliminarProductoDeBD(producto)
            }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    private fun eliminarProductoDeBD(producto: Producto) {
        val token = sessionManager.fetchAuthToken() ?: ""
        val id = producto.id_producto ?: return

        RetrofitClient.apiService.deleteProducto(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@MainActivity, "Producto eliminado", Toast.LENGTH_SHORT).show()
                    obtenerProductos() // Recargar lista
                } else {
                    Toast.makeText(this@MainActivity, "Error al eliminar de la base de datos", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@MainActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun setupSearch() {
        binding.searchView.setOnQueryTextListener(object : SearchView.OnQueryTextListener {
            override fun onQueryTextSubmit(query: String?): Boolean {
                adapter.filter(query ?: "")
                return true
            }
            override fun onQueryTextChange(newText: String?): Boolean {
                adapter.filter(newText ?: "")
                return true
            }
        })
    }

    private fun obtenerProductos() {
        val token = sessionManager.fetchAuthToken()
        if (token == null) {
            startActivity(Intent(this, LoginActivity::class.java))
            finish()
            return
        }

        RetrofitClient.apiService.getProductos(token).enqueue(object : Callback<List<Producto>> {
            override fun onResponse(call: Call<List<Producto>>, response: Response<List<Producto>>) {
                if (response.isSuccessful) {
                    val lista = response.body() ?: emptyList()
                    adapter.updateList(lista)
                } else {
                    Toast.makeText(this@MainActivity, "Error al cargar productos", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<List<Producto>>, t: Throwable) {
                Toast.makeText(this@MainActivity, "Error de conexión", Toast.LENGTH_SHORT).show()
            }
        })
    }
}