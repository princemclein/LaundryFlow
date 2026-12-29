import createApp from '../server/app.js';
import db from '../server/db.js';

const origin = process.env.CLIENT_ORIGIN;
if (!origin?.startsWith('https://') || new URL(origin).origin !== origin) {
  throw new Error('Set CLIENT_ORIGIN to the deployed HTTPS origin without a trailing slash.');
}

export default createApp(db.createPool(process.env.DATABASE_URL), origin);
