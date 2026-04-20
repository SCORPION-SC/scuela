package com.example.inventario.models

import java.io.Serializable

data class Compra(
    val id_compra: Int? = null,
    val id_proveedor: Int,
    val id_usuario: Int? = null,
    val fecha: String? = null,
    val subtotal: Double = 0.0,
    val total: Double = 0.0,
    val proveedor: String? = null,
    val productos: List<DetalleCompra>? = null
) : Serializable

data class DetalleCompra(
    val id_detalle: Int? = null,
    val id_compra: Int? = null,
    val id_producto: Int,
    val cantidad: Int,
    val precio_unitario: Double,
    val subtotal: Double,
    val nombre: String? = null
) : Serializable