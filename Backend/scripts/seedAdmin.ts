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
    process.env.ADMIN_NAME?.trim() ||
    process.env.SEED_ADMIN_NAME?.trim() ||
    'T.S Power Tools Administrator';
  const email = await promptIfMissing(
    process.env.ADMIN_EMAIL ||
      process.env.ADMIN_USERNAME ||
      process.env.SEED_ADMIN_EMAIL,
    'Enter Admin Email'
  );
  const password = await promptIfMissing(
    process.env.ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD,
    'Enter Admin Password (min 8 chars)'
  );

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('A valid email address is required.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  await connectDatabase();

  const shouldSync =
    process.argv.includes('--sync') ||
    process.env.SEED_ADMIN_SYNC === 'true';

  const normalizedEmail = email.toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail }).select(
    '+password'
  );

  if (existing) {
    if (shouldSync) {
      existing.name = name;
      existing.password = password;
      existing.isActive = true;
      await existing.save();
      console.info(
        `[SeedAdmin] Updated admin name and password for ${normalizedEmail}.`
      );
    } else {
      console.info(
        `[SeedAdmin] Admin account already exists for ${normalizedEmail}. Pass --sync to update credentials from .env.`
      );
    }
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
