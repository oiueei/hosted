/**
 * The help page's questions and answers, in Spanish.
 *
 * This deployment's content, not the product's: what it costs, who runs it,
 * what state it is in and what the door at /popin does are all one operator's
 * answers, which is why the whole page lives in `src/deployment/` rather than
 * in `src/pages/`. A self-hoster copying these sentences would be publishing
 * claims that are not theirs.
 *
 * Shape — an array, not one Markdown blob, so that each question gets a stable
 * anchor (`/faq#precio`) worth pasting into a chat, and so the three languages
 * can be checked against each other by `id`:
 *
 *   id    stable and shared across languages, in Spanish like the rest of the
 *         repo's codes. Changing one breaks links that are already circulating.
 *   q     the question. The page renders it as its own `<h2 id={id}>`.
 *   a     the answer in Markdown, rendered by `MarkdownText`.
 *   link  optional destination inside the app. It is a separate field rather
 *         than a Markdown link because `MarkdownText` opens every anchor with
 *         target="_blank" — right for an outside link, wrong for /legal — and
 *         that component is shared with upstream, so this deployment does not
 *         get to change it. The page renders this one as a router link.
 *
 * Rules this file lives by: every answer is checkable against the product as it
 * is today, two to four sentences, and understandable pulled out of context. No
 * placeholder ever ships — a fact we do not have yet is a question we ask, not
 * a sentence we invent.
 */

