# Tableros de Aguas y Gestión de Residuos

Proyecto de análisis de datos de la **Gerencia de Aguas y Gestión de Residuos de Aguas de Bogotá**. Este portal reúne los tableros de Power BI asociados a sus contratos para que la gerencia consulte los análisis y el seguimiento de cada uno desde un solo lugar. Cada tablero mantiene su propio modelo de datos; el sitio centraliza el acceso y permite verlo en pantalla completa.

Al abrir el portal o cambiar de contrato, una pantalla de carga con el emblema institucional acompaña la transición hasta que el visor responde. Si Power BI tarda demasiado, el portal libera la vista automáticamente.

La navegación entre páginas **dentro** de un tablero público de Power BI ocurre en su `iframe` y no emite eventos al portal. Para mostrar este cargador también en esas páginas internas haría falta una integración mediante la API de inserción de Power BI.

![Vista general del portal de tableros de Aguas y Gestión de Residuos](assets/vista-general-portal.png)

## Estado del catálogo

El portal tiene 16 espacios previstos. El documento «CONTRATOS MACROS VIGENTES» permitió identificar 12 contratos. El tablero del contrato **CL 457-2025 UAESP** ya tiene un enlace de Power BI; los demás se muestran como pendientes hasta recibir sus enlaces. El espacio **Maquinaria y mantenimiento GAGR** queda disponible en el menú y en el cronograma, pendiente de publicación de su enlace de Power BI.

## Abrir y actualizar

Abre `index.html` en un navegador. Para publicar el portal, sirve toda esta carpeta desde un alojamiento estático con HTTPS.

Los contratos se administran en `data/reports.js`. Cada línea indica el número del espacio, el nombre del contrato y el enlace de Power BI. Para activar el segundo tablero, por ejemplo, cambia su línea por:

```js
contrato(2, 'Contrato 469-2024', 'https://app.powerbi.com/view?r=ENLACE_REAL', 'Limpieza y mantenimiento de predios.'),
```

Conserva el número del espacio. Si el enlace aún no está disponible, deja `''` en el tercer valor y el portal mostrará «Pendiente». Guarda el archivo y recarga la página.

## Avance compartido del cronograma

El cronograma puede usar Google Sheets como almacenamiento central para que todas las personas vean el mismo avance. La integración incluye lectura pública, edición protegida con clave, actualización automática y respaldo local cuando no hay conexión.

La instalación está descrita en [`google-apps-script/README.md`](google-apps-script/README.md). Una vez publicada la aplicación web de Apps Script, solo debes pegar su URL `/exec` en `js/cronograma-config.js`.

## Versión PostgreSQL e inicio de sesión

El repositorio incluye un servidor que exige inicio de sesión, publica el portal y almacena contratos y fases en PostgreSQL. La sesión usa una cookie segura y los roles `admin`, `editor` y `viewer`; únicamente los dos primeros pueden actualizar el avance. La versión actual con Google Sheets permanece disponible y la variante PostgreSQL se identifica con `?backend=postgresql`.

La instalación, la migración SQL, la creación del administrador inicial y la guía de despliegue están en [`server/README.md`](server/README.md). `DATABASE_URL`, las contraseñas y el secreto de sesión permanecen exclusivamente en el servidor y nunca se incluyen en el navegador.

## Estructura

```text
index.html                    Interfaz del portal
login.html                    Acceso de usuarios
assets/styles.css             Diseño adaptable a escritorio y móvil
assets/app.js                 Menú, búsqueda, visor y pantalla completa
assets/vista-general-portal.png Captura incluida en este README
data/reports.js               Catálogo de contratos y enlaces
server/                       API, autenticación y migraciones PostgreSQL
```

El enlace del primer tablero usa la modalidad pública de Power BI. Antes de publicar otros tableros con información interna, verifica que su configuración de acceso sea la adecuada.
