package com.example.inventario

import android.content.Intent
import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.inventario.databinding.ActivityRegisterBinding
import com.example.inventario.models.RegisterRequest
import com.example.inventario.network.RetrofitClient
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

class RegisterActivity : AppCompatActivity() {

    private lateinit var binding: ActivityRegisterBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRegisterBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupRolesSpinner()

        binding.btnRegistrarUsuario.setOnClickListener {
            registrarUsuario()
        }

        binding.tvVolverLogin.setOnClickListener {
            finish()
        }
    }

    private fun setupRolesSpinner() {
        // Asumiendo 1 = Administrador, 2 = Vendedor (puedes ajustarlo según tu BD)
        val roles = listOf("Administrador", "Vendedor")
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, roles)
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        binding.spinnerRol.adapter = adapter
    }

    private fun registrarUsuario() {
        val nombre = binding.etNombreRegister.text.toString().trim()
        val correo = binding.etCorreoRegister.text.toString().trim()
        val password = binding.etPasswordRegister.text.toString().trim()
        val rolSeleccionado = binding.spinnerRol.selectedItemPosition + 1 // 1 o 2

        if (nombre.isEmpty() || correo.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, "Por favor completa todos los campos", Toast.LENGTH_SHORT).show()
            return
        }

        val request = RegisterRequest(nombre, correo, password, rolSeleccionado)

        RetrofitClient.apiService.register(request).enqueue(object : Callback<Void> {
            override fun onResponse(call: Call<Void>, response: Response<Void>) {
                if (response.isSuccessful) {
                    Toast.makeText(this@RegisterActivity, "Usuario registrado con éxito", Toast.LENGTH_LONG).show()
                    finish() // Regresar al login
                } else {
                    Toast.makeText(this@RegisterActivity, "Error al registrar: ${response.code()}", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<Void>, t: Throwable) {
                Toast.makeText(this@RegisterActivity, "Error de red: ${t.message}", Toast.LENGTH_SHORT).show()
            }
        })
    }
}