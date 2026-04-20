package com.example.inventario.models

import java.io.Serializable

data class Producto(
    val id_producto: Int? = null,
    val nombre: String,
    val descripcion: String?,
    val precio_compra: Double,
    val precio_venta: Double,
    val stock: Int,
    val stock_minimo: Int,
    val id_categoria: Int?,
    val id_marca: Int?,
    val id_proveedor: Int?,
    val activo: Int? = 1,
    val fecha_creacion: String? = null,
    // Campos adicionales que vienen del JOIN en el backend
    val categoria: String? = null,
    val marca: String? = null,
    val proveedor: String? = null
) : Serializable