package com.example.inventario.models

data class LoginRequest(
    val correo: String,
    val password: String
)

data class LoginResponse(
    val message: String,
    val token: String?,
    val usuario: Usuario?
)

data class RegisterRequest(
    val nombre: String,
    val correo: String,
    val password: String,
    val id_rol: Int
)

data class Usuario(
    val id_usuario: Int? = null,
    val nombre: String,
    val correo: String,
    val id_rol: Int
)