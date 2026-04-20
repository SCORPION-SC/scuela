package com.example.inventario.models

import java.io.Serializable

data class Marca(
    val id_marca: Int? = null,
    val nombre: String,
    val descripcion: String? = null
) : Serializable {
    override fun toString(): String {
        return nombre
    }
}