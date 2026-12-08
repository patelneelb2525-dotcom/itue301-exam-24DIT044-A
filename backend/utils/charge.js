// charge = 50 + 20 * weightKg; x1.5 for express; rounded to nearest rupee
module.exports = (weightKg, serviceType) =>
  Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
