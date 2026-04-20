package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.Venta
import com.google.android.material.button.MaterialButton
import java.text.SimpleDateFormat
import java.util.*

class VentaAdapter(
    private var ventas: List<Venta>,
    private val onVerDetalle: (Venta) -> Unit,
    private val onEliminar: (Venta) -> Unit
) : RecyclerView.Adapter<VentaAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvId: TextView = view.findViewById(R.id.tvIdVenta)
        val tvCliente: TextView = view.findViewById(R.id.tvNombreCliente)
        val tvFecha: TextView = view.findViewById(R.id.tvFecha)
        val tvTotal: TextView = view.findViewById(R.id.tvTotalVenta)
        val btnDetalle: MaterialButton = view.findViewById(R.id.btnVerDetalle)
        val btnEliminar: MaterialButton = view.findViewById(R.id.btnEliminarVenta)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_venta, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val venta = ventas[position]
        holder.tvId.text = "#${venta.id_venta}"
        holder.tvCliente.text = venta.cliente ?: "Cliente desconocido"
        
        // Formatear fecha si es posible
        holder.tvFecha.text = venta.fecha ?: ""
        
        holder.tvTotal.text = "$${String.format("%.2f", venta.total)}"

        holder.btnDetalle.setOnClickListener { onVerDetalle(venta) }
        holder.btnEliminar.setOnClickListener { onEliminar(venta) }
    }

    override fun getItemCount() = ventas.size

    fun updateList(newList: List<Venta>) {
        ventas = newList
        notifyDataSetChanged()
    }
}