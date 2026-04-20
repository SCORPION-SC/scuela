package com.example.inventario.models

import com.google.gson.annotations.SerializedName
import java.io.Serializable

data class Venta(
    val id_venta: Int? = null,
    val id_cliente: Int,
    val id_usuario: Int? = null,
    val fecha: String? = null,
    val subtotal: Double = 0.0,
    val total: Double = 0.0,
    val cliente: String? = null, // Nombre del cliente que viene en el GET
    val productos: List<DetalleVenta>? = null // Para el POST
) : Serializable

data class DetalleVenta(
    val id_detalle: Int? = null,
    val id_venta: Int? = null,
    val id_producto: Int,
    val cantidad: Int,
    val precio_unitario: Double? = null,
    val descuento: Double = 0.0,
    val subtotal: Double? = null,
    val nombre: String? = null
) : Serializable