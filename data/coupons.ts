import { Coupon } from '../types';

export const coupons: Coupon[] = [
  {
    id: 'c16',
    businessId: 'vermiel-emolienteria',
    title: 'Black Friday en Emoliente: 30% de Descuento en Toda la Carta',
    description: 'Especial de diciembre: disfruta de un 30% de descuento en toda la carta de Vermiel Emolientería para celebrar su Black Friday en emoliente.',
    code: 'VERMIELBF30',
    expiryDate: '2026-12-31',
  },
  {
    id: 'c15',
    businessId: 'vermiel-emolienteria',
    title: 'Promo de Miércoles: Tradicional + Muffin Banaberry a S/ 10',
    description: 'Llévate emoliente tradicional más muffin banaberry por solo S/ 10.00. Válido los miércoles (fotos referenciales).',
    code: 'VERMIELMIERCOLES10',
    expiryDate: '2026-12-31',
  },
  {
    id: '28', // Ajusta al siguiente ID correlativo de tu lista
    businessId: '27', // ID de Shopping Tanta Pizzería
    title: 'Pizza Familiar Gratis al Reservar Hotel',
    description: '¡Llévate una pizza familiar completamente GRATIS en Shopping Tanta Pizzería presentando tu reserva confirmada dentro de HuarazExplorer (ej. Hotel Los Inkas)! Válido para consumo en local o recojo.',
    code: 'TANTAFAMILIAR',
    expiryDate: '2027-01-31',
  },
  {
    id: '27',
    businessId: '27',
    title: '2x1 en Pizzas Artesanales',
    description: '¡Escanea en mesa y aprovecha nuestro 2x1 en pizzas artesanales recién horneadas! Ideal para compartir.',
    code: 'TANTAPIZZA2X1',
    expiryDate: '2027-01-31',
  },
  {
    id: '23', // Ajusta al siguiente ID correlativo de tu lista
    businessId: '22', // ID de Hotel Los Inkas en premium_businesses.ts
    title: 'Habitación con Jacuzzi por 4 horas a S/ 100',
    description: 'Oferta especial de mañana: 4 horas de relajación en habitación con jacuzzi con hidromasaje, habitación amplia y moderna, WiFi, TV Smart y agua caliente a solo S/ 100.00. Válido solo de lunes a viernes de 8 am a 1 pm (Jr. Federico Sal y Rosas 305).',
    code: 'INKAS100',
    expiryDate: '2026-12-31',
  },
  {
    id: '22', // Ajusta al siguiente ID correlativo de tu lista
    businessId: '22', // ID de Hotel Los Inkas en premium_businesses.ts
    title: 'Habitación Matrimonial por 4 horas a S/ 80',
    description: 'Tu momento de relax: Habitación matrimonial equipada con cama matrimonial, WiFi, TV Smart y agua caliente por 4 horas a solo S/ 80.00 soles (Jr. Federico Sal y Rosas 305).',
    code: 'INKAS80',
    expiryDate: '2026-12-31',
  },
  {
    id: 'C3',
    businessId: '8', // ID de Norabuena pollos y parrillas
    title: 'Combo 1/2 Pollo + Papas + Ensalada + 2 Inka Kolas',
    description: '1/2 pollo a la brasa + Papas fritas medianas + Ensalada clásica mediana + 2 gaseosas Inka Kola de 500 ml por solo S/ 39.00 soles.',
    code: 'NORABUENA39',
    expiryDate: '2026-10-31',
  },
  {
    id: 'C4',
    businessId: '8', // ID de Norabuena pollos y parrillas
    title: 'Combo Individual: 1/4 Pollo + Helado + Gaseosa',
    description: '1/4 de pollo a la brasa + Papas fritas personales + Ensalada clásica + Gaseosa de 500 ml + Una copa de helado por solo S/ 30.00 soles.',
    code: 'NORABUENA30',
    expiryDate: '2026-10-31',
  },
  {
    id: 'C5',
    businessId: '8', // ID de Norabuena pollos y parrillas
    title: 'Combo Familiar Top: 1 Pollo y 1/4 + Papas + Ensalada + Inka 1.5L',
    description: '1 pollo a la brasa + 1/4 de pollo a la brasa + Papas fritas familiares + Ensalada clásica familiar + Gaseosa Inka Kola de 1.5L por solo S/ 87.00 soles.',
    code: 'NORABUENA87',
    expiryDate: '2026-10-31',
  },
  {
    id: 'C2',
    businessId: '47-ronnin-sushi-bar', // Asegúrate de poner el ID correcto de 47 Ronnin aquí
    title: 'Miércoles de Promo: 2 Makis + 6 Pzas Gratis',
    description: '¡Miércoles de Ronnin! Sabor que impacta y calidad que se siente[cite: 7]. Pide 2 tablas de makis y llévate 6 piezas totalmente GRATIS[cite: 7]. Válido solo los miércoles presentando este cupón digital.',
    code: 'RONNINMIERCOLES',
    expiryDate: '2026-10-31', 
  },
  {
    id: '21',
    businessId: '47-ronnin-sushi-bar', // Asegúrate de poner el ID correcto de 47 Ronnin aquí
    title: 'Martes de Makis por S/ 25.00',
    description: '¡Todos los martes son de 47 Ronnin Sushi Bar! Disfruta de nuestra selección especial de makis por solo 25 soles[cite: 8]. Válido únicamente los días martes presentando este cupón digital.',
    code: 'RONNINMARTES',
    expiryDate: '2026-10-31',
  },
  {
    id: 'Tamya Pizzeria',
    businessId: '30', // Asegúrate de poner el ID correcto de Tamya aquí
    title: 'Combo Familiar Tamya por S/ 72',
    description: '¡Ideal para compartir entre 3 a 4 personas! Llévate 2 pizzas deliciosas + 1 jarra de chicha de litro + pan al ajo por solo 72 soles[cite: 9]. Pídelo hoy por delivery al 942 558 498 o visítanos en nuestros locales (Jr. Amadeo Figueroa 1274 / Av. Luzuriaga 840)[cite: 9].',
    code: 'TAMYAFAMILIA',
    expiryDate: '2026-10-31', 
  },
  {
    id: 'Tamya Pizzeria',
    businessId: '30', // Asegúrate de poner el ID correcto de Tamya aquí
    title: 'Combo Bicentenario por S/ 69',
    description: '¡Celebra a lo grande con este súper combo! Disfruta de 1 Pizza + Tequeños + Alitas + Gaseosa de 1L por solo 69 soles[cite: 10]. Disponible en Tamya (Cocina Italiana) y el Panino (Sandwiches & Más)[cite: 10]. Pídelo por delivery al 942 558 498[cite: 10].',
    code: 'TAMYABICENTENARIO',
    expiryDate: '2026-10-31',
  },
  {
    id: 'Tamya Pizzeria',
    businessId: '30', // Usa el mismo ID que pusiste en los combos anteriores de Tamya
    title: 'Combo Especial por S/ 79.90',
    description: '¡Ideal para compartir entre 3 a 4 personas! Disfruta de 1 Pizza (Americana, Hawaiana o Pepperoni) + Lasagna Artesanal + 1 Jarra de Chicha de 1 Litro por solo 79.90 soles[cite: 11]. Disponible en Tamya Pizzería y Parrilla[cite: 11].',
    code: 'TAMYAESPECIAL',
    expiryDate: '2026-10-31', 
  },
  {
    id: 'Tamya Pizzeria',
    businessId: '30', // Usa el mismo ID de Tamya / Il Panino
    title: 'Combo Noche Italiana desde S/ 59.90',
    description: 'La combinación perfecta para una noche especial: Lomo fino a la parrilla + Pasta a elección + 1 copa de Aperol Spritz[cite: 14]. Precio para 1 persona: S/ 59.90 | Para 2 personas: S/ 109.90[cite: 14]. Disponible en Tamya (Jr. Amadeo Figueroa 1274) e Il Panino (Av. Luzuriaga 840)[cite: 14].',
    code: 'TAMYANOCHE',
    expiryDate: '2026-10-31',
  },
  {
    id: 'malibu-alitas-calientito',
    businessId: '26', 
    title: 'Alitas + Calientito por S/ 30',
    description: '¡Todos los Jueves y Viernes en Malibu a 3050 MSNM! Disfruta de una porción de alitas (BBQ, Búfalo o Acevichada) más un calientito de cualquier presentación por solo 30 soles. La comida está a cargo de Mi Chef Monchi. Válido de 4 PM a 10 PM presentando este cupón digital[cite: 6].',
    code: 'MALIBU30',
    expiryDate: '2026-10-31', // Ajusta la fecha según la vigencia que desees darle
  },
  {
      id: 'malibu-pan-ajo-bebida',
      businessId: '26',
      title: 'Pan al ajo por S/ 5 con tu bebida',
      description: '¡Acompaña tu momento en Malibu a 3050 MSNM! Por la compra de cualquier bebida de la casa, añade solo 5 soles y llévate un delicioso pan al ajo crujiente. Válido presentando este cupón digital.',
      code: 'MALIBUPAN5',
      expiryDate: '2026-10-31',
    },
  {
  id: 'c25-2',
  businessId: '25', // Pizzería Mi Chef Monchi
  title: '30% de Descuento en Shawarmas',
  description: '¡Disfruta del mejor sabor! Por ser usuario de Huaraz Explorer, obtén un 30% de descuento en tu pedido de shawarma en Pizzería Mi Chef Monchi. Válido presentando este cupón digital en el local.',
  code: 'MONCHISHAWARMA30',
  expiryDate: '2026-08-31', // Manteniendo la misma fecha base del cupón anterior
  },
  {
    id: 'inka-frut-calientito',
    businessId: '28', // Asegúrate de que coincida con el ID o slug que le pusiste en Supabase
    title: '2 x S/ 30 en Calientitos',
    description: '¡Entra en calor y siente la energía de la montaña! Disfruta de nuestra clásica bebida tradicional perfecta para el clima de Huaraz. Llévate 2 calientitos por solo S/ 38. Válido presentando este cupón.',
    code: 'INKACALIENTITO38',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'inka-frut-entrada',
    businessId: '28',
    title: 'Cortesía: Entrada de Chocho con Cushuro',
    description: 'Vive la auténtica experiencia NovoAndina. Visítanos entre las 12:00 p.m. y las 6:00 p.m., presenta este cupón digital y recibe de cortesía nuestra tradicional entrada de chocho (tarwi) con cushuro por tu consumo.',
    code: 'INKACHOCHO12A6',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'chilli-heaven',
    businessId: 'chilli-heaven', // ⚠️ IMPORTANTE: Reemplaza esto con el ID real de Chilli Heaven
    title: 'Combo Especial: Burrito + Bebida 1/2 Litro',
    description: '¡Calma tu hambre con el mejor sabor! Elige tu burrito favorito (Vegetarian with Tofu, Chicken o Beef) acompañado de un refrescante vaso de 1/2 litro (limonada o maracuyá) por solo S/ 28. Válido presentando este cupón digital.',
    code: 'CHILLIBURRITO28',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'chilli-heaven',
    businessId: 'chilli-heaven', // ⚠️ IMPORTANTE: Reemplaza esto con el ID real de Chilli Heaven
    title: '15% de Descuento en Thai & Indian Curries',
    description: 'Viaja por los sabores de Asia sin salir de Huaraz. Obtén un 15% de descuento exclusivo en nuestra selección de auténticos Thai Curries e Indian Curries. ¡Una explosión de especias que no te puedes perder!',
    code: 'CURRY15OFF',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'c25-1',
    businessId: '25', // Pizzería Mi Chef Monchi
    title: 'Cortesía VIP: Elige tu acompañamiento ideal',
    description: '¡Mejora tu experiencia en Pizzería Mi Chef Monchi! Por ser usuario de Huaraz Explorer, recibe una cortesía especial a tu elección con tu consumo: un delicioso postre crepé de frutas, una porción de pan al ajo artesanal o una bebida refrescante. Válido presentando este cupón digital.',
    code: 'MONCHIVIP',
    expiryDate: '2026-08-31', // Puedes ajustar esta fecha de vencimiento según coordines con Monchi
  },
  {
    id: 'c4',
    businessId: 'el-tio-enrique',
    title: 'Combo Suizo-Alemán: Salchicha Especial + Cerveza (500ml) a S/ 35',
    description: '¡El verdadero sabor europeo te espera en El Tío Enrique! Elige uno de nuestros 4 deliciosos hot dogs especiales: Finas Hierbas, Ternera (Bratwurst), Suiza (Cervelat) o Artesanal (Hauswurst), y acompáñalo con medio litro de auténtica cerveza alemana. Todo por solo S/ 35. Válido presentando este cupón digital.',
    code: 'TIOENRIQUE35',
    expiryDate: '2026-08-31', // Puedes ajustar esta fecha según lo que coordines con el negocio
  },
  {
    id: 'c-malibu-2',
    businessId: '26', 
    title: 'Happy Hour: Calientitos Frutados 2x20',
    description: '¡La opción perfecta para abrigarte en las tardes huaracinas! Disfruta de 2 deliciosos calientitos frutados por solo S/ 20.00. Promoción válida todos los días en el horario de 4:00 p. m. a 8:00 p. m. durante todo agosto.',
    code: 'MALIBUCALIENTITO',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'c-malibu-3',
    businessId: '26', 
    title: 'Martes y Miércoles: Cerveza Artesanal 2x20',
    description: '¡Tus previos a mitad de semana se viven en Malibú! Todos los martes y miércoles llévate 2 Cervezas Artesanales Emperador por solo S/ 20.00. Presenta este cupón digital al momento de pedir.',
    code: 'MALIBUEMP2X20',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'c-malibu-1',
    businessId: '26', 
    title: 'Cerveza Artesanal Emperador a S/ 10.00',
    description: '¡Refréscate mientras disfrutas del mejor ambiente rockero de Huaraz! Presenta este cupón en Malibú Resto Bar y llévate una Cerveza Artesanal Emperador por solo S/ 10.00. Ideal para acompañar tus noches de buena música.',
    code: 'MALIBUROCK10',
    expiryDate: '2026-08-31', 
  },
  {
    id: 'c24-1',
    businessId: '24', // Hakuna Matata Restobar
    title: 'Promo Final Mundial: Pilsen 630ml a S/ 12',
    description: '¡Vive la Gran Final del Mundial 2026 (España vs Argentina) en pantalla gigante! Disfruta del partido desde la ceremonia de clausura con una cerveza Pilsen Callao (630ml) bien helada por solo S/ 12. Válido este domingo 19 de julio desde las 12:30 PM presentando este cupón digital.',
    code: 'HAKUNAPILSEN',
    expiryDate: '2026-07-19', 
  },
  {
    id: 'c24-2',
    businessId: '24', // Hakuna Matata Restobar
    title: 'Especial Final: Chanchito al Cilindro a S/ 30',
    description: '¡El mejor sabor para acompañar la Gran Final del Mundial 2026! Disfruta del España vs Argentina en pantalla gigante con un riquísimo chanchito al cilindro por solo S/ 30. Te esperamos este domingo 19 de julio desde las 12:30 PM. Válido presentando este cupón digital.',
    code: 'HAKUNACHANCHO',
    expiryDate: '2026-07-19', 
  },
  {
    id: 'c24-3',
    businessId: '24', // Hakuna Matata Restobar
    title: 'Una Noche Mágica: Tributo a Coldplay y Michael Bublé',
    description: '¡Disfruta de una noche inolvidable con la mejor música en vivo! Ven a disfrutar de un espectacular tributo a Coldplay por Marvin Kallet y a Michael Bublé por Nano Schwan. Además, disfruta de un set especial de salsa y juerga para bailar toda la noche. Válido este sábado 25 de julio desde las 8:00 PM presentando este cupón digital para un shot de cortesía.',
    code: 'HAKUNAMAGICA',
    expiryDate: '2026-07-25', 
  },
  {
    id: 'c24-4',
    businessId: '24', // Hakuna Matata Restobar
    title: 'Noche de Pachanga: ¡Celebra Fiestas Patrias!',
    description: '¡Ven a celebrar Fiestas Patrias como se debe! Este martes 28 de julio disfruta de una Noche de Pachanga inolvidable con la banda LUHUANA completa y bandas invitadas. Presenta este cupón digital al ingresar y recibe un shot pisquero de cortesía para brindar por el Perú.',
    code: 'HAKUNAPACHANGA',
    expiryDate: '2026-07-28', 
  },
  {
    id: 'c23',
    businessId: '23', // EITZA - Pasta-Grill
    title: 'Cortesía: Pan al ajo GRATIS',
    description: '¡Disfruta de la mejor experiencia gastronómica! Exclusivo para la comunidad de Huaraz Explorer: presenta este cupón digital al momento de tu visita y recibe una deliciosa porción de pan al ajo totalmente de cortesía.',
    code: 'EITZAEXPLORER',
    expiryDate: '2026-08-31', // Le puse fecha hasta fines de agosto, puedes ajustarla si deseas
  },
  {
    id: '18',
    businessId: '18', // Táramo
    title: 'Los Famosos 10 Soles: 3er plato de Alitas',
    description: '¡Julio se celebra así! Paga 2 platos de alitas y llévate el tercer plato por solo S/ 10. Válido presentando este cupón digital en Táramo Bar x Parrilla.',
    code: 'TARAMOALITASJULIO',
    expiryDate: '2026-07-31',
  },
  {
    id: '18',
    businessId: '18', // Táramo
    title: '¡Salud, Perú!: 3 Calientitos a S/ 28',
    description: '¡Brindemos con Pisco en estas Fiestas Patrias! Disfruta de 3 calientitos por solo S/ 28. Válido presentando este cupón digital en Táramo.',
    code: 'TARAMOCALIENTITOS',
    expiryDate: '2026-07-31',
  },
  {
    id: '18',
    businessId: '18', // Táramo
    title: 'La Tercera es la Vencida: Parrilla a S/ 15',
    description: '¡Viva el Perú! Paga 2 platos de parrilla y llévate el tercer plato por solo S/ 15. Válido presentando este cupón digital en Táramo.',
    code: 'TARAMOPARRILLA',
    expiryDate: '2026-07-31',
  },
  {
    id: 'c18',
    businessId: '18', // Táramo
    title: 'Sabe a Perú: Mixtura a S/ 35',
    description: '¡Orgullosos de ser peruanos! Disfruta de 2 anticuchos de corazón + mollejitas + rachi por solo S/ 35. Válido presentando este cupón digital en Táramo.',
    code: 'TARAMOSABEAPERU',
    expiryDate: '2026-07-31',
  },
  {
    id: 'c19',
    businessId: '20', // La ruta del taco
    title: '¡Plato de tacos GRATIS por 5 shots de tequila!',
    description: '¡Empieza la fiesta al mejor estilo mexicano! Por el consumo de 5 shots de tequila, te regalamos un delicioso plato de tacos. Válido presentando este cupón digital en nuestro local.',
    code: 'RUTATACOTEQUILA',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c18',
    businessId: '19', // Catamares
    title: '10% de Descuento por el Día del Padre',
    description: '¡Celebra a papá con los mejores sabores del mar! Obtén un 10% de descuento en todo tu consumo presentando este cupón digital. El mejor regalo para compartir en familia.',
    code: 'CATAMARESPAPA',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c2',
    businessId: 'nobel-ingenieros', // Colegio Nobel
    title: 'S/ 30 de Descuento en Matrícula o Pensión',
    description: 'Obtén S/ 30 de descuento directo en tu matrícula o en la pensión del mes. Presenta este cupón digital en nuestra secretaría para hacer válido tu beneficio exclusivo de Huaraz Explorer.',
    code: 'NOBEL30',
    expiryDate: '2026-04-30',
  },
  {
    id: 'c3',
    businessId: 'la-carpa-rosa', // La Carpa Rosa
    title: 'Promo Cócteles: 2 x S/ 25',
    description: '¡Refresca tu tarde o noche! Disfruta de nuestra promoción especial de 2 cócteles por solo 25 soles. Válido presentando este cupón digital al momento de hacer tu pedido en el local. ¡Salud!',
    code: 'CARPA2X25',
    expiryDate: '2026-04-30',
  },
  {
    id: 'c4',
    businessId: 'el-tio-enrique', // El Tío Enrique
    title: 'Promo Cerveza Antepasado: 2 x S/ 30',
    description: 'Disfruta de la cultura cervecera con nuestra promoción exclusiva: llévate 2 cervezas Antepasado por solo S/ 30. Válido presentando este cupón digital en El Tío Enrique Restopub.',
    code: 'ANTEPASADO2X30',
    expiryDate: '2026-04-30',
  },
 {
    id: 'c9',
    businessId: 'chifa-gran-muralla-2',
    title: '¡El 6to come GRATIS!',
    description: '¡Disfruta de la mejor comida oriental en grupo! Trae a 5 amigos y tu consumo es totalmente GRATIS. Válido mostrando este cupón digital en el local.',
    code: 'MURALLA6TO',
    expiryDate: '2026-06-30', 
  },
  {
    id: 'c9',
    businessId: 'chifa-gran-muralla-2',
    title: '¡Cumpleañero no paga!',
    description: 'Celebra tu día especial con nosotros. ¡El cumpleañero come GRATIS! Válido el mismo día de tu cumpleaños presentando DNI físico y mostrando este cupón.',
    code: 'MURALLACUMPLE',
    expiryDate: '2026-06-30', 
  },
  {
    id: 'c9',
    businessId: 'chifa-gran-muralla-2',
    title: 'Gaseosa de cortesía con tu Menú',
    description: 'De lunes a viernes, por la compra de cualquier menú, llévate una gaseosa pequeña totalmente de cortesía. Válido mostrando este cupón digital al momento de pedir.',
    code: 'MURALLAMENU',
    expiryDate: '2026-06-30', 
  },
  {
    id: 'c10',
    businessId: '47-ronnin-sushi-bar', // 47 RONNIN
    title: 'Promo Martes: Makis a S/ 25',
    description: '¡Todos los martes son de 47 RONNIN! Disfruta de una selección especial de nuestros mejores makis por solo S/ 25.00. Válido presentando este cupón digital en el local para consumo en salón.',
    code: 'RONNINMARTES25',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c11',
    businessId: '47-ronnin-sushi-bar', // 47 RONNIN
    title: 'Miércoles Nikkei: Maki de 6 piezas GRATIS',
    description: '¡Corta la semana con el mejor sushi! Por la compra de 2 makis (de 12 piezas cada uno), llévate totalmente GRATIS 1 maki adicional de 6 piezas. Válido presentando este cupón digital en el local.',
    code: 'RONNINMIERCOLES',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c13',
    businessId: 'qorianka-chocolateria',
    title: '¡10% de Descuento por el Día de la Madre!',
    description: 'Engríe a mamá en su día con los detalles más dulces. Obtén un 10% de descuento exclusivo en nuestras cajas de chocolates y productos seleccionados por el Día de la Madre. Válido presentando este cupón digital en nuestro local.',
    code: 'MAMAQORIANKA10',
    expiryDate: '2026-05-31', 
  },
  {
    id: 'c12',
    businessId: 'tortas-camucha',
    title: 'Cualquier Combo a S/ 10.00 (Mañana y Noche)',
    description: '¡Disfruta del toque casero de Camucha en cualquier momento del día! Elige cualquiera de nuestros 8 súper combos (Tamal, Empanada, Sándwich de pollo, Papa rellena, Salchicha huachana y más) que incluyen jugo, café o infusión y pan por solo S/ 10.00. Disponibles para empezar tu mañana con energía o para darte tu gustito por las noches. Válido presentando este cupón digital en el local.',
    code: 'CAMUCHA10',
    expiryDate: '2026-06-30', 
  },
  {
    id: 'c14',
    businessId: 'vermiel-emolienteria',
    title: 'Match Fresh: Choco Fruit de Fresa con Roll de Zapallo',
    description: 'Disfruta de nuestra combination preferida: un refrescante Choco Fruit de fresa acompañado de un delicioso roll de zapallo por solo S/ 21.00. (Válido en vaso alto).',
    code: 'VERMIEL21',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c15',
    businessId: 'vermiel-emolienteria',
    title: 'Match Tradición: Emoliente con Empanada Anticuchera',
    description: 'La combinación clásica de la casa: nuestro emoliente tradicional acompañado de una empanada anticuchera por solo S/ 16.50. (Válido en vaso alto).',
    code: 'VERMIEL165',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c16',
    businessId: 'vermiel-emolienteria',
    title: 'Duo Morning: Frutado con Croissant de Jamón y Queso',
    description: 'Ideal para empezar el día: elige un frutado de maracuyá o fresa con un crujiente croissant de jamón y queso por solo S/ 17.00.',
    code: 'VERMIEL17',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c17',
    businessId: 'vermiel-emolienteria',
    title: 'Duo Delizia: Frutado con Croissant de Pollo',
    description: 'Un dúo irresistible: elige un frutado de maracuyá o fresa acompañado de un croissant de pollo por solo S/ 15.00.',
    code: 'VERMIEL15',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c1',
    businessId: '1', // Cumbre - Mirador Rataquenua
    title: '10% de Descuento en toda la carta',
    description: 'Obtén un descuento especial del 10% en todos nuestros platos de la carta. Disfruta de la mejor vista de Huaraz con este beneficio exclusivo.',
    code: 'CUMBRE10',
    expiryDate: '2026-06-30', 
  },
  {
    id: 'c17',
    businessId: '17', 
    title: 'Temporada de Caldo de Gallina de Corral',
    description: 'Disfruta de nuestro delicioso Caldo de Gallina de Corral, servido con el sabor auténtico y tradicional. ¡Pruébalo a solo S/ 18!',
    code: 'FUSIONCALDO',
    expiryDate: '2026-06-30',
  },
  {
    id: 'c17',
    businessId: '17',
    title: 'Lunes de Cilindro: Chancho y Pollo',
    description: '¡Todos los lunes son de cilindro en Fusion Delicious! Ven y disfruta de nuestras carnes recién salidas del cilindro, desde S/ 17 soles.',
    code: 'FUSIONCILINDRO',
    expiryDate: '2026-06-30',
  }
];
