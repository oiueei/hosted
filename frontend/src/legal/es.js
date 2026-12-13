// Texto legal completo del despliegue www.oiueei.com. El repositorio standalone
// lleva la versión genérica; aquí este fichero la sustituye. La identidad del
// titular se inyecta desde VITE_LEGAL_OPERATOR / _NIF / _ADDRESS en tiempo de
// compilación (sustitución estática de Vite — ver
// frontend/scripts/check-legal-env.mjs), así que ni el NIF ni la dirección
// quedan como código.

export default `
# Nuestro compromiso

OIUEEI funciona sin publicidad y sin analítica de terceros: nadie te rastrea mientras la usas. Tus datos no son el producto — no se venden ni se ceden a nadie, nunca. No hay píxeles de seguimiento en los correos ni enlaces envueltos en rastreadores. Este compromiso está escrito en las reglas de diseño del proyecto y es su punto de partida, no la letra pequeña.

# Aviso legal

En cumplimiento de la Ley 34/2002 (LSSI-CE), el titular de www.oiueei.com es:

**${import.meta.env.VITE_LEGAL_OPERATOR}** — NIF ${import.meta.env.VITE_LEGAL_NIF} — ${import.meta.env.VITE_LEGAL_ADDRESS} — contacto: legal@oiueei.com.

OIUEEI es un proyecto personal: no hay ninguna sociedad detrás. Soy su creador, mantenedor y responsable.

# Política de privacidad

**Responsable del tratamiento:** el titular indicado en el Aviso legal.

**Qué datos trato, para qué y con qué base:**

- **Email y nombre** — tu cuenta y los enlaces mágicos de acceso (sin contraseñas), y los avisos propios del servicio. Base: ejecución del servicio (art. 6.1.b RGPD).
- **Perfil opcional** (bio, foto, idioma) — lo que tú decides mostrar. Base: ejecución del servicio.
- **Demografía opcional** (generación de nacimiento y código postal) — solo la ve quien administra tus comunidades, y en agregado; nunca es pública. Base: tu consentimiento (art. 6.1.a); la retiras dejando los campos en blanco.
- **El contenido que publicas** (colecciones, cosas y sus fotos, preguntas y respuestas, reservas) — el servicio mismo. Base: ejecución del servicio.
- **Registros técnicos** (dirección IP en registros de seguridad y límites de uso) — proteger el servicio del abuso. Base: interés legítimo (art. 6.1.f).
- **Métricas propias seudonimizadas** — recuentos agregados para operar el servicio; nunca salen de nuestra base de datos ni se comparten. Base: interés legítimo.
- **Correos:** los esenciales (acceso, invitaciones) se envían siempre; los de actividad los puedes desactivar; los de noticias solo se envían si tú los activas (art. 6.1.a).

**Lo que contamos (solo números):** cada día, cuántas personas con sesión usaron la app desde un móvil y cuántas desde otro dispositivo (un ordenador o una tableta), y cuántas veces se guardó una colección o una cosa desde cada uno. Solo guardamos esos números: ni quién, ni los datos de tu navegador.

**Quién trata datos por encargo:** Heroku/Salesforce (alojamiento, servidores en Irlanda; empresa estadounidense), Hetzner Online GmbH (imágenes y documentos, Alemania), Mailgun/Sinch (envío de correo, región europea), Sentry/Functional Software (monitorización de errores, datos alojados en la región europea, Alemania — los eventos se limpian de datos personales antes de enviarse) y Tally (los formularios de contacto, de sugerencias y de solicitud de acceso, Bélgica — solo recibe lo que escribes en ellos, y los envíos se borran a los 12 meses; si pides acceso, tus respuestas y la decisión se guardan también con tu cuenta). Las transferencias a EE. UU. se amparan en el EU-US Data Privacy Framework y/o cláusulas contractuales tipo.

**Quién ve qué dentro de un grupo:** una solicitud que haces sobre una cosa (un préstamo, un alquiler, un regalo, una compra, una reserva o un encargo) le llega a quien gestiona esa cosa —su dueño y, en un grupo que lleva un equipo, quienes lo dinamizan— con tu nombre y tu email, para que puedan responderte. Si el grupo lo pide al reservar, puedes dejar también un teléfono de contacto: es opcional, se guarda cifrado, solo lo ve quien gestiona esa reserva y se borra el día después de la reserva. Un obrador también puede pedirlo en cada encargo: ahí es obligatorio, se guarda y se ve igual, y se borra el día después del encargo. La nota que puedes dejar con una reserva o un encargo (para qué es, cómo lo quieres) la ves tú y quien gestiona esa cosa, que también la recibe en el correo de la solicitud y en el calendario que descarga. Se borra con la solicitud cuando borras tu cuenta; las copias que esa persona ya tenga en su correo o en su calendario quedan fuera de OIUEEI. En un grupo que comparte cosas (un coche, un dron), sus miembros ven el nombre de quien tiene cada reserva y su franja, y cuánto las ha usado cada persona cada mes; nunca su email ni su nota. Pedir a alguien que te ceda su reserva le hace llegar tu nombre, la franja y tu nota. En un trueque, una negociación solo la ven sus dos partes, con sus nombres; aceptarla cambia para siempre de quién es cada cosa, cada una entra oculta para su nuevo dueño hasta que la vuelve a publicar, y el historial de cada cosa guarda el trueque. Una biblioteca también puede pedirte tu nombre completo, dirección, teléfono y un documento de identificación para prestarte algo: solo los ve quien gestiona ese préstamo, se guardan cifrados y se borran al devolverlo y, como mucho, 90 días después de la fecha de devolución. De esos datos responde la biblioteca que te los pide, y OIUEEI los guarda por su encargo: para ejercer tus derechos sobre ellos, escríbele a ella o a legal@oiueei.com, y se lo haré llegar. Si una biblioteca te pide que aceptes sus condiciones para prestarte algo, se guarda cuándo las aceptaste y cuáles eran. Una pregunta que haces en una cosa se muestra en ella con tu nombre a quien haya entrado con su cuenta y pueda ver la cosa, salvo que quien la gestiona la oculte. Cuando se acepta un préstamo, un alquiler, un regalo o una venta, el historial de la cosa muestra tu nombre de la misma forma (salvo en un regalo o una venta marcados como «sin límite», que no dejan historial). Quien dinamiza un grupo también puede descargar su calendario, con el nombre de cada reserva, préstamo o alquiler, y, si alguien del equipo conecta su propio Google Calendar al grupo, esos mismos datos del calendario van a su cuenta de Google y Google los guarda según las condiciones de esa cuenta. Tu email solo le llega al otro lado cuando tú le escribes: un mensaje que envías a los miembros de un grupo, o un recordatorio para que devuelvan algo, permite a quien lo recibe responderte, así que ve tu dirección. Tu perfil (nombre público, presentación, «acerca de ti» y foto) lo ve quien comparte algún grupo contigo, nunca tu email, tu idioma ni tus datos demográficos. Quien dinamiza un grupo puede tener en él una página con el nombre de su entidad, un logo, una presentación y un contacto (y, en una red, la dirección y el horario de su punto de recogida): se ve junto con el grupo, también sin cuenta si el grupo es público. Un grupo público solo aparece en buscadores como Google si quienes lo dinamizan lo activan. Si alguien te invita por email, el grupo guarda durante un año una huella de tu dirección (no la dirección) para no volver a invitarte; se borra pasado ese año. Si un miembro propone invitarte, quienes dinamizan el grupo ven tu dirección y su nota; la propuesta se borra a los 60 días si nadie la responde y al año de responderse.

**Lo que no hay:** publicidad, analítica de terceros, venta o cesión de datos, decisiones automatizadas ni perfilado. **Cookies y almacenamiento local:** solo lo técnico. Las cookies son de sesión y seguridad; en tu navegador se guardan además tu código de usuario y tu preferencia de idioma, y, solo mientras la pestaña está abierta, la hora de la última recarga automática tras una actualización (evita que una página que no carga se recargue sin fin). Nada de eso necesita consentimiento, y por eso no hay banner.

**Cuánto tiempo:** mientras uses OIUEEI, y con un plazo por cada tipo de dato — nada se guarda para siempre. Si nadie inicia sesión en tu cuenta durante **24 meses** te aviso por correo, y si no vuelves en los **30 días** siguientes se borra (volver una sola vez pone el contador a cero); la excepción es una cuenta que es dueña de un grupo en uso, que se marca para que lo decida una persona en vez de borrarse sola. Una cuenta creada por una invitación que nadie llegó a aceptar se borra sola a los **60 días**. Las notificaciones de la app y las denuncias se guardan **12 meses**, el registro de actividad diaria **26**, y la analítica propia deja de estar ligada a una persona a los **14 meses** — se borra quién, se queda el hecho en agregado. Los registros técnicos (con la dirección IP) duran alrededor de una semana, y los errores que recoge Sentry, ya sin datos personales, 30 días. Puedes **borrar tu cuenta tú mismo** (Editar perfil → Borrar cuenta, con confirmación por correo): es inmediato e irreversible — tu cuenta, tus colecciones, tus cosas y sus fotos y tus solicitudes se eliminan. Las preguntas que hiciste en cosas de otras personas y el historial de manos se conservan sin tu nombre («Antiguo miembro»). Las copias de seguridad se hacen a diario y rotan solas: las de más de una semana desaparecen, y lo mismo las imágenes borradas, que se pueden recuperar durante 7 días.

**Tus derechos:** acceso, rectificación, supresión y portabilidad los ejerces directamente desde tu perfil: puedes descargar todos tus datos en un fichero cuando quieras y, si gestionas un grupo, también el grupo entero —ese segundo fichero lleva datos de otras personas, así que guárdalo bien—. Para oposición o limitación escríbeme a legal@oiueei.com. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).

**Si has llegado por una invitación:** tu correo nos lo dio quien te invitó, y solo se usa para enviarte esa invitación. Si no la aceptas y nadie vuelve a invitarte, esa cuenta pendiente se borra sola a los 60 días. Guardamos **12 meses** una huella de tu dirección, de la que no se puede leer el correo, para que, si no aceptas la invitación, ni quien te invitó ni quien fundó ese grupo puedan volver a invitarte por correo, y para contar cuántas invitaciones de cada cuenta se aceptan, lo que ayuda a detectar abusos.

**Menores:** si tienes menos de 14 años, necesitas la autorización de tus tutores para usar OIUEEI.

**¿Buscas una respuesta rápida?** Las [preguntas frecuentes](/faq) cuentan lo mismo en lenguaje llano. Esta página es la versión completa, y es la que vale.

# Términos y condiciones

1. **Qué es.** OIUEEI es una plataforma para compartir cosas entre personas que se conocen. Está en fase **beta**: ya funciona y hay grupos que lo usan, pero aún lo estamos puliendo y encontrarás detalles por arreglar.
2. **Tu cuenta.** Se accede con enlaces mágicos por correo; usa un email que puedas leer. Puedes borrar tu cuenta cuando quieras, desde tu perfil.
3. **Precio.** Mientras OIUEEI esté en pruebas (alfa y beta), crear colecciones es **gratuito**. Más adelante pasará a ser de pago; lo anunciaremos aquí y en estos términos con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces.
4. **Continuidad.** Las herramientas para exportar tus datos ya existen: desde tu perfil, cuando quieras, los tuyos en un fichero y —si gestionas un grupo— el grupo entero (sus cosas, sus miembros, el historial). Si algún día OIUEEI cerrara, avisaré con un **mínimo de 90 días**, tiempo de sobra para llevártelo a otra plataforma o auto-hospedar la aplicación desde GitHub (la licencia lo permite).
5. **Tu contenido.** Es tuyo y respondes de él. No publiques nada ilegal, dañino o que no te pertenezca. Hay un botón para denunciar contenido y puedo retirar lo que incumpla estas normas.
6. **Entre personas.** Los intercambios (regalos, ventas, préstamos, alquileres, reservas de espacio) son acuerdos entre usuarios: OIUEEI no es parte de ellos, no procesa pagos y no garantiza las transacciones. Una **fianza** anotada en una ficha es información que acuerdan las dos personas entre sí: OIUEEI no la cobra, no la retiene, no la mueve y no garantiza su devolución.
7. **Garantías.** El servicio se presta «tal cual», sin garantías, en la medida en que la ley lo permita. Nada de esto limita los derechos que la ley te reconozca como consumidor.
8. **Cambios.** Si estos términos cambian, avisaré con antelación razonable.
9. **Si tu biblioteca pide datos para prestar.** Si activas en tu biblioteca la opción de pedir los datos de contacto completos, decides tú pedirlos y para qué: de esos datos eres **responsable del tratamiento** y OIUEEI es tu **encargado** (art. 28 RGPD). Activar la opción es aceptar este encargo: **Qué y cuánto tiempo:** el nombre completo, la dirección, el teléfono y el documento de identificación de quien pide prestado, mientras dura cada préstamo. Se borran al devolverlo y, como mucho, 90 días después de la fecha de devolución. **Solo para eso:** OIUEEI los usa solo para enseñártelos en la app. No los manda por correo y no entran en estadísticas ni en la copia del grupo. **Seguridad:** van cifrados, solo los ve quien presta esa cosa, y quien mantiene OIUEEI guarda confidencialidad. **Subencargado:** Heroku/Salesforce, donde están la base de datos y sus copias. Avisaré aquí antes de cambiarlo, y puedes oponerte desactivando la opción. **Ayuda:** te ayudaré a atender los derechos de quien te dio sus datos y te avisaré sin demora de cualquier brecha que les afecte. **Al terminar:** si desactivas la opción o borras la biblioteca, los datos que ya hay se borran con cada devolución, como arriba. Te daré la información que necesites para comprobar que se cumple.
10. **Ley y fuero.** Ley española; para cualquier conflicto, los juzgados de Barcelona, salvo que como consumidor te corresponda el fuero de tu domicilio.

# El código

OIUEEI es software de código abierto bajo la licencia **EUPL-1.2**, un copyleft fuerte: puedes leerlo, modificarlo y auto-hospedarlo en producción, también como servicio. Lo que la licencia pide a cambio es reciprocidad — si ofreces un OIUEEI modificado como servicio en red, debes poner su código fuente a disposición de tus usuarios bajo la misma licencia; un despliegue sin modificar no debe nada más allá de conservar los avisos. El proyecto vive en GitHub (github.com/oiueei/standalone). OIUEEI está en fase beta: ya funciona y hay grupos que lo usan, pero aún lo estamos puliendo y encontrarás detalles por arreglar.

---

*Última actualización: 13 de diciembre de 2026.*
`;
