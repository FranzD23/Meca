import { ProductItem, WorkOrder, CustomerMetric, DatabaseStatus } from './types';

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-01',
    name: 'Kit Cambio de Aceite Full Sintético 5W-30',
    sku: 'MEC-OIL-FS530',
    category: 'kit',
    categoryLabel: 'Paquete de Mantenimiento',
    badge: 'Express 30 min',
    price: 54.90,
    originalPrice: 69.90,
    estimatedTime: '30 min',
    shortDescription: 'Lubricante 100% sintético de última generación + Filtro OEM con cambio express.',
    description: 'Servicio express de cambio de lubricante 100% sintético fórmula API SP / ILSAC GF-6A. Incluye reemplazo de filtro de aceite de celulosa prensada original, arandela de carter nueva, inspección de 15 puntos de seguridad y calibración de neumáticos.',
    rating: 4.9,
    reviewsCount: 142,
    stock: 48,
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80',
    specifications: {
      viscosity: 'SAE 5W-30',
      brand: 'Castrol / Mobil 1 Premium Synthetic',
      vehicleCompatibility: ['Toyota', 'Hyundai', 'Nissan', 'Kia', 'Chevrolet', 'Ford', 'Honda'],
      oemStandard: 'API SP, ILSAC GF-6A, Dexos1 Gen3',
      warranty: 'Garantía Total 10,000 km o 12 meses',
      baseType: '100% Sintético',
      includedItems: [
        '4.5 Litros de Lubricante Full Sintético 5W-30',
        'Filtro de Aceite Sellado Original',
        'Inspección de niveles (frenos, refrigerante, dirección)',
        'Reseteo del testigo de servicio en tablero'
      ]
    },
    features: [
      'Protección contra pre-ignición a baja velocidad (LSPI)',
      'Arranque en frío instantáneo a temperaturas extremas',
      'Intervalo extendido de protección hasta 10,000 km',
      'Mano de obra especializada en bahía express'
    ]
  },
  {
    id: 'prod-02',
    name: 'Lubricante Premium Alto Kilometraje 20W-50',
    sku: 'MEC-OIL-HM2050',
    category: 'oil',
    categoryLabel: 'Aceites & Lubricantes',
    badge: 'Más Vendido',
    price: 42.50,
    originalPrice: 49.00,
    estimatedTime: '25 min',
    shortDescription: 'Fórmula enriquecida con acondicionador de retenes para motores con más de 100,000 km.',
    description: 'Aceite mineral hidrotratado de alta viscosidad diseñado específicamente para motores con alto kilometraje (>100,000 km). Sus aditivos selladores de elastómeros previenen fugas y restauran la compresión de cilindros reduciendo el consumo de aceite.',
    rating: 4.8,
    reviewsCount: 98,
    stock: 65,
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80',
    specifications: {
      viscosity: 'SAE 20W-50',
      brand: 'Liqui Moly / Valvoline MaxLife',
      vehicleCompatibility: ['Motores Gasolina & GLP con más de 100k km'],
      oemStandard: 'API SN PLUS / CF',
      warranty: 'Garantía 5,000 km',
      baseType: 'Semi-Sintético',
      includedItems: [
        'Galón de 4 Litros Lubricante Alto Kilometraje',
        'Aditivo acondicionador de retenes premix',
        'Revisión visual de fugas en empaquetaduras'
      ]
    },
    features: [
      'Reduce notablemente la quema de aceite y humo de escape',
      'Protección anti-desgaste con película de alta resistencia térmica',
      'Acondiciona sellos y retenes resecos para evitar goteos'
    ]
  },
  {
    id: 'prod-03',
    name: 'Pack Frenos y Pastillas Cerámicas',
    sku: 'MEC-BRK-CER',
    category: 'part',
    categoryLabel: 'Repuestos Originales',
    badge: 'Garantía Total',
    price: 89.00,
    originalPrice: 110.00,
    estimatedTime: '45 min',
    shortDescription: 'Juego de pastillas de compuesto cerámico de bajo desprendimiento de polvo + rectificado.',
    description: 'Reemplazo de pastillas delanteras de freno formuladas en cerámica de grado aeroespacial. Proporcionan un frenado firme, silencioso y sin chirridos, minimizando el polvo en los aros. Incluye lubricación de guías de caliper y prueba de frenado en banco dinámico.',
    rating: 4.9,
    reviewsCount: 84,
    stock: 22,
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'Brembo / Akebono Ceramic Tech',
      vehicleCompatibility: ['Sedanes, SUVs y Camionetas ligeras'],
      oemStandard: 'ECE R90 homologado, especificación OEM',
      warranty: 'Garantía Total 25,000 km o 1 año',
      baseType: 'Cerámica',
      includedItems: [
        'Set de 4 pastillas cerámicas delanteras',
        'Láminas anti-vibración y silenciadores de acero inoxidable',
        'Grasa sintética de cobre para mordazas',
        'Mano de obra de instalación y regulación'
      ]
    },
    features: [
      'Frenado 22% más corto en asfalto seco y mojado',
      'Cero desprendimiento de hollín negro en aros',
      'Resistencia térmica anti-fading hasta 650°C'
    ]
  },
  {
    id: 'prod-04',
    name: 'Filtro de Aceite + Aire Original OEM',
    sku: 'MEC-FLT-OEM',
    category: 'part',
    categoryLabel: 'Repuestos Originales',
    badge: 'Original',
    price: 34.00,
    originalPrice: 45.00,
    estimatedTime: '20 min',
    shortDescription: 'Doble filtración con microfibras sintéticas que retienen 99.4% de contaminantes.',
    description: 'Combo de repuestos originales certificados: filtro de aceite blindado con válvula anti-retorno de silicona y filtro de aire de motor de alta densidad plisada. Protege el caudalímetro MAF y asegura combustión óptima.',
    rating: 4.8,
    reviewsCount: 110,
    stock: 80,
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'Mann Filter / Bosch OEM Genuine',
      vehicleCompatibility: ['Multi-marca específico según VIN / Modelo'],
      oemStandard: 'ISO 5011 / ISO 4548-12',
      warranty: 'Garantía de originalidad certificada',
      baseType: 'OEM Original',
      includedItems: [
        'Filtro de aceite OEM con junta tórica nitrilo',
        'Filtro de aire de alta filtración',
        'Aspirado de caja porta-filtro'
      ]
    },
    features: [
      'Eficiencia de retención del 99.4% hasta 20 micras',
      'Válvula bypass de alivio calibrada a presión de fábrica',
      'Optimiza el consumo de combustible hasta en un 4%'
    ]
  },
  {
    id: 'prod-05',
    name: 'Afinamiento Electrónico Completo',
    sku: 'MEC-SRV-AFIN',
    category: 'service',
    categoryLabel: 'Servicios & Afinamiento',
    badge: 'Garantía Total',
    price: 115.00,
    originalPrice: 145.00,
    estimatedTime: '1h 30 min',
    shortDescription: 'Diagnóstico por escáner OBD-II, calibración de acelerador y balanceo estequiométrico.',
    description: 'Servicio integral de optimización motriz. Incluye diagnóstico computarizado con escáner profesional, lectura de códigos de falla DTC, reseteo de parámetros de adaptación, limpieza de cuerpo de aceleración electrónico, prueba de compresión y calibración de bujías.',
    rating: 5.0,
    reviewsCount: 175,
    stock: 99,
    image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'Mecánica Automotriz D - Master Service',
      vehicleCompatibility: ['Todos los vehículos Gasolina, Híbridos y Flex-Fuel'],
      oemStandard: 'Procedimiento bajo manuales Mitchell1 / Alldata',
      warranty: 'Garantía Total 15,000 km de rendimiento suave',
      baseType: 'OEM Original',
      includedItems: [
        'Escaneo computarizado completo con informe digital',
        'Limpieza ultrasónica o química de cuerpo de aceleración',
        'Calibración y reaprendizaje de ralentí (TPS/IAC)',
        'Revisión y torque calibrado de bujías'
      ]
    },
    features: [
      'Elimina temblores y ralentí inestable en semáforos',
      'Restaura la potencia y aceleración inmediata del motor',
      'Asegura pase exitoso en revisiones técnicas vehiculares'
    ]
  },
  {
    id: 'prod-06',
    name: 'Aceite Sintético Rendimiento Extremo 0W-20 API SP',
    sku: 'MEC-OIL-EXT020',
    category: 'oil',
    categoryLabel: 'Aceites & Lubricantes',
    badge: 'Más Vendido',
    price: 62.00,
    originalPrice: 75.00,
    estimatedTime: '35 min',
    shortDescription: 'Máximo ahorro de combustible y protección ultra-rápida para motores modernos e híbridos.',
    description: 'Formulado para los motores más exigentes de inyección directa y sistemas híbridos modernos. Ofrece una fricción mínima interna, aumentando la eficiencia térmica y protegiendo el turbocompresor contra depósitos de carbón a altas temperaturas.',
    rating: 4.9,
    reviewsCount: 63,
    stock: 35,
    image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=800&q=80',
    specifications: {
      viscosity: 'SAE 0W-20',
      brand: 'Motul 8100 Eco-lite / Mobil 1 Advanced Fuel',
      vehicleCompatibility: ['Toyota Híbridos', 'Honda VTEC', 'Mazda SkyActiv', 'Subaru Boxer'],
      oemStandard: 'API SP-RC, ILSAC GF-6, GM Dexos1 Gen3',
      warranty: 'Garantía Total 12,000 km',
      baseType: '100% Sintético',
      includedItems: [
        'Envase sellado 5 Cuartos (4.73 Litros)',
        'Arandela de cárter de aluminio original',
        'Inspección de voltaje de batería híbrida/convencional'
      ]
    },
    features: [
      'Economía de combustible probada de hasta un 3.8%',
      'Cero degradación por cizallamiento en tráfico pesado',
      'Recomendado para motores Start-Stop continuos'
    ]
  },
  {
    id: 'prod-07',
    name: 'Kit Distribución & Faja de Tiempo Original',
    sku: 'MEC-ENG-TIM',
    category: 'part',
    categoryLabel: 'Repuestos Originales',
    badge: 'Original',
    price: 145.00,
    originalPrice: 180.00,
    estimatedTime: '2h 30 min',
    shortDescription: 'Correa dentada de HNBR reforzado, poleas tensoras y rodamientos sellados de precisión.',
    description: 'Componente vital para la sincronización valvular. Evita daños catastróficos en culata con un kit genuino de poleas tensoras alemanas o japonesas y faja reforzada de goma de nitrilo hidrogenado.',
    rating: 4.9,
    reviewsCount: 41,
    stock: 14,
    image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'Gates / Continental ContiTech',
      vehicleCompatibility: ['Consultar por código de motor exacto'],
      oemStandard: 'OEM Spec Grado 1',
      warranty: 'Garantía 60,000 km o 3 años',
      baseType: 'OEM Original',
      includedItems: [
        'Faja / Correa dentada de sincronización',
        'Polea tensora automática hidráulica/mecánica',
        'Polea guía de rodillo sellado NTN/INA'
      ]
    },
    features: [
      'Resistencia a temperaturas de operación de hasta 150°C',
      'Dientes perfilados para funcionamiento ultrasilencioso',
      'Protección garantizada contra rotura prematura'
    ]
  },
  {
    id: 'prod-08',
    name: 'Limpieza de Inyectores por Ultrasonido + Banco de Pruebas',
    sku: 'MEC-SRV-INJ',
    category: 'service',
    categoryLabel: 'Servicios & Afinamiento',
    badge: 'Express 45 min',
    price: 48.00,
    originalPrice: 65.00,
    estimatedTime: '45 min',
    shortDescription: 'Microcavitación química que remueve barniz y gomas en toberas, verificando caudal parejo.',
    description: 'Desmontaje de rampa de inyección, sumersión en batea de ultrasonido con detergente desengrasante bio y prueba estroboscópica en probeta graduada para chequear patrón de abanico, estanqueidad y dosificación exacta.',
    rating: 4.8,
    reviewsCount: 77,
    stock: 100,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'Mecánica Automotriz D - Laboratorio Diésel & Gasolina',
      vehicleCompatibility: ['Inyección Multipunto MPFI y GDI'],
      oemStandard: 'Tolerancia máxima de dispersión < 2%',
      warranty: 'Garantía 10,000 km de pulverización limpia',
      baseType: 'OEM Original',
      includedItems: [
        'Limpieza por pulsos ultrasónicos de alta frecuencia',
        'Cambio de microfiltros de canastilla internos',
        'Cambio de O-rings de vitón resistentes a gasolina'
      ]
    },
    features: [
      'Resuelve fallas de cilindro y arranque dificultoso',
      'Disminuye emisiones contaminantes de CO y HC',
      'Optimiza la respuesta de aceleración'
    ]
  },
  {
    id: 'prod-09',
    name: 'Batería Sellada Alto Rendimiento AGM 12V 65Ah',
    sku: 'MEC-BAT-AGM',
    category: 'part',
    categoryLabel: 'Repuestos Originales',
    badge: 'Original',
    price: 129.00,
    originalPrice: 155.00,
    estimatedTime: '20 min',
    shortDescription: 'Tecnología Absorbent Glass Mat libre de mantenimiento para vehículos Start-Stop.',
    description: 'Batería automotriz de ciclo profundo AGM con 680 CCA de corriente de arranque en frío. Resiste 3 veces más ciclos de carga y descarga que una batería de plomo-ácido convencional. Instalación con salvamemorias computarizado.',
    rating: 4.9,
    reviewsCount: 52,
    stock: 19,
    image: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=800&q=80',
    specifications: {
      brand: 'VARTA / Bosch S5 AGM High Tech',
      vehicleCompatibility: ['Vehículos con sistema Start-Stop y alta demanda eléctrica'],
      oemStandard: 'DIN EN 50342-1',
      warranty: 'Garantía Total 24 meses sin límite de km',
      baseType: 'OEM Original',
      includedItems: [
        'Batería nueva sellada 12V 65Ah AGM',
        'Instalación con mantenedor OBD para no desconfigurar radio ni ECU',
        'Diagnóstico del alternador y arrancador'
      ]
    },
    features: [
      '680 Amperios de arranque en frío (CCA)',
      '100% sellada, hermética a prueba de derrames',
      'Reciclaje ecológico y responsable de tu batería vieja'
    ]
  },
  {
    id: 'prod-10',
    name: 'Servicio Express Purga de Frenos Asistida + Líquido DOT 4',
    sku: 'MEC-SRV-DOT4',
    category: 'kit',
    categoryLabel: 'Paquete de Mantenimiento',
    badge: 'Express 30 min',
    price: 38.00,
    originalPrice: 50.00,
    estimatedTime: '30 min',
    shortDescription: 'Evacuación a presión neumática de fluido viejo higroscópico y llenado de DOT 4 sintético.',
    description: 'Renovación completa del circuito hidráulico de frenado y embrague. Previene la ebullición prematura del fluido y la corrosión interna del módulo electrohidráulico ABS mediante purgado por presión en las 4 ruedas.',
    rating: 4.8,
    reviewsCount: 89,
    stock: 45,
    image: 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=800&q=80',
    specifications: {
      viscosity: 'Fluido Sintético DOT 4 High Boiling Point',
      brand: 'Ate / Castrol Brake Fluid',
      vehicleCompatibility: ['Todos los sistemas con ABS y ESP'],
      oemStandard: 'FMVSS 116 DOT 4, ISO 4925 Clase 4',
      warranty: 'Garantía 20,000 km o 2 años',
      baseType: '100% Sintético',
      includedItems: [
        '1 Litro de fluido sintético DOT 4 punto de ebullición >260°C',
        'Purga neumática automatizada rueda por rueda',
        'Prueba de porcentaje de humedad en cámara'
      ]
    },
    features: [
      'Elimina el tacto esponjoso del pedal de freno',
      'Protege los pistones del cilindro maestro contra picaduras',
      'Listo en tan solo 30 minutos garantizados'
    ]
  }
];

