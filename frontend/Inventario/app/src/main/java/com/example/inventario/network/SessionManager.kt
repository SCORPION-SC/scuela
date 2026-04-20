package com.example.inventario.network

import android.content.Context
import android.content.SharedPreferences

class SessionManager(context: Context) {
    private var prefs: SharedPreferences = context.getSharedPreferences("AppSession", Context.MODE_PRIVATE)

    companion object {
        const val USER_TOKEN = "user_token"
        const val USER_NAME = "user_name"
        const val USER_ROLE = "user_role"
    }

    fun saveAuthToken(token: String) {
        val editor = prefs.edit()
        editor.putString(USER_TOKEN, token)
        editor.apply()
    }

    fun saveUserName(name: String) {
        val editor = prefs.edit()
        editor.putString(USER_NAME, name)
        editor.apply()
    }

    fun saveUserRole(roleId: Int) {
        val roleName = if (roleId == 1) "Administrador" else "Vendedor"
        val editor = prefs.edit()
        editor.putString(USER_ROLE, roleName)
        editor.apply()
    }

    fun fetchUserName(): String? {
        return prefs.getString(USER_NAME, "Usuario")
    }

    fun fetchUserRole(): String? {
        return prefs.getString(USER_ROLE, "Vendedor")
    }

    fun fetchAuthToken(): String? {
        val token = prefs.getString(USER_TOKEN, null)
        return if (token != null) "Bearer $token" else null
    }

    fun clearSession() {
        val editor = prefs.edit()
        editor.remove(USER_TOKEN)
        editor.apply()
    }
}