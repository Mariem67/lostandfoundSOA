import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import db from '../models/db';

const SECRET = process.env.JWT_SECRET || 'mysecret123';

export function register(call: any, callback: any) {
  const { name, email, password } = call.request;

  if (!name || !email || !password) {
    return callback(null, { ok: false, message: 'all fields are required' });
  }

  // check if email already taken
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return callback(null, { ok: false, message: 'email already in use' });
  }

  const id = uuid();
  const hashed = bcrypt.hashSync(password, 10);
  const created_at = new Date().toISOString();

  db.prepare('INSERT INTO users (id, name, email, password, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, name, email, hashed, created_at);

  const token = jwt.sign({ userId: id, name }, SECRET, { expiresIn: '7d' });

  console.log('new user registered:', email);
  callback(null, { ok: true, message: 'registered!', token, user_id: id, name });
}

export function login(call: any, callback: any) {
  const { email, password } = call.request;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
  if (!user) {
    return callback(null, { ok: false, message: 'wrong email or password' });
  }

  const match = bcrypt.compareSync(password, user.password);
  if (!match) {
    return callback(null, { ok: false, message: 'wrong email or password' });
  }

  const token = jwt.sign({ userId: user.id, name: user.name }, SECRET, { expiresIn: '7d' });

  console.log('user logged in:', email);
  callback(null, { ok: true, message: 'welcome back!', token, user_id: user.id, name: user.name });
}

export function validateToken(call: any, callback: any) {
  try {
    const decoded = jwt.verify(call.request.token, SECRET) as any;
    callback(null, { ok: true, user_id: decoded.userId, name: decoded.name });
  } catch {
    callback(null, { ok: false, user_id: '', name: '' });
  }
}
