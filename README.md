# Pinkly ♡

Agenda universitaria local en español de Chile. Incluye el horario 2026-2 de Santiago Vitacura, Mochi en 3D, calendario de pendientes, notas ponderadas, Pomodoro, tres temas, una carta secreta y respaldos.

## Primera apertura

1. Escribe un nombre o deja el campo en blanco para usar los saludos cariñosos. Toca **Comenzar mi aventura**.
2. En **Ajustes → Semestre**, ingresa las fechas oficiales y agrega los feriados o días sin clases. Mientras estén en blanco, el patrón semanal se repite indefinidamente. La aplicación no incluye evaluaciones ni fechas inventadas.
3. En **Ramos**, abre una tarjeta para registrar calificaciones, ponderaciones y apuntes. Una evaluación sin calificación reserva su peso y queda fuera del promedio hasta que la completes. Las fechas y avisos se gestionan en **Pendientes**.
4. El botón del reloj en **Inicio** abre el Pomodoro. Elige la fase, iníciala y cierra el panel para seguir usando la agenda. La cuenta usa una hora de término y se conserva si recargas la pestaña. Cada fase se inicia manualmente.
5. Guarda periódicamente una copia JSON desde **Ajustes**. El archivo incluye datos personales en texto legible. Consérvalo en un lugar privado. Importarlo reemplaza los datos de esa instalación después de validar y confirmar.

## Instalación en iPhone

En una dirección HTTPS estable, abre Pinkly en Safari. Toca **Compartir → Agregar a inicio → Agregar**. Si aparece la opción, activa **Abrir como app web**. La guía ilustrada está en **Ajustes → Instalar en iPhone**. Abre la aplicación con conexión y deja que termine la primera carga antes de usarla sin internet. En Android, utiliza la opción de instalación de Chrome.

El almacenamiento pertenece al navegador, al perfil y al origen. Safari y la app instalada pueden tener almacenes separados. Para mover tu agenda, exporta e importa el JSON. Si se eliminan los datos del sitio o el sistema libera almacenamiento, se puede perder la información. El modo privado puede descartarla al cerrar.

La vista previa de Cloud requiere la sesión del propietario. Utiliza la dirección definitiva cuando decidas entregar el regalo. Al instalar con una dirección diferente, los datos se transfieren mediante JSON.

## Desarrollo local

Se probó con Node.js 24 y npm. Desde la carpeta que contiene package.json ejecuta:

```sh
npm ci
npm run dev
```

Abre la URL indicada por Vite. Para comprobar el funcionamiento offline utiliza la compilación de producción sobre localhost o HTTPS.

```sh
npm test
npm run build
npm run preview -- --port 3000 --strictPort
```

La vista previa local queda en http://localhost:3000. El servicio de desarrollo de Vite no instala la caché de producción. Si hay una actualización del service worker se ofrece recargar. Evita actualizar con formularios sin guardar.

## Pruebas

- Vitest comprueba los casos horarios solicitados, salas, total de créditos, ayudantías, recreo, excepciones, semana siguiente, cambio de hora en Chile y promedios.
- Con la vista previa en el puerto 3000 y Chromium en /usr/bin/chromium, ejecuta `npm run verify` desde otra terminal. Las pruebas de Playwright usan perfiles desechables. Cubren el flujo sin WebGL, tareas, calificaciones, temporizador, carta, temas, descargas, restauración, caché, manifiesto y escenas WebGL con renderizado por software.
- Para capturar la bienvenida en las seis resoluciones ejecuta `URL=http://localhost:3000 node tests/visual.mjs`. Las capturas y exportaciones de prueba se escriben en shots, excluida de Git.
- Para instalar y desinstalar la PWA en un perfil temporal de Chromium local, usa `npm run test:install`. El perfil queda dentro de shots. Las pruebas en modo incógnito omiten la instalación.
- Las pruebas de escritorio con emulación de viewport no certifican Safari, la instalación nativa ni el consumo en un teléfono real.

## Organización

| Archivo | Contenido |
| --- | --- |
| src/data/schedule.ts | Tres ramos editables y diez sesiones iniciales |
| src/data/messages.ts | Saludos, dedicatoria, carta y mensajes diarios |
| src/time.ts | Hora de Santiago, progreso por minutos efectivos, ventanas y estadísticas |
| src/Scene.tsx y src/Mochi.tsx | Geometrías, materiales, animaciones y alternativa sin WebGL |
| src/Agenda.tsx y src/Dashboard.tsx | Horario, inicio, sorpresa, recordatorios y temporizador |
| src/Records.tsx y src/Settings.tsx | Pendientes, calificaciones, apuntes y configuración |
| src/store.ts | Zustand, persistencia en IndexedDB y validación de copias con Zod |
| src/export.ts | Calendario y descargas locales |
| src/style.css | Temas, movimiento y diseño adaptable |

El horario en código inicializa perfiles nuevos. Las ediciones guardadas en IndexedDB tienen prioridad. El interruptor de visibilidad filtra los bloques del horario. Los otros dos controles de ayudantías afectan el cálculo del progreso y los avisos. El resumen semanal, las próximas actividades y las exportaciones usan las sesiones reales. Los intervalos de hasta 15 minutos cuentan como recreos. La carga base es de 7 clases y 3 ayudantías, 11 h 40 min de actividad, 16 h 45 min de ventanas y 15 min de recreo.

Para personalizar el regalo, modifica los textos antes de compilar. El corazón del encabezado responde a cinco toques en cuatro segundos. La carta viaja en el código de la aplicación y el gesto no es una medida de seguridad.

## Exportación y avisos

PNG y PDF corresponden a la semana de la fecha elegida. El PDF contiene una imagen de alta resolución en A4 horizontal. ICS requiere las dos fechas del semestre y genera eventos individuales con zona America/Santiago, salvo excepciones registradas. Importa una sola vez en un calendario separado para facilitar su reemplazo. No existe sincronización automática.

Los recordatorios web necesitan permiso y una página activa. Los sistemas móviles pueden suspender pestañas y restringir notificaciones, especialmente iOS. El archivo ICS incluye alarmas cuando se habilitan los avisos. La aplicación de calendario elegida puede ignorarlas. Revisa sus ajustes después de importar. No hay servidor push, cuentas, analítica ni servicios de pago. Las fuentes, imágenes y el modelo se sirven desde el mismo origen.

## Preparación para Cloudflare Pages

Usa Node.js 24, comando de compilación `npm run build`, carpeta de salida `dist` y raíz del dominio. También puedes usar el ZIP compilado con index.html en su raíz para una carga directa cuando decidas hacerlo. No requiere variables secretas, funciones ni base de datos remota. Evita cachear de forma permanente index.html y sw.js. El contenido inicial, incluidos los datos docentes y la carta, será visible para cualquiera que tenga acceso al sitio. Configura acceso privado si corresponde antes de compartirlo.
