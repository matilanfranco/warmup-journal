# The Daily Singer 🎤

Diario de voz para cantantes. Sirve para hacer el calentamiento vocal del día con audios guiados, registrar los shows y ver cómo viene evolucionando la voz con el tiempo.

La hice para una cantante profesional que necesitaba algo simple para llevar su rutina diaria, y la fui armando y cambiando a partir de cómo la usaba ella en el día a día.

## Qué se puede hacer

- **Warmup diario:** armas tus propias rutinas con los ejercicios de la biblioteca de audios, las seguís paso a paso con un reproductor y puntuás cada ejercicio del 1 al 5.
- **Cool down:** lo mismo, pero para después de cantar.
- **Shows:** cargas cada show con puntajes (voz, energía, confianza, rango) y cómo te sentiste. Se pueden cargar el mismo día o después.
- **Días off:** un formulario opcional para registrar el cansancio vocal y los hábitos de recuperación (agua, sueño, vapor, etc.).
- **Calendario:** una vista del mes con lo que hiciste cada día, la racha de warmups y estadísticas por rutina.
- **Exportar para IA:** descarga un archivo con tus datos y un prompt ya armado, para pegarlo en ChatGPT o Claude y sacar tus propias conclusiones.
- **Recordatorios:** si no hiciste el warmup a la hora que elegiste, te llega una notificación al celular.
- **Se instala como app** en el celular (es una PWA).

## Con qué está hecha

- **Next.js** (App Router) + **React** + **TypeScript**
- **Tailwind CSS** para los estilos y **Framer Motion** para algunas animaciones
- **Firebase**: Authentication para el login y Firestore como base de datos
- **Firebase Cloud Messaging** + un Service Worker para las notificaciones push
- **GitHub Actions** para una tarea que corre cada hora y manda los recordatorios
- Deploy en **Vercel**

## Algunas cosas que tuve que resolver

- **El día empieza a las 6 AM.** Los shows suelen terminar después de medianoche, así que para la app un show a la 1 AM pertenece al día anterior. Toda la lógica de fechas pasa por una función que tiene esto en cuenta.
- **Notificaciones con la app cerrada.** Al principio los recordatorios usaban un timer dentro de la página, así que solo funcionaban con la app abierta. Los pasé a notificaciones push reales: el servidor revisa cada hora quién no hizo el warmup, según la zona horaria de cada usuario.
- **Cambiar el modelo de datos sin perder nada.** La app empezó con una sola rutina guardada en el celular. Cuando agregué rutinas con nombre, hice una migración que pasa la rutina vieja a la base de datos, conservando el historial asociado.
- **Sacar la IA integrada.** Al principio la app llamaba a una API de IA desde el servidor. Lo reemplacé por la exportación de un archivo: es más barato, no depende de una clave de API y cada persona usa la IA que prefiere.

## Cómo la hice

La desarrollé yo, con ayuda de herramientas de IA (Claude Code) para programar más rápido, revisar errores y discutir ideas de diseño.

## Correrla localmente

```bash
npm install
npm run dev
```

Necesita un archivo `.env.local` con la configuración de un proyecto de Firebase:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Solo para las notificaciones push
NEXT_PUBLIC_FIREBASE_VAPID_KEY=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=
CRON_SECRET=
```

## Estructura

```
app/          páginas (Today, Shows, Calendar, Routines, login...) y la ruta de API del cron
components/   componentes de cada sección y los reproductores de audio
lib/          acceso a Firebase, fechas, exportación, notificaciones y rutinas
public/       audios de los ejercicios, íconos y el service worker
```

## Qué mejoraría

- Tests automáticos: hoy todo está probado a mano.
- Que la usuaria pueda subir sus propios audios, en vez de que estén fijos en el código.
- Traducir la interfaz, que hoy está solo en inglés.
