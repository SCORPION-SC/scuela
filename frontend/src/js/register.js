const form = document.getElementById("registerForm");
// URL de tu API (Asegúrate de que el backend esté en la misma red WiFi)
const API_URL = "http://192.168.1.79:3000/api/auth/register";

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Obtenemos los valores de los inputs
    const nombre = document.getElementById("nombre").value;
    const correo = document.getElementById("correo").value;
    const password = document.getElementById("password").value;
    const id_rol = document.getElementById("rol").value; // Ya viene como "1" o "2"

    // Creamos el objeto con los nombres exactos que pide tu Controller
    const data = {
        nombre: nombre,
        correo: correo,
        password: password,
        id_rol: parseInt(id_rol) // Convertimos el texto "1" a número 1
    };

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (res.ok) {
            alert("✅ ¡Usuario registrado con éxito!");
            form.reset()
            // Redirigimos al login (subiendo un nivel desde la carpeta pages)
            window.location.href = "../index.html"; 
        } else {
            // Mostramos el mensaje de error que viene desde el controlador
            alert("❌ Error: " + (result.message || "No se pudo registrar"));
        }
    } catch (error) {
        console.error("Error en la petición:", error);
        alert("🔌 No se pudo conectar con el servidor. Verifica que el backend esté encendido en la terminal.");
    }
});