export default [
  {
    id: 'que-es',
    q: '¿Qué es OIUEEI?',
    a: 'Una aplicación para compartir cosas entre personas que se conocen: una familia, una escuela, un ateneo, un grupo de vecinas. Quien gestiona el grupo crea una colección, apunta lo que hay y decide a quién invita; el resto mira, pide y reserva. No es un mercado abierto ni una red social: quién entra lo decide siempre una persona concreta.',
  },
  {
    id: 'biblioteca-de-cosas',
    q: '¿Qué es una biblioteca de cosas?',
    a: 'Una colección de objetos que un grupo presta a sus miembros: taladros, tiendas de campaña, juegos, cosas de crianza. En OIUEEI, quien la gestiona apunta lo que hay, decide cuánto tiempo se presta y si se pide fianza, y cada préstamo queda apuntado hasta que se devuelve.',
  },
  {
    id: 'prestar-vecinos',
    q: '¿Cómo presto cosas a mis amigos o vecinos?',
    a: 'Crea una biblioteca, apunta lo que quieres prestar e invita a tus amigos o vecinos con un enlace o por correo. Te piden fechas, tú dices sí o no, y OIUEEI os recuerda a ambos la recogida y la devolución el día antes.',
  },
  {
    id: 'segunda-mano',
    q: '¿Sirve para dar una segunda vida a lo que ya no uso?',
    a: 'Sí: abre un rastrillo y ofrece lo que ya no usas a tus amigos, tu familia o tus vecinos, gratis o con precio. Solo lo ve la gente que invitas, así que sabes a quién se lo das, y se entrega en mano, sin envíos.',
  },
  {
    id: 'diferencia',
    q: '¿En qué se diferencia de una app de segunda mano?',
    a: 'En que no es un mercado abierto: cada grupo es de gente que se conoce, y quién entra lo decide una persona. No hay anuncios, ni comisiones, ni desconocidos: primero miras qué tiene tu gente.',
  },
  {
    id: 'amigos-primero',
    q: '¿Por qué compartir con mi gente antes que comprar?',
    a: 'Porque casi siempre alguien cercano tiene lo que necesitas y no lo está usando: un taladro, una tienda de campaña, una sillita de coche. Pedírselo es más rápido, más barato y alarga la vida de las cosas.',
  },
  {
    id: 'cooperativas',
    q: '¿Sirve para una cooperativa o una asociación?',
    a: 'Sí. Una cooperativa puede compartir entre sus socios lo que tiene en común, como una furgoneta o un dron, reservar salas y máquinas, o abrir una biblioteca de cosas al barrio. Cada grupo decide quién entra: solo los socios o también la comunidad de alrededor.',
  },
  {
    id: 'compartir-coche',
    q: '¿Se puede compartir un coche o una furgoneta entre varias personas?',
    a: 'Sí, con «cosas en común»: el grupo reserva por días o por horas, con las reglas que tenga cada cosa. Si el hueco está libre, es tuyo al momento; si pisa la reserva de otra persona, puedes pedirle que te la ceda, y decide ella.',
  },
  {
    id: 'encargos',
    q: '¿Puedo aceptar encargos, como un obrador?',
    a: 'Sí: en un obrador, cada cosa se encarga para un día y una cantidad, con la antelación que tú fijes. Tú aceptas o rechazas cada encargo, y el pago se arregla fuera de OIUEEI.',
  },
  {
    id: 'trueque',
    q: '¿Cómo funciona el trueque?',
    a: 'Cada persona pone sus cosas en el trueque. Pides una, su dueño elige entre una y tres de las tuyas, y os hacéis propuestas por turnos hasta que una de las dos partes acepta. Entonces cada cosa pasa a ser de la otra persona.',
  },
  {
    id: 'distinto',
    q: '¿Qué hace distinto a OIUEEI?',
    a: 'Seis maneras de compartir en un solo sitio: regalar o vender, prestar o alquilar, reservar salas y máquinas, aceptar encargos, compartir cosas en grupo e intercambiar. Está pensado para grupos que se conocen, no para un mercado abierto. Las reservas se pueden ceder entre personas, los trueques van por turnos y varias entidades pueden prestar desde una misma estantería. Cada cosa se puede escribir en tres idiomas a la vez. Y no hay contraseñas, ni anuncios, ni rastreo.',
  },
  {
    id: 'precio',
    q: '¿Cuánto cuesta?',
    a: `Nada mientras OIUEEI está en pruebas. Más adelante pasará a ser de pago: lo anunciaremos aquí y en las condiciones con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces.`,
    link: { to: '/legal', label: 'Leer las condiciones' },
  },
  {
    id: 'probar',
    q: '¿Tengo que registrarme para probarlo?',
    a: 'No hay formulario de registro: escribes tu correo en la puerta de entrada y te llega un enlace para entrar. La cuenta que se crea es **real y permanente** —lo que hagas dentro es tuyo y no lo toca nadie—, mientras que las colecciones de ejemplo en las que aterrizas son un escaparate compartido que se reinicia cada cierto tiempo. En ellas coincides con todas las personas que han entrado a mirar, así que ven tu nombre público y tu perfil: si no quieres, deja esos campos vacíos hasta tener tu propio grupo. Desde el primer minuto puedes crear cualquier colección: para regalar, vender, prestar, alquilar o gestionar un espacio que se reserva, por tu cuenta o con tu grupo.',
    link: { to: '/popin', label: 'Entrar y mirar' },
  },
  {
    id: 'sin-contrasena',
    q: '¿Por qué no hay contraseña?',
    a: 'Porque una contraseña más es una contraseña más que perder, repetir o que se filtre. Cada vez que entras pides un enlace a tu correo, y ese enlace caduca a las **24 horas**. Usa una dirección que puedas leer de verdad: es la única llave de la cuenta.',
  },
  {
    id: 'terminado',
    q: '¿Está terminado?',
    a: 'No. OIUEEI está en **fase beta**: ya funciona y hay grupos que lo usan, pero aún lo estamos puliendo y encontrarás detalles por arreglar. Lo dicen también el aviso legal y el repositorio, y el día que eso cambie lo hará en todos a la vez.',
  },
  {
    id: 'idiomas',
    q: '¿Está en catalán?',
    a: 'Sí. La interfaz y los correos están en **catalán, castellano e inglés**, y cada persona elige el suyo sin depender de lo que hayan elegido los demás. Además, quien gestiona un grupo puede escribir el título, la descripción y las etiquetas en varios idiomas a la vez, y cada miembro lee la versión que le toca.',
  },
  {
    id: 'invitar',
    q: '¿Cómo invito a mi grupo?',
    a: 'Desde la colección, de tres maneras que puedes mezclar:\n\n- Por **correo**, una persona cada vez.\n- Con un **enlace para compartir**, que pegas donde ya habléis y puedes revocar cuando quieras.\n- Con un **código QR** de ese mismo enlace, para cuando estáis en la misma sala.\n\nY si te viene bien, los miembros pueden proponerte a quién invitar: la decisión sigue siendo tuya, una por una.',
  },
  {
    id: 'reservas',
    q: '¿Cómo funcionan las reservas?',
    a: 'Los **préstamos y alquileres** van con fechas: se elige un tramo en el calendario y quien gestiona la cosa acepta o rechaza. Los **regalos y las ventas** no llevan fechas; se piden y ya está. Una solicitud sin responder caduca sola a las 72 horas, y un grupo puede fijar de antemano las duraciones o los días de recogida y devolución que le encajen.',
  },
  {
    id: 'contacto',
    q: '¿Cómo se ponen en contacto quien pide una cosa y quien la gestiona?',
    a: 'Por correo, y en un solo sentido. Cuando pides una cosa, a quien la gestiona le llegan con la solicitud tu nombre y tu email —el que usas para entrar en OIUEEI—, para que pueda escribirte y quedar; también lo ve en «Solicitudes para mí». Si el grupo lo pide, al reservar puedes dejar además un teléfono (es opcional), y una biblioteca puede pedirte para prestarte algo tu nombre completo, tu dirección, un teléfono y un documento de identificación. Se guardan cifrados, solo los ve quien gestiona esa reserva o te presta la cosa, y se borran: el teléfono, el día después de la reserva; los datos del préstamo, al devolverla o, como mucho, 90 días después de la fecha de devolución; de esos responde la biblioteca. Su email no se te muestra: lo tendrás cuando te escriba. OIUEEI no tiene chat, y el pago o la entrega los acordáis vosotros.',
  },
  {
    id: 'sin-devolver',
    q: '¿Qué pasa si alguien no devuelve algo?',
    a: 'La aplicación avisa el día antes a las dos partes y guarda el recorrido de cada cosa, así que siempre se sabe en qué manos está. Si se pasa la fecha, quien la presta puede «Recordar la devolución», y eso además alarga el préstamo unos días si la cosa está libre; cuando vuelve, la marca como devuelta. A partir de ahí no hay multas ni bloqueos automáticos: eso lo arregla el grupo, no el software. Se puede anotar una **fianza** y la condición para recuperarla, pero es información y nada más — OIUEEI no cobra, no retiene dinero y no es parte del trato.',
  },
  {
    id: 'quien-ve',
    q: '¿Quién ve mis cosas?',
    a: 'Depende de la colección donde estén. Una colección **privada** solo la ven quien la gestiona y las personas invitadas: cualquier otro se lleva un portazo. Una colección **pública** puede abrirla cualquiera que tenga el enlace, sin cuenta y sin invitación. Quien gestiona elige cuál es cada una, puede cambiarlo cuando quiera, y una colección archivada vuelve a verla solo esa persona.',
  },
  {
    id: 'dinamizar',
    q: 'Si dinamizas un grupo',
    a: 'Puedes invitar y quitar miembros, escribir a todo el grupo, editar la colección y pasar a otros a dinamizarla contigo. En un grupo que lleva el equipo (no en una comunidad), también ves y respondes las solicitudes de todas sus cosas. Con eso tienes datos de otras personas: el correo de cada miembro, quién pide qué y cuándo. Y si tu biblioteca pide los datos de contacto al prestar, también los de quien se lleva cada cosa, mientras la tiene; esos no van en la copia de la colección, y de ellos respondes tú (término 9 de las condiciones). La copia de la colección (el JSON del menú) lleva todo lo demás: guárdala en un sitio seguro y no la reenvíes. Usa esos correos solo para el grupo. Si dejas de dinamizar, borra las copias que tengas.',
  },
  {
    id: 'mis-datos',
    q: '¿Puedo llevarme mis datos o borrar la cuenta?',
    a: 'Las dos cosas, cuando quieras y sin dar explicaciones. Desde tu perfil descargas un archivo con todo lo tuyo, y quien gestiona una colección puede descargar además la colección entera. Borrar la cuenta se confirma por correo y es **inmediato e irreversible**: se van también tus cosas y tus fotos, así que descarga antes lo que quieras conservar.',
    link: { to: '/me/data', label: 'Descargar mis datos' },
  },
  {
    id: 'privacidad',
    q: '¿Qué hacéis con mis datos?',
    a: 'Lo justo para que la aplicación funcione, y está contado entero en el aviso de privacidad: qué se guarda, cuánto tiempo, quién más lo trata y cómo se borra. No hay publicidad, ni cookies de terceros, ni perfiles para vender a nadie. Si al leerlo hay algo que no se entiende, dilo: se arregla el aviso, no la respuesta.',
    link: { to: '/legal', label: 'Leer el aviso de privacidad' },
  },
];