export const INITIAL_ORDERS: WorkOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'ORD-8921',
    customerName: 'Carlos Mendoza Ramos',
    customerPhone: '+51 984 123 456',
    customerEmail: 'carlos.mendoza@email.com',
    licensePlate: 'BCV-712',
    vehicleMake: 'Toyota',
    vehicleModel: 'Corolla 1.8 Dual VVT-i',
    vehicleYear: 2021,
    vehicleColor: 'Gris Grafito',
    mileage: 48500,
    serviceTitle: 'Kit Cambio de Aceite Full Sintético 5W-30 + Filtros',
    serviceCategory: 'kit',
    totalCost: 54.90,
    receptionTime: '10:15 AM',
    estimatedDeliveryTime: '11:15 AM (En 20 min)',
    progressPercentage: 85,
    currentPhase: 'Control de calidad y torque de seguridad',
    technicianName: 'Manuel Valdivia (Técnico Master)',
    bayNumber: 'Bahía 02 - Express Lubricación',
    notes: 'Cliente solicitó especial atención al nivel de refrigerante. Se verificó arandela de cárter nueva.',
    isReadyForPickup: false,
    checklist: [
      { item: 'Inspección de ingreso y protección de volante/asiento', completed: true },
      { item: 'Drenaje completo de lubricante usado en caliente', completed: true },
      { item: 'Reemplazo de filtro de aceite con pre-lubricación de junta', completed: true },
      { item: 'Llenado de 4.2L Sintético 5W-30 y verificación de bayoneta', completed: true },
      { item: 'Torque de tapón a 38 Nm y escaneo de reseteo de testigo', completed: false }
    ],
    installedItems: [
      'Aceite Full Sintético Mobil 1 5W-30 (4.2 L)',
      'Filtro de Aceite Original Toyota Denso',
      'Arandela selladora de cárter de aluminio'
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ord-102',
    orderNumber: 'ORD-8922',
    customerName: 'Dra. Patricia Alarcón',
    customerPhone: '+51 991 789 012',
    customerEmail: 'patricia.alarcon@med.org',
    licensePlate: 'ALX-304',
    vehicleMake: 'Mazda',
    vehicleModel: 'CX-5 SkyActiv 2.5L',
    vehicleYear: 2022,
    vehicleColor: 'Rojo Cristal',
    mileage: 32000,
    serviceTitle: 'Pack Frenos y Pastillas Cerámicas + Purga DOT 4',
    serviceCategory: 'part',
    totalCost: 127.00,
    receptionTime: '09:30 AM',
    estimatedDeliveryTime: '11:00 AM (¡Listo para Retirar!)',
    progressPercentage: 100,
    currentPhase: 'Listo para recoger en taller Mecánica D',
    technicianName: 'Ernesto Guillén',
    bayNumber: 'Bahía 05 - Frenos & Suspensión',
    notes: 'Pastillas delanteras reemplazadas con compuesto cerámico Akebono. Prueba dinámica aprobada.',
    isReadyForPickup: true,
    checklist: [
      { item: 'Desmontaje de mordazas e inspección de rotores', completed: true },
      { item: 'Rectificado preventivo de discos delanteros', completed: true },
      { item: 'Instalación de pastillas cerámicas de alto rendimiento', completed: true },
      { item: 'Purga asistida de fluido hidráulico DOT 4', completed: true },
      { item: 'Prueba en rodillos y lavado de aros de cortesía', completed: true }
    ],
    installedItems: [
      'Pastillas Cerámicas Brembo/Akebono Premium',
      'Líquido DOT 4 Ate Bremsflüssigkeit (500 ml)',
      'Láminas silenciadoras antiruido'
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ord-103',
    orderNumber: 'ORD-8923',
    customerName: 'Ing. Roberto Silva P.',
    customerPhone: '+51 945 667 889',
    customerEmail: 'rsilva@constructora.pe',
    licensePlate: 'T7P-841',
    vehicleMake: 'Nissan',
    vehicleModel: 'Frontier 2.5 Diésel Turbo',
    vehicleYear: 2019,
    vehicleColor: 'Blanco Perla',
    mileage: 114000,
    serviceTitle: 'Lubricante Premium Alto Kilometraje 20W-50 + Filtros Diésel',
    serviceCategory: 'oil',
    totalCost: 76.50,
    receptionTime: '10:45 AM',
    estimatedDeliveryTime: '11:45 AM (En 50 min)',
    progressPercentage: 50,
    currentPhase: 'Cambio de filtros y lubricante sintético',
    technicianName: 'Carlos Zambrano',
    bayNumber: 'Bahía 01 - Pesados y Camionetas',
    notes: 'Drenaje completado. Se instala filtro de aceite blindado y se prepara el vertido de aceite alto kilometraje.',
    isReadyForPickup: false,
    checklist: [
      { item: 'Recepción y reporte fotográfico de carrocería', completed: true },
      { item: 'Drenaje de 6.5L aceite y limpieza de sedimentador', completed: true },
      { item: 'Colocación de filtro Mann de doble etapa', completed: true },
      { item: 'Carga de aceite 20W-50 aditivado MaxLife', completed: false },
      { item: 'Inspección de crucetas de cardán y engrase', completed: false }
    ],
    installedItems: [
      'Aceite Valvoline MaxLife 20W-50 (6.5 L)',
      'Filtro de Aceite Mann W 920/21',
      'Tratamiento acondicionador antifugas'
    ],
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ord-104',
    orderNumber: 'ORD-8924',
    customerName: 'Valeria Cárdenas',
    customerPhone: '+51 978 221 340',
    customerEmail: 'valeria.c@design.com',
    licensePlate: 'F2D-593',
    vehicleMake: 'Hyundai',
    vehicleModel: 'Tucson 2.0 MPI',
    vehicleYear: 2020,
    vehicleColor: 'Azul Cobalto',
    mileage: 62000,
    serviceTitle: 'Afinamiento Electrónico Completo + Limpieza de Inyectores',
    serviceCategory: 'service',
    totalCost: 163.00,
    receptionTime: '11:00 AM',
    estimatedDeliveryTime: '12:30 PM (En 1h 30 min)',
    progressPercentage: 25,
    currentPhase: 'Diagnóstico computarizado y drenaje',
    technicianName: 'Manuel Valdivia',
    bayNumber: 'Bahía 04 - Diagnóstico & Electrónica',
    notes: 'Escáner detectó código P0301 leve. Inyectores en banco de ultrasonido.',
    isReadyForPickup: false,
    checklist: [
      { item: 'Escaneo con Launch X431 y lectura de parámetros en vivo', completed: true },
      { item: 'Extracción de inyectores y prueba de goteo en batea', completed: false },
      { item: 'Limpieza con solvente bio en tina ultrasónica 40kHz', completed: false },
      { item: 'Limpieza de cuerpo mariposa y reaprendizaje electrónico', completed: false },
      { item: 'Prueba de emisiones de gases y entrega', completed: false }
    ],
    installedItems: [
      'Juego de 4 microfiltros de inyector Bosch',
      'Junta de múltiple de admisión original',
      'Limpia carburador / mariposa formulado'
    ],
    updatedAt: new Date().toISOString()
  }
];

