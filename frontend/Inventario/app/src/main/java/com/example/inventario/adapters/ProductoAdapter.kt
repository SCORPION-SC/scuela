package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageButton
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.Producto
import com.google.android.material.button.MaterialButton

class ProductoAdapter(
    private var productos: List<Producto>,
    private val onEditClick: (Producto) -> Unit,
    private val onDeleteClick: (Producto) -> Unit
) : RecyclerView.Adapter<ProductoAdapter.ProductoViewHolder>() {

    private var productosFiltrados: List<Producto> = productos

    class ProductoViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvNombre: TextView = view.findViewById(R.id.tvNombreProducto)
        val tvDescripcion: TextView = view.findViewById(R.id.tvDescripcionProducto)
        val tvPrecio: TextView = view.findViewById(R.id.tvPrecioVenta)
        val tvStock: TextView = view.findViewById(R.id.tvStock)
        val btnEditar: MaterialButton = view.findViewById(R.id.btnEditar)
        val btnEliminar: MaterialButton = view.findViewById(R.id.btnEliminar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ProductoViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_producto, parent, false)
        return ProductoViewHolder(view)
    }

    override fun onBindViewHolder(holder: ProductoViewHolder, position: Int) {
        val producto = productosFiltrados[position]
        holder.tvNombre.text = producto.nombre
        holder.tvDescripcion.text = "${producto.marca ?: ""} - ${producto.categoria ?: ""}"
        holder.tvPrecio.text = "Precio: $${producto.precio_venta}"
        holder.tvStock.text = "Stock: ${producto.stock}"

        // Acción al presionar el Lápiz (Editar)
        holder.btnEditar.setOnClickListener { onEditClick(producto) }

        // Acción al presionar la Basura (Eliminar)
        holder.btnEliminar.setOnClickListener { onDeleteClick(producto) }
        
        // Clic en toda la tarjeta también puede abrir el detalle
        holder.itemView.setOnClickListener { onEditClick(producto) }
    }

    override fun getItemCount() = productosFiltrados.size

    fun updateList(newList: List<Producto>) {
        productos = newList
        productosFiltrados = newList
        notifyDataSetChanged()
    }

    fun filter(query: String) {
        productosFiltrados = if (query.isEmpty()) {
            productos
        } else {
            productos.filter { 
                it.nombre.contains(query, ignoreCase = true) || 
                (it.descripcion?.contains(query, ignoreCase = true) ?: false)
            }
        }
        notifyDataSetChanged()
    }
}