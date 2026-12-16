const express = require('express')
const router = express.Router()
const landingService = require('../services/landingService')

/**
 * @swagger
 * /api/leads:
 *   get:
 *     summary: Listar todos los leads (opcionalmente filtrados por cliente)
 *     tags: [Leads]
 *     parameters:
 *       - in: query
 *         name: client
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtrar leads por nombre de cliente asociado a la landing (ej. SuenoSimple)
 *     responses:
 *       200:
 *         description: Lista de leads
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Lead'
 */
router.get('/', (req, res, next) => {
  try {
    res.json(landingService.getLeadsByClient(req.query.client))
  } catch (err) {
    next(err)
  }
})

module.exports = router