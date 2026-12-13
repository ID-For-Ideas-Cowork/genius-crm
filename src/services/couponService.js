const db = require('../data/db')

function getByCode(code) {
  let coupon = null;

  if (code && code.trim() !== '') {
    const normalizedCode = code.trim().toLowerCase()

    coupon = db.coupons.find(c => c.code && c.code.toLowerCase() === normalizedCode);

    if (!coupon) {
      const err = new Error(`Coupon not found: ${code}`)
      err.statusCode = 404
      throw err
    }

    if(coupon.used === false) {
        return coupon;
    }

    const err = new Error(`Coupon already used: ${code}`)
    err.statusCode = 409
    throw err
  }
}

function usedCupon(data) {
  const coupon = getByCode(data.code);

  if (!coupon) {
    const err = new Error(`Coupon not found: ${data.code}`)
    err.statusCode = 404
    throw err
  }
  coupon.used = true;
  coupon.redemptionDate = new Date().toISOString();

  return coupon;
}

module.exports = {
  getByCode,
  usedCupon
}
