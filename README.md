# DVE, demostración 0.2.0

## Prueba local

Con Node.js 22 o superior, abre esta carpeta y ejecuta `npm install` y luego `npm start`. Abre `http://localhost:3000`. Si usas pnpm, ejecuta `pnpm install --frozen-lockfile` y `pnpm start`.

1. Captura Brownie, 25, edificio A y cierre 13:00. Envía y comprueba la tarjeta en «Ofertas de hoy».
2. Recarga el mismo navegador y filtra por edificio A.
3. Captura Galletas, 20 y edificio B, con la hora vacía. Comprueba el aviso y que no se agregue una tarjeta.
4. Desde una sesión privada, abre la misma URL y repite el recorrido.

## Despliegue en Vercel

Importa un repositorio que contenga este código y elige esta carpeta como raíz del proyecto, o abre esta carpeta y ejecuta `npx vercel`. Vercel detecta Express mediante `app.js` y sirve los recursos de `public/`. Comprueba primero la URL de vista previa. Usa `npx vercel --prod` para publicar la versión destinada a revisión. Este proyecto no necesita variables de entorno ni secretos para la demostración.

Guía oficial: https://vercel.com/docs/frameworks/backend/express

## Operación y alcance

El catálogo incluye seis publicaciones ficticias, dos con precio promocional, búsqueda y filtros por categoría y edificio. Las fichas muestran el punto de entrega y el cierre. Las imágenes son ilustrativas. Borrar las publicaciones de prueba elimina las creadas en el navegador y conserva las seis de muestra.

Imagen generada con ImageGen en `public/catalogo.png`. La instrucción fue crear una hoja fotográfica de tres columnas por dos filas para un mercado estudiantil mexicano, con chilaquiles verdes, latte frío, brownies, baguette de jamón, fresas con crema y roles de canela. Cada escena debía tener luz cálida, fondo pastel y prescindir de texto, logos, bordes y marcas.

Express valida producto, precio, edificio y cierre, y devuelve la fecha y hora del servidor en horario de Ciudad de México. La interfaz conserva hasta 100 ofertas ficticias por navegador mediante localStorage. Cada navegador tiene una lista independiente. El listado filtra por fecha y edificio y muestra la hora de cierre. La vista no elimina ofertas por la hora de cierre dentro del mismo día.

Usa solo datos ficticios. Para el piloto real, el equipo debe acordar acceso, respaldo y registro compartido o captura controlada en la bitácora, junto con la autorización y el consentimiento. El prototipo no registra participantes, asistencia ni recordatorios. La aplicación y el análisis conservan versiones independientes.
