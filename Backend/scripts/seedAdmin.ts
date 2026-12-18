import dotenv from 'dotenv';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { Admin } from '../src/models';

dotenv.config();

async function promptIfMissing(
  current: string | undefined,
  label: string
): Promise<string> {
  if (current && current.trim()) return current.trim();
  const rl = readline.createInterface({ input, output });
  try {
    const answer = await rl.question(`${label}: `);
    return answer.trim();
  } finally {
    rl.close();
  }
}

async function seedAdmin() {
  const name =
    process.env.SEED_ADMIN_NAME?.trim() || 'T.S Power Tools Administrator';
  const email = await promptIfMissing(
    process.env.SEED_ADMIN_EMAIL,
    'Enter Admin Email'
  );
  const password = await promptIfMissing(
    process.env.SEED_ADMIN_PASSWORD,
    'Enter Admin Password (min 8 chars)'
  );

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('A valid email address is required.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  await connectDatabase();

  const normalizedEmail = email.toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail });

  if (existing) {
    console.info(
      `[SeedAdmin] Admin account already exists for ${normalizedEmail}. Skipping creation.`
    );
  } else {
    await Admin.create({
      name,
      email: normalizedEmail,
      password,
      role: 'super_admin',
      isActive: true,
    });
    console.info(`[SeedAdmin] Super admin created for ${normalizedEmail}`);
  }
}

seedAdmin()
  .then(async () => {
    await disconnectDatabase();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[SeedAdmin] Error:', err instanceof Error ? err.message : err);
    await disconnectDatabase();
    process.exit(1);
  });
