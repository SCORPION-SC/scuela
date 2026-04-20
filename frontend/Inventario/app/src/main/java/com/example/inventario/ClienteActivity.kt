package com.example.inventario

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventario.adapters.ClienteAdapter
import com.example.inventario.databinding.ActivityClienteBinding
import com.example.inventario.models.Cliente
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class ClienteActivity : AppCompatActivity() {

    private lateinit var binding: ActivityClienteBinding
    private lateinit var adapter: ClienteAdapter
    private lateinit var sessionManager: SessionManager
    private var listaClientes: List<Cliente> = listOf()
    private var clienteSeleccionado: Cliente? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityClienteBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)
        setupToolbar()
        setupRecyclerView()
        setupSearch()

        binding.btnGuardarCliente.setOnClickListener {
            guardarCliente()
        }

        binding.btnCancelarEdicion.setOnClickListener {
            limpiarFormulario()
        }

        obtenerClientes()
    }

    private fun setupToolbar() {
        setSupportActionBar(binding.toolbar)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        binding.toolbar.setNavigationOnClickListener { finish() }
    }

    private fun setupRecyclerView() {
        adapter = ClienteAdapter(
            clientes = listOf(),
            onEditClick = { cliente -> prepararEdicion(cliente) },
            onDeleteClick = { cliente -> confirmarEliminacion(cliente) }
        )
        binding.rvClientes.layoutManager = LinearLayoutManager(this)
        binding.rvClientes.adapter = adapter
    }

    private fun setupSearch() {
        binding.etBuscarCliente.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtrarClientes(s.toString())
            }
            override fun afterTextChanged(s: Editable?) {}
        })
    }

    private fun filtrarClientes(query: String) {
        val filtrados = listaClientes.filter {
            it.nombre.contains(query, ignoreCase = true) || 
            (it.email?.contains(query, ignoreCase = true) ?: false)
        }
        adapter.updateList(filtrados)
    }

    private fun obtenerClientes() {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.getClientes(token).enqueue(object : Callback<List<Cliente>> {
            override fun onResponse(call: Call<List<Cliente>>, response: Response<List<Cliente>>) {
                if (response.isSuccessful) {
                    listaClientes = response.body() ?: listOf()
                    adapter.updateList(listaClientes)
                } else {
                    Toast.makeText(this@ClienteActivity, "Error al obtener clientes", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<List<Cliente>>, t: Throwable) {
                Toast.makeText(this@ClienteActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun guardarCliente() {
        val nombre = binding.etNombreCliente.text.toString().trim()
        val telefono = binding.etTelefonoCliente.text.toString().trim()
        val email = binding.etEmailCliente.text.toString().trim()
        val direccion = binding.etDireccionCliente.text.toString().trim()

        if (nombre.isEmpty()) {
            binding.etNombreCliente.error = "El nombre es obligatorio"
            return
        }

        val cliente = Cliente(
            nombre = nombre,
            telefono = if (telefono.isEmpty()) null else telefono,
            email = if (email.isEmpty()) null else email,
            direccion = if (direccion.isEmpty()) null else direccion
        )

        val token = sessionManager.fetchAuthToken() ?: ""

        if (clienteSeleccionado == null) {
            RetrofitClient.apiService.createCliente(token, cliente).enqueue(object : Callback<Void> {
                override fun onResponse(call: Call<Void>, response: Response<Void>) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@ClienteActivity, "Cliente creado correctamente", Toast.LENGTH_SHORT).show()
                        limpiarFormulario()
                        obtenerClientes()
                    } else {
                        Toast.makeText(this@ClienteActivity, "Error al guardar", Toast.LENGTH_SHORT).show()
                    }
                }
                override fun onFailure(call: Call<Void>, t: Throwable) {
                    Toast.makeText(this@ClienteActivity, "Error de red", Toast.LENGTH_SHORT).show()
                }
            })
        } else {
            val id = clienteSeleccionado!!.id_cliente!!
            RetrofitClient.apiService.updateCliente(token, id, cliente).enqueue(object : Callback<Void> {
                override fun onResponse(call: Call<Void>, response: Response<Void>) {
                    if (response.isSuccessful) {
                        Toast.makeText(this@ClienteActivity, "Cliente actualizado", Toast.LENGTH_SHORT).show()
                        limpiarFormulario()
                        obtenerClientes()
                    } else {
                        Toast.makeText(this@ClienteActivity, "Error al actualizar", Toast.LENGTH_SHORT).show()
                    }
                }
                override fun onFailure(call: Call<Void>, t: Throwable) {
                    Toast.makeText(this@ClienteActivity, "Error de red", Toast.LENGTH_SHORT).show()
                }
            })
        }
    }

    private fun prepararEdicion(cliente: Cliente) {
        clienteSeleccionado = cliente
        binding.etNombreCliente.setText(cliente.nombre)
        binding.etTelefonoCliente.setText(cliente.telefono ?: "")
        binding.etEmailCliente.setText(cliente.email ?: "")
        binding.etDireccionCliente.setText(cliente.direccion ?: "")
        
        binding.btnGuardarCliente.text = "Actualizar"
        binding.btnGuardarCliente.backgroundTintList = ContextCompat.getColorStateList(this, R.color.edit_color)
        binding.btnCancelarEdicion.visibility = View.VISIBLE
    }

    private fun confirmarEliminacion(cliente: Cliente) {
        AlertDialog.Builder(this)
            .setTitle("Eliminar Cliente")
            .setMessage("¿Estás seguro de que deseas eliminar a ${cliente.nombre}?")
            .setPositiveButton("Eliminar") { _, _ -> eliminarCliente(cliente.id_cliente!!) }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    private fun eliminarCliente(id: Int) {
        val token = sessionManager.fetchAuthToken() ?: ""
        RetrofitClient.apiService.deleteCliente(token, id).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@ClienteActivity, "Cliente eliminado", Toast.LENGTH_SHORT).show()
                    obtenerClientes()
                } else {
                    Toast.makeText(this@ClienteActivity, "Error al eliminar", Toast.LENGTH_SHORT).show()
                }
            }
            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@ClienteActivity, "Error de red", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun limpiarFormulario() {
        clienteSeleccionado = null
        binding.etNombreCliente.setText("")
        binding.etTelefonoCliente.setText("")
        binding.etEmailCliente.setText("")
        binding.etDireccionCliente.setText("")
        
        binding.btnGuardarCliente.text = "Guardar"
        binding.btnGuardarCliente.backgroundTintList = ContextCompat.getColorStateList(this, R.color.save_color)
        binding.btnCancelarEdicion.visibility = View.GONE
        
        binding.etNombreCliente.error = null
    }
}