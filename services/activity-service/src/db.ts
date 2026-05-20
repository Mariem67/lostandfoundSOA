// RxDB is a NoSQL reactive database
// we use it here as required by the cahier de charges (NoSQL for at least one service)
// RxDB stores data as JSON documents - no tables, no SQL

import { createRxDatabase, addRxPlugin } from 'rxdb';
import { getRxStorageMemory } from 'rxdb/plugins/storage-memory';
import { RxDBQueryBuilderPlugin } from 'rxdb/plugins/query-builder';

addRxPlugin(RxDBQueryBuilderPlugin);

// schema for an activity document
const activitySchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:         { type: 'string', maxLength: 100 },
    event_type: { type: 'string' },  // "item_posted" or "item_claimed"
    item_name:  { type: 'string' },
    item_type:  { type: 'string' },  // "lost" or "found"
    location:   { type: 'string' },
    user_id:    { type: 'string' },
    created_at: { type: 'string' },
  },
  required: ['id', 'event_type', 'item_name', 'created_at'],
};

let db: any = null;

export async function getDb() {
  if (db) return db;

  db = await createRxDatabase({
    name: 'activitydb',
    storage: getRxStorageMemory(), // in-memory for simplicity
                                   // in production you'd use a persistent adapter
  });

  await db.addCollections({
    activities: { schema: activitySchema },
  });

  console.log('RxDB (NoSQL) database ready');
  return db;
}

export async function insertActivity(data: {
  id: string;
  event_type: string;
  item_name:  string;
  item_type:  string;
  location:   string;
  user_id:    string;
  created_at: string;
}) {
  const database = await getDb();
  await database.activities.insert(data);
}

export async function getRecentActivities(limit: number) {
  const database = await getDb();
  const docs = await database.activities
    .find()
    .sort({ created_at: 'desc' })
    .limit(limit)
    .exec();
  return docs.map((d: any) => d.toJSON());
}

export async function getStats() {
  const database = await getDb();
  const all = await database.activities.find().exec();

  const total_posted  = all.filter((d: any) => d.event_type === 'item_posted').length;
  const total_claimed = all.filter((d: any) => d.event_type === 'item_claimed').length;
  const lost_count    = all.filter((d: any) => d.item_type === 'lost').length;
  const found_count   = all.filter((d: any) => d.item_type === 'found').length;

  return { total_posted, total_claimed, lost_count, found_count };
}
