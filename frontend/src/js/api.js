// Configuración de la URL base de la API
const API_BASE_URL = 'http://192.168.1.79:3000/api';

// Función para hacer peticiones a la API
async function hacerPeticion(ruta, metodo = 'GET', datos = null) {
    try {
        const opciones = {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : ''
            }
        };

        if (datos) {
            opciones.body = JSON.stringify(datos);
        }

        const respuesta = await fetch(API_BASE_URL + ruta, opciones);
        
        if (!respuesta.ok) {
            throw new Error(`Error: ${respuesta.status}`);
        }

        return await respuesta.json();
    } catch (error) {
        console.error('Error en petición:', error);
        throw error;
    }
}
