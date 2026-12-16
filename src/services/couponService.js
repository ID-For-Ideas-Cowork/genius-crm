const db = require('../data/db')

function formatCoupon(lead) {
  const landing = db.landings.find(l => l.id === lead.landingId)
  const isRedeemed = Boolean(lead.redeemedAt)

  return {
    code: lead.discountCode,
    status: isRedeemed ? 'canjeado' : 'disponible',
    used: isRedeemed,
    discount: 10,
    landingId: lead.landingId,
    client: landing ? landing.client : null,
    leadId: lead.id,
    leadEmail: lead.email,
    issuedAt: lead.createdAt,
    redeemedAt: lead.redeemedAt || null
  }
}

function getByCode(code) {
  if (!code || String(code).trim() === '') {
    const err = new Error('El código es obligatorio')
    err.statusCode = 400
    throw err
  }

  const normalizedCode = String(code).trim().toUpperCase()
  const lead = db.leads.find(
    l => l.discountCode && l.discountCode.toUpperCase() === normalizedCode
  )

  if (!lead) {
    const err = new Error(`Código no encontrado: ${code}`)
    err.statusCode = 404
    throw err
  }

  return formatCoupon(lead)
}

function redeemCoupon(code) {
  if (!code || String(code).trim() === '') {
    const err = new Error('El código es obligatorio')
    err.statusCode = 400
    throw err
  }

  const normalizedCode = String(code).trim().toUpperCase()
  const lead = db.leads.find(
    l => l.discountCode && l.discountCode.toUpperCase() === normalizedCode
  )

  if (!lead) {
    const err = new Error(`Código no encontrado: ${code}`)
    err.statusCode = 404
    throw err
  }

  if (lead.redeemedAt) {
    const err = new Error(`El código ${normalizedCode} ya fue canjeado el ${lead.redeemedAt}`)
    err.statusCode = 409
    throw err
  }

  lead.redeemedAt = new Date().toISOString()
  db.save()

  return formatCoupon(lead)
}

function getSummary(client, landingId) {
  if (!client || String(client).trim() === '') {
    const err = new Error('El parámetro "client" es obligatorio')
    err.statusCode = 400
    throw err
  }

  const normalizedClient = String(client).trim().toLowerCase()
  const clientLandings = db.landings.filter(
    l => l.client && l.client.toLowerCase() === normalizedClient
  )
  const clientLandingIds = new Set(clientLandings.map(l => l.id))

  let issuedLeads = db.leads.filter(
    l => l.discountCode && clientLandingIds.has(l.landingId)
  )

  if (landingId !== null && landingId !== undefined && String(landingId).trim() !== '') {
    const parsedLandingId = Number(landingId)
    issuedLeads = issuedLeads.filter(l => l.landingId === parsedLandingId)
  }

  const total = issuedLeads.length
  const redeemed = issuedLeads.filter(l => Boolean(l.redeemedAt)).length
  const redemptionRate = total === 0 ? 0 : Number(((redeemed / total) * 100).toFixed(2))

  return {
    client: String(client).trim(),
    landingId: landingId ? Number(landingId) : null,
    total,
    redeemed,
    redemptionRate
  }
}

module.exports = {
  getByCode,
  redeemCoupon,
  getSummary
}