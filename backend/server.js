require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
require('./listeners/notificationListener'); // register listener once

const app = express();

app.use(requestLogger);                                   // 1. global logger
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());                                  // 2. body parser
app.use('/api/v1/auth', require('./routes/auth'));        // 3. routers
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use(notFound);                                        // 4. 404
app.use(errorHandler);                                    // 5. error handler (last)

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)));
