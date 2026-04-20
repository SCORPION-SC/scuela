package com.example.inventario.models

import java.io.Serializable

data class Proveedor(
    val id_proveedor: Int? = null,
    val nombre: String,
    val telefono: String?,
    val email: String?,
    val direccion: String?,
    val rfc: String?,
    val activo: Int? = 1
) : Serializable