import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is required');
  process.exit(1);
}

const outputDir = process.argv[2] || path.resolve('migration-export');
const collections = ['students', 'batches', 'subjectfees', 'courses', 'lessons', 'settings'];

const normalize = (value) => {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object' && typeof value.toHexString === 'function') return value.toHexString();
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalize(item)]));
  }
  return value;
};

try {
  await mongoose.connect(uri);
  fs.mkdirSync(outputDir, { recursive: true });
  for (const name of collections) {
    const documents = await mongoose.connection.db.collection(name).find({}).toArray();
    fs.writeFileSync(path.join(outputDir, `${name}.json`), JSON.stringify(documents.map(normalize), null, 2));
  }
  console.log(`Exported MongoDB collections to ${outputDir}`);
} catch (error) {
  console.error('MongoDB export failed');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
