/**
 * Datos de la pantalla de Login (sintéticos).
 */
export interface LoginContent {
  marca: { iniciales: string; nombre: string };
  titulo: string;
  subtitulo: string;
  campos: {
    usuario: { label: string; placeholder: string };
    contrasena: { label: string; placeholder: string };
    recordar: string;
  };
  botonIngresar: string;
  pie: string;
  panelImagen: { titulo: string; descripcion: string };
  /** Ruta a la que se redirige tras iniciar sesión. */
  redireccion: string;
}

export const loginContent: LoginContent = {
  marca: { iniciales: "MA", nombre: "Mayor Alcance" },
  titulo: "Bienvenido de nuevo",
  subtitulo: "Ingresa tus credenciales para acceder al sistema.",
  campos: {
    usuario: { label: "Usuario", placeholder: "Ingrese su nombre de usuario" },
    contrasena: { label: "Contraseña", placeholder: "Ingrese su contraseña" },
    recordar: "Recordar mi sesión",
  },
  botonIngresar: "Ingresar al Sistema →",
  pie: "© 2026 Mayor Alcance · Gestión Integral",
  panelImagen: {
    titulo: "Espacio para imagen",
    descripcion: "Fotografía de equipo o agencia (760 × 1024)",
  },
  redireccion: "/caja-chica",
};
