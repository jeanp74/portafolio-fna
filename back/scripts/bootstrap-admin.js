import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { query, pool } from '../src/db/pool.js';

dotenv.config();

async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const nombre = process.env.ADMIN_NAME || 'Administrador';

  if (!email || !password) {
    throw new Error('Define ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await query(
    `INSERT INTO users (email, password_hash, nombre)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
     SET password_hash = EXCLUDED.password_hash,
         nombre = EXCLUDED.nombre,
         updated_at = NOW()`,
    [email.toLowerCase(), passwordHash, nombre],
  );

  console.log(`Usuario inicial listo para ${email}`);
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
