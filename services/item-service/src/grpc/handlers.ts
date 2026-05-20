import { v4 as uuid } from 'uuid';
import db from '../models/db';
import { sendEvent } from '../kafka/producer';

export async function postItem(call: any, callback: any) {
  const { posted_by, type, name, location, contact } = call.request;

  if (!type || !name || !location || !contact) {
    return callback(null, { ok: false, message: 'fill in all fields' });
  }

  if (type !== 'lost' && type !== 'found') {
    return callback(null, { ok: false, message: 'type must be lost or found' });
  }

  const id = uuid();
  const created_at = new Date().toISOString();

  db.prepare(`
    INSERT INTO items (id, posted_by, type, name, location, contact, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'available', ?)
  `).run(id, posted_by, type, name, location, contact, created_at);

  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id);

  // tell kafka that a new item was posted
  await sendEvent('item.posted', {
    itemId: id,
    type,
    name,
    location,
    postedBy: posted_by,
  });

  callback(null, { ok: true, message: 'item posted!', item });
}

export function listItems(call: any, callback: any) {
  const { type } = call.request;

  let items;
  if (type && type !== '') {
    items = db.prepare('SELECT * FROM items WHERE type = ? ORDER BY created_at DESC').all(type);
  } else {
    items = db.prepare('SELECT * FROM items ORDER BY created_at DESC').all();
  }

  callback(null, { ok: true, items });
}

export async function claimItem(call: any, callback: any) {
  const { item_id, claimed_by } = call.request;

  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(item_id) as any;
  if (!item) {
    return callback(null, { ok: false, message: 'item not found' });
  }

  if (item.status === 'claimed') {
    return callback(null, { ok: false, message: 'already claimed by someone else' });
  }

  if (item.posted_by === claimed_by) {
    return callback(null, { ok: false, message: "you can't claim your own item" });
  }

  db.prepare('UPDATE items SET status = ?, claimed_by = ? WHERE id = ?')
    .run('claimed', claimed_by, item_id);

  // notify via kafka - the notification service will pick this up
  await sendEvent('item.claimed', {
    itemId: item_id,
    itemName: item.name,
    postedBy: item.posted_by,
    claimedBy: claimed_by,
  });

  callback(null, { ok: true, message: 'item claimed! contact the poster' });
}

export function deleteItem(call: any, callback: any) {
  const { item_id, user_id } = call.request;

  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(item_id) as any;
  if (!item) {
    return callback(null, { ok: false, message: 'item not found' });
  }

  if (item.posted_by !== user_id) {
    return callback(null, { ok: false, message: 'you can only delete your own posts' });
  }

  db.prepare('DELETE FROM items WHERE id = ?').run(item_id);
  callback(null, { ok: true, message: 'deleted' });
}