export const INITIAL_CUSTOMER_METRICS: CustomerMetric[] = [
  {
    id: 'cust-01',
    customerName: 'Carlos Mendoza Ramos',
    phone: '+51 984 123 456',
    licensePlate: 'BCV-712',
    vehicle: 'Toyota Corolla 2021',
    currentMileage: 48500,
    nextServiceMileage: 50000,
    recommendedOil: 'Full Sintético 5W-30',
    statusCategory: 'Al día',
    totalSpent: 385.00,
    servicesCompleted: 5,
    lastVisitDate: '19/11/2026'
  },
  {
    id: 'cust-02',
    customerName: 'Dra. Patricia Alarcón',
    phone: '+51 991 789 012',
    licensePlate: 'ALX-304',
    vehicle: 'Mazda CX-5 2022',
    currentMileage: 32000,
    nextServiceMileage: 35000,
    recommendedOil: 'Sintético 0W-20 API SP',
    statusCategory: 'Al día',
    totalSpent: 520.00,
    servicesCompleted: 4,
    lastVisitDate: '19/11/2026'
  },
  {
    id: 'cust-03',
    customerName: 'Transportes Logísticos Express S.A.',
    phone: '+51 950 112 334',
    licensePlate: 'V8A-901',
    vehicle: 'Toyota Hilux 2.8 D-4D',
    currentMileage: 98400,
    nextServiceMileage: 95000,
    recommendedOil: '15W-40 Diésel Premium',
    statusCategory: 'Mantenimiento Vencido',
    totalSpent: 1240.00,
    servicesCompleted: 11,
    lastVisitDate: '15/09/2026'
  },
  {
    id: 'cust-04',
    customerName: 'Guillermo Paz Soldán',
    phone: '+51 966 450 782',
    licensePlate: 'Z3M-115',
    vehicle: 'Kia Sportage 2.0L',
    currentMileage: 68900,
    nextServiceMileage: 70000,
    recommendedOil: 'Full Sintético 5W-30',
    statusCategory: 'Próximo a vencer',
    totalSpent: 410.00,
    servicesCompleted: 6,
    lastVisitDate: '22/08/2026'
  },
  {
    id: 'cust-05',
    customerName: 'Mariana Zegarra',
    phone: '+51 933 219 881',
    licensePlate: 'P9Q-402',
    vehicle: 'Honda Civic Turbo 1.5T',
    currentMileage: 41200,
    nextServiceMileage: 40000,
    recommendedOil: 'Full Sintético 0W-20',
    statusCategory: 'Mantenimiento Vencido',
    totalSpent: 630.00,
    servicesCompleted: 5,
    lastVisitDate: '10/07/2026'
  }
];

