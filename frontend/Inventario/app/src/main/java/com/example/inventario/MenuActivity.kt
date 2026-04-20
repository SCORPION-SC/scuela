package com.example.inventario

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.example.inventario.databinding.ActivityMenuBinding
import com.example.inventario.network.SessionManager

class MenuActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMenuBinding
    private lateinit var sessionManager: SessionManager
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMenuBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        // Mostrar el nombre y rol del usuario logueado
        val nombreUsuario = sessionManager.fetchUserName()
        val rolUsuario = sessionManager.fetchUserRole()
        
        binding.tvBienvenida.text = "Bienvenido, $nombreUsuario"
        binding.tvRol.text = "Rol: $rolUsuario"

        // Cambiar el icono según el rol
        if (rolUsuario == "Administrador") {
            binding.ivHelmet.setImageResource(R.drawable.casco)
        } else {
            binding.ivHelmet.setImageResource(R.drawable.casco2)
        }

        // Configurar acciones de las tarjetas (cards)
        binding.cardClientes.setOnClickListener {
            val intent = Intent(this, ClienteActivity::class.java)
            startActivity(intent)
        }
        binding.cardProductos.setOnClickListener {
            startActivity(Intent(this, MainActivity::class.java))
        }
        binding.cardCategorias.setOnClickListener {
            startActivity(Intent(this, CategoriaActivity::class.java))
        }
        binding.cardProveedores.setOnClickListener {
            startActivity(Intent(this, ProveedorActivity::class.java))
        }
        binding.cardMarcas.setOnClickListener {
            startActivity(Intent(this, MarcaActivity::class.java))
        }

        binding.cardVentas.setOnClickListener {
            startActivity(Intent(this, VentaActivity::class.java))
        }
        binding.cardHistorialVentas.setOnClickListener {
            startActivity(Intent(this, HistorialVentasActivity::class.java))
        }

        binding.cardCorteCaja.setOnClickListener {
            startActivity(Intent(this, CorteCajaActivity::class.java))
        }

        binding.btnCerrarSesion.setOnClickListener {
            sessionManager.clearSession()
            startActivity(Intent(this, LoginActivity::class.java))
            finish()
        }
    }
}