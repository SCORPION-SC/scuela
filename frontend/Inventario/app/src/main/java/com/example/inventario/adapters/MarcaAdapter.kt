package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.Marca
import com.google.android.material.button.MaterialButton

class MarcaAdapter(
    private var marcas: List<Marca>,
    private val onEditClick: (Marca) -> Unit,
    private val onDeleteClick: (Marca) -> Unit
) : RecyclerView.Adapter<MarcaAdapter.MarcaViewHolder>() {

    private var marcasFiltradas: List<Marca> = marcas

    class MarcaViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvNombre: TextView = view.findViewById(R.id.tvNombreMarca)
        val tvDescripcion: TextView = view.findViewById(R.id.tvDescripcionMarca)
        val btnEditar: MaterialButton = view.findViewById(R.id.btnEditar)
        val btnEliminar: MaterialButton = view.findViewById(R.id.btnEliminar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MarcaViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_marca, parent, false)
        return MarcaViewHolder(view)
    }

    override fun onBindViewHolder(holder: MarcaViewHolder, position: Int) {
        val marca = marcasFiltradas[position]
        holder.tvNombre.text = marca.nombre
        holder.tvDescripcion.text = marca.descripcion ?: ""

        holder.btnEditar.setOnClickListener { onEditClick(marca) }
        holder.btnEliminar.setOnClickListener { onDeleteClick(marca) }
    }

    override fun getItemCount() = marcasFiltradas.size

    fun updateList(newList: List<Marca>) {
        marcas = newList
        marcasFiltradas = newList
        notifyDataSetChanged()
    }

    fun filter(query: String) {
        marcasFiltradas = if (query.isEmpty()) {
            marcas
        } else {
            marcas.filter {
                it.nombre.contains(query, ignoreCase = true) ||
                (it.descripcion?.contains(query, ignoreCase = true) ?: false)
            }
        }
        notifyDataSetChanged()
    }
}