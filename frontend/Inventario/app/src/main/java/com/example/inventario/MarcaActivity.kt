package com.example.inventario

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventario.adapters.MarcaAdapter
import com.example.inventario.databinding.ActivityMarcaBinding
import com.example.inventario.models.Marca
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class MarcaActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMarcaBinding
    private lateinit var adapter: MarcaAdapter
    private lateinit var sessionManager: SessionManager
    private var todasLasMarcas: List<Marca> = emptyList()
    private var marcaEnEdicion: Marca? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMarcaBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        setSupportActionBar(binding.toolbar)
        binding.toolbar.setNavigationOnClickListener { finish() }

        setupRecyclerView()
        setupSearch()
        obtenerMarcas()

        binding.btnGuardarMarca.setOnClickListener {
            val nombre = binding.etNombreMarca.text.toString()
            val descripcion = binding.etDescripcionMarca.text.toString()

            if (nombre.isEmpty()) {
                Toast.makeText(this, "El nombre es obligatorio", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val marca = Marca(
                id_marca = marcaEnEdicion?.id_marca,
                nombre = nombre,
                descripcion = descripcion
            )

            if (marcaEnEdicion == null) {
                crearMarca(marca)
            } else {
                actualizarMarca(marca)
            }
        }
    }

    private fun setupRecyclerView() {
        adapter = MarcaAdapter(
            marcas = emptyList(),
            onEditClick = { marca -> cargarParaEditar(marca) },
            onDeleteClick = { marca -> confirmarEliminacion(marca) }
        )
        binding.rvMarcas.layoutManager = LinearLayoutManager(this)
        binding.rvMarcas.adapter = adapter
    }

    private fun setupSearch() {
        binding.etBuscarMarca.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtrar(s.toString())
            }
            override fun afterTextChanged(s: Editable?) {}
        })
    }

    private fun obtenerMarcas() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getMarcas(token).enqueue(object : Callback<List<Marca>> {
            override fun onResponse(call: Call<List<Marca>>, response: Response<List<Marca>>) {
                if (response.isSuccessful) {
                    todasLasMarcas = response.body() ?: emptyList()
                    adapter.updateList(todasLasMarcas)
                }
            }
            override fun onFailure(call: Call<List<Marca>>, t: Throwable) {
                Toast.makeText(this@MarcaActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun crearMarca(marca: Marca) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.createMarca(token, marca).enqueue(object : Callback<Marca> {
            override fun onResponse(call: Call<Marca>, response: Response<Marca>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerMarcas()
                    Toast.makeText(this@MarcaActivity, "Marca guardada", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Marca>, t: Throwable) {}
        })
    }

    private fun actualizarMarca(marca: Marca) {
        val token = sessionManager.fetchAuthToken() ?: ""
        val id = marca.id_marca ?: return
        RetrofitClient.apiService.updateMarca(token, id, marca).enqueue(object : Callback<Marca> {
            override fun onResponse(call: Call<Marca>, response: Response<Marca>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerMarcas()
                    Toast.makeText(this@MarcaActivity, "Marca actualizada", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Marca>, t: Throwable) {}
        })
    }

    private fun confirmarEliminacion(marca: Marca) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar")
            .setMessage("¿Deseas eliminar la marca ${marca.nombre}?")
            .setPositiveButton("Sí") { _, _ -> eliminarMarca(marca.id_marca!!) }
            .setNegativeButton("No", null)
            .show()
    }

    private fun eliminarMarca(id: Int) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.deleteMarca(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    obtenerMarcas()
                    Toast.makeText(this@MarcaActivity, "Marca eliminada", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this@MarcaActivity, "No se puede eliminar: Esta marca está siendo usada por productos", Toast.LENGTH_LONG).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@MarcaActivity, "Error de conexión", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun cargarParaEditar(marca: Marca) {
        marcaEnEdicion = marca
        binding.etNombreMarca.setText(marca.nombre)
        binding.etDescripcionMarca.setText(marca.descripcion)
        binding.btnGuardarMarca.text = "Actualizar Marca"
        binding.btnGuardarMarca.backgroundTintList = getColorStateList(R.color.naranja_editar)
    }

    private fun limpiarFormulario() {
        marcaEnEdicion = null
        binding.etNombreMarca.text?.clear()
        binding.etDescripcionMarca.text?.clear()
        binding.btnGuardarMarca.text = "Guardar Marca"
        binding.btnGuardarMarca.backgroundTintList = getColorStateList(R.color.verde_guardar)
    }

    private fun filtrar(texto: String) {
        val filtrados = todasLasMarcas.filter {
            it.nombre.contains(texto, ignoreCase = true) ||
            (it.descripcion?.contains(texto, ignoreCase = true) == true)
        }
        adapter.updateList(filtrados)
    }
}