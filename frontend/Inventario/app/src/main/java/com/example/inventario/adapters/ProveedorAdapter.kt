package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.R
import com.example.inventario.models.Proveedor

class ProveedorAdapter(
    private var proveedores: List<Proveedor>,
    private val onEdit: (Proveedor) -> Unit,
    private val onDelete: (Proveedor) -> Unit
) : RecyclerView.Adapter<ProveedorAdapter.ProveedorViewHolder>() {

    class ProveedorViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvNombre: TextView = view.findViewById(R.id.tvNombreProveedor)
        val tvTelefono: TextView = view.findViewById(R.id.tvTelefonoProveedor)
        val tvEmail: TextView = view.findViewById(R.id.tvEmailProveedor)
        val tvRfc: TextView = view.findViewById(R.id.tvRfcProveedor)
        val btnEditar: View = view.findViewById(R.id.btnEditar)
        val btnEliminar: View = view.findViewById(R.id.btnEliminar)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ProveedorViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_proveedor, parent, false)
        return ProveedorViewHolder(view)
    }

    override fun onBindViewHolder(holder: ProveedorViewHolder, position: Int) {
        val prov = proveedores[position]
        holder.tvNombre.text = prov.nombre
        holder.tvTelefono.text = prov.telefono ?: "-"
        holder.tvEmail.text = prov.email ?: "-"
        holder.tvRfc.text = prov.rfc ?: "-"

        holder.btnEditar.setOnClickListener { onEdit(prov) }
        holder.btnEliminar.setOnClickListener { onDelete(prov) }
    }

    override fun getItemCount() = proveedores.size

    fun updateList(newList: List<Proveedor>) {
        proveedores = newList
        notifyDataSetChanged()
    }
}