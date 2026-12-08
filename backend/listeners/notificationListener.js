const parcelEvents = require('../events/parcelEvents');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} -> SMS for ${trackingId} (${destinationCity}, ${email})`);
    await delay(2000); // simulated SMS gateway
    console.log(`[NOTIFY] done ${new Date().toISOString()} -> ${trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] failed:', err.message); // never crash the server
  }
});
