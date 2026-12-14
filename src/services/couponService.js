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

function findByEmail(email) {
  if (email) {
    const normalizedEmail = email.trim().toLowerCase()

    const couponExists = db.coupons.find(coupon => coupon.clientEmail === normalizedEmail);

    if (couponExists) {
      const err = new Error(`Coupon used for email: ${email}`)
      err.statusCode = 409
      throw err
    }
  }
}

function findByPhone(phone) {
  if (phone) {
    const normalizedPhone = phone.trim()

    const couponExists = db.coupons.find(coupon => coupon.clientPhone === normalizedPhone);

    if (couponExists) {
      const err = new Error(`Coupon used for phone: ${phone}`)
      err.statusCode = 409
      throw err
    }
  }
}

function usedCupon(data, ip) {
  findByEmail(data.email);
  findByPhone(data.phone);

  const coupon = {
    id: db.nextCouponId++,
    code: data.code + data.phone,
    discount: 10,
    used: true,
    landingId: data.landingId,
    clientEmail: data.email,
    clientPhone: data.phone,
    redemptionDate: new Date().toISOString(),
    redemptionIp: ip
  };

  db.coupons.push(coupon);

  db.save();

  return coupon;
}

function findClientOrLanding(clientEmail, landingId) {
  let coupons = db.coupons

  if (clientEmail) {
    const normalizedClientEmail = clientEmail.trim().toLowerCase()

    coupons = coupons.filter(
      coupon =>
        coupon.clientEmail &&
        coupon.clientEmail.toLowerCase() === normalizedClientEmail
    )
  }

  return coupons
}

function getSummary(clientEmail, landingId) {
  let coupons = db.coupons

  if (clientEmail) {
    const normalizedClientEmail = clientEmail.trim().toLowerCase()

    coupons = coupons.filter(
      coupon =>
        coupon.clientEmail &&
        coupon.clientEmail.toLowerCase() === normalizedClientEmail
    )
  }

  if (landingId !== null) {
    const normalizedLandingId = Number(landingId)
    coupons = coupons.filter(coupon => coupon.landingId === normalizedLandingId)
  }

  const total = coupons.length
  const redeemed = coupons.filter(coupon => coupon.used === true).length
  const redemptionRate = total === 0 ? 0 : Number(((redeemed / total) * 100).toFixed(2))

  return {
    total,
    redeemed,
    redemptionRate
  }
}

module.exports = {
  getByCode,
  usedCupon,
  findClientOrLanding,
  getSummary
}
