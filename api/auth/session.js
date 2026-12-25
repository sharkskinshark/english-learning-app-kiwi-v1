const { sendJson, methodNotAllowed, readJsonBody } = require('../_lib/http.js');
const { getSessionFromRequest, issueSessionCookie } = require('../_lib/session.js');
const {
  ensureSchema,
  getUserById,
  getIdentityProfileByUserId,
  registerOrValidateIdentityProfile
} = require('../_lib/db.js');

function serializeIdentityProfile(profile) {
  if (!profile) return null;
  return {
    nickname: profile.nickname,
    // Only accounts registered before the birthday field was removed have one.
    ...(profile.birthday ? { birthday: profile.birthday } : {}),
    googleEmail: profile.google_email,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return methodNotAllowed(res, ['GET', 'POST']);
  }

  try {
    const session = getSessionFromRequest(req);
    const userId = Number(session?.uid || 0);

    if (!userId) {
      return sendJson(res, 200, { authenticated: false, user: null });
    }

    await ensureSchema();
    const user = await getUserById(userId);
    if (!user) {
      return sendJson(res, 200, { authenticated: false, user: null });
    }

    if (req.method === 'GET') {
      const identityProfile = await getIdentityProfileByUserId(user.id);
      issueSessionCookie(res, user);
      return sendJson(res, 200, {
        authenticated: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatar_url || ''
        },
        identityProfile: serializeIdentityProfile(identityProfile)
      });
    }

    const body = await readJsonBody(req);
    const action = typeof body?.action === 'string' ? body.action.trim().toLowerCase() : '';

    if (action === 'me') {
      const profile = await getIdentityProfileByUserId(user.id);
      return sendJson(res, 200, { ok: true, profile: serializeIdentityProfile(profile) });
    }

    const nickname = typeof body?.nickname === 'string' ? body.nickname.trim() : '';

    if (!nickname) {
      return sendJson(res, 400, { error: 'Missing nickname.', reason: 'missing-nickname' });
    }

    if (action === 'register') {
      const result = await registerOrValidateIdentityProfile({
        userId: user.id,
        nickname,
        googleEmail: user.email
      });

      if (!result?.ok) {
        const reason = result?.reason || 'identity-conflict';
        const reasonMessageMap = {
          'nickname-taken': '此暱稱已被其他人註冊。',
          'email-taken': '此 Gmail 已綁定其他帳號。',
          'nickname-mismatch': '此 Gmail 已綁定其他暱稱，無法更換。',
          'email-mismatch': '此暱稱已綁定其他 Gmail，無法更換。',
          'identity-conflict': '身份資料衝突，請確認暱稱與 Gmail 是否一致。'
        };

        return sendJson(res, 409, {
          error: reasonMessageMap[reason] || reasonMessageMap['identity-conflict'],
          reason
        });
      }

      return sendJson(res, 200, {
        ok: true,
        created: !!result.created,
        profile: serializeIdentityProfile(result.profile)
      });
    }

    return sendJson(res, 400, { error: 'Unsupported action.', reason: 'unsupported-action' });
  } catch (error) {
    return sendJson(res, 500, { error: error?.message || 'Failed to read session.' });
  }
};
