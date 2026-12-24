export interface Event {
  date: string; // Format YYYY-MM-DD
  title: string;
  description: string;
  type: 'religious' | 'cultural' | 'civic' | 'carnival' | 'sports' | 'entertainment';
  time?: string;
  location?: string;
}

export const events: Event[] = [
  // --- CARNAVAL HUARACINO 2026 ---
  {
    date: '2026-01-17',
    title: 'Lanzamiento del Carnaval Huaracino 2026',
    description: 'Presentación oficial del carnaval y de las bellas candidatas que aspiran a la corona de soberana del carnaval.',
    type: 'carnival',
    time: '10:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-01-30',
    title: 'Elección y Coronación de la Reina del Carnaval',
    description: 'Noche de gala, elegancia y simpatía donde se elegirá a la soberana del Carnaval Huaracino 2026.',
    type: 'carnival',
    time: '06:00 p. m.',
    location: 'Coliseo Cerrado de Huaraz'
  },
  {
    date: '2026-02-01',
    title: 'Gran Rompecalle del Carnaval Huaracino',
    description: 'Inicio explosivo de las celebraciones. Comparsas de todos los barrios recorren la ciudad con música y danzas.',
    type: 'carnival',
    time: '09:00 a. m.',
    location: 'Concentración: Plazuela de Belén'
  },
  {
    date: '2026-02-08',
    title: 'Misa de Cruces',
    description: 'Tradicional celebración religiosa de las cruces de los diversos barrios y comunidades de Huaraz.',
    type: 'religious',
    time: '11:00 a. m.',
    location: 'Templos y Parroquias de la ciudad'
  },
  {
    date: '2026-02-14',
    title: 'Entrada Triunfal del Rey Momo',
    description: 'El "Ño Carnavalón" hace su ingreso triunfal a Huaraz, marcando el inicio de la semana central de fiesta.',
    type: 'carnival',
    time: '02:00 p. m.',
    location: 'Principales calles y Plaza de Armas'
  },
  {
    date: '2026-02-15',
    title: 'Corso de Carros Alegóricos',
    description: 'Desfile de la creatividad huaracina. Carros decorados, reinas y delegaciones de instituciones y barrios.',
    type: 'carnival',
    time: '04:00 p. m.',
    location: 'Av. Luzuriaga (Frontis del Hotel Huascarán)'
  },
  {
    date: '2026-02-16',
    title: 'Lunes de Carnaval - Visita de Cruces',
    description: 'Día dedicado a la visita de las cruces en los barrios tradicionales. Música de banda y compartir comunitario.',
    type: 'religious',
    time: 'Todo el día',
    location: 'Barrios: Soledad, Belén, San Francisco, Huarupampa'
  },
  {
    date: '2026-02-17',
    title: 'Martes de Carnaval (Día Central)',
    description: 'Día de juego con agua, talco y serpentinas. Encuentro general de barrios y alegría total en las calles.',
    type: 'carnival',
    time: 'Todo el día',
    location: 'Toda la ciudad de Huaraz'
  },
  {
    date: '2026-02-17',
    title: 'Encuentro de Cruces y Velorio del Rey Momo',
    description: 'Tras el juego, las cruces se concentran y por la noche se inicia el velorio del Rey Momo con testamentos satíricos.',
    type: 'carnival',
    time: '06:00 p. m.',
    location: 'Plaza de Armas y Locales Barriales'
  },
  {
    date: '2026-02-18',
    title: 'Lectura de Testamento y Entierro del Rey Momo',
    description: 'Cierre del carnaval. Lectura del testamento jocoso del Rey Momo y su entierro simbólico en el río Quillcay.',
    type: 'carnival',
    time: '02:00 p. m.',
    location: 'Río Quillcay (Puente Comercio)'
  },

  // --- SEMANA SANTA ---
  {
    date: '2026-03-29',
    title: 'Domingo de Ramos',
    description: 'Inicio de la Semana Santa Huaracina con la bendición de palmas y procesión.',
    type: 'religious',
  },
  {
    date: '2026-04-03',
    title: 'Viernes Santo',
    description: 'Solemne procesión del Cristo Yacente y la Virgen Dolorosa.',
    type: 'religious',
  },

  // --- FESTIVIDAD SEÑOR DE LA SOLEDAD (MAYO 2026) ---
  {
    date: '2026-05-01',
    title: 'Inicio de Recorridos Procesionales',
    description: 'Primer día de recorridos procesionales en honor al Señor de la Soledad, Patrón de Huaraz.',
    type: 'religious',
    location: 'Santuario de la Soledad / Calles de Huaraz'
  },
  {
    date: '2026-05-02',
    title: 'Recorridos Procesionales',
    description: 'Continuación de los recorridos procesionales de la sagrada imagen por la ciudad.',
    type: 'religious',
    location: 'Calles de Huaraz'
  },
  {
    date: '2026-05-03',
    title: 'Día Central - Señor de la Soledad',
    description: 'Día principal de la festividad con solemne Misa central y la procesión principal.',
    type: 'religious',
    location: 'Santuario de la Soledad'
  },
  {
    date: '2026-05-08',
    title: 'Ingreso de Danzantes y Misa',
    description: 'Tradicional ingreso de las agrupaciones de danzantes rindiendo homenaje, seguido de la misa.',
    type: 'cultural',
    location: 'Santuario de la Soledad'
  },
  {
    date: '2026-05-09',
    title: 'Víspera de Octava',
    description: 'Celebración eucarística de víspera en honor al patrón de la ciudad.',
    type: 'religious',
    location: 'Santuario de la Soledad'
  },
  {
    date: '2026-05-10',
    title: 'Octava del Señor de la Soledad',
    description: 'Tradicional Misa de Octava y procesión de la imagen por las principales calles de Huaraz.',
    type: 'religious',
    location: 'Calles de Huaraz'
  },
  {
    date: '2026-05-11',
    title: 'Celebración Eucarística',
    description: 'Continuación de los actos litúrgicos de la festividad.',
    type: 'religious',
    location: 'Santuario de la Soledad'
  },
  {
    date: '2026-05-12',
    title: 'Colocación y Despedida',
    description: 'Misa y procesión final de despedida que marca el cierre de las festividades del Señor de la Soledad.',
    type: 'religious',
    location: 'Santuario de la Soledad'
  },

  // --- OTRAS FESTIVIDADES ---
  {
    date: '2026-07-25',
    title: 'Aniversario de Huaraz',
    description: 'Celebración por la creación política de la provincia con desfiles y serenata.',
    type: 'civic',
  },

  // --- EVENTOS DEPORTIVOS Y ENTRETENIMIENTO (JUNIO 2026) ---
  {
    date: '2026-06-13',
    title: 'VIBRANDES 2026 - Trail Running',
    description: 'Inicio oficial de la temporada de deportes de montaña en Huaraz. Únete a la competencia de trail running con recorridos de 6k, 12k y 21k.',
    type: 'sports',
    time: '06:00 a. m.',
    location: 'Centro de Convenciones El Bosque'
  },
  {
    date: '2026-06-13',
    title: 'Rock en Vivo: Banda Dosis',
    description: 'Cierre épico del sábado con la banda Dosis tocando en vivo. Disfruta del mejor rock local acompañado de las pizzas del Chef Monchi.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Mallibu Resto Bar'
  },
    // --- EVENTOS PARA HOY Y MAÑANA (JUNIO 2026) ---
  {
    date: '2026-06-20',
    title: 'Chela Fest - 2da Edición',
    description: 'Festival con más de 9 cervezas invitadas, 7 bandas en vivo incluyendo a Órbita, Alba, Los Renegados, Reina Bastarda, Revolt, Coky Kaya y Dosis. Incluye juegos, actividades y parrilla.',
    type: 'entertainment',
    time: 'Desde el mediodía',
    location: 'Táramo Grill & Bar'
  },
  {
    date: '2026-06-20',
    title: '3 Aniversario Vermiel',
    description: 'Celebración por el tercer aniversario con la presentación en vivo de Nicole Villanueva y Chesberry (banda completa).',
    type: 'entertainment',
    time: '09:00 p. m.',
    location: 'Jr. Julián de Morales #632, frente al parque del Periodista'
  },
  {
    date: '2026-06-21',
    title: 'Día del Padre en Catamares',
    description: '¡Celebra a papá con los mejores sabores del mar! Disfruta de una experiencia única con deliciosos platos marinos, el auténtico sabor chimbotano, promociones especiales y un ambiente espectacular para compartir en familia.',
    type: 'entertainment',
    time: '10:00 a. m. - 05:30 p. m.',
    location: 'Catamares - Mirador de Rataquenua, Huaraz'
  },
  {
    date: '2026-06-27',
    title: 'Degustación Gratuita de Café Filtrado',
    description: 'Descubre nuevos aromas y sabores en una experiencia única. Ven y disfruta de nuestra degustación gratuita de café de especialidad preparado en filtrado.',
    type: 'entertainment',
    time: '10:00 a. m. - 05:00 p. m.',
    location: 'Muruwa Café, Huaraz'
  },
  {
    date: '2026-06-27',
    title: 'Festival Un Viaje a los Andes',
    description: 'Gran festival por feriado largo con 2 escenarios en vivo. Presentación estelar de A.CHAL, Laguna Pai, Skillbea, Hit La Rosa, Cementerio Club, Cuarteto Intercontinental, Los Ficus y Turmanye. Invitado especial: DJ HJ. Entradas a la venta en Teleticket.',
    type: 'entertainment',
    time: '10:00 a. m.',
    location: 'Parque Perú- Huaraz'
  },
  // --- EVENTOS JULIO 2026 ---
  {
    date: '2026-07-02',
    title: 'Ponencia: Glaciares y Deportes',
    description: 'En el marco del Festival de los Glaciares y el Ultra Trail Cordillera Blanca. Ponencia a cargo de Pascal Egli: "Glaciares y deportes: entre riesgos y sostenibilidad". Un espacio para despertar, reflexionar y actuar sobre el impacto del deporte en nuestros glaciares. Ingreso libre.',
    type: 'cultural',
    time: '03:00 p. m. - 06:00 p. m.',
    location: 'CCA Sala Alpamayo - Huaraz'
  },
  {
    date: '2026-07-02',
    title: 'Inka Frut Presenta: Coky Kaya',
    description: '¡Mucho más que música! Celebra el Día Internacional del Reggae con la presentación en vivo de Coky Kaya. Una noche para disfrutar de las raíces, historia y buenas vibras de este género musical.',
    type: 'entertainment',
    time: '07:00 p. m.',
    location: 'Inka Frut (Parque Ginebra - Huaraz)'
  },
  // --- ANIVERSARIO DE HUARAZ (JULIO 2026) ---
  {
    date: '2026-07-09',
    title: 'Feria de la Mujer Emprendedora Ancashina',
    description: 'Espacio dedicado a promover los emprendimientos locales liderados por mujeres ancashinas. Disponible hasta el 10 de julio.',
    type: 'cultural',
    time: '12:00 m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-11',
    title: 'Juego de Patos Patrios',
    description: 'Tradicional actividad recreativa en el marco de las celebraciones por el aniversario de la provincia.',
    type: 'entertainment',
    time: '09:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-11',
    title: 'Concurso de Desfile Escolar',
    description: 'Participación de instituciones educativas de nivel inicial, primario y secundario. Continúa el 12 de julio.',
    type: 'civic',
    time: '08:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-14',
    title: 'Festival Artístico y Aniversario del Centro Cultural',
    description: 'Celebración artística doble por el 169° aniversario de creación política de la provincia y el XIV aniversario del Centro Cultural de Huaraz.',
    type: 'entertainment',
    time: '04:00 p. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-14',
    title: 'Campaña de Esterilización de Mascotas',
    description: 'Jornada de salud animal para perros y gatos. Continúa el 15 de julio.',
    type: 'civic',
    time: '09:00 a. m.',
    location: 'Clínica Veterinaria'
  },
  {
    date: '2026-07-18',
    title: 'Matrimonio Civil Comunitario',
    description: 'Ceremonia especial "Uniendo vidas, fortaleciendo hogares" para formalizar uniones en la comunidad.',
    type: 'civic',
    time: '10:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-19',
    title: 'Maratón 10k: Unidos todos somos Huaraz',
    description: 'Competencia deportiva que recorrerá las calles de la ciudad fomentando el deporte y la unidad.',
    type: 'sports',
    time: '09:00 a. m.',
    location: 'Puente Mullaca - Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-20',
    title: 'Pasacalle de Identidad Huaracina',
    description: 'Colorido recorrido organizado por la MPHZ para celebrar y mostrar las costumbres y danzas tradicionales.',
    type: 'cultural',
    time: '02:00 p. m.',
    location: 'Concentración: Central UNASAM / Llegada: Plazuela de Belén'
  },
  {
    date: '2026-07-21',
    title: 'Festival Gastronómico: Sabores del Ande',
    description: 'Exhibición y venta de los mejores platos típicos de la región. Disponible hasta el 22 de julio.',
    type: 'cultural',
    time: '09:00 a. m.',
    location: 'Parque de la Amistad Internacional'
  },
  {
    date: '2026-07-23',
    title: 'Festival de Talentos',
    description: 'Presentación artística de representantes de los diferentes centros poblados y distritos de la provincia.',
    type: 'entertainment',
    time: '04:00 p. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-24',
    title: 'Serenata a la Provincia de Huaraz',
    description: 'Gran celebración de víspera con espectáculo en el cielo y la presentación de bandas de músicos.',
    type: 'entertainment',
    time: '07:00 p. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-25',
    title: 'Día Central: Actos Protocolares y Desfile',
    description: 'Misa Te Deum (Sagrario San Sebastián), Izamiento del Pabellón Nacional, Sesión Solemne y el gran desfile cívico institucional por el 169° aniversario.',
    type: 'civic',
    time: '08:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-25',
    title: 'Festival por el Día del Rock Huaracino',
    description: 'Cierre del día central con lo mejor de la escena rockera local en vivo.',
    type: 'entertainment',
    time: '02:00 p. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-26',
    title: 'Feria Macroregional',
    description: 'Importante encuentro comercial y cultural que reúne a productores y artesanos. Se extenderá hasta el 04 de agosto.',
    type: 'cultural',
    time: '09:00 a. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  {
    date: '2026-07-26',
    title: 'Serenata Peruana',
    description: 'Noche de música tradicional para continuar celebrando el mes patrio y el aniversario local.',
    type: 'entertainment',
    time: '07:00 p. m.',
    location: 'Plaza de Armas de Huaraz'
  },
  // --- EVENTOS HAKUNA MATATA (JULIO 2026) ---
  {
    date: '2026-07-19',
    title: 'Gran Final Mundial 2026 en Pantalla Gigante',
    description: 'Vive la transmisión en vivo de la final del Mundial (España vs Argentina) desde la ceremonia de clausura. Disfruta del partido en pantalla gigante con chanchito al cilindro y promociones en cervezas.',
    type: 'sports',
    time: '12:30 p. m.',
    location: 'Hakuna Matata Restobar (Psje. Jesús Morales 977)'
  },
  {
    date: '2026-07-25',
    title: 'Una Noche Mágica: Tributo a Coldplay y Michael Bublé',
    description: 'Espectacular noche de música en vivo con tributos a Coldplay (Marvin Kallet) y Michael Bublé (Nano Schwan). Además, un set especial de salsa y juerga para bailar toda la noche.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Psje. Jesús Morales 977)'
  },
  {
    date: '2026-07-28',
    title: 'Noche de Pachanga: Fiestas Patrias',
    description: '¡Celebra las Fiestas Patrias como se debe! Gran Noche de Pachanga con la presentación estelar de la banda LUHUANA completa y otras bandas invitadas.',
    type: 'entertainment',
    time: '09:00 p. m.', 
    location: 'Hakuna Matata Restobar (Psje. Jesús Morales 977)'
  },
  // --- EVENTOS JULIO 2026 (CIERRE DE FIESTAS PATRIAS) ---
  {
    date: '2026-07-31',
    title: 'Festival de Parrillas: Malibú x Monchis',
    description: 'Gran cierre de Fiestas Patrias con los mejores cortes (picaña, lomo fino, bife ancho). El Chef Monchi te enseñará los secretos de la parrilla. Disfruta de promociones exclusivas (Parrilla + Cerveza a S/ 25), música con DJ Diego Wolf en vivo y cervezas artesanales Emperador.',
    type: 'entertainment',
    time: 'Desde el mediodía hasta la medianoche',
    location: 'Malibú (Pasaje Wamashraju 144, a espaldas del Parque Ginebra)'
  },
  // --- EVENTOS AGOSTO 2026 ---
  {
    date: '2026-08-22',
    title: 'Rock vs Salsa: Adolescentes de Venezuela',
    description: '¡Increíble duelo musical con más de 6 horas de show! Presentación estelar de los Adolescentes de Venezuela frente a la Banda "Projects", además de bandas invitadas. Preventa de entradas a S/ 50 hasta el 15 de agosto. Reservas al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Psje. Jesús Morales 977, Huaraz)'
  },
  {
    date: '2026-08-08',
    title: 'Noche del Rock de los 2000: Tributo a PXNDX',
    description: '¡Revive los himnos más emblemáticos de los 2000! Gran tributo a PXNDX a cargo del grupo Libélula, con la presentación de la banda invitada Loveless. Disfruta del mejor ambiente rockero de Huaraz con cervezas artesanales Emperador a solo S/ 10.00 y la deliciosa comida a cargo de Pizzería Mi Chef Monchi.',
    type: 'entertainment',
    time: 'Desde las 08:00 p. m.',
    location: 'Malibú Resto Bar (Pasaje Wamashraju 144, a espaldas del Parque Ginebra)'
  },
  {
    date: '2026-08-06',
    title: 'Fin de Semana de Activación con DJ Wolf',
    description: '¡Tu fin de semana empieza aquí! Todos los jueves, viernes y sábados disfruta de las mejores mezclas en vivo y un ambiente increíble a cargo de DJ Wolf. La mejor fiesta, tragos y música te esperan en Malibú.',
    type: 'entertainment',
    time: 'Noches (Jueves, Viernes y Sábados)',
    location: 'Malibú Resto Bar (Pasaje Wamashraju 144, a espaldas del Parque Ginebra)'
  },
  {
    date: '2026-08-15',
    title: 'Rock Tonight: Over-One Rock',
    description: '¡Noche de puro rock en Hakuna Matata! Disfruta de la mejor música en vivo a cargo de la banda Over-One. El ambiente perfecto para tu fin de semana y lo mejor de todo: ¡Entrada Libre!',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Psje. Jesús Morales 977, Huaraz)'
  },
  {
    date: '2026-09-12',
    title: 'Rock Power: Tributo a Lady Gaga, Avril Lavigne y Paramore',
    description: 'Noche de rock en Hakuna Matata Restobar con los imitadores de "Yo Soy" Alejandra Muñoz (Lady Gaga) y Mady Hema (Hayley Williams de Paramore), además del tributo a Avril Lavigne y bandas invitadas. Reservas al 967 477 268.',
    type: 'party', 
    time: 'Por la noche', 
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  //--- EVENTOS SEPTIEMBRE 2026 ---
  {
    date: 'Todos los Jueves y Viernes',
    title: 'Promo Malibu: Alitas + Calientitos con DJ en vivo',
    description: 'Por solo 30 soles llévate alitas (BBQ, Búfalo o Acevichada) más un calientito en cualquier presentación[cite: 14]. El mejor ambiente con DJ ElvisPC en cabina y la comida a cargo de Mi Chef Monchi[cite: 14].',
    type: 'entertainment',
    time: '04:00 p. m. - 10:00 p. m.',
    location: 'Malibu 3050 m.s.n.m. (Pasaje Wamashraju J 144, a espaldas del Parq. Ginebra, Huaraz)[cite: 14]'
  },
  //--- EVENTOS OCTUBRE 2026 ---
  {
    date: '2026-10-17',
    title: 'Tributo a Héroes del Silencio & Canciones Variadas',
    description: 'Noche de rock en Hakuna Matata Restobar con un tributo especial a Héroes del Silencio junto a Manuel Adriazen, y la presentación de la banda invitada "Luna Eterna"[cite: 8]. ¡Entrada GRATIS! Reservas solo por WhatsApp al 967 477 268[cite: 8].',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)[cite: 8]'
  },
  {
    date: '2026-10-17',
    title: 'Divas del Rock (Concierto en Vivo)',
    description: 'Noche de rock en vivo en 7 Cuervos con la presentación especial de Chesberry y banda completa rindiendo homenaje a las Divas del Rock. ¡Ingreso libre!',
    type: 'entertainment',
    time: '09:00 p. m.',
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    date: '2026-10-24',
    title: 'Alex Joffre & Johannes: Vivir para recordarla',
    description: 'Especial de Rock Peruano con tributo a Norecomendable y Daniel F, además de lo mejor de Libido, Amén, Río y Zen[cite: 8]. Contará con invitados especiales[cite: 8]. Informes al WhatsApp 927 700 852[cite: 8].',
    type: 'entertainment',
    time: '09:00 p. m.',
    location: 'Hakuna Matata Restobar (Jesús Morales 977, Huaraz)[cite: 8]'
  },
  {
    date: '2026-10-31',
    title: 'Rock Halloween: Tributo Oficial a Hombres G',
    description: 'Celebra Rock Halloween con el tributo oficial a Hombres G (Yo Soy) desde Lima, a cargo de Hendrix Music y su banda internacional[cite: 9]. Contará con la participación de la banda invitada "Los Amantes de Martha"[cite: 9]. Venta de tickets disponible[cite: 9].',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)[cite: 9]'
  },
  //--- SÁBADOS DE ROCK EN MALIBÚ A 3050 MSNM ---
  {
    id: 'malibu-rock-10-oct',
    date: '2026-10-10',
    title: 'Sábados de Rock: Tierra de Ángeles',
    description: '¡Los mejores sábados de rock volvieron a Malibú a 3050 MSNM[cite: 10]! Disfruta de una noche de excelente música en las alturas con la presentación en vivo de Tierra de Ángeles.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)[cite: 10]'
  },
  {
    id: 'malibu-rock-17-oct',
    date: '2026-10-17',
    title: 'Sábados de Rock: Mambo Five',
    description: '¡La buena música también se vive en las alturas! Sigue la temporada de rock en Malibú a 3050 MSNM[cite: 10] con el show imperdible de Mambo Five.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)[cite: 10]'
  },
  {
    id: 'malibu-rock-24-oct',
    date: '2026-10-24',
    title: 'Sábados de Rock: Enigma',
    description: 'Especial de rock en vivo con la gran banda Enigma. Vive la energía y el mejor ambiente de Huaraz en los Sábados de Rock de Malibú a 3050 MSNM[cite: 10].',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)[cite: 10]'
  },
  {
    date: '2026-10-24',
    title: 'Rave en las Alturas (Uniendo a los apasionados de la electrónica)',
    description: 'Noche de música electrónica en 7 Cuervos Huaraz. Una experiencia única en la casa del rave para vivir la música como nos gusta. Auspiciado por Alvana Entertainment. ¡El ingreso es limitado!',
    type: 'entertainment',
    time: '09:00 p. m.', // (Ajustar hora exacta si se especifica en la programación interna)
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    id: 'malibu-rock-31-oct',
    date: '2026-10-31',
    title: 'Sábados de Rock: Cierre de Mes / Especial',
    description: 'Cierra el mes de octubre con la mejor cartelera de rock en vivo de la ciudad. Disfruta de la música, el buen ambiente y la vista única de Malibú a 3050 MSNM[cite: 10].',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)[cite: 10]'
  },
  //--- SÁBADOS DE ROCK EN MALIBÚ A 3050 MSNM (NOVIEMBRE) ---
  {
    id: 'malibu-rock-07-nov',
    date: '2026-11-07',
    title: 'Sábados de Rock: Apu Rumi',
    description: '¡Los mejores sábados de rock continúan en Malibú a 3050 MSNM con las mejores bandas de la ciudad! Disfruta de la potente presentación en vivo de Apu Rumi.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)'
  },
  {
    id: 'hakuna-over-one-07-nov',
    date: '2026-11-07',
    title: 'Over-One Rock en Vivo: Clásicos del Rock y el Pop Alternativo',
    description: 'Noche de música en vivo a cargo de Iván en la voz y Martín en la guitarra, interpretando los mejores clásicos del rock y el pop alternativo.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'malibu-rock-14-nov',
    date: '2026-11-14',
    title: 'Sábados de Rock: Alba',
    description: '¡La temporada de rock sigue en alta montaña! Disfruta de una gran noche de música en vivo con la presentación de la banda Alba en Malibú a 3050 MSNM.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)'
  },
  {
    id: 'malibu-rock-21-nov',
    date: '2026-11-21',
    title: 'Sábados de Rock: Cero Kilómetros',
    description: '¡La energía del rock se siente a 3050 MSNM! No te pierdas el show en vivo de Cero Kilómetros en Malibú.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)'
  },
  {
    id: 'malibu-rock-28-nov',
    date: '2026-11-28',
    title: 'Sábados de Rock: Dosis',
    description: 'Cierra el mes con la mejor música en vivo. Disfruta de la presentación de la banda Dosis en los Sábados de Rock de Malibú a 3050 MSNM.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Malibú a 3050 MSNM (Huaraz)'
  },
  {
    id: 'hakuna-tributo-bon-jovi-14-nov',
    date: '2026-11-14',
    title: 'Tributo a Bon Jovi',
    description: 'Noche de rock con el tributo a Bon Jovi a cargo de la banda Contexto, acompañado de bandas invitadas. Reservas solo vía WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  //--- AGENDA RECURCURRENTE / SEMANAL: 7 CUERVOS ---
  {
    id: '7-cuervos-jueves-karaoke',
    date: '2026-11-05', // Fecha exacta en formato ISO (Jueves)
    dayOfWeek: 'Jueves', // Campo opcional de apoyo visual
    title: 'Jueves de Karaoke',
    description: 'Saca la voz que llevas dentro y ven a disfrutar de los jueves de karaoke en 7 Cuervos. ¡Ambiente asegurado!',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    id: '7-cuervos-viernes-pachanga',
    date: '2026-11-06', // Viernes
    dayOfWeek: 'Viernes',
    title: 'Viernes de Pachanga y Salsa',
    description: 'El fin de semana se enciende con los viernes de pachanga y la mejor salsa para gozar toda la noche en 7 Cuervos.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    id: '7-cuervos-sabados-rave',
    date: '2026-11-07', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Sábados de Rave y Más',
    description: 'La noche se enciende en las alturas. Vive la mejor energía electrónica y los mejores beats de la ciudad en los Sábados de Rave y más en 7 Cuervos.',
    type: 'entertainment',
    time: '09:00 p. m.',
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    id: '7-cuervos-domingos-pena',
    date: '2026-11-08', // Domingo
    dayOfWeek: 'Domingo',
    title: 'Domingos de Peña y Sabor Andino',
    description: 'Cierra la semana con una tarde de peña imperdible. Disfruta de nuestra gastronomía tradicional: pachamanca a la piedra, picante de cuy fiestero, pollo a la parrilla andino, brochetas de cerdo y trucha a la parrilla.',
    type: 'entertainment',
    time: '01:00 p. m.',
    location: '7 Cuervos (Jr. José Olaya N° 580, Huaraz - frente a la capilla principal)'
  },
  {
    id: 'hakuna-matata-tributo-airbag-2026-11-21',
    date: '2026-11-21', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Tributo a Airbag y Rock de los 80s y 90s',
    description: 'Disfruta de un show en vivo con tributo a Airbag y los clásicos del rock de los 80s y 90s a cargo de la banda Enigma en Hakuna Matata Restobar. Entradas gratis. Reservas solo por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'hakuna-matata-aliados-2026-11-28',
    date: '2026-11-28', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Aliados en Vivo',
    description: 'Vive una noche de música en vivo con Aliados en Hakuna Matata Restobar desde las 8:00 p. m. Preventa a S/ 25. Reservas solo por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'hakuna-matata-over-one-rock-2026-12-08',
    date: '2026-12-08', // Martes
    dayOfWeek: 'Martes',
    title: 'Over-One Rock en Vivo',
    description: 'Noche de clásicos del rock y pop alternativo en vivo con Over-One Rock (Iván en voz y Martín en guitarra) en Hakuna Matata Restobar desde las 8:00 p. m. Habrá sorpresas y regalos. Reservas por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'hakuna-matata-tributo-pedro-suarez-vertiz-2026-12-12',
    date: '2026-12-12', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Tributo a Pedro Suárez-Vértiz en Vivo',
    description: 'Noche de tributo a Pedro Suárez-Vértiz con el imitador oficial de Yo Soy desde Lima, Giorgio Villanova, junto a bandas invitadas en Hakuna Matata Restobar desde las 8:00 p. m. Reservas solo por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'hakuna-matata-alex-turner-vs-lenny-kravitz-2026-12-19',
    date: '2026-12-19', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Alex Turner vs. Lenny Kravitz en Vivo',
    description: 'Noche especial con artistas invitados desde Lima (formato Yo Soy), incluyendo XTK y Britney Rose, en Hakuna Matata Restobar desde las 8:00 p. m. Reservas solo por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
  {
    id: 'inka-frut-ayelen-esmeralda-2026-12-20',
    date: '2026-12-20', // Domingo
    dayOfWeek: 'Domingo',
    title: 'Música en vivo con Ayelén Esmeralda',
    description: 'Noche de música en vivo con Ayelén Esmeralda en Inka Frut Huaraz (Samay) desde las 8:00 p. m.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Inka Frut Huaraz (Parque Ginebra, Huaraz)'
  },
  {
    id: 'hakuna-matata-rock-fest-2026-12-26',
    date: '2026-12-26', // Sábado
    dayOfWeek: 'Sábado',
    title: 'Rock Fest en Vivo - Invitada Especial: Britney Rose',
    description: '¡Rock, actitud y energía sin límites! Noche de Rock Fest en Hakuna Matata Restobar con la invitada especial Britney Rose desde las 8:00 p. m. Entrada libre para todos. Reservas solo por WhatsApp al 967 477 268.',
    type: 'entertainment',
    time: '08:00 p. m.',
    location: 'Hakuna Matata Restobar (Pasaje Jesús Morales 977, Huaraz)'
  },
];
