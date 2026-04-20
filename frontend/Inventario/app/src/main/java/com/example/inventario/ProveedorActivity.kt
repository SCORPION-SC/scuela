package com.example.inventario

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventario.adapters.ProveedorAdapter
import com.example.inventario.databinding.ActivityProveedorBinding
import com.example.inventario.models.Proveedor
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class ProveedorActivity : AppCompatActivity() {

    private lateinit var binding: ActivityProveedorBinding
    private lateinit var adapter: ProveedorAdapter
    private lateinit var sessionManager: SessionManager
    private var todosLosProveedores: List<Proveedor> = emptyList()
    private var proveedorEnEdicion: Proveedor? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityProveedorBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        setSupportActionBar(binding.toolbar)
        binding.toolbar.setNavigationOnClickListener { finish() }

        setupRecyclerView()
        setupSearch()
        obtenerProveedores()

        binding.btnGuardarProveedor.setOnClickListener {
            val nombre = binding.etNombreProveedor.text.toString()
            val telefono = binding.etTelefonoProveedor.text.toString()
            val email = binding.etEmailProveedor.text.toString()
            val direccion = binding.etDireccionProveedor.text.toString()
            val rfc = binding.etRfcProveedor.text.toString()

            if (nombre.isEmpty()) {
                Toast.makeText(this, "El nombre es obligatorio", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val p = Proveedor(
                id_proveedor = proveedorEnEdicion?.id_proveedor,
                nombre = nombre,
                telefono = telefono,
                email = email,
                direccion = direccion,
                rfc = rfc
            )

            if (proveedorEnEdicion == null) {
                crearProveedor(p)
            } else {
                actualizarProveedor(p)
            }
        }
    }

    private fun setupRecyclerView() {
        adapter = ProveedorAdapter(
            proveedores = emptyList(),
            onEdit = { p -> cargarParaEditar(p) },
            onDelete = { p -> confirmarEliminacion(p) }
        )
        binding.rvProveedores.layoutManager = LinearLayoutManager(this)
        binding.rvProveedores.adapter = adapter
    }

    private fun setupSearch() {
        binding.etBuscarProveedor.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtrar(s.toString())
            }
            override fun afterTextChanged(s: Editable?) {}
        })
    }

    private fun obtenerProveedores() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getProveedores(token).enqueue(object : Callback<List<Proveedor>> {
            override fun onResponse(call: Call<List<Proveedor>>, response: Response<List<Proveedor>>) {
                if (response.isSuccessful) {
                    val listaDelServidor = response.body() ?: emptyList()
                    todosLosProveedores = listaDelServidor.filter { it.activo == 1 }
                    adapter.updateList(todosLosProveedores)
                }
            }
            override fun onFailure(call: Call<List<Proveedor>>, t: Throwable) {
                Toast.makeText(this@ProveedorActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun crearProveedor(p: Proveedor) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.createProveedor(token, p).enqueue(object : Callback<Proveedor> {
            override fun onResponse(call: Call<Proveedor>, response: Response<Proveedor>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerProveedores()
                    mostrarMensajeExito("Proveedor guardado correctamente")
                }
            }
            override fun onFailure(call: Call<Proveedor>, t: Throwable) {}
        })
    }

    private fun actualizarProveedor(p: Proveedor) {
        val token = sessionManager.fetchAuthToken() ?: ""
        val id = p.id_proveedor ?: return
        RetrofitClient.apiService.updateProveedor(token, id, p).enqueue(object : Callback<Proveedor> {
            override fun onResponse(call: Call<Proveedor>, response: Response<Proveedor>) {
                if (response.isSuccessful) {
                    limpiarFormulario()
                    obtenerProveedores()
                    mostrarMensajeExito("Proveedor actualizado correctamente")
                }
            }
            override fun onFailure(call: Call<Proveedor>, t: Throwable) {}
        })
    }

    private fun confirmarEliminacion(p: Proveedor) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar")
            .setMessage("¿Deseas eliminar a ${p.nombre}?")
            .setPositiveButton("Sí") { _, _ -> eliminarProveedor(p.id_proveedor!!) }
            .setNegativeButton("No", null)
            .show()
    }

    private fun eliminarProveedor(id: Int) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.deleteProveedor(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    obtenerProveedores()
                    mostrarMensajeExito("Proveedor eliminado correctamente")
                } else {
                    Toast.makeText(this@ProveedorActivity, "No se puede eliminar: Este proveedor tiene productos asociados", Toast.LENGTH_LONG).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@ProveedorActivity, "Error de conexión", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun cargarParaEditar(p: Proveedor) {
        proveedorEnEdicion = p
        binding.etNombreProveedor.setText(p.nombre)
        binding.etTelefonoProveedor.setText(p.telefono)
        binding.etEmailProveedor.setText(p.email)
        binding.etDireccionProveedor.setText(p.direccion)
        binding.etRfcProveedor.setText(p.rfc)
        binding.btnGuardarProveedor.text = "Actualizar Proveedor"
        binding.btnGuardarProveedor.backgroundTintList = getColorStateList(R.color.naranja_editar)
    }

    private fun limpiarFormulario() {
        proveedorEnEdicion = null
        binding.etNombreProveedor.text?.clear()
        binding.etTelefonoProveedor.text?.clear()
        binding.etEmailProveedor.text?.clear()
        binding.etDireccionProveedor.text?.clear()
        binding.etRfcProveedor.text?.clear()
        binding.btnGuardarProveedor.text = "Guardar Proveedor"
        binding.btnGuardarProveedor.backgroundTintList = getColorStateList(R.color.verde_guardar)
    }

    private fun filtrar(texto: String) {
        val filtrados = todosLosProveedores.filter {
            it.nombre.contains(texto, ignoreCase = true) ||
            (it.rfc?.contains(texto, ignoreCase = true) == true) ||
            (it.email?.contains(texto, ignoreCase = true) == true)
        }
        adapter.updateList(filtrados)
    }

    private fun mostrarMensajeExito(mensaje: String) {
        Toast.makeText(this, mensaje, Toast.LENGTH_SHORT).show()
    }
}