const router = require('express').Router();
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const calcCharge = require('../utils/charge');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const makeTrackingId = () => 'SP' + Date.now() + Math.floor(1000 + Math.random() * 9000);

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational)
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });

    const parcel = await Parcel.create({
      trackingId: makeTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge: calcCharge(weightKg, serviceType) // client-sent charge ignored
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown'
    });

    res.status(201).json({ success: true, data: parcel }); // not waiting for notification
  } catch (err) { next(err); }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcels });
  } catch (err) { next(err); }
});

router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== req.user.id)
      return res.status(403).json({ success: false, message: 'You can cancel only your own parcel' });
    if (parcel.status !== 'booked')
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) { next(err); }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const current = FLOW.indexOf(parcel.status);
    if (current === -1 || current === FLOW.length - 1)
      return res.status(400).json({ success: false, message: `Cannot move a ${parcel.status} parcel forward` });
    const next_ = req.body.status || FLOW[current + 1];
    if (FLOW.indexOf(next_) !== current + 1)
      return res.status(400).json({ success: false, message: `Invalid move: ${parcel.status} -> ${next_}. Next allowed: ${FLOW[current + 1]}` });
    parcel.status = next_;
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (err) { next(err); }
});

module.exports = router;
