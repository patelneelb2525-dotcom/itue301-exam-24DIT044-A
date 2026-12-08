const router = require('express').Router();
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const cache = new NodeCache({ stdTTL: 60 });
const KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }
    const hubs = await Hub.find().lean();
    cache.set(KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: hubs });
  } catch (err) { next(err); }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(KEY); // invalidate
    res.status(200).json({ success: true, data: hub });
  } catch (err) { next(err); }
});

module.exports = router;
