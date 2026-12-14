const express = require('express')
const router = express.Router()
const couponService = require('../services/couponService')

/**
 * @swagger
 * /api/coupons:
 *   get:
 *     summary: Obtener un cupon dado un Code
 *     tags: [Coupons]
 *     parameters:
 *       - in: query
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Codigo (ej. HOTSALE2026)
 *     responses:
 *       200:
 *         description: Cupon encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Coupon'
 *       409:
 *         description: Cupon canjeado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Cupon no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 *     summary: Canjear un cupon
 *     tags: [Coupons]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RedeemCouponRequest'
 *           example:
 *             code: "HOTSALE2026"
 *     responses:
 *       201:
 *         description: Cupon creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Coupon'
 *       404:
 *         description: Cupon no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', (req, res, next) => {
  try {
    // Obtener IP del Request
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress
    const coupon = couponService.usedCupon(req.body, ip)
    res.status(201).json(coupon)
  } catch (err) {
    next(err)
  }
})

/**
 * @swagger
 * /api/coupons/find:
 *   get:
 *     summary: Busca cupones para un Cliente y/o Landing
 *     tags: [Coupons]
 *     parameters:
 *       - in: query
 *         name: clientEmail
 *         required: true
 *         schema:
 *           type: string
 *         description: clientEmail (ej. "maria@example.com")
 *       - in: query
 *         name: landingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Landing (ej. 1)
 *     responses:
 *       201:
 *         description: Cupon creado
 *         content:
 *            application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Coupon'
 */
router.get('/find', (req, res, next) => {
  try {
    const coupons = couponService.findClientOrLanding(req.query.clientEmail, req.query.landingId)
    res.json(coupons)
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
 *     responses:
 *       200:
 *         description: Resumen de cupones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 3
 *                 redeemed:
 *                   type: integer
 *                   example: 2
 *                 redemptionRate:
 *                   type: number
 *                   description: Tasa de canje en porcentaje
 *                   example: 66.67
 */
router.get('/summary', (req, res, next) => {
  try {
    res.json(couponService.getSummary(req.query.clientEmail, req.query.landingId ?? null))
  } catch (err) {
    next(err)
  }
})

module.exports = router