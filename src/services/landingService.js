const db = require('../data/db')
const templateService = require('./templateService')
const { generateUniqueDiscountCode } = require('../utils/discountCode')

function getAllLandings(client) {
  let landings = db.landings

  if (client && client.trim() !== '') {
    const normalizedClient = client.trim().toLowerCase()
    landings = landings.filter(
      l => l.client && l.client.toLowerCase() === normalizedClient
    )
  }

  return landings.map(landing => ({
    ...landing,
    leadCount: db.leads.filter(lead => lead.landingId === landing.id).length
  }))
}

function getLeadsSummary() {
  return db.landings.map(landing => ({
    landingId: landing.id,
    name: landing.name,
    client: landing.client,
    leadCount: db.leads.filter(lead => lead.landingId === landing.id).length
  }))
}

function getLandingById(id) {
  const landing = db.landings.find(l => l.id === Number(id))
  if (!landing) {
    const err = new Error(`Landing not found: ${id}`)
    err.statusCode = 404
    throw err
  }
  return landing
}

function createLanding(data) {
  const template = templateService.getTemplateById(data.templateId)

  const landing = {
    id: db.nextLandingId++,
    templateId: template.id,
    name: data.name,
    client: data.client,
    status: 'draft',
    fields: data.fields || {},
    createdAt: new Date().toISOString()
  }

  db.landings.push(landing)
  db.save()
  return landing
}

function getLandingPreview(id) {
  const landing = getLandingById(id)
  const template = templateService.getTemplateById(landing.templateId)

  let html = template.html

  Object.keys(landing.fields).forEach(key => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    html = html.replace(regex, landing.fields[key] || '')
  })

  html = html.replace(/\{\{clientName\}\}/g, landing.client || '')

  return html
}

function getLeadsByLanding(landingId, client) {
  const landing = getLandingById(landingId)

  if (client && client.trim() !== '') {
    const normalizedClient = client.trim().toLowerCase()
    if (!landing.client || landing.client.toLowerCase() !== normalizedClient) {
      return []
    }
  }

  return db.leads.filter(l => l.landingId === Number(landingId))
}

function getLeadsByClient(client) {
  if (!client || client.trim() === '') {
    return db.leads
  }

  const normalizedClient = client.trim().toLowerCase()
  const clientLandingIds = new Set(
    db.landings
      .filter(l => l.client && l.client.toLowerCase() === normalizedClient)
      .map(l => l.id)
  )

  return db.leads.filter(lead => clientLandingIds.has(lead.landingId))
}

function createLead(landingId, data = {}) {
  getLandingById(landingId)

  const name = String(data.name || '').trim()
  const normalizedEmail = String(data.email || '').trim().toLowerCase()

  if (!name) {
    const err = new Error('El nombre es obligatorio')
    err.statusCode = 400
    throw err
  }

  if (!normalizedEmail) {
    const err = new Error('El correo electrónico es obligatorio')
    err.statusCode = 400
    throw err
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(normalizedEmail)) {
    const err = new Error('Formato de correo electrónico inválido')
    err.statusCode = 400
    throw err
  }

  const existingLeadForEmail = db.leads.find(
    l =>
      l.landingId === Number(landingId) &&
      String(l.email || '').trim().toLowerCase() === normalizedEmail
  )

  if (existingLeadForEmail) {
    const err = new Error('Ya se generó un código de descuento para este correo electrónico')
    err.statusCode = 409
    throw err
  }

  const existingCodes = new Set(
    db.leads
      .map(l => l.discountCode)
      .filter(Boolean)
  )

  const discountCode = generateUniqueDiscountCode(existingCodes)

  const lead = {
    id: db.nextLeadId++,
    landingId: Number(landingId),
    name,
    email: normalizedEmail,
    phone: data.phone ? String(data.phone).trim() : null,
    message: data.message ? String(data.message).trim() : null,
    discountCode,
    redeemedAt: null,
    createdAt: new Date().toISOString()
  }

  db.leads.push(lead)
  db.save()
  return lead
}

module.exports = {
  getAllLandings,
  getLeadsSummary,
  getLandingById,
  createLanding,
  getLandingPreview,
  getLeadsByLanding,
  getLeadsByClient,
  createLead
}