package com.example.inventario.models

import com.google.gson.annotations.SerializedName

data class Cliente(
    @SerializedName("id_cliente")
    val id_cliente: Int? = null,
    @SerializedName("nombre")
    val nombre: String,
    @SerializedName("telefono")
    val telefono: String? = null,
    @SerializedName("email")
    val email: String? = null,
    @SerializedName("direccion")
    val direccion: String? = null,
    @SerializedName("activo")
    val activo: Int? = null
)