package com.example.inventario.models

import java.io.Serializable

data class Categoria(
    val id_categoria: Int? = null,
    val nombre: String,
    val descripcion: String?
) : Serializable {
    override fun toString(): String {
        return nombre
    }
}