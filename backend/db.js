import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(__dirname, 'careerboost.json');
const adapter = new JSONFile(file);

const defaultData = {
  users: [],
  resumes: [],
  jobs: [],
  interviewSessions: [],
  atsAnalyses: [],
  counters: { users: 0, resumes: 0, jobs: 0, interviewSessions: 0, atsAnalyses: 0 },
};

const low = new Low(adapter, defaultData);
await low.read();
low.data ||= structuredClone(defaultData);
// Backfill any collections/counters added in later versions of the schema
for (const key of Object.keys(defaultData)) {
  if (low.data[key] === undefined) low.data[key] = structuredClone(defaultData[key]);
}
for (const key of Object.keys(defaultData.counters)) {
  if (low.data.counters[key] === undefined) low.data.counters[key] = 0;
}
await low.write();

function nextId(collection) {
  low.data.counters[collection] = (low.data.counters[collection] || 0) + 1;
  return low.data.counters[collection];
}

const now = () => new Date().toISOString();

export const db = {
  async insert(collection, record) {
    const id = nextId(collection);
    const full = { id, created_at: now(), updated_at: now(), ...record, id };
    low.data[collection].push(full);
    await low.write();
    return full;
  },

  find(collection, predicate) {
    return low.data[collection].filter(predicate);
  },

  findOne(collection, predicate) {
    return low.data[collection].find(predicate) || null;
  },

  async update(collection, id, updates) {
    const item = low.data[collection].find((r) => r.id === Number(id));
    if (!item) return null;
    Object.assign(item, updates, { updated_at: now() });
    await low.write();
    return item;
  },

  async remove(collection, predicate) {
    const before = low.data[collection].length;
    low.data[collection] = low.data[collection].filter((r) => !predicate(r));
    await low.write();
    return before - low.data[collection].length;
  },
};

export default db;
