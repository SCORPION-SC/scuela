package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageButton
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.DetalleVenta

class CarritoAdapter(
    private var items: MutableList<DetalleVenta>,
    private val onRemoveClick: (Int) -> Unit
) : RecyclerView.Adapter<CarritoAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvNombre: TextView = view.findViewById(R.id.tvNombreProducto)
        val tvCantidad: TextView = view.findViewById(R.id.tvCantidad)
        val tvSubtotal: TextView = view.findViewById(R.id.tvSubtotal)
        val btnQuitar: ImageButton = view.findViewById(R.id.btnQuitar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_carrito, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = items[position]
        holder.tvNombre.text = item.nombre
        holder.tvCantidad.text = "x${item.cantidad}"
        holder.tvSubtotal.text = "$${String.format("%.2f", item.subtotal)}"
        
        holder.btnQuitar.setOnClickListener {
            onRemoveClick(position)
        }
    }

    override fun getItemCount() = items.size

    fun updateList(newList: List<DetalleVenta>) {
        items = newList.toMutableList()
        notifyDataSetChanged()
    }
}