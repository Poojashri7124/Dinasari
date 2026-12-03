import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db.js';
import { ensureSeeded } from './store/dataStore.js';
import apiRoutes from './routes/apiRoutes.js';
const PORT = Number(process.env.PORT) || 5000;
async function bootstrap() {
    await connectDatabase();
    await ensureSeeded();
    const app = express();
    app.use(cors());
    app.use(express.json());
    app.use('/api', apiRoutes);
    app.use((_req, res) => {
        res.status(404).json({ message: 'API endpoint not found' });
    });
    app.listen(PORT, () => {
        console.log(`[Server] PulseWork API listening on http://localhost:${PORT}`);
    });
}
bootstrap().catch((err) => {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
});
