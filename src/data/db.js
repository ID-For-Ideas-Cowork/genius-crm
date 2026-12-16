const fs = require('fs')
const path = require('path')

const STORAGE_PATH = path.join(__dirname, 'storage.json')

const initialData = {
  nextLandingId: 7,
  nextLeadId: 4,
  nextCouponId: 4,
  landings: [
    {
      id: 1,
      templateId: 1,
      name: 'Hot Sale 2026 - SuenoSimple',
      client: 'SuenoSimple',
      status: 'active',
      fields: {
        title: 'Hot Sale 2026',
        subtitle: 'Hasta 50% off en colchones',
        ctaText: 'Ver ofertas',
        ctaUrl: 'https://suenosimple.com/hot-sale',
        eventDate: '2026-05-20',
        heroImageUrl: 'https://via.placeholder.com/1200x400'
      },
      createdAt: '2026-04-01T10:00:00.000Z'
    },
    {
      id: 2,
      templateId: 2,
      name: 'Lanzamiento Economica Pro 2026',
      client: 'SuenoSimple',
      status: 'active',
      fields: {
        productName: 'Colchon Economica Pro',
        productDescription: 'El mejor descanso al mejor precio. Foam de alta densidad, cobertura antihumedad.',
        price: '85000',
        originalPrice: '120000',
        ctaText: 'Comprarlo ahora',
        ctaUrl: 'https://suenosimple.com/economica-pro'
      },
      createdAt: '2026-03-15T09:00:00.000Z'
    },
    {
      id: 3,
      templateId: 3,
      name: 'Captacion leads - Newsletter SuenoSimple',
      client: 'SuenoSimple',
      status: 'draft',
      fields: {
        title: 'Dormir bien no es un lujo',
        description: 'Suscribite y recibí ofertas exclusivas antes que nadie. Solo por tiempo limitado.',
        ctaText: 'Quiero ofertas',
        privacyUrl: 'https://suenosimple.com/privacidad'
      },
      createdAt: '2026-04-10T14:00:00.000Z'
    },
    {
      id: 4,
      templateId: 1,
      name: 'Black Friday 2026 - TechStore',
      client: 'TechStore',
      status: 'draft',
      fields: {
        title: 'Black Friday TechStore',
        subtitle: 'Los mejores precios del año en tecnología',
        ctaText: 'Ver productos',
        ctaUrl: 'https://techstore.com/black-friday',
        eventDate: '2026-11-27',
        heroImageUrl: 'https://via.placeholder.com/1200x400'
      },
      createdAt: '2026-04-12T11:00:00.000Z'
    },
    {
      id: 5,
      templateId: 1,
      name: 'Día de la Madre - Promo Especial',
      client: 'SuenoSimple',
      status: 'active',
      fields: {
        title: 'Día de la Madre — Promo Especial',
        subtitle: 'Campaña estacional en colchones y sommiers',
        ctaText: 'Ver promoción',
        ctaUrl: 'http://127.0.0.1:5500/suenosimple/dia-de-la-madre.html',
        eventDate: '2026-11-20',
        heroImageUrl: 'https://via.placeholder.com/1200x400'
      },
      createdAt: '2026-11-20T10:00:00.000Z'
    },
    {
      id: 6,
      templateId: 1,
      name: 'Mundial 2026 - Match Sale',
      client: 'SuenoSimple',
      status: 'active',
      fields: {
        title: 'Mundial 2026 — Match Sale',
        subtitle: 'Campaña estacional y captación',
        ctaText: 'Participar ahora',
        ctaUrl: 'http://127.0.0.1:5500/suenosimple/mundial-2026/index.html',
        eventDate: '2026-11-22',
        heroImageUrl: 'https://via.placeholder.com/1200x400'
      },
      createdAt: '2026-11-22T10:00:00.000Z'
    }
  ],
  leads: [
    {
      id: 1,
      landingId: 3,
      name: 'Maria Gomez',
      email: 'maria@gmail.com',
      phone: '1134567890',
      message: null,
      createdAt: '2026-04-11T10:00:00.000Z'
    },
    {
      id: 2,
      landingId: 3,
      name: 'Juan Perez',
      email: 'juan.perez@gmail.com',
      phone: null,
      message: 'Quiero info del colchon matrimonial',
      createdAt: '2026-04-11T12:00:00.000Z'
    },
    {
      id: 3,
      landingId: 3,
      name: 'Laura Martinez',
      email: 'laura.m@hotmail.com',
      phone: '1145678901',
      message: null,
      createdAt: '2026-04-12T08:30:00.000Z'
    }
  ],
  coupons: [
    {
        id: 1,
        code: "HOTSALE2026",
        discount: 10,
        used: false,
        landingId: null,
        clientEmail: null,
        clientPhone: null,
        redemptionDate: "2026-04-15T14:30:00.000Z",
        redemptionIp: null
    },
    {
        id: 2,
        code: "HOTSALE1134567890",
        discount: 10,
        used: true,
        landingId: 1,
        clientEmail: "maria@example.com",
        clientPhone: "1134567890",
        redemptionDate: "2026-04-15T14:30:00.000Z",
        redemptionIp: "192.168.1.1"
    },
    {
        id: 3,
        code: "DECEMER1134567891",
        discount: 10,
        used: true,
        landingId: 1,
        clientEmail: "juan@example.com",
        clientPhone: "1134567891",
        redemptionDate: "2026-04-16T14:30:00.000Z",
        redemptionIp: "192.168.1.2"
    }
  ]
}

function loadDb() {
  try {
    if (fs.existsSync(STORAGE_PATH)) {
      const raw = fs.readFileSync(STORAGE_PATH, 'utf-8').trim()
      if (raw) {
        return JSON.parse(raw)
      }
    }
  } catch (err) {
    console.warn('storage.json inválido o vacío, regenerando desde initialData...')
  }

  const seeded = JSON.parse(JSON.stringify(initialData))
  fs.writeFileSync(STORAGE_PATH, JSON.stringify(seeded, null, 2), 'utf-8')
  return seeded
}

const db = loadDb()

db.save = function () {
  const { save, ...serializable } = db
  fs.writeFileSync(STORAGE_PATH, JSON.stringify(serializable, null, 2), 'utf-8')
}

module.exports = db