package com.example.inventario.network

import com.example.inventario.models.*
import retrofit2.Call
import retrofit2.http.*

interface ApiService {
    // AUTH
    @POST("auth/login")
    fun login(@Body request: LoginRequest): Call<LoginResponse>

    @POST("auth/register")
    fun register(@Body request: RegisterRequest): Call<Void>

    // PRODUCTOS
    @GET("productos")
    fun getProductos(@Header("Authorization") token: String): Call<List<Producto>>

    @GET("productos/{id}")
    fun getProductoById(@Header("Authorization") token: String, @Path("id") id: Int): Call<Producto>

    @POST("productos")
    fun createProducto(@Header("Authorization") token: String, @Body producto: Producto): Call<Producto>

    @PUT("productos/{id}")
    fun updateProducto(@Header("Authorization") token: String, @Path("id") id: Int, @Body producto: Producto): Call<Producto>

    @DELETE("productos/{id}")
    fun deleteProducto(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // CATEGORIAS
    @GET("categorias")
    fun getCategorias(@Header("Authorization") token: String): Call<List<Categoria>>

    @GET("categorias/{id}")
    fun getCategoriaById(@Header("Authorization") token: String, @Path("id") id: Int): Call<Categoria>

    @POST("categorias")
    fun createCategoria(@Header("Authorization") token: String, @Body categoria: Categoria): Call<Categoria>

    @PUT("categorias/{id}")
    fun updateCategoria(@Header("Authorization") token: String, @Path("id") id: Int, @Body categoria: Categoria): Call<Categoria>

    @DELETE("categorias/{id}")
    fun deleteCategoria(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // PROVEEDORES
    @GET("proveedores")
    fun getProveedores(@Header("Authorization") token: String): Call<List<Proveedor>>

    @GET("proveedores/{id}")
    fun getProveedorById(@Header("Authorization") token: String, @Path("id") id: Int): Call<Proveedor>

    @POST("proveedores")
    fun createProveedor(@Header("Authorization") token: String, @Body proveedor: Proveedor): Call<Proveedor>

    @PUT("proveedores/{id}")
    fun updateProveedor(@Header("Authorization") token: String, @Path("id") id: Int, @Body proveedor: Proveedor): Call<Proveedor>

    @DELETE("proveedores/{id}")
    fun deleteProveedor(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // CLIENTES
    @GET("clientes")
    fun getClientes(@Header("Authorization") token: String): Call<List<Cliente>>

    @GET("clientes/{id}")
    fun getClienteById(@Header("Authorization") token: String, @Path("id") id: Int): Call<Cliente>

    @POST("clientes")
    fun createCliente(@Header("Authorization") token: String, @Body cliente: Cliente): Call<Void>

    @PUT("clientes/{id}")
    fun updateCliente(@Header("Authorization") token: String, @Path("id") id: Int, @Body cliente: Cliente): Call<Void>

    @DELETE("clientes/{id}")
    fun deleteCliente(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // MARCAS
    @GET("marcas")
    fun getMarcas(@Header("Authorization") token: String): Call<List<Marca>>
    @GET("marcas/{id}")
    fun getMarcaById(@Header("Authorization") token: String, @Path("id") id: Int): Call<Marca>
    @POST("marcas")
    fun createMarca(@Header("Authorization") token: String, @Body marca: Marca): Call<Marca>
    @PUT("marcas/{id}")
    fun updateMarca(@Header("Authorization") token: String, @Path("id") id: Int, @Body marca: Marca): Call<Marca>
    @DELETE("marcas/{id}")
    fun deleteMarca(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // VENTAS
    @GET("ventas")
    fun getVentas(@Header("Authorization") token: String): Call<List<Venta>>
    @GET("ventas/{id}")
    fun getVentaById(@Header("Authorization") token: String, @Path("id") id: Int): Call<VentaResponse>
    @POST("ventas")
    fun createVenta(@Header("Authorization") token: String, @Body venta: Venta): Call<VentaResponse>
    @DELETE("ventas/{id}")
    fun deleteVenta(@Header("Authorization") token: String, @Path("id") id: Int): Call<Void>

    // CORTE DE CAJA
    @GET("ventas/corte/hoy")
    fun getCorteHoy(@Header("Authorization") token: String): Call<CorteCaja>
}

data class VentaResponse(
    val message: String,
    val id_venta: Int? = null,
    val venta: Venta? = null,
    val detalle: List<DetalleVenta>? = null
)