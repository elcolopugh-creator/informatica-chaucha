/* ==========================================================================
   Informática Chaucha — Catálogo por defecto, Plantillas y Utilidades
   ========================================================================== */

(function (global) {
  'use strict';

  const CATEGORIES = [
    {
      id: 'windows',
      label: 'Software y Windows',
      shortLabel: 'Windows / SW',
      color: '#2563EB',
      bg: '#EFF6FF',
      icon: '💻'
    },
    {
      id: 'hardware',
      label: 'Armado de PC y Hardware',
      shortLabel: 'Armado / HW',
      color: '#7C3AED',
      bg: '#F5F3FF',
      icon: '🖥️'
    },
    {
      id: 'componentes',
      label: 'Componentes de PC',
      shortLabel: 'Componentes',
      color: '#0891B2',
      bg: '#ECFEFF',
      icon: '⚙️'
    },
    {
      id: 'redes',
      label: 'Cableado y Redes',
      shortLabel: 'Redes / Cableado',
      color: '#059669',
      bg: '#ECFDF5',
      icon: '🌐'
    },
    {
      id: 'soporte',
      label: 'Soporte y Mantenimiento',
      shortLabel: 'Soporte',
      color: '#D97706',
      bg: '#FFFBEB',
      icon: '🛠️'
    }
  ];

  const DEFAULT_BUSINESS = {
    name: 'Informática Chaucha',
    tagline: 'Soluciones en Windows, Armado de PC, Cableado Estructurado y Redes',
    technician: '',
    phone: '+54 9 11 0000-0000',
    email: 'contacto@informaticachaucha.com',
    address: 'Buenos Aires, Argentina',
    taxId: '',
    paymentAlias: 'informatica.chaucha',
    paymentBank: 'Transferencia Bancaria / Mercado Pago',
    defaultCurrency: 'ARS',
    customCurrencySymbol: '$',
    numberLocale: 'es-AR',
    quotePrefix: 'PRES-',
    nextQuoteNumber: 1,
    defaultValidityDays: 15,
    defaultTaxMode: 'none', // none | 21 | 10.5 | custom
    defaultTaxRate: 21,
    defaultTaxLabel: 'IVA',
    defaultPaymentMethod: 'Efectivo / Transferencia bancaria / Mercado Pago',
    defaultDeliveryTime: '24 a 48 hs hábiles según disponibilidad',
    defaultWarranty: '30 días de garantía en mano de obra e instalación. Componentes sujetos a garantía oficial del fabricante.',
    defaultNotes: 'Los precios expresados en el presente presupuesto tienen validez por el plazo indicado y están sujetos a disponibilidad de stock en caso de componentes de hardware.',
    footerLegal: 'Documento no válido como factura fiscal — Informática Chaucha',
    logoDataUrl: ''
  };

  const DEFAULT_CATALOG = [
    // ==================== SOFTWARE Y WINDOWS ====================
    {
      id: 'win-11-clean',
      category: 'windows',
      name: 'Instalación limpia de Windows 11 Pro / Home',
      description: 'Formateo completo, particionado, instalación oficial 64-bit, controladores completos y actualizaciones críticas.',
      unit: 'equipo',
      price: 25000
    },
    {
      id: 'win-10-clean',
      category: 'windows',
      name: 'Instalación limpia de Windows 10 Pro / Home',
      description: 'Formateo completo, instalación estable 64-bit, instalación de drivers y puesta a punto inicial.',
      unit: 'equipo',
      price: 22000
    },
    {
      id: 'win-activation',
      category: 'windows',
      name: 'Activación y configuración de licencia Windows',
      description: 'Activación digital y verificación del estado de licencia del sistema operativo.',
      unit: 'equipo',
      price: 12000
    },
    {
      id: 'win-backup-std',
      category: 'windows',
      name: 'Backup y migración de datos (hasta 100 GB)',
      description: 'Respaldo previo de documentos, fotos, descargas y escritorio con restauración posterior al formateo.',
      unit: 'equipo',
      price: 15000
    },
    {
      id: 'win-backup-ext',
      category: 'windows',
      name: 'Backup extendido de datos (cada 100 GB extra)',
      description: 'Respaldo y transferencia de volúmenes adicionales de información y carpetas del usuario.',
      unit: 'tramo',
      price: 10000
    },
    {
      id: 'win-office',
      category: 'windows',
      name: 'Instalación de Paquete Office completo',
      description: 'Word, Excel, PowerPoint, Outlook y configuración lista para trabajar.',
      unit: 'equipo',
      price: 14000
    },
    {
      id: 'win-essentials',
      category: 'windows',
      name: 'Pack de programas esenciales Windows',
      description: 'Navegadores (Chrome/Edge), lector PDF, WinRAR/7-Zip, VLC, codecs multimedia y utilidades básicas.',
      unit: 'equipo',
      price: 8000
    },
    {
      id: 'win-antivirus',
      category: 'windows',
      name: 'Instalación y configuración de Antivirus / Seguridad',
      description: 'Configuración de Windows Defender avanzado o antivirus dedicado, escudos web y análisis inicial.',
      unit: 'equipo',
      price: 10000
    },
    {
      id: 'win-optimize',
      category: 'windows',
      name: 'Optimización y puesta a punto de Windows',
      description: 'Limpieza de programas al inicio, telemetría, archivos temporales, energía y mejora general de fluidez.',
      unit: 'equipo',
      price: 16000
    },
    {
      id: 'win-malware',
      category: 'windows',
      name: 'Eliminación de virus, malware y adware',
      description: 'Desinfección profunda del sistema sin formatear, limpieza de navegadores y reparación de accesos.',
      unit: 'equipo',
      price: 20000
    },
    {
      id: 'win-pro-sw',
      category: 'windows',
      name: 'Instalación de software profesional / diseño / edición',
      description: 'Instalación y configuración de suite profesional (AutoCAD, Adobe, Corel, SketchUp u otro a especificar).',
      unit: 'u.',
      price: 15000
    },
    {
      id: 'win-clone-ssd',
      category: 'windows',
      name: 'Clonación de disco HDD a SSD / NVMe',
      description: 'Migración exacta del sistema Windows, programas y archivos al nuevo disco sólido sin pérdida de datos.',
      unit: 'equipo',
      price: 24000
    },
    {
      id: 'win-boot-repair',
      category: 'windows',
      name: 'Reparación de arranque / Recuperación de Windows',
      description: 'Solución de errores de inicio, pantalla azul (BSOD), actualización fallida o corrupción del sistema.',
      unit: 'equipo',
      price: 20000
    },
    {
      id: 'win-bios-drivers',
      category: 'windows',
      name: 'Actualización de BIOS / UEFI y drivers',
      description: 'Actualización segura de firmware de motherboard, chipset, placa de video y controladores de red.',
      unit: 'equipo',
      price: 15000
    },
    {
      id: 'win-data-recovery',
      category: 'windows',
      name: 'Recuperación lógica de archivos borrados',
      description: 'Escaneo profundo y recuperación de datos eliminados accidentalmente en discos o pendrives funcionales.',
      unit: 'disco',
      price: 30000
    },

    // ==================== ARMADO DE PC Y HARDWARE ====================
    {
      id: 'hw-build-office',
      category: 'hardware',
      name: 'Armado completo de PC (Oficina / Hogar)',
      description: 'Ensamblado completo de componentes, gestión prolija de cables, configuración de BIOS y test de estabilidad.',
      unit: 'equipo',
      price: 35000
    },
    {
      id: 'hw-build-gamer',
      category: 'hardware',
      name: 'Armado completo de PC Gamer / Workstation',
      description: 'Ensamblado profesional, cable management, perfil XMP/EXPO, curva de ventilación y pruebas de estrés térmico.',
      unit: 'equipo',
      price: 50000
    },
    {
      id: 'hw-clean-pc',
      category: 'hardware',
      name: 'Limpieza interna completa + pasta térmica (PC)',
      description: 'Limpieza integral de gabinete, ventiladores y disipadores, recambio de pasta térmica de CPU y control de temperaturas.',
      unit: 'equipo',
      price: 22000
    },
    {
      id: 'hw-clean-nb',
      category: 'hardware',
      name: 'Mantenimiento térmico + limpieza interna (Notebook)',
      description: 'Apertura de chasis, limpieza de turbina y conductos de aire, cambio de pasta térmica de alta conductividad.',
      unit: 'equipo',
      price: 28000
    },
    {
      id: 'hw-upgrade-ssd',
      category: 'hardware',
      name: 'Instalación / Upgrade de disco SSD o NVMe M.2',
      description: 'Colocación física en gabinete o notebook, fijación, verificación en BIOS e inicialización en Windows.',
      unit: 'u.',
      price: 12000
    },
    {
      id: 'hw-upgrade-ram',
      category: 'hardware',
      name: 'Instalación / Upgrade de Memoria RAM',
      description: 'Instalación física, verificación de Dual Channel, activación de perfil XMP/EXPO y test de memoria.',
      unit: 'u.',
      price: 10000
    },
    {
      id: 'hw-install-gpu',
      category: 'hardware',
      name: 'Instalación de Placa de Video (GPU) y drivers',
      description: 'Montaje físico, alimentación PCIe, limpieza limpia con DDU e instalación de controladores oficiales.',
      unit: 'u.',
      price: 16000
    },
    {
      id: 'hw-install-psu',
      category: 'hardware',
      name: 'Cambio e instalación de Fuente de Alimentación (PSU)',
      description: 'Retiro de fuente anterior, montaje de nueva fuente, cableado ordenado y prueba de voltajes bajo carga.',
      unit: 'u.',
      price: 18000
    },
    {
      id: 'hw-install-aio',
      category: 'hardware',
      name: 'Instalación de Refrigeración Líquida (AIO) / Cooler torre',
      description: 'Montaje de radiador o disipador de alto rendimiento, pasta térmica, conexión ARGB/PWM y test térmico.',
      unit: 'u.',
      price: 22000
    },
    {
      id: 'hw-upgrade-platform',
      category: 'hardware',
      name: 'Cambio de Motherboard y Procesador (Upgrade plataforma)',
      description: 'Desarme completo, montaje de nueva placa madre/CPU, reconexión de panel frontal y verificación de sistema.',
      unit: 'equipo',
      price: 38000
    },
    {
      id: 'hw-diagnostico',
      category: 'hardware',
      name: 'Diagnóstico técnico de hardware en taller',
      description: 'Pruebas individuales de fuente, memorias, almacenamiento, placa madre y video con informe de fallas.',
      unit: 'equipo',
      price: 15000
    },
    {
      id: 'hw-nb-part',
      category: 'hardware',
      name: 'Cambio de pantalla / teclado / batería (Notebook - M.O.)',
      description: 'Mano de obra de reemplazo de repuesto en notebook (costo del repuesto se cotiza por separado).',
      unit: 'equipo',
      price: 25000
    },

    // ==================== COMPONENTES DE PC ====================
    {
      id: 'comp-cpu',
      category: 'componentes',
      name: 'Procesador (CPU)',
      description: 'Especificar marca y modelo (ej. AMD Ryzen 5 5600 / Intel Core i5-12400F).',
      unit: 'u.',
      price: 185000
    },
    {
      id: 'comp-mobo',
      category: 'componentes',
      name: 'Motherboard (Placa Madre)',
      description: 'Especificar chipset y socket (ej. B550M / B760M DDR4/DDR5).',
      unit: 'u.',
      price: 145000
    },
    {
      id: 'comp-ram',
      category: 'componentes',
      name: 'Memoria RAM (16 GB / 32 GB)',
      description: 'Especificar tecnología, capacidad y frecuencia (ej. 2x8GB DDR4 3200MHz).',
      unit: 'u.',
      price: 65000
    },
    {
      id: 'comp-ssd',
      category: 'componentes',
      name: 'Almacenamiento SSD / NVMe M.2',
      description: 'Especificar capacidad e interfaz (ej. NVMe M.2 1TB PCIe Gen4).',
      unit: 'u.',
      price: 95000
    },
    {
      id: 'comp-gpu',
      category: 'componentes',
      name: 'Placa de Video (GPU)',
      description: 'Especificar modelo y VRAM (ej. NVIDIA RTX 4060 8GB / AMD RX 6600).',
      unit: 'u.',
      price: 420000
    },
    {
      id: 'comp-psu',
      category: 'componentes',
      name: 'Fuente de Alimentación (PSU)',
      description: 'Especificar potencia y certificación (ej. 650W 80 Plus Bronze).',
      unit: 'u.',
      price: 98000
    },
    {
      id: 'comp-case',
      category: 'componentes',
      name: 'Gabinete ATX / Micro-ATX',
      description: 'Especificar modelo, vidrio templado y cantidad de ventiladores incluidos.',
      unit: 'u.',
      price: 85000
    },
    {
      id: 'comp-monitor',
      category: 'componentes',
      name: 'Monitor LED / IPS',
      description: 'Especificar pulgadas, resolución y tasa de refresco (ej. 24" Full HD IPS 100Hz).',
      unit: 'u.',
      price: 190000
    },
    {
      id: 'comp-peripherals',
      category: 'componentes',
      name: 'Kit Periféricos (Teclado + Mouse / Auriculares)',
      description: 'Especificar marca, modelo y tipo de conexión (USB / Inalámbrico).',
      unit: 'kit',
      price: 45000
    },

    // ==================== CABLEADO Y REDES ====================
    {
      id: 'net-utp-cat6',
      category: 'redes',
      name: 'Tendido de cableado estructurado UTP Cat6',
      description: 'Provisión y tendido prolijo de cable UTP Cat6 100% cobre para red Gigabit (indicar metros).',
      unit: 'mts',
      price: 2800
    },
    {
      id: 'net-utp-cat5e',
      category: 'redes',
      name: 'Tendido de cableado UTP Cat5e',
      description: 'Provisión y tendido de cable UTP Cat5e interior para datos/voz (indicar metros).',
      unit: 'mts',
      price: 2100
    },
    {
      id: 'net-rj45-boca',
      category: 'redes',
      name: 'Armado de boca de red / Ficha RJ45 / Jack Keystone',
      description: 'Crimpado o ponchado de extremo/boca, caja exterior o faceplate y verificación con tester de red.',
      unit: 'boca',
      price: 8500
    },
    {
      id: 'net-router-ap',
      category: 'redes',
      name: 'Instalación y configuración de Router / Access Point Wi-Fi',
      description: 'Colocación, configuración de SSID, cifrado WPA2/WPA3, optimización de canal y prueba de cobertura.',
      unit: 'u.',
      price: 22000
    },
    {
      id: 'net-mesh',
      category: 'redes',
      name: 'Instalación y configuración de Red Wi-Fi Mesh',
      description: 'Vinculación de nodos, ubicación estratégica para cobertura sin cortes y prueba de velocidad.',
      unit: 'nodo',
      price: 16000
    },
    {
      id: 'net-switch',
      category: 'redes',
      name: 'Instalación y configuración de Switch de red',
      description: 'Montaje en escritorio o rack, conexión de bocas LAN y comprobación de enlaces Gigabit.',
      unit: 'u.',
      price: 20000
    },
    {
      id: 'net-rack',
      category: 'redes',
      name: 'Armado, peinado y ordenamiento de Rack de red',
      description: 'Reorganización de patch panel, cambio/ordenado de patch cords, etiquetado de bocas y limpieza.',
      unit: 'rack',
      price: 65000
    },
    {
      id: 'net-lan-windows',
      category: 'redes',
      name: 'Configuración de Red Local Windows (LAN)',
      description: 'Asignación de IPs fijas, grupo de trabajo, carpetas compartidas en red y permisos por usuario.',
      unit: 'equipo',
      price: 14000
    },
    {
      id: 'net-printer',
      category: 'redes',
      name: 'Instalación y configuración de impresora en red',
      description: 'Conexión LAN/Wi-Fi, IP fija de impresora e instalación de drivers en equipos Windows.',
      unit: 'equipo',
      price: 12000
    },
    {
      id: 'net-maint',
      category: 'redes',
      name: 'Diagnóstico y mantenimiento preventivo de red',
      description: 'Testeo de cableado existente, detección de cortes o interferencias, recrimpado y optimización.',
      unit: 'visita',
      price: 28000
    },
    {
      id: 'net-advanced',
      category: 'redes',
      name: 'Configuración avanzada (Mikrotik / Ubiquiti / VPN)',
      description: 'Reglas de firewall, VLANs, balanceo de carga, control de ancho de banda o acceso remoto VPN seguro.',
      unit: 'u.',
      price: 45000
    },
    {
      id: 'net-duct',
      category: 'redes',
      name: 'Colocación de cablecanal / cañería PVC',
      description: 'Provisión e instalación de canalización estética a la vista con accesorios y fijación.',
      unit: 'mts',
      price: 3500
    },

    // ==================== SOPORTE Y MANTENIMIENTO ====================
    {
      id: 'sup-visit',
      category: 'soporte',
      name: 'Visita técnica a domicilio / oficina',
      description: 'Traslado al domicilio o empresa del cliente e incluye la primera hora de asistencia técnica en sitio.',
      unit: 'visita',
      price: 22000
    },
    {
      id: 'sup-hour',
      category: 'soporte',
      name: 'Hora adicional de soporte técnico presencial',
      description: 'Trabajo técnico especializado adicional en sitio.',
      unit: 'hs',
      price: 18000
    },
    {
      id: 'sup-remote',
      category: 'soporte',
      name: 'Soporte técnico remoto (AnyDesk / RustDesk)',
      description: 'Asistencia remota inmediata para configuración Windows, impresoras, correo o resolución de fallas.',
      unit: 'hs',
      price: 14000
    },
    {
      id: 'sup-retainer',
      category: 'soporte',
      name: 'Abono mensual de mantenimiento informático',
      description: 'Control preventivo de PCs y red, verificación de backups, actualizaciones Windows y soporte prioritario.',
      unit: 'mes',
      price: 85000
    }
  ];

  const QUICK_PRESETS = [
    {
      id: 'preset-windows-full',
      title: 'Puesta a punto Windows 11 completa',
      subtitle: 'Backup + Win 11 + Office + Pack Esenciales',
      reference: 'Formateo e Instalación Completa de Windows 11 + Programas',
      items: [
        { catalogId: 'win-backup-std', qty: 1 },
        { catalogId: 'win-11-clean', qty: 1 },
        { catalogId: 'win-office', qty: 1 },
        { catalogId: 'win-essentials', qty: 1 }
      ]
    },
    {
      id: 'preset-pc-build',
      title: 'Armado de PC + Windows 11',
      subtitle: 'Componentes base + Armado + Instalación SO',
      reference: 'Presupuesto de Armado de PC Completa con Windows 11',
      items: [
        { catalogId: 'comp-cpu', qty: 1 },
        { catalogId: 'comp-mobo', qty: 1 },
        { catalogId: 'comp-ram', qty: 1 },
        { catalogId: 'comp-ssd', qty: 1 },
        { catalogId: 'comp-psu', qty: 1 },
        { catalogId: 'comp-case', qty: 1 },
        { catalogId: 'hw-build-office', qty: 1 },
        { catalogId: 'win-11-clean', qty: 1 }
      ]
    },
    {
      id: 'preset-pc-maint',
      title: 'Mantenimiento Integral de PC',
      subtitle: 'Limpieza + Pasta térmica + Optimización Windows',
      reference: 'Mantenimiento Preventivo de Hardware y Optimización Windows',
      items: [
        { catalogId: 'hw-clean-pc', qty: 1 },
        { catalogId: 'win-optimize', qty: 1 },
        { catalogId: 'win-bios-drivers', qty: 1 }
      ]
    },
    {
      id: 'preset-network-office',
      title: 'Cableado y Red para Oficina',
      subtitle: '30 mts Cat6 + 4 bocas + Router + Red Windows',
      reference: 'Instalación de Cableado Estructurado y Configuración de Red Local',
      items: [
        { catalogId: 'net-utp-cat6', qty: 30 },
        { catalogId: 'net-rj45-boca', qty: 4 },
        { catalogId: 'net-router-ap', qty: 1 },
        { catalogId: 'net-lan-windows', qty: 3 },
        { catalogId: 'net-printer', qty: 1 }
      ]
    }
  ];

  function getCategoryInfo(categoryId) {
    return CATEGORIES.find(function (c) { return c.id === categoryId; }) || CATEGORIES[4];
  }

  function getCurrencySymbol(currencyCode, customSymbol) {
    switch (currencyCode) {
      case 'ARS': return '$';
      case 'USD': return 'US$';
      case 'EUR': return '€';
      case 'CLP': return '$';
      case 'UYU': return '$U';
      case 'MXN': return 'MX$';
      case 'CUSTOM': return (customSymbol || '$').trim() || '$';
      default: return '$';
    }
  }

  function formatMoney(amount, currencyCode, customSymbol, locale) {
    var num = Number(amount);
    if (!isFinite(num)) num = 0;
    var sym = getCurrencySymbol(currencyCode, customSymbol);
    var loc = locale || 'es-AR';
    var hasCents = Math.abs(num - Math.round(num)) > 0.001;
    var formatted = num.toLocaleString(loc, {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2
    });
    return sym + ' ' + formatted;
  }

  function formatDateAR(isoDate) {
    if (!isoDate) return '';
    var parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function addDaysToISO(isoDate, days) {
    if (!isoDate) return '';
    var parts = String(isoDate).split('-');
    if (parts.length !== 3) return '';
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() + (Number(days) || 0));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function todayISO() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function computeQuoteTotals(quote) {
    var items = Array.isArray(quote.items) ? quote.items : [];
    var subtotal = 0;
    var lineDiscountsTotal = 0;
    var hasLineDiscount = false;

    items.forEach(function (item) {
      var qty = Math.max(0, Number(item.qty) || 0);
      var price = Math.max(0, Number(item.unitPrice) || 0);
      var discPct = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
      var gross = qty * price;
      var lineDisc = gross * (discPct / 100);
      if (discPct > 0) hasLineDiscount = true;
      lineDiscountsTotal += lineDisc;
      subtotal += (gross - lineDisc);
    });

    var globalDiscValue = Math.max(0, Number(quote.discountValue) || 0);
    var globalDiscount = 0;
    if (quote.discountType === 'percent') {
      var pct = Math.min(100, globalDiscValue);
      globalDiscount = subtotal * (pct / 100);
    } else if (quote.discountType === 'fixed') {
      globalDiscount = Math.min(subtotal, globalDiscValue);
    }

    var netAfterDiscount = Math.max(0, subtotal - globalDiscount);

    var taxRate = 0;
    if (quote.taxMode === '21') taxRate = 21;
    else if (quote.taxMode === '10.5') taxRate = 10.5;
    else if (quote.taxMode === 'custom') taxRate = Math.max(0, Number(quote.taxRate) || 0);

    var taxAmount = netAfterDiscount * (taxRate / 100);
    var total = netAfterDiscount + taxAmount;

    return {
      subtotal: subtotal,
      lineDiscountsTotal: lineDiscountsTotal,
      hasLineDiscount: hasLineDiscount,
      globalDiscount: globalDiscount,
      netAfterDiscount: netAfterDiscount,
      taxRate: taxRate,
      taxAmount: taxAmount,
      total: total
    };
  }

  function generateId(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  global.ChauchaData = {
    CATEGORIES: CATEGORIES,
    DEFAULT_BUSINESS: DEFAULT_BUSINESS,
    DEFAULT_CATALOG: DEFAULT_CATALOG,
    QUICK_PRESETS: QUICK_PRESETS,
    getCategoryInfo: getCategoryInfo,
    getCurrencySymbol: getCurrencySymbol,
    formatMoney: formatMoney,
    formatDateAR: formatDateAR,
    addDaysToISO: addDaysToISO,
    todayISO: todayISO,
    computeQuoteTotals: computeQuoteTotals,
    generateId: generateId
  };
})(window);
