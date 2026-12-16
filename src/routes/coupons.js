const express = require('express')
const router = express.Router()
const couponService = require('../services/couponService')

/**
 * @swagger
 * /api/coupons:
 *   get:
 *     summary: Consultar el estado de un cupón por código
 *     tags: [Coupons]
 *     parameters:
 *       - in: query
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Código de descuento de 8 caracteres (ej. LDGKUQDK)
 *     responses:
 *       200:
 *         description: Estado del cupón (disponible o canjeado)
 *         content:
 *           application/json:
 *             example:
 *               code: "LDGKUQDK"
 *               status: "disponible"
 *               used: false
 *               discount: 10
 *               landingId: 5
 *               client: "SuenoSimple"
 *               leadId: 4
 *               leadEmail: "persistencia@gmail.com"
 *               issuedAt: "2026-12-11T16:41:47.943Z"
 *               redeemedAt: null
 *       400:
 *         description: Código no enviado o vacío
 *       404:
 *         description: Cupón no encontrado
 */
router.get('/', (req, res, next) => {
  try {
    res.json(couponService.getByCode(req.query.code))
  } catch (err) {
    next(err)
  }
})

/**
 * @swagger
 * /api/coupons:
 *   post:
 *     summary: Canjear un cupón existente
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *             properties:
 *               code:
 *                 type: string
 *           example:
 *             code: "LDGKUQDK"
 *     responses:
 *       200:
 *         description: Cupón canjeado exitosamente
 *       400:
 *         description: Código no enviado o vacío
 *       404:
 *         description: Cupón no encontrado
 *       409:
 *         description: El cupón ya fue canjeado previamente
 */
router.post('/', (req, res, next) => {
  try {
    const code = req.body?.code || req.query?.code
    const coupon = couponService.redeemCoupon(code)
    res.status(200).json(coupon)
  } catch (err) {
    next(err)
  }
})

/**
 * @swagger
 * /api/coupons/summary:
 *   get:
 *     summary: Resumen de cupones emitidos, canjeados y tasa de canje
 *     tags: [Coupons]
 *     parameters:
 *       - in: query
 *         name: client
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre del cliente (ej. SuenoSimple)
 *       - in: query
 *         name: landingId
 *         required: false
 *         schema:
 *           type: integer
 *         description: ID opcional de la landing para filtrar (ej. 5)
 *     responses:
 *       200:
 *         description: Métricas de emisión y canje
 *         content:
 *           application/json:
 *             example:
 *               client: "SuenoSimple"
 *               landingId: null
 *               total: 4
 *               redeemed: 1
 *               redemptionRate: 25
 *       400:
 *         description: El parámetro client es obligatorio
 */
router.get('/summary', (req, res, next) => {
  try {
    res.json(couponService.getSummary(req.query.client, req.query.landingId ?? null))
  } catch (err) {
    next(err)
  }
})

module.exports = router