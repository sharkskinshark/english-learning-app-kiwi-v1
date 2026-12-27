// One-time codes for a forgotten parent PIN. The email of the parent is kept with the PIN in the
// uploaded records, see points.js, so nothing but the hash of the code is stored here.
const crypto = require('node:crypto');
const { sql } = require('@vercel/postgres');
const { getSessionSecret } = require('./session.js');
const { pullUserState } = require('./db.js');

const CODES_PER_DAY = 3; // per account
const CODES_PER_DAY_ALL = 50;
const CODE_TRIES = 5;

let schemaReady = false;

async function ensurePinResetSchema() {
  if (!schemaReady) {
    await sql`
      CREATE TABLE IF NOT EXISTS pin_reset_codes (
        id UUID PRIMARY KEY,
        user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        tries INT NOT NULL DEFAULT 0,
        closed_at TIMESTAMPTZ
      );
    `;
    schemaReady = true;
  }
  await sql`DELETE FROM pin_reset_codes WHERE created_at < NOW() - INTERVAL '30 days';`;
}

const normalizeEmail = value => String(value || '').trim().toLowerCase();
const isEmail = email => email.length <= 254 && /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(email);

async function getParentEmail(userId) {
  const email = normalizeEmail((await pullUserState(userId))?.state_json?.data?.englishAppRewards?.settings?.pin?.email);
  return isEmail(email) ? email : '';
}

const hashCode = (id, code) => crypto.createHmac('sha256', getSessionSecret()).update(`${id}:${code}`).digest('hex');

// Null when a limit is reached.
async function addCode(userId) {
  const id = crypto.randomUUID();
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  const { rows } = await sql`
    INSERT INTO pin_reset_codes (id, user_id, code_hash)
    SELECT ${id}::uuid, ${userId}::bigint, ${hashCode(id, code)}::text
    WHERE (SELECT COUNT(*) FROM pin_reset_codes WHERE user_id = ${userId}::bigint AND created_at > NOW() - INTERVAL '1 day') < ${CODES_PER_DAY}
      AND (SELECT COUNT(*) FROM pin_reset_codes WHERE created_at > NOW() - INTERVAL '1 day') < ${CODES_PER_DAY_ALL}
    RETURNING id;
  `;
  return rows[0] ? { id, code } : null;
}

const deleteCode = id => sql`DELETE FROM pin_reset_codes WHERE id = ${id};`;

// Only the newest code works. The ones before it still count for the limit of the day.
const closeOlderCodes = (userId, id) => sql`
  UPDATE pin_reset_codes SET closed_at = NOW() WHERE user_id = ${userId} AND id <> ${id} AND closed_at IS NULL;
`;

// Counts the try before it compares, so that tries at the same time cannot pass the limit.
async function useCode(userId, code) {
  const { rows } = await sql`
    UPDATE pin_reset_codes SET tries = tries + 1
    WHERE user_id = ${userId} AND closed_at IS NULL AND created_at > NOW() - INTERVAL '30 minutes' AND tries < ${CODE_TRIES}
    RETURNING id, code_hash;
  `;
  const match = rows.find(({ id, code_hash }) => code_hash === hashCode(id, String(code || '').trim()));
  if (!match) return false;
  const closed = await sql`UPDATE pin_reset_codes SET closed_at = NOW() WHERE id = ${match.id} AND closed_at IS NULL RETURNING id;`;
  return closed.rows.length > 0;
}

module.exports = {
  ensurePinResetSchema,
  normalizeEmail,
  isEmail,
  getParentEmail,
  addCode,
  deleteCode,
  closeOlderCodes,
  useCode
};
