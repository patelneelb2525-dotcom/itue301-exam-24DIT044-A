// charge = 50 + 20 * weightKg; x1.5 for express; rounded
export const calcCharge = (weightKg, serviceType) =>
  Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