export const INITIAL_DB_STATUS: DatabaseStatus = {
  status: 'ONLINE_HEALTHY',
  cluster: 'PostgreSQL 16.2 Cluster (Primary SA-East AWS)',
  latencyMs: 14,
  activePoolConnections: 28,
  maxConnections: 100,
  lastBackup: 'Hoy 04:00 AM (Snapshot S3 Cifrado AES-256)',
  replicationLag: '0.02 ms (Sync Multi-AZ)',
  qps: 184
};

// Cross-tab and local store persistence helper
const STORAGE_ORDERS_KEY = 'mecanica_d_orders_v1';
const STORAGE_INVENTORY_KEY = 'mecanica_d_inventory_v1';
const SYNC_EVENT_NAME = 'mecanica_d_sync_event';

export function getStoredOrders(): WorkOrder[] {
  if (typeof window === 'undefined') return INITIAL_ORDERS;
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveStoredOrders(orders: WorkOrder[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { type: 'ORDERS_UPDATED', orders } }));
  } catch (err) {
    console.error('Error saving orders to localStorage', err);
  }
}

export function getStoredProducts(): ProductItem[] {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    const raw = localStorage.getItem(STORAGE_INVENTORY_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveStoredProducts(products: ProductItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(products));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { type: 'PRODUCTS_UPDATED', products } }));
  } catch (err) {
    console.error('Error saving products to localStorage', err);
  }
}
