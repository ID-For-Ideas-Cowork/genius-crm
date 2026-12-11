const crypto = require('crypto')

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 8

/**
 * Genera un código aleatorio de 8 caracteres sin letras/números confusos (0/O, 1/I)
 * y garantiza que no exista en la colección actual.
 *
 * @param {Set<string>} existingCodes - Conjunto de códigos ya asignados
 * @returns {string} Código único de descuento
 */
function generateUniqueDiscountCode(existingCodes = new Set()) {
  let code = ''

  do {
    code = ''
    for (let i = 0; i < CODE_LENGTH; i++) {
      const randomIndex = crypto.randomInt(0, ALPHABET.length)
      code += ALPHABET[randomIndex]
    }
  } while (existingCodes.has(code))

  return code
}

module.exports = {
  generateUniqueDiscountCode
}