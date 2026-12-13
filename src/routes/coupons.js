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
    const coupon = couponService.usedCupon(req.body)
    res.status(201).json(coupon)
  } catch (err) {
    next(err)
  }
})

module.exports = router