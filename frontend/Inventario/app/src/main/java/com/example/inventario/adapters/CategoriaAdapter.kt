package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.Categoria

class CategoriaAdapter(
    private var categorias: List<Categoria>,
    private val onEdit: (Categoria) -> Unit,
    private val onDelete: (Categoria) -> Unit
) : RecyclerView.Adapter<CategoriaAdapter.CategoriaViewHolder>() {

    class CategoriaViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvNombre: TextView = view.findViewById(R.id.tvNombreCategoria)
        val tvDescripcion: TextView = view.findViewById(R.id.tvDescripcionCategoria)
        val btnEditar: View = view.findViewById(R.id.btnEditar)
        val btnEliminar: View = view.findViewById(R.id.btnEliminar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CategoriaViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_categoria, parent, false)
        return CategoriaViewHolder(view)
    }

    override fun onBindViewHolder(holder: CategoriaViewHolder, position: Int) {
        val categoria = categorias[position]
        holder.tvNombre.text = categoria.nombre
        holder.tvDescripcion.text = categoria.descripcion ?: "Sin descripción"
        
        holder.btnEditar.setOnClickListener { onEdit(categoria) }
        holder.btnEliminar.setOnClickListener { onDelete(categoria) }
    }

    override fun getItemCount() = categorias.size

    fun updateList(newList: List<Categoria>) {
        categorias = newList
        notifyDataSetChanged()
    }
}