// URL pública del backend que se conecta a PostgreSQL.
// La cadena DATABASE_URL y las credenciales de PostgreSQL nunca van en el navegador.
window.POSTGRESQL_CONFIG = Object.freeze({
  // Déjalo vacío cuando el backend también publica este frontend.
  apiUrl: '',
});
