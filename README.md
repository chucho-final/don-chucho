# Parqueadero Don Chucho — sitio web académico

Sitio web responsivo de cinco páginas construido con **HTML5, CSS3, JavaScript ES6+ y Bootstrap 5**. La información institucional, las fotografías y las categorías de servicios son de referencia; antes de publicar, deben reemplazarse/verificarse los datos oficiales.

## Páginas incluidas

- `index.html`: portada, valores, servicios destacados, preguntas frecuentes y clima de Mocoa.
- `nosotros.html`: presentación, misión, visión y valores propuestos.
- `servicios.html`: catálogo interactivo, filtro y modal de detalles.
- `galeria.html`: filtros por categoría, ampliación y navegación con modal.
- `contacto.html`: formulario con validación en el navegador y ubicación general de referencia.

## Cómo ejecutar

1. Descomprime el archivo ZIP.
2. Abre la carpeta en Visual Studio Code.
3. Ejecuta `index.html` mediante la extensión **Live Server** o con cualquier servidor HTTP estático local.
4. Ten conexión a Internet para cargar Bootstrap desde CDN, las fuentes, las imágenes y la API meteorológica.

También puede publicarse el contenido estático en GitHub Pages, Netlify o Vercel. No necesita `npm install` ni un proceso de compilación.

> Recomendación: usa servidor local HTTP en lugar de abrir directamente `file://`, especialmente para probar `fetch` y evitar diferencias de origen entre navegadores.

## Funcionalidades implementadas

- Navegación común generada por JavaScript y enlazada entre cinco páginas HTML.
- Diseño mobile-first con Bootstrap 5 y estilos CSS personalizados.
- Tema claro/oscuro persistido en `localStorage`.
- Catálogo de servicios con filtros y modal.
- Galería con filtros, ampliación y navegación anterior/siguiente.
- API meteorológica Open-Meteo para Mocoa, usando coordenadas aproximadas de la ciudad y sin clave de API.
- Formulario con validación de nombre, correo, teléfono opcional, asunto, mensaje y aceptación informativa.
- Manejo de errores en la petición del clima, estados de carga, textos alternativos y respeto por `prefers-reduced-motion`.

## POO en JavaScript: los cuatro pilares

La implementación didáctica principal está en `js/main.js`.

### 1. Abstracción

`Servicio` representa los datos y operaciones generales de un servicio. No permite crear instancias directamente (`new.target === Servicio`) y declara `getDetalle()` como operación que deben implementar las subclases.

### 2. Encapsulación

`Servicio`, `GestorPreferencias`, `ServicioClima`, `CatalogoServicios`, `GaleriaInteractiva` y `ValidadorContacto` guardan estado con campos privados `#...`. Ese estado no se manipula directamente desde fuera; se accede a través de métodos o getters definidos.

### 3. Herencia

`ServicioEstacionamiento`, `ServicioOperacion` y `ServicioAtencion` heredan de `Servicio` usando `extends` y reutilizan su constructor mediante `super()`.

### 4. Polimorfismo

Cada subclase concreta redefine `getDetalle()`. Tanto el atributo informativo `title` de las tarjetas como el modal invocan `getDetalle()` en el objeto concreto; JavaScript selecciona la implementación redefinida según la clase real del objeto. `CatalogoServicios` administra distintas subclases mediante una interfaz común.

## API meteorológica

Se usa Open-Meteo, endpoint de pronóstico con la sección `current` y zona horaria `America/Bogota`. No se requiere clave para este uso estándar. La consulta depende de Internet y del servicio externo; si falla, el sitio muestra un error y habilita reintento.

## Antes de desplegar en producción

- Sustituye las imágenes de Unsplash por fotografías propias o autorizadas de Don Chucho.
- Confirma dirección exacta, teléfono, correo, horario, tarifas, condiciones y servicios disponibles.
- Conecta el formulario a un backend o proveedor de formularios. **Actualmente solo valida en el navegador y no transmite ni almacena mensajes.**
- Si en el futuro se agregan reservas, pagos, usuarios o disponibilidad, deberán implementarse mediante un backend seguro; esas funciones no existen en esta demostración.
- Revisa los textos institucionales propuestos con los responsables del establecimiento.

## Lista de pruebas manuales

1. Desde cada página, navegar a todas las demás mediante el menú y los enlaces del pie.
2. Reducir el ancho del navegador y comprobar el menú móvil y las tarjetas.
3. Cambiar tema, navegar a otra página y recargar; la preferencia debe conservarse.
4. En servicios, probar ambos filtros y abrir el modal de cada tarjeta.
5. En galería, probar todos los filtros, seleccionar una imagen, usar Anterior/Siguiente y cerrar el modal.
6. En contacto, enviar el formulario vacío, introducir datos inválidos y luego válidos; comprobar los mensajes de validación y que se informa que no se envió ningún dato.
7. En inicio, verificar la carga del clima y probar el botón de reintento desconectando temporalmente Internet.
8. Revisar la consola del navegador y la pestaña Network para identificar errores de recursos externos.

## Estructura

```text
don-chucho/
├── index.html
├── nosotros.html
├── servicios.html
├── galeria.html
├── contacto.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── assets/
└── README.md
```
