# SwiftParcel – ITUE301 Set A

## Run
**MongoDB:** install locally (or use Atlas) and set `MONGO_URI` in `backend/.env`.

**Backend**
```
cd backend
npm install
npm run seed     # 3 hubs (1 non-operational) + agent: agent@swiftparcel.com / agent123
npm start        # http://localhost:5000
```
**Frontend**
```
cd frontend
npm install
npm run dev
```

## Richardson Maturity Model
Level 2. <write your 2-line justification: resources have their own URLs (/parcels, /hubs) and HTTP verbs + status codes are used correctly; no HATEOAS links are returned, so not Level 3.>

## Bundle size (npm run build)
| Build | Main JS bundle size |
|---|---|
| Before lazy loading | ___ kB |
| After lazy loading | ___ kB |

## Cache timings – GET /api/v1/hubs
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| Average | | |

Interpretation: <one sentence using your own numbers>

## Scaling analysis
<Write in your own words, 3-5 lines. Points to cover: each of the 3 instances has its own node-cache, so caches go out of sync and invalidation on one instance does not clear the others -> use Redis as a shared cache. EventEmitter lives inside one process, so events are lost if that instance crashes and cannot be shared across instances -> use a message queue (RabbitMQ / Kafka / BullMQ). Link to stateless design: keep no state in process memory so any instance can serve any request.>
