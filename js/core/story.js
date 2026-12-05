/* ¡Se me fue el camión! — historia y textos narrativos.
   Todo el texto vive aquí para poder revisarlo, traducirlo o ampliarlo sin tocar la lógica. */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};

  const INTRO = [
    {
      tag: 'VIERNES · 6:52 P. M.',
      title: 'LA POSADA SE ALARGÓ',
      text: 'La posada de la escuela terminó tarde. Sofía subió a la azotea por su mochila y, desde arriba, vio la parada vacía. Luna y Morita la esperaban junto a la puerta.'
    },
    {
      tag: 'RUTA 6 · ÚLTIMA SALIDA',
      title: '¡SE ME FUE EL CAMIÓN!',
      text: 'El último camión de la Ruta 6 ya dobló la esquina. Sofía seguirá sus avisos por trece paradas —incluida la terminal de las Arcadas— hasta alcanzarlo en la Plaza de las Jacarandas.'
    },
    {
      tag: 'EL PLAN',
      title: 'BAJAR POR DONDE SEA',
      text: 'La Ruta 6 cruza colonias, portales, túneles y plazas antes de tomar la Calzada. Sofía seguirá el claxon, los avisos del chofer y los atajos de cada barrio para llegar a su última parada antes de medianoche.'
    },
    {
      tag: 'POR EL CAMINO',
      title: 'LO QUE SE LE CAYÓ',
      text: 'En la carrera se le salieron seis cosas de la mochila. Puede recuperarlas en las zonas escondidas... si se atreve a desviarse.'
    }
  ];

  /* Un capítulo por tramo. `line` aparece al entrar; `driver` es lo que se oye del camión a lo lejos. */
  const CHAPTERS = [
    { title: 'AZOTEAS Y AULAS', line: 'Sofía, Luna y Morita buscan el camino hacia el patio. Cruza la barda con el columpio y baja por los balcones.', driver: 'A lo lejos: ¡Ruta 6, ya nos vamos!' },
    { title: 'EL CENTRO DE GUADALAJARA', line: 'El dueño del perro vio la Ruta 6 doblar hacia las colonias. Vence su reto y sigue la calle que señaló.', driver: 'El claxon se aleja por la colonia. ¡Síguelo!' },
    { title: 'EL PATIO ESCOLAR', line: 'Cruza los patios y las canchas. El niño de las piedras anda cerca; usa las gatitas para abrirte camino.', driver: 'El camión se detuvo en el semáforo. ¡Más rápido!' },
    { title: 'CALLES BAJAS DE JALISCO', line: 'El apagón borró los letreros. En la alcantarilla están los audífonos y la USB 4, con el aviso grabado del chofer.', driver: 'Por radio: «¡Azoteas, luego Centro Histórico!»' },
    { title: 'AZOTEAS DE LA COLONIA', line: 'El suéter con la USB 5 guarda un croquis del desvío. Cruza los techos y baja hacia el Centro Histórico.', driver: 'El claxon apunta al Centro Histórico.' },
    { title: 'CONSERJERÍA Y SALIDA', line: 'Empieza a llover. Baja hasta el portón y esquiva los ataques del Maestro Enojón para alcanzar el camión.', driver: '¡Ruta 6! Última llamada.' },
    { title: 'CENTRO HISTÓRICO', line: 'Los vigías de Los Zopilotes avisan cada movimiento del camión. Derrótalos para cruzar sin que la banda cierre el siguiente atajo.', driver: 'El chofer se mete por los Portales.' },
    { title: 'LOS PORTALES', line: 'La Ruta 6 bordea la plaza por los arcos. Corre por el paso cubierto antes de que el camión salga al otro lado.', driver: 'El motor gira hacia Zapopan.' },
    { title: 'ZAPOPAN · PLAZA DE LAS AMÉRICAS', line: 'El Perro Bravo bloquea la calle de salida. Si despejas el paso, alcanzas la terminal de las Arcadas.', driver: '¡Arcadas! El chofer ya va a cambiar de ruta.' },
    { title: 'LAS ARCADAS DE CANTERA', line: 'Los Zopilotes montaron un retén en la terminal. Despeja las arcadas: el camión escapó hacia la Línea 3.', driver: '«¡Sigo por el corredor del tren ligero!»' },
    { title: 'LÍNEA 3 · ESTACIÓN SUBTERRÁNEA', line: 'Usa el túnel de la Línea 3 como atajo bajo la avenida. Llega antes del último tren para salir al paso del camión en el Mercado.', driver: 'Próxima parada: Mercado Tapatío.' },
    // V59.0.7: el Mercado es una parada de lectura de ruta, no el destino final del camión.
    { title: 'MERCADO TAPATÍO', line: 'El tablero de ruta del mercado se quedó sin energía. Junta cristales para encenderlo y leer por dónde seguirá el camión.', driver: 'La señal vuelve: ¡Parque Metropolitano!' },
    { title: 'PARQUE METROPOLITANO', line: 'Los perros de Los Zopilotes intentan sacarte del camino. Despeja el sendero y sigue la Ruta 6 hacia Tlaquepaque.', driver: 'El chofer se detendrá un momento bajo las sombrillas.' },
    { title: 'TLAQUEPAQUE', line: 'La lluvia cae sobre los callejones. El chofer paró por un café de olla, pero la Ruta 6 saldrá hacia el Andén.', driver: '¡Andén del tren ligero; después, la Plaza!' },
    { title: 'ANDÉN DEL TREN LIGERO', line: 'La Paloma del Andén bloquea el paso elevado que conecta con la última parada. Véncela y toma el atajo a la Plaza.', driver: '¡La Ruta 6 espera en las Jacarandas!' },
    { title: 'PLAZA DE LAS JACARANDAS', line: 'El Guardián es el último obstáculo entre Sofía y la Ruta 6. Derrótalo para subir; el retén de la Calzada será el siguiente problema.', driver: '¡Corre, la puerta ya está abierta!' },
    // V53 · Misiones nuevas (16 submarino, 17 espacial).
    { title: 'LA ISLA', line: 'La ruta hacia el fondo marino empieza arriba, en la isla. Baja por sus cascadas y escaleras hasta la roca grande y salta al mar.', driver: 'Burbujas y un claxon lejano bajo el agua…' },
    { title: 'LUNA HUECA', line: 'Ni el espacio la detiene: baja de la estación por las cavernas de cristal. Al fondo, el Emperador Marciano custodia el módulo de regreso.', driver: 'La estación avisa: el módulo de regreso espera en la base.' },
    { title: 'CASCADAS DEL CIELO · INICIO', line: 'La primera repisa marca el comienzo del descenso. Usa los apoyos de roca que ya forman parte del paisaje.', driver: 'El rugido del agua cubre los sonidos de la ciudad.' },
    { title: 'CASCADAS DEL CIELO · TRAMO MEDIO', line: 'La ruta baja entre cascadas y plataformas de piedra. La bandera señala el siguiente punto seguro.', driver: 'La corriente cae entre los acantilados.' },
    { title: 'CASCADAS DEL CIELO · LLEGADA', line: 'Sigue las repisas visibles hasta la plataforma circular de llegada.', driver: 'El agua se abre alrededor de la plataforma final.' },
    {title:'LA CIUDAD HUNDIDA',line:'Bucea junto a la casa-piña, cruza las brechas de los puentes de coral y baja hacia las cúpulas.',driver:'Las corrientes empujan entre las ruinas.'},
    {title:'EL ABISMO',line:'Baja junto a la estatua de Poseidón y los barcos hundidos hasta su santuario: él guarda la escotilla de rescate.',driver:'Un tridente brilla en la oscuridad.'}
  ];

  /* Objetos perdidos: uno por tramo, en su zona inferior. */
  const ITEMS = [
    // V58 · ARCHIVO 01: cada objeto esconde una de las seis memorias USB encriptadas que necesita Estoker.
    { id: 'credencial', name: 'CREDENCIAL ESCOLAR', text: 'Sin ella no la dejan entrar el lunes. En la funda: LLAVE USB 1 DE 6.' },
    { id: 'tarjeta', name: 'TARJETA DEL CAMIÓN', text: 'Con saldo para toda la semana. Pegada atrás: LLAVE USB 2 DE 6.' },
    { id: 'cuaderno', name: 'CUADERNO DE DIBUJO', text: 'Los bocetos del mural de la posada… y en el lomo, la LLAVE USB 3 DE 6.' },
    { id: 'audifonos', name: 'AUDÍFONOS', text: 'Todavía suena la playlist. En el estuche: LLAVE USB 4 DE 6.' },
    { id: 'sueter', name: 'SUÉTER DE LA POSADA', text: 'Con renos bordados por su abuela. Cosida al forro: LLAVE USB 5 DE 6.' },
    { id: 'llavero', name: 'LLAVERO DE LA CASA', text: 'Las llaves de casa y, colgando, la LLAVE USB 6 DE 6.' }
  ];

  /* Letreros del mundo. Los del tramo 1 enseñan los controles sin detener la partida. */
  const SIGNS = {
    tutorial: [
      { at: 'start', text: 'MANTÉN SALTAR PARA SALTAR MÁS ALTO; SUÉLTALO PARA UN SALTITO.' },
      { at: 'stairs', text: 'BAJAR ATRAVIESA PELDAÑOS Y TARIMAS. LAS CORNISAS DE PIEDRA NO.' },
      { at: 'mid', text: 'DASH (✦) ROMPE CAJAS Y DERROTA RATAS. TAMBIÉN EN EL AIRE, UNA VEZ POR SALTO.' },
      { at: 'low', text: 'CAER DE MUY ALTO DUELE. SIGUE EL ANILLO VERDE: MARCA DÓNDE VAS A CAER.' },
      { at: 'side', text: 'LAS TRAMPILLAS (↓) LLEVAN A ZONAS ESCONDIDAS. PULSA BAJAR ENCIMA.' }
    ],
    story: [
      'AVISO: EL PORTÓN SE CIERRA A LAS 7:00.',
      'RUTA 6 → ARCADAS DE CANTERA. ÚLTIMA SALIDA 7:15.',
      'SE BUSCA PERRO BLANCO. NO MUERDE (CASI).',
      'PELIGRO: CABLES CON CORRIENTE. ESPERA A QUE SE APAGUEN.',
      'TEJAS FLOJAS: NO TE QUEDES PARADA ENCIMA. SALTA ANTES DE QUE SE CAIGAN.',
      'ESCUELA CLAUSURADA. PROHIBIDO EL PASO (¿Y POR LOS TECHOS?).',
      'CENTRO HISTÓRICO: LOS PORTALES GUARDAN EL ATAJO.',
      'GUADALAJARA, JALISCO: EL KIOSCO MARCA LA MITAD DEL CAMINO.',
      'ZAPOPAN: LA BASÍLICA MARCA EL CAMINO A CASA.',
      'TERMINAL ARCADAS: ¡AQUÍ ESPERA LA RUTA 6!',
      'BANDAS EN MOVIMIENTO: CORRE A FAVOR O SALTA A TIEMPO.',
      'MERCADO: ¡CUIDADO CON LOS PUESTOS Y LOS CARRITOS!',
      'PARQUE: SIGUE EL SENDERO HASTA LA SALIDA.',
      'TLAQUEPAQUE: LAS SOMBRILLAS AGUANTAN (CASI) TODO. ¡REBOTA!',
      'ANDÉN: CRUZA LOS NIVELES PARA ALCANZAR LA SALIDA.',
      'PLAZA FINAL: VENCE AL GUARDIÁN Y SIGUE AL CAMIÓN.',
      'FONDO MARINO: USA ↓ PARA BUCEAR. LAS PIRAÑAS ATACAN SOLO EN AGUA Y AVISAN ANTES.',
      'ESTACIÓN ORBITAL: LOS DRONES MARCAN SU DISPARO; ESQUIVA O ROMPE EL PLASMA CON DASH.',
      'CASCADAS DEL CIELO', 'CASCADAS DEL CIELO', 'CASCADAS DEL CIELO',
      'CIUDAD HUNDIDA: BUCEA POR LAS BRECHAS DE LOS PUENTES.', 'EL ABISMO: ESQUIVA EL TRIDENTE Y CONTRAATACA.'
    ],
    // V58 · Letreros de la parada intermedia (inicio de la mitad nueva de cada nivel).
    mid: [
      'PARADA INTERMEDIA. SI TE CAES, VUELVES AQUÍ. ¡SIGUE BAJANDO!',
      'TIROLESAS: SALTA BAJO EL CABLE O SAL POR LA ORILLA Y TE CUELGAS SOLA.',
      'LOS VEHÍCULOS VAN Y VIENEN: SÚBETE O SALTA EL HUECO CON CARRERA.',
      'BOTÓN GATAS (C): LUNA ATACA AL ENEMIGO MÁS CERCANO; SIN ENEMIGOS, MORITA TRAE CRISTALES.',
      'LAS FILAS LARGAS SON PARA CORRER: PATEA, PISA Y USA DASH CONTRA LOS ENEMIGOS.',
      'SOMBRILLAS Y PECES TRAMPOLÍN: CAE SOBRE ELLOS Y SALES DISPARADA.'
    ]
  };

  const MESSAGES = {
    keyGot: 'LLAVE DEL CONSERJE: ABRE UNA REJA DE ESTE TRAMO',
    gateLocked: 'REJA CERRADA · LA LLAVE ESTÁ EN LA ZONA ESCONDIDA',
    gateOpen: '¡REJA ABIERTA!',
    checkpoint: 'PARADA ALCANZADA · AQUÍ REAPARECES',
    roomEnter: { sotano: 'SÓTANO DE LA ESCUELA', alcantarilla: 'ALCANTARILLA DEL CENTRO' },
    roomExit: 'SALIDA AL CALLEJÓN',
    secretHint: '¿UN BRILLO EN LA ROCA? PÁRATE AHÍ Y PULSA BAJAR',   // V58.7: junto a la grieta de una zona secreta
    dropDenied: 'LA PIEDRA NO SE ATRAVIESA · BUSCA UN BORDE O UN PELDAÑO',
    hardLanding: '¡CAÍDA DURA!',
    fallHurt: '¡AUCH! CAÍDA DEMASIADO ALTA',
    shieldBroken: '¡ESCUDO ROTO!',
    busWaiting: '¡AHÍ ESTÁ EL CAMIÓN! ¡CORRE A LA PUERTA!',
    bossDefeated: '¡JEFE DERROTADO!',
    // V58
    midCheckpoint: 'PARADA INTERMEDIA · AQUÍ REAPARECES',
    zipHint: '¡TIROLESA! BAJA SOLA · SALTAR SUELTA CON IMPULSO · BAJAR TE DEJA CAER',
    catsAttack: '¡LUNA AL ATAQUE!',
    catsFetch: 'MORITA TRAE {n} CRISTALES',
    catsNothing: 'MORITA NO ENCUENTRA NADA CERCA',
    catsTired: 'LAS GATITAS RECUPERAN EL ALIENTO…'
  };

  /* V58.8.30 · Cierre de cada misión sin objetos de mochila: enlaza con la cinemática de la siguiente. */
  const MISSION_END = {
    submarino: 'Poseidón se hunde en el abismo y la escotilla de rescate se abre. Adentro no hay salida a la superficie: hay una cápsula de la Toxifamilia.',
    espacial: 'El Emperador Marciano cae y el módulo de regreso enciende sus motores. Sofía, Luna y Morita despegan rumbo a la Tierra.',
    parafalls: 'Los guardianes de las cascadas vuelven a ser niños y el portal se apaga. Papito Estoker se adelanta: «Te espero en la reja de Puente Grande, princesa. Llega antes de la medianoche.»'
  };
  const VICTORY_CUES = {
    escuela: ['¡LUNA, MORITA, SUBAN!', 'EL MOTOR ARRANCA…', 'RUMBO A GUADALAJARA'],
    guadalajara: ['¡LUNA, MORITA, SUBAN!', 'EL MOTOR ARRANCA…', 'SIGUE LA CALZADA'],
    submarino: ['¡A LA ESCOTILLA!', 'LA CÁMARA SE SELLA…', 'LA CÁPSULA LOS ESPERA'],
    espacial: ['¡TODAS AL MÓDULO!', 'DESPEGUE LUNAR…', 'RUMBO A LA TIERRA'],
    parafalls: ['¡VENGAN, GATAS!', 'EL PORTAL SE ABRE…', 'RUMBO A PUENTE GRANDE']
  };
  function victoryCinematic(missionId, hasPortal) {
    const id = hasPortal ? 'parafalls' : missionId;
    return (VICTORY_CUES[id] || VICTORY_CUES.escuela).slice();
  }
  /** Final según objetos recuperados; las rutas sin colección usan un cierre neutral (con su enlace de historia). */
  function ending(itemsFound, total, livesLeft, missionId) {
    if (total <= 0) {
      return {
        title: '¡MISIÓN<br><span>COMPLETADA!</span>',
        text: MISSION_END[missionId] || 'Llegaste al final de este recorrido. Los seis objetos de la mochila se buscan en la historia principal; su progreso se conserva.'
      };
    }
    // Guadalajara: Sofía alcanza la Ruta 6 en la Plaza de las Jacarandas; adelante la espera la Calzada.
    const calzada = ' Pero adelante, en la Calzada, ya se ven luces de patrulla…';
    if (itemsFound >= total) {
      return {
        title: '¡LLEGASTE<br><span>CON TODO!</span>',
        text: 'Sofía sube a la Ruta 6 con todo lo que se le cayó en el camino. Luna y Morita se acomodan a sus pies y el chofer sonríe: “Te esperé un minuto más, eh”.' + calzada
      };
    }
    if (itemsFound >= Math.ceil(total / 2)) {
      return {
        title: '¡LLEGASTE<br><span>AL CAMIÓN!</span>',
        text: 'Sofía se deja caer en el último asiento, sin aliento. Luna y Morita ronronean junto a ella. Todavía faltan cosas en la mochila: puede volver por ellas desde el menú.' + calzada
      };
    }
    return {
      title: '¡JUSTO<br><span>A TIEMPO!</span>',
      text: (livesLeft <= 1
        ? 'Raspada, despeinada y con la mochila casi vacía, Sofía alcanza la puerta en el último segundo. Luna y Morita saltan detrás de ella.'
        : 'La puerta se cierra detrás de Sofía. Luna y Morita se asoman por la ventana. Casi todo lo que se le cayó sigue escondido en sótanos y alcantarillas.') + calzada
    };
  }

  function routeHudText(missionId, index, total) {
    if (missionId !== 'guadalajara' || total !== 13) return '';
    const stop = Math.max(0, Math.min(12, Math.trunc(Number(index) || 0))) + 1;
    return 'RUTA 6 · ' + String(stop).padStart(2, '0') + '/13';
  }

  NS.STORY = { INTRO, CHAPTERS, ITEMS, SIGNS, MESSAGES, ending, routeHudText, victoryCinematic };
})(typeof globalThis !== 'undefined' ? globalThis : window);
