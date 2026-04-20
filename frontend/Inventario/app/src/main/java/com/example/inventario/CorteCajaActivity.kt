package com.example.inventario

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.inventario.databinding.ActivityCorteCajaBinding
import com.example.inventario.models.CorteCaja
import com.example.inventario.network.RetrofitClient
import com.example.inventario.network.SessionManager
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.text.NumberFormat
import java.util.*

class CorteCajaActivity : AppCompatActivity() {

    private lateinit var binding: ActivityCorteCajaBinding
    private lateinit var sessionManager: SessionManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityCorteCajaBinding.inflate(layoutInflater)
        setContentView(binding.root)

        sessionManager = SessionManager(this)

        consultarCorte()

        binding.btnRecargarCorte.setOnClickListener {
            consultarCorte()
        }
    }

    private fun consultarCorte() {
        val token = sessionManager.fetchAuthToken()
        if (token == null) {
            Toast.makeText(this, "Sesión no válida", Toast.LENGTH_SHORT).show()
            return
        }

        RetrofitClient.apiService.getCorteHoy(token).enqueue(object : Callback<CorteCaja> {
            override fun onResponse(call: Call<CorteCaja>, response: Response<CorteCaja>) {
                if (response.isSuccessful) {
                    val corte = response.body()
                    corte?.let { mostrarDatos(it) }
                } else {
                    Toast.makeText(this@CorteCajaActivity, "Error al obtener corte", Toast.LENGTH_SHORT).show()
                }
            }

            override fun onFailure(call: Call<CorteCaja>, t: Throwable) {
                Toast.makeText(this@CorteCajaActivity, "Error de conexión: ${t.message}", Toast.LENGTH_SHORT).show()
            }
        })
    }

    private fun mostrarDatos(corte: CorteCaja) {
        val format = NumberFormat.getCurrencyInstance(Locale.US)
        
        binding.tvTotalVendidoCorte.text = format.format(corte.neto)
        binding.tvCantVentasCorte.text = corte.cantidad_ventas.toString()
        binding.tvTotalDescuentosCorte.text = format.format(corte.total_descuentos)
    }
}