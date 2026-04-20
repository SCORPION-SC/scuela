package com.example.inventario.adapters

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.example.inventario.databinding.ItemClienteBinding
import com.example.inventario.models.Cliente

class ClienteAdapter(
    private var clientes: List<Cliente>,
    private val onEditClick: (Cliente) -> Unit,
    private val onDeleteClick: (Cliente) -> Unit
) : RecyclerView.Adapter<ClienteAdapter.ClienteViewHolder>() {

    inner class ClienteViewHolder(val binding: ItemClienteBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ClienteViewHolder {
        val binding = ItemClienteBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ClienteViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ClienteViewHolder, position: Int) {
        val cliente = clientes[position]
        holder.binding.apply {
            tvNombreCliente.text = cliente.nombre
            tvTelefonoCliente.text = cliente.telefono ?: "N/A"
            tvEmailCliente.text = cliente.email ?: "N/A"
            tvDireccionCliente.text = cliente.direccion ?: "N/A"

            btnEditar.setOnClickListener { onEditClick(cliente) }
            btnEliminar.setOnClickListener { onDeleteClick(cliente) }
        }
    }

    override fun getItemCount(): Int = clientes.size

    fun updateList(newList: List<Cliente>) {
        clientes = newList
        notifyDataSetChanged()
    }
}