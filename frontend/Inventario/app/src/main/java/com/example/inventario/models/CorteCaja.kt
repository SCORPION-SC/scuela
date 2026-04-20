package com.example.inventario.models

data class CorteCaja(
    val fecha: String,
    val total_ventas: Double,
    val cantidad_ventas: Int,
    val total_descuentos: Double = 0.0,
    val neto: Double
)