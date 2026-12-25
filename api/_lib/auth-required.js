const { getSessionFromRequest } = require('./session.js');
const { ensureSchema, getUserById, getIdentityProfileByUserId } = require('./db.js');

async function requireUser(req) {
  const session = getSessionFromRequest(req);
  if (!session?.uid) return null;

  await ensureSchema();
  return await getUserById(session.uid);
}

async function isRegistered(user) {
  return !!(await getIdentityProfileByUserId(user.id));
}

module.exports = {
  requireUser,
  isRegistered
};
