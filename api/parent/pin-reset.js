const { sendJson, methodNotAllowed, readJsonBody } = require('../_lib/http.js');
const { requireUser } = require('../_lib/auth-required.js');
const { isMailReady, sendMail } = require('../_lib/mail.js');
const {
  ensurePinResetSchema, normalizeEmail, isEmail, getParentEmail, addCode, deleteCode, closeOlderCodes, useCode
} = require('../_lib/pinreset.js');

const describeMail = code => [
  `重設碼：${code}`,
  '',
  '請在 Kiwi 英文練習的「忘記密碼」輸入這組重設碼，再設定新的家長密碼。',
  '重設碼 30 分鐘內有效，只能用一次。',
  '',
  '如果不是您申請的，可能是孩子按到了。不用做任何事，密碼不會改變，也請不要把重設碼告訴孩子。'
].join('\n');

async function mailCode(res, user, body) {
  const email = normalizeEmail(body.email);
  if (!isEmail(email)) return sendJson(res, 400, { reason: 'email' });
  if (!isMailReady()) return sendJson(res, 503, { reason: 'not-ready' });
  // The answer does not say whether it is the registered one: a child could try addresses.
  if (email !== await getParentEmail(user.id)) return sendJson(res, 200, { ok: true });

  const added = await addCode(user.id);
  if (!added) return sendJson(res, 429, { reason: 'limit' });
  try {
    await sendMail(email, 'Kiwi 英文練習：家長密碼的重設碼', describeMail(added.code));
  } catch (error) {
    console.error('The reset code was not mailed:', error);
    await deleteCode(added.id);
    return sendJson(res, 502, { reason: 'mail' });
  }
  await closeOlderCodes(user.id, added.id);
  return sendJson(res, 200, { ok: true });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  try {
    const user = await requireUser(req);
    if (!user) return sendJson(res, 401, { reason: 'signed-out' });
    await ensurePinResetSchema();

    const body = await readJsonBody(req);
    if (body.action === 'mail') return await mailCode(res, user, body);
    if (body.action === 'use') {
      return await useCode(user.id, body.code) ? sendJson(res, 200, { ok: true }) : sendJson(res, 403, { reason: 'code' });
    }
    return sendJson(res, 400, { reason: 'action' });
  } catch (error) {
    console.error('PIN reset failed:', error);
    return sendJson(res, 500, { reason: 'server' });
  }
};
