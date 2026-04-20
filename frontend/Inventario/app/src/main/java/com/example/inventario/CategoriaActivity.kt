package com.example.inventario

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventario.adapters.CategoriaAdapter
import com.example.inventario.databinding.ActivityCategoriaBinding
import com.example.inventario.models.Categoria
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class CategoriaActivity : AppCompatActivity() {

    private lateinit var binding: ActivityCategoriaBinding
    private lateinit var adapter: CategoriaAdapter
    private lateinit var sessionManager: SessionManager
    private var todasLasCategorias: List<Categoria> = emptyList()
    private var categoriaEnEdicion: Categoria? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityCategoriaBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        setSupportActionBar(binding.toolbar)
        binding.toolbar.setNavigationOnClickListener { finish() }

        setupRecyclerView()
        setupSearch()
        obtenerCategorias()

        binding.btnGuardarCategoria.setOnClickListener {
            val nombre = binding.etNombreCategoria.text.toString()
            val descripcion = binding.etDescripcionCategoria.text.toString()

            if (nombre.isEmpty()) {
                Toast.makeText(this, "El nombre es obligatorio", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val cat = Categoria(
                id_categoria = categoriaEnEdicion?.id_categoria,
                nombre = nombre,
                descripcion = descripcion
            )

            if (categoriaEnEdicion == null) {
                crearCategoria(cat)
            } else {
                actualizarCategoria(cat)
            }
        }
        
        binding.toolbar.setOnClickListener { finish() }
    }

    private fun setupRecyclerView() {
        adapter = CategoriaAdapter(
            categorias = emptyList(),
            onEdit = { cat -> cargarParaEditar(cat) },
            onDelete = { cat -> confirmarEliminacion(cat) }
        )
        binding.rvCategorias.layoutManager = LinearLayoutManager(this)
        binding.rvCategorias.adapter = adapter
    }

    private fun setupSearch() {
        binding.etBuscarCategoria.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtrar(s.toString())
            }
            override fun afterTextChanged(s: Editable?) {}
        })
    }

    private fun obtenerCategorias() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getCategorias(token).enqueue(object : Callback<List<Categoria>> {
            override fun onResponse(call: Call<List<Categoria>>, response: Response<List<Categoria>>) {
                if (response.isSuccessful) {
                    todasLasCategorias = response.body() ?: emptyList()
                    adapter.updateList(todasLasCategorias)
                }
            }
            override fun onFailure(call: Call<List<Categoria>>, t: Throwable) {
                Toast.makeText(this@CategoriaActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun crearCategoria(cat: Categoria) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.createCategoria(token, cat).enqueue(object : Callback<Categoria> {
            override fun onResponse(call: Call<Categoria>, response: Response<Categoria>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerCategorias()
                    Toast.makeText(this@CategoriaActivity, "Guardado", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Categoria>, t: Throwable) {}
        })
    }

    private fun actualizarCategoria(cat: Categoria) {
        val token = sessionManager.fetchAuthToken() ?: ""
        val id = cat.id_categoria ?: return
        RetrofitClient.apiService.updateCategoria(token, id, cat).enqueue(object : Callback<Categoria> {
            override fun onResponse(call: Call<Categoria>, response: Response<Categoria>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerCategorias()
                    Toast.makeText(this@CategoriaActivity, "Actualizado", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Categoria>, t: Throwable) {}
        })
    }

    private fun confirmarEliminacion(cat: Categoria) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar")
            .setMessage("¿Deseas eliminar ${cat.nombre}?")
            .setPositiveButton("Sí") { _, _ -> eliminarCategoria(cat.id_categoria!!) }
            .setNegativeButton("No", null)
            .show()
    }

    private fun eliminarCategoria(id: Int) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.deleteCategoria(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    obtenerCategorias()
                    Toast.makeText(this@CategoriaActivity, "Eliminado", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this@CategoriaActivity, "No se puede eliminar: Esta categoría tiene productos asignados", Toast.LENGTH_LONG).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@CategoriaActivity, "Error de conexión", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun cargarParaEditar(cat: Categoria) {
        categoriaEnEdicion = cat
        binding.etNombreCategoria.setText(cat.nombre)
        binding.etDescripcionCategoria.setText(cat.descripcion)
        binding.btnGuardarCategoria.text = "Actualizar Categoría"
        binding.btnGuardarCategoria.backgroundTintList = getColorStateList(R.color.naranja_editar)
    }

    private fun limpiarFormulario() {
        categoriaEnEdicion = null
        binding.etNombreCategoria.text?.clear()
        binding.etDescripcionCategoria.text?.clear()
        binding.btnGuardarCategoria.text = "Guardar Categoría"
        binding.btnGuardarCategoria.backgroundTintList = getColorStateList(R.color.verde_guardar)
    }

    private fun filtrar(texto: String) {
        val filtrados = todasLasCategorias.filter { 
            it.nombre.contains(texto, ignoreCase = true) || 
            (it.descripcion?.contains(texto, ignoreCase = true) == true)
        }
        adapter.updateList(filtrados)
    }
}