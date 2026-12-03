import mongoose from 'mongoose';
let mongoConnected = false;
export async function connectDatabase() {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/work_tracker';
    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
        mongoConnected = true;
        console.log(`[DB] Connected to MongoDB at ${uri}`);
        return true;
    }
    catch (err) {
        mongoConnected = false;
        console.warn(`[DB] MongoDB unavailable (${err instanceof Error ? err.message : 'connection failed'}). Using persistent JSON store fallback at server/data/db.json.`);
        return false;
    }
}
export function isMongoConnected() {
    return mongoConnected && mongoose.connection.readyState === 1;
}
