'use strict';
const http = require('http');
const { Router, createHandler } = require('./router');
const config = require('./config');

const session = require('./middleware/session');
const apiKey = require('./middleware/apiKey');
const rateLimit = require('./utils/rateLimit');

const authHandlers = require('./handlers/auth');
const twoFactorHandlers = require('./handlers/twoFactor');
const adminPartnerReportHandlers = require('./handlers/adminPartnerReports');
const adminWalletAuditHandlers = require('./handlers/adminWalletAudit');
const adminCardTraceHandlers = require('./handlers/adminCardTrace');
const adminAiHandlers = require('./handlers/adminAi');
const adminMonerails = require('./handlers/adminMonerails');
const fredaMailHandlers = require('./handlers/fredaMail');
const adminProfitHandlers = require('./handlers/adminProfit');
const adminTwoFactorHandlers = require('./handlers/adminTwoFactor');
const apiKeyHandlers = require('./handlers/apiKeys');
const paymentHandlers = require('./handlers/payments');
const payoutHandlers = require('./handlers/payouts');
const walletHandlers = require('./handlers/wallet');
const walletTopupHandlers = require('./handlers/walletTopup');
const cryptoWalletHandlers = require('./handlers/cryptoWallet');
const adminPaymentProblemHandlers = require('./handlers/adminPaymentProblems');
const accountHandlers = require('./handlers/account');
const billingHandlers = require('./handlers/billing');
const paymentLinkHandlers = require('./handlers/paymentLinks');
const cardHandlers = require('./handlers/cards');
const webhookHandlers = require('./handlers/webhooks');
const transactionsHandlers = require('./handlers/transactions');
const cardCheckoutHandlers = require('./handlers/cardCheckout');
const adminSettingsHandlers = require('./handlers/adminSettings');
const webhookEndpointHandlers = require('./handlers/webhookEndpoints');
const teamHandlers = require('./handlers/team');
const adminAuthHandlers = require('./handlers/adminAuth');
const adminVerificationHandlers = require('./handlers/adminVerifications');
const adminBlogHandlers = require('./handlers/adminBlog');
const adminMerchantHandlers = require('./handlers/adminMerchants');
const adminTeamHandlers = require('./handlers/adminTeam');
const blogHandlers = require('./handlers/blog');
const verificationHandlers = require('./handlers/verification');
const downloadHandlers = require('./handlers/downloads');
const disputeHandlers = require('./handlers/disputes');
const adminDisputeHandlers = require('./handlers/adminDisputes');
const gatewaySummaryHandlers = require('./handlers/gatewaySummary');
const issuingAccessHandlers = require('./handlers/issuingAccess');
const adminIssuingAccessHandlers = require('./handlers/adminIssuingAccess');
const adminDepositHandlers = require('./handlers/adminDeposits');
const adminMessageHandlers = require('./handlers/adminMessages');
const adminInboxHandlers = require('./handlers/adminInbox');
const adminCardHandlers = require('./handlers/adminCards');
const keyCheckHandlers = require('./handlers/keyCheck');
const adminSchemaHandlers = require('./handlers/adminSchema');
const adminProviderHandlers = require('./handlers/adminProvider');
const passwordResetHandlers = require('./handlers/passwordReset');
const assetHandlers = require('./handlers/assets');
const adminLinkHandlers = require('./handlers/adminLinks');
const sitemapHandlers = require('./handlers/sitemap');
const trackHandlers = require('./handlers/track');
const bankAccountHandlers = require('./handlers/bankAccount');
const adminBankPayoutHandlers = require('./handlers/adminBankPayouts');
const siteUrl = require('./services/siteUrl');
const walletSummaryHandlers = require('./handlers/walletSummary');
const contractHandlers = require('./handlers/contracts');
const adminSession = require('./middleware/adminSession');

const router = new Router();

// ---- Health ----
// The bare address of the API: a friendly answer instead of "Route inconnue." for anyone who opens it in a browser.
router.get('/', async () => ({ status: 200, body: { service: 'Freda Pay Issuing API', status: 'ok', health: '/health', docs: 'https://issuing.fredapay.com/docs' } }));
router.get('/health', async () => ({ status: 200, body: { ok: true, service: 'freda-pay-backend' } }));

// Machine-readable API spec - same convention as most public APIs (e.g.
// GET /openapi.yaml). Served as a raw file, not the JSON envelope every
// other route uses (see router.js: a handler that writes its own response
// is left alone).
router.get('/openapi.yaml', async (ctx) => {
  const fs = require('fs');
  const path = require('path');
  const specPath = path.join(__dirname, '..', 'openapi.yaml');
  const yaml = fs.readFileSync(specPath, 'utf8');
  ctx.res.writeHead(200, { 'Content-Type': 'application/yaml; charset=utf-8' });
  ctx.res.end(yaml);
});

// ---- Dashboard auth (used by signup.html) ----
router.post('/auth/register', rateLimit.middleware('register', 15, 60 * 60 * 1000), authHandlers.register);
router.post('/auth/login', rateLimit.middleware('login', 20, 15 * 60 * 1000), authHandlers.login);
router.post('/auth/forgot-password', rateLimit.middleware('forgot-ip', 10, 15 * 60 * 1000), passwordResetHandlers.forgot);
router.get('/auth/reset-info', rateLimit.middleware('reset-info', 30, 15 * 60 * 1000), passwordResetHandlers.info);
router.post('/auth/reset-password', rateLimit.middleware('reset', 15, 15 * 60 * 1000), passwordResetHandlers.reset);
router.post('/auth/login/verify', rateLimit.middleware('login-verify', 40, 15 * 60 * 1000), authHandlers.verifyLogin);
router.post('/auth/login/2fa', rateLimit.middleware('login-2fa', 40, 15 * 60 * 1000), authHandlers.loginTwoFactor);
router.post('/auth/2fa/setup', rateLimit.middleware('2fa-setup', 30, 15 * 60 * 1000), twoFactorHandlers.loginSetup);
router.post('/auth/2fa/enable', rateLimit.middleware('2fa-enable', 40, 15 * 60 * 1000), twoFactorHandlers.loginEnable);
router.get('/dashboard/security/2fa', session.requireSession, twoFactorHandlers.status);
router.post('/dashboard/security/2fa/setup', session.requireSession, twoFactorHandlers.setup);
router.post('/dashboard/security/2fa/enable', session.requireSession, twoFactorHandlers.enable);
router.post('/dashboard/security/2fa/recovery-codes', session.requireSession, twoFactorHandlers.newRecoveryCodes);
router.get('/admin/partner-reports/preview', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.preview(ctx); });
router.get('/admin/partner-reports', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.list(ctx); });
router.post('/admin/partner-reports', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.create(ctx); });
router.get('/admin/partner-reports/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.get(ctx); });
router.get('/admin/company-profile', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.getCompany(ctx); });
router.put('/admin/company-profile', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.putCompany(ctx); });
router.get('/admin/partner-reports/:id/pdf', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.pdf(ctx); });
router.post('/admin/partner-reports/:id/send', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.send(ctx); });
router.del('/admin/partner-reports/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPartnerReportHandlers.remove(ctx); });
router.get('/admin/merchants/:id/ledger', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminWalletAuditHandlers.merchantLedger(ctx); });
router.get('/admin/master-wallet/below-floor', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminWalletAuditHandlers.belowFloor(ctx); });
router.get('/admin/master-wallet/anomalies', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminWalletAuditHandlers.anomalies(ctx); });
router.get('/admin/card-trace', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardTraceHandlers.trace(ctx); });
router.post('/admin/agent/ping', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.ping(ctx); });
router.get('/admin/agent/kyc', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.kycList(ctx); });
router.post('/admin/agent/kyc/:id/review', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.kycReview(ctx); });
router.post('/admin/agent/learn', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.learnNow(ctx); });
router.get('/admin/agent/freda-mail', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.fredaMailStatus(ctx); });
router.post('/admin/agent/knowledge/:id/toggle', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.knowledgeToggle(ctx); });
router.get('/admin/monerails/issuer', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: { issuer: await require('./services/cardIssuer').settings() } }; });
router.put('/admin/monerails/issuer', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); if (ctx.adminRole !== 'owner') throw Object.assign(new Error("Seul le propriétaire peut changer l'émetteur des cartes."), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' }); return { status: 200, body: { issuer: await require('./services/cardIssuer').saveSettings(ctx.body || {}, (ctx.admin && ctx.admin.email) || null) } }; });
router.get('/admin/monerails/status', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.status(ctx); });
router.get('/admin/monerails/cardholders', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.listCardholders(ctx); });
router.post('/admin/monerails/cardholders', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.createCardholder(ctx); });
router.get('/admin/monerails/cardholders/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.getCardholder(ctx); });
router.post('/admin/monerails/cardholders/:id/verification', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.submitVerification(ctx); });
router.post('/admin/monerails/cardholders/:id/test-verification', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.testVerification(ctx); });
router.get('/admin/monerails/failures', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.failures(ctx); });
router.get('/admin/monerails/cards', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.listCards(ctx); });
router.post('/admin/monerails/cards', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.createCard(ctx); });
router.get('/admin/monerails/cards/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.getCard(ctx); });
router.get('/admin/monerails/cards/:id/details', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.cardDetails(ctx); });
router.post('/admin/monerails/cards/:id/test-authorization', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.testAuthorization(ctx); });
router.post('/admin/monerails/cards/:id/:action', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.cardAction(ctx); });
router.get('/admin/monerails/transactions', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.transactions(ctx); });
router.get('/admin/monerails/events', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.events(ctx); });
router.post('/admin/monerails/webhook', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMonerails.registerWebhook(ctx); });
router.get('/admin/agent/secrets', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.secretsGet(ctx); });
router.put('/admin/agent/secrets', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.secretsSave(ctx); });
router.get('/admin/agent/status', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.status(ctx); });
router.put('/admin/agent/settings', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.saveSettings(ctx); });
router.get('/admin/agent/drafts', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.drafts(ctx); });
router.post('/admin/agent/drafts/:id/approve', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.approve(ctx); });
router.post('/admin/agent/drafts/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.reject(ctx); });
router.post('/admin/agent/inbox/:id/run', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.runOnMessage(ctx); });
router.post('/admin/agent/chat', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.chat(ctx); });
router.get('/admin/agent/report', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.reportOf(ctx); });
router.get('/admin/agent/alerts', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.alerts(ctx); });
router.post('/admin/agent/alerts/:id/ack', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.ackAlert(ctx); });
router.get('/admin/agent/knowledge', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.knowledgeList(ctx); });
router.post('/admin/agent/knowledge', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.knowledgeSave(ctx); });
router.put('/admin/agent/knowledge/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.knowledgeSave(ctx); });
router.del('/admin/agent/knowledge/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.knowledgeDelete(ctx); });
router.get('/admin/agent/chat-state/:merchantId', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.chatStateGet(ctx); });
router.post('/admin/agent/chat-state/:merchantId', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminAiHandlers.chatStateSet(ctx); });
router.post('/webhooks/freda-mail', rateLimit.middleware('freda-mail', 600, 60 * 1000), fredaMailHandlers.receive);
router.get('/admin/profit', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminProfitHandlers.breakdown(ctx); });
router.get('/admin/security/2fa', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminTwoFactorHandlers.overview(ctx); });
router.post('/admin/security/2fa/remind', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminTwoFactorHandlers.remind(ctx); });
router.post('/admin/security/2fa/reset', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminTwoFactorHandlers.reset(ctx); });
router.post('/auth/login/resend', rateLimit.middleware('login-resend', 10, 15 * 60 * 1000), authHandlers.resendLoginOtp);
router.post('/auth/verify-otp', rateLimit.middleware('verify-otp', 100, 15 * 60 * 1000), authHandlers.verifyEmailOtp);
router.post('/auth/resend-otp', rateLimit.middleware('resend-otp', 3, 5 * 60 * 1000), authHandlers.resendEmailOtp);
router.get('/auth/me', session.requireSession, authHandlers.me);
router.get('/auth/invite-info', rateLimit.middleware('invite-info', 30, 15 * 60 * 1000), teamHandlers.inviteInfo);
router.post('/auth/accept-invite', rateLimit.middleware('accept-invite', 20, 15 * 60 * 1000), teamHandlers.acceptInvite);

// ---- Team (owner only) ----
router.get('/dashboard/team', session.requireSession, session.requireOwner, teamHandlers.list);
router.post('/dashboard/team/invite', session.requireSession, session.requireOwner, teamHandlers.invite);
router.post('/dashboard/team/:id/resend', session.requireSession, session.requireOwner, teamHandlers.resend);
router.del('/dashboard/team/:id', session.requireSession, session.requireOwner, teamHandlers.remove);

// ---- API key management (dashboard-authenticated) ----
router.post('/dashboard/api-keys', session.requireSession, apiKeyHandlers.create);
router.get('/dashboard/api-keys', session.requireSession, apiKeyHandlers.list);
router.del('/dashboard/api-keys/:id', session.requireSession, apiKeyHandlers.revoke);
router.get('/dashboard/balance', session.requireSession, walletHandlers.getBalance);
router.get('/assets/:name', assetHandlers.serve);
router.get('/sitemap.xml', sitemapHandlers.sitemap);
router.post('/track', rateLimit.middleware('track-ip', 120, 60 * 1000), trackHandlers.track);
router.get('/dashboard/bank-accounts', session.requireSession, bankAccountHandlers.list);
router.post('/dashboard/bank-accounts', session.requireSession, bankAccountHandlers.add);
router.put('/dashboard/bank-accounts/:id', session.requireSession, bankAccountHandlers.update);
router.del('/dashboard/bank-accounts/:id', session.requireSession, bankAccountHandlers.removeOne);
router.get('/dashboard/bank-account', session.requireSession, bankAccountHandlers.get);
router.put('/dashboard/bank-account', session.requireSession, bankAccountHandlers.put);
router.del('/dashboard/bank-account', session.requireSession, bankAccountHandlers.remove);
router.get('/dashboard/wallet/summary', session.requireSession, walletSummaryHandlers.summary);
router.get('/dashboard/activity', session.requireSession, walletSummaryHandlers.activity);
// The new card program (tokenized cards, Apple Pay / Google Pay): status for the dashboard banner, and joining (20 $ in Live, free in Sandbox).
router.get('/dashboard/card-program', session.requireSession, async (ctx) => {
  const program = require('./services/cardProgram');
  program.recordView(ctx.merchantId, 'seen');
  return { status: 200, body: await program.status(ctx.merchantId, await require('./utils/mode').resolveMode(ctx)) };
});
router.post('/dashboard/card-program/view', session.requireSession, async (ctx) => { await require('./services/cardProgram').recordView(ctx.merchantId, 'opened'); return { status: 200, body: { ok: true } }; });
router.post('/dashboard/card-program/join', session.requireSession, async (ctx) => {
  if (ctx.role && !['owner', 'admin'].includes(ctx.role)) throw Object.assign(new Error("Seul le propriétaire ou un administrateur du compte peut rejoindre le programme."), { httpStatus: 403, code: 'FORBIDDEN' });
  const mode = await require('./utils/mode').resolveMode(ctx);
  const program = require('./services/cardProgram');
  const r = await program.join(ctx.merchantId, mode);
  return { status: r.already ? 200 : 201, body: { joined: true, already: r.already, mode, plan: await program.currentPlanKey(ctx.merchantId, mode), fee_usd: Number(r.member.fee_usd || 0), joined_at: r.member.joined_at } };
});
router.get('/admin/announcement', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: await require('./services/announcement').status() }; });
router.post('/admin/announcement/test', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: await require('./services/announcement').sendTest(ctx.admin && ctx.admin.email) }; });
router.post('/admin/announcement/arm', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  if (ctx.adminRole !== 'owner') throw Object.assign(new Error("Seul le propriétaire peut programmer l'envoi à tous les marchands."), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' });
  return { status: 200, body: await require('./services/announcement').arm(ctx.admin && ctx.admin.email, (ctx.body || {}).expected_count) };
});
router.post('/admin/announcement/disarm', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  if (ctx.adminRole !== 'owner') throw Object.assign(new Error("Seul le propriétaire peut arrêter l'envoi."), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' });
  return { status: 200, body: await require('./services/announcement').disarm() };
});
router.post('/admin/incident-alert', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  const b = ctx.body || {};
  return { status: 200, body: await require('./services/incidentAlert').send({ kind: String(b.kind || ''), message: b.message, confirm: b.confirm === true, banner: b.banner, adminEmail: ctx.admin && ctx.admin.email, adminId: ctx.adminId }) };
});
router.post('/admin/holders/relaunch', adminSession.requireAdminSession, (ctx) => {
  adminSession.requireComplianceRole(ctx);
  return require('./handlers/adminHolders').relaunch(ctx);
});
router.post('/admin/holders/send-missing', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminHolders').sendMissing(ctx); });
router.get('/admin/holders/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminHolders').detail(ctx); });
router.post('/admin/holders/:id/relaunch', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminHolders').relaunchOne(ctx); });
router.get('/admin/holders', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminHolders').list(ctx); });
router.get('/admin/activity', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminActivity').list(ctx); });
router.get('/admin/card-issuer/merchants', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  const supabase = require('./lib/supabase'); const issuer = require('./services/cardIssuer');
  const s = await issuer.settings();
  const ids = Object.keys(s.merchant_issuer || {});
  const rows = ids.length ? await supabase.select('merchants', { id: supabase.inList(ids) }, { limit: 1000 }) : [];
  const by = new Map(rows.map((m) => [m.id, m]));
  return { status: 200, body: { global: s.new_cards, overrides: ids.map((id) => ({ merchant_id: id, issuer: s.merchant_issuer[id], business_name: (by.get(id) || {}).business_name || null, email: (by.get(id) || {}).email || null })) } };
});
router.put('/admin/card-issuer/merchants/:id', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  if (ctx.adminRole !== 'owner') throw Object.assign(new Error("Seul le propriétaire peut choisir le partenaire d'un marchand."), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' });
  const issuer = require('./services/cardIssuer');
  await issuer.setMerchantIssuer(ctx.params.id, String((ctx.body || {}).issuer || ''), (ctx.admin && ctx.admin.email) || null);
  return { status: 200, body: { merchant_id: ctx.params.id, choice: await issuer.merchantChoice(ctx.params.id), effective: { sandbox: await issuer.issuerFor(ctx.params.id, 'sandbox', 'individual'), live: await issuer.issuerFor(ctx.params.id, 'live', 'individual') } } };
});
router.get('/admin/card-program', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  const supabase = require('./lib/supabase');
  const members = await supabase.select('card_program_members', {}, { order: 'joined_at.desc', limit: 1000 }).catch(() => []);
  const merchants = members.length ? await supabase.select('merchants', { id: supabase.inList([...new Set(members.map((m) => m.merchant_id))]) }, { limit: 1000 }) : [];
  const names = new Map(merchants.map((m) => [m.id, m]));
  return { status: 200, body: { ...(await require('./services/cardProgram').adminOverview()), settings: await require('./services/cardProgram').settings(), members: await Promise.all(members.map(async (m) => ({ ...m, issuer_choice: await require('./services/cardIssuer').merchantChoice(m.merchant_id), issuer_effective: await require('./services/cardIssuer').issuerFor(m.merchant_id, m.mode, 'individual'), business_name: names.get(m.merchant_id) ? names.get(m.merchant_id).business_name : null, email: names.get(m.merchant_id) ? names.get(m.merchant_id).email : null }))) } };
});
router.put('/admin/card-program', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut changer les prix du programme.'), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' });
  return { status: 200, body: { settings: await require('./services/cardProgram').saveSettings(ctx.body || {}, (ctx.admin && ctx.admin.email) || null) } };
});
router.get('/dashboard/notice', session.requireSession, async () => { const n = await require('./services/notice').get(); return { status: 200, body: { notice: n.enabled ? { message: n.message, tone: n.tone } : null } }; });
router.get('/admin/notice', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: { notice: await require('./services/notice').get() } }; });
router.put('/admin/notice', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: { notice: await require('./services/notice').save(ctx.body || {}, (ctx.admin && ctx.admin.email) || null) } }; });

// ---- Dashboard views of payments/payouts (same handlers as the merchant API,
// just authenticated via the dashboard session instead of an API key) ----
router.get('/dashboard/payments', session.requireSession, paymentHandlers.list);
router.post('/dashboard/payments', session.requireSession, paymentHandlers.create);
router.get('/dashboard/transactions/summary', session.requireSession, transactionsHandlers.summary);
router.get('/dashboard/payments/export.csv', session.requireSession, paymentHandlers.exportCsv); // must be registered before the :id route below, or "export.csv" matches as an :id
router.get('/dashboard/payments/:id', session.requireSession, paymentHandlers.get);

router.get('/dashboard/payouts', session.requireSession, payoutHandlers.list);
router.post('/dashboard/payouts', session.requireSession, payoutHandlers.create);
router.get('/dashboard/payouts/quote', session.requireSession, payoutHandlers.quote); // before /:id
router.get('/dashboard/payouts/:id', session.requireSession, payoutHandlers.get);

// ---- Master Wallet top-ups: MonCash/Natcash (automatic) or Zelle/bank
// transfer (manual, requires a receipt and staff review before crediting) ----
router.get('/dashboard/wallet/topups/quote', session.requireSession, walletTopupHandlers.quote); // before /:id below
router.get('/dashboard/wallet/topups', session.requireSession, walletTopupHandlers.list);
router.post('/dashboard/wallet/topups', session.requireSession, walletTopupHandlers.create);
router.get('/dashboard/wallet/topups/:id', session.requireSession, walletTopupHandlers.get);
router.get('/dashboard/crypto', session.requireSession, cryptoWalletHandlers.overview);
router.get('/dashboard/crypto/quote', session.requireSession, cryptoWalletHandlers.quote);
router.post('/dashboard/crypto/addresses', session.requireSession, cryptoWalletHandlers.createAddress);
router.post('/dashboard/crypto/send', session.requireSession, cryptoWalletHandlers.send);
router.post('/dashboard/crypto/convert', session.requireSession, cryptoWalletHandlers.convert);

// ---- Account (business info, individual -> business conversion) ----
router.put('/dashboard/account', session.requireSession, accountHandlers.update);
router.put('/dashboard/mode', session.requireSession, accountHandlers.setMode);
router.post('/dashboard/account/password', session.requireSession, accountHandlers.changePassword);

// ---- Billing (Issuing subscription plans, charged to the Master Wallet) ----
router.get('/dashboard/billing/plans', billingHandlers.getPlans);
router.post('/dashboard/billing/gateway-plan', session.requireSession, billingHandlers.changeGatewayPlan);
router.post('/dashboard/billing/issuing-plan', session.requireSession, billingHandlers.changeIssuingPlan);

// ---- Payment Links (dashboard management) ----
router.post('/dashboard/payment-links', session.requireSession, paymentLinkHandlers.create);
router.get('/dashboard/payment-links', session.requireSession, paymentLinkHandlers.list);
router.post('/dashboard/payment-links/:id/disable', session.requireSession, paymentLinkHandlers.disable);
router.del('/dashboard/payment-links/:id', session.requireSession, paymentLinkHandlers.remove);

// ---- Payment Links (PUBLIC - anyone with the link can view/pay, no account needed) ----
router.get('/public/card-checkout/:id', cardCheckoutHandlers.get);
router.get('/public/card-checkout/:id/status', cardCheckoutHandlers.status);
router.get('/public/payment-links/:id', paymentLinkHandlers.publicGet);
router.post('/public/payment-links/:id/pay', rateLimit.middleware('public-pay', 30, 15 * 60 * 1000), paymentLinkHandlers.publicPay);
router.get('/public/payment-links/:id/payments/:paymentId', rateLimit.middleware('public-pay-status', 300, 15 * 60 * 1000), paymentLinkHandlers.publicPaymentStatus);

// ---- Cards (Issuing, via Maplerad) ----
router.get('/dashboard/cards/holder-profile', session.requireSession, cardHandlers.getHolderProfile);
router.post('/dashboard/cards/holder-profile', session.requireSession, cardHandlers.submitHolderProfile);
router.get('/dashboard/cards/holders', session.requireSession, cardHandlers.listHolders);
router.post('/dashboard/cards/holders', session.requireSession, cardHandlers.createHolder);
router.get('/dashboard/cards/holders/:id', session.requireSession, cardHandlers.getHolder);
router.get('/dashboard/cards/holders/:id/verification', session.requireSession, cardHandlers.holderVerificationInfo);
router.post('/dashboard/cards/holders/:id/verification', session.requireSession, cardHandlers.submitHolderVerification);
router.post('/dashboard/cards', session.requireSession, cardHandlers.createCard);
router.get('/dashboard/cards', session.requireSession, cardHandlers.list);
router.get('/dashboard/cards/transactions', session.requireSession, cardHandlers.getAllTransactions); // consolidated, for the Overview page - must come before /:id below
router.get('/dashboard/cards/:id', session.requireSession, cardHandlers.get);
router.get('/dashboard/cards/:id/transactions', session.requireSession, cardHandlers.getTransactions);
router.post('/dashboard/cards/:id/simulate-transaction', session.requireSession, cardHandlers.simulateTransaction);
router.post('/dashboard/cards/:id/reveal', session.requireSession, cardHandlers.revealDetails);
router.post('/v1/cards/:id/reveal', apiKey.requireApiKey, cardHandlers.revealDetails);

// Same card operations, authenticated with a merchant's own API key
// (Authorization: Bearer sk_test_xxx / sk_live_xxx) instead of a dashboard
// session token - lets a third-party backend issue and manage cards
// programmatically, server-to-server, exactly like /v1/payments and
// /v1/payouts below. Reuses the exact same handlers as the /dashboard/cards
// routes above: both middlewares set ctx.merchantId the same way.
router.get('/v1/cards/holder-profile', apiKey.requireApiKey, cardHandlers.getHolderProfile);
router.post('/v1/cards/holder-profile', apiKey.requireApiKey, cardHandlers.submitHolderProfile);
router.get('/v1/cards/holders', apiKey.requireApiKey, cardHandlers.listHolders);
router.post('/v1/cards/holders', apiKey.requireApiKey, cardHandlers.createHolder);
router.get('/v1/cards/holders/:id', apiKey.requireApiKey, cardHandlers.getHolder);
// What is missing on a holder, and the way to send it (number, address, document type, photos): straight to the card partner, from the merchant's own app or dashboard.
router.get('/v1/cards/holders/:id/verification', apiKey.requireApiKey, cardHandlers.holderVerificationInfo);
router.post('/v1/cards/holders/:id/verification', apiKey.requireApiKey, cardHandlers.submitHolderVerification);
router.post('/v1/cards', apiKey.requireApiKey, cardHandlers.createCard);
router.get('/v1/cards', apiKey.requireApiKey, cardHandlers.list);
router.get('/v1/cards/:id', apiKey.requireApiKey, cardHandlers.get);
router.get('/v1/cards/:id/transactions', apiKey.requireApiKey, cardHandlers.getTransactions);
router.post('/v1/cards/:id/simulate-transaction', apiKey.requireApiKey, cardHandlers.simulateTransaction);
router.post('/v1/cards/:id/fund', apiKey.requireApiKey, cardHandlers.fund);
router.post('/v1/cards/:id/withdraw', apiKey.requireApiKey, cardHandlers.withdraw);
router.post('/v1/cards/:id/freeze', apiKey.requireApiKey, cardHandlers.freeze);
router.post('/v1/cards/:id/spending-limit', apiKey.requireApiKey, cardHandlers.setSpendingLimit);
router.post('/v1/cards/:id/unfreeze', apiKey.requireApiKey, cardHandlers.unfreeze);
router.post('/v1/cards/:id/terminate', apiKey.requireApiKey, cardHandlers.terminate);
router.post('/dashboard/cards/:id/fund', session.requireSession, cardHandlers.fund);
router.post('/dashboard/cards/:id/withdraw', session.requireSession, cardHandlers.withdraw);
router.post('/dashboard/cards/:id/freeze', session.requireSession, cardHandlers.freeze);
router.post('/dashboard/cards/:id/spending-limit', session.requireSession, cardHandlers.setSpendingLimit);
router.post('/dashboard/cards/:id/unfreeze', session.requireSession, cardHandlers.unfreeze);
router.post('/dashboard/cards/:id/terminate', session.requireSession, cardHandlers.terminate);

// ---- Webhooks (PUBLIC - called by providers, authenticated via signature, not session/API key) ----
router.post('/webhooks/maplerad', webhookHandlers.receiveMaplerad);
router.post('/webhooks/monerails', rateLimit.middleware('monerails-webhook', 600, 60 * 1000), adminMonerails.receive);
router.post('/webhooks/tranzak', webhookHandlers.receiveTranzak);
router.post('/webhooks/plopplop', webhookHandlers.receivePlopplop);
router.get('/pay/return', paymentHandlers.paymentReturn);
router.post('/webhooks/inbound-email', adminInboxHandlers.receive);

// ---- Outbound webhook management (register the URL Freda Pay notifies on events) ----
router.post('/dashboard/webhooks', session.requireSession, webhookEndpointHandlers.register);
router.get('/dashboard/webhooks', session.requireSession, webhookEndpointHandlers.get);
router.del('/dashboard/webhooks', session.requireSession, webhookEndpointHandlers.remove);
router.post('/dashboard/webhooks/rotate-secret', session.requireSession, webhookEndpointHandlers.rotateSecret);

router.get('/v1/ping', apiKey.requireApiKey, keyCheckHandlers.ping);
router.post('/v1/webhooks/test', apiKey.requireApiKey, keyCheckHandlers.webhookTest);
router.post('/v1/webhooks', apiKey.requireApiKey, webhookEndpointHandlers.register);
router.get('/v1/webhooks', apiKey.requireApiKey, webhookEndpointHandlers.get);
router.del('/v1/webhooks', apiKey.requireApiKey, webhookEndpointHandlers.remove);
router.post('/v1/webhooks/rotate-secret', apiKey.requireApiKey, webhookEndpointHandlers.rotateSecret);

// ---- Merchant-facing API (used by Freda Pay's own merchants, via API key) ----
router.post('/v1/payments', apiKey.requireApiKey, paymentHandlers.create);
router.get('/v1/payments', apiKey.requireApiKey, paymentHandlers.list);
router.get('/v1/payments/:id', apiKey.requireApiKey, paymentHandlers.get);

router.post('/v1/payouts', apiKey.requireApiKey, payoutHandlers.create);
router.get('/v1/payouts', apiKey.requireApiKey, payoutHandlers.list);
router.get('/v1/payouts/:id', apiKey.requireApiKey, payoutHandlers.get);

router.get('/v1/balance', apiKey.requireApiKey, walletHandlers.getBalance);
router.get('/v1/master-wallet', apiKey.requireApiKey, walletHandlers.getMasterWallet);
router.get('/v1/crypto/balance', apiKey.requireApiKey, cryptoWalletHandlers.apiBalance);
router.get('/v1/crypto/quote', apiKey.requireApiKey, cryptoWalletHandlers.apiQuote);
router.get('/v1/crypto/wallets', apiKey.requireApiKey, cryptoWalletHandlers.apiListWallets);
router.post('/v1/crypto/wallets', apiKey.requireApiKey, cryptoWalletHandlers.apiCreateWallet);
router.get('/v1/crypto/transactions', apiKey.requireApiKey, cryptoWalletHandlers.apiTransactions);
router.post('/v1/crypto/send', apiKey.requireApiKey, cryptoWalletHandlers.send);
router.post('/v1/crypto/convert', apiKey.requireApiKey, cryptoWalletHandlers.convert);

const handler = createHandler(router, {
  onLog: ({ method, path, status, ms }) => {
    // eslint-disable-next-line no-console
    console.log(`${method} ${path} -> ${status} (${ms}ms)`);
  },
});


// ---- Merchant-facing KYC/KYB submission (real - replaces the old client-only checkbox) ----
router.post('/dashboard/verification/:kind', session.requireSession, verificationHandlers.submit);
router.get('/dashboard/verification', session.requireSession, verificationHandlers.mine);

// ---- Plugin and SDK kits: only for a logged-in merchant ----
router.get('/dashboard/downloads/:name', session.requireSession, downloadHandlers.download);

// ---- Disputes (merchant opens, admin reviews) ----
router.post('/dashboard/payments/:id/dispute', session.requireSession, disputeHandlers.create);
router.get('/dashboard/disputes', session.requireSession, disputeHandlers.mine);
router.get('/admin/disputes', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDisputeHandlers.list(ctx); });
router.post('/admin/disputes/:id/resolve', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDisputeHandlers.resolve(ctx); });
router.post('/admin/disputes/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDisputeHandlers.reject(ctx); });

// ---- Gateway summary (money in, fees paid, day/week) ----
router.get('/dashboard/gateway-summary', session.requireSession, gatewaySummaryHandlers.summary);

// ---- Issuing Live access (always a separate admin-reviewed request, never auto-granted by KYC) ----
router.post('/dashboard/issuing-access/request', session.requireSession, issuingAccessHandlers.request);
router.get('/dashboard/issuing-access', session.requireSession, issuingAccessHandlers.mine);
router.get('/admin/issuing-access', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminIssuingAccessHandlers.listPending(ctx); });

// ---- Manual deposits (Zelle / bank): the admin sees the receipt, confirms or refuses; the merchant is emailed ----
router.get('/admin/diagnostic/maplerad', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminProviderHandlers.diagnostic(ctx); });
router.get('/admin/diagnostic/links', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminLinkHandlers.links(ctx); });
router.post('/admin/diagnostic/email-test', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminLinkHandlers.emailTest(ctx); });
router.get('/admin/settings/exchange-rate', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminSettingsHandlers.getExchangeRate(ctx); });
router.get('/admin/settings/crypto-fees', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return cryptoWalletHandlers.getFees(ctx); });
router.put('/admin/settings/crypto-fees', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return cryptoWalletHandlers.setFees(ctx); });
router.get('/admin/crypto/deposits', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return cryptoWalletHandlers.adminDeposits(ctx); });
router.post('/admin/crypto/deposits/replay', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return cryptoWalletHandlers.adminReplayDeposits(ctx); });
router.put('/admin/settings/exchange-rate', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminSettingsHandlers.setExchangeRate(ctx); });
router.get('/admin/bank-payouts', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminBankPayoutHandlers.list(ctx); });
router.post('/admin/bank-payouts/:id/complete', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminBankPayoutHandlers.complete(ctx); });
router.post('/admin/bank-payouts/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminBankPayoutHandlers.reject(ctx); });
router.get('/admin/cards', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardHandlers.listAll(ctx); });
router.get('/admin/merchants/:id/cards', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardHandlers.listForMerchant(ctx); });
router.get('/admin/cards/:id/transactions', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardHandlers.transactions(ctx); });
router.post('/admin/cards/:id/terminate', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardHandlers.terminate(ctx); });
router.post('/admin/cards/:id/resend-webhook', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminCardHandlers.resendWebhook(ctx); });
router.get('/admin/inbox', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminInboxHandlers.list(ctx); });
router.post('/admin/inbox/:id/read', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminInboxHandlers.markRead(ctx); });
router.post('/admin/inbox/:id/reply', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminInboxHandlers.reply(ctx); });
router.get('/admin/messages', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMessageHandlers.history(ctx); });
router.get('/admin/messages/audience', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMessageHandlers.audience(ctx); });
router.post('/admin/messages/preview', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMessageHandlers.preview(ctx); });
router.post('/admin/messages', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMessageHandlers.send(ctx); });
// ---- Internal e-signature: contracts ----
const contractsAdmin = (fn) => (ctx) => { adminSession.requireComplianceRole(ctx); return fn(ctx); };
const chatHandlers = require('./handlers/chat');
router.get('/dashboard/chat', session.requireSession, chatHandlers.merchantList);
router.get('/dashboard/chat/unread', session.requireSession, chatHandlers.merchantUnread);
router.post('/dashboard/chat/read', session.requireSession, chatHandlers.merchantRead);
router.post('/dashboard/chat', session.requireSession, rateLimit.middleware('chat-send', 20, 5 * 60 * 1000, (ctx) => ctx.merchantId), chatHandlers.merchantSend);
const chatAdmin = (fn) => (ctx) => { adminSession.requireComplianceRole(ctx); return fn(ctx); };
router.get('/admin/chat', adminSession.requireAdminSession, chatAdmin(chatHandlers.adminConversations));
router.get('/admin/chat-unread', adminSession.requireAdminSession, chatAdmin(chatHandlers.adminUnread));
router.get('/admin/chat/:merchantId', adminSession.requireAdminSession, chatAdmin(chatHandlers.adminThread));
router.post('/admin/chat/:merchantId', adminSession.requireAdminSession, chatAdmin(chatHandlers.adminSend));
const adminApiTrafficHandlers = require('./handlers/adminApiTraffic');
const apiTrafficAdmin = (fn) => (ctx) => { adminSession.requireComplianceRole(ctx); return fn(ctx); };
router.post('/admin/api-health/test-webhooks', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.webhookTestAll));
router.post('/admin/api-health/:merchantId/test-webhook', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.webhookTest));
router.get('/admin/api-health/:merchantId/message', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.healthDraft));
router.post('/admin/api-health/:merchantId/send', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.healthSend));
router.get('/admin/cards-balance-check', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.cardBalanceCheck));
router.post('/admin/cards/:id/send-balance', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.cardBalanceSend));
router.post('/admin/cards/align-all', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 202, body: await require('./services/cardOrchestrator').alignAllCards({ mode: ctx.body && ctx.body.mode }) }; });
router.get('/admin/cards/align-all', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: require('./services/cardOrchestrator').alignAllStatus() }; });
router.post('/admin/cards/:id/align-balance', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.cardBalanceAlign));
router.get('/admin/api-calls', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.callMerchants));
router.get('/admin/api-calls/:merchantId', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.callsOfMerchant));
router.get('/admin/diagnostic/schema', adminSession.requireAdminSession, apiTrafficAdmin(() => adminSchemaHandlers.schemaCheck()));
router.get('/admin/diagnostic/webhook-events', adminSession.requireAdminSession, apiTrafficAdmin(() => adminSchemaHandlers.webhookEvents()));
router.get('/admin/diagnostic/webhook-events/raw', adminSession.requireAdminSession, apiTrafficAdmin(adminSchemaHandlers.rawEvents));
router.get('/admin/diagnostic/maplerad/transaction', adminSession.requireAdminSession, apiTrafficAdmin(adminSchemaHandlers.lookupTransaction));
router.post('/admin/diagnostic/fix-address-casing', adminSession.requireAdminSession, apiTrafficAdmin(() => adminSchemaHandlers.fixAddressCasing()));
router.post('/admin/cards/import-transactions', adminSession.requireAdminSession, apiTrafficAdmin(adminSchemaHandlers.importTransactions));
router.get('/admin/payments/problems', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.overview(ctx); });
router.get('/admin/payments/problems/:merchantId', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.detail(ctx); });
router.post('/admin/payments/problems/:merchantId/recheck', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.recheckMerchant(ctx); });
router.post('/admin/payments/recover', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.recoverPayment(ctx); });
router.post('/admin/payments/:id/credit', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.creditPayment(ctx); });
router.post('/admin/payments/:id/recheck', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminPaymentProblemHandlers.recheckPayment(ctx); });
router.get('/admin/payments/diagnostic', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.paymentDiagnostic));
router.post('/admin/payments/check', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.checkPayment));
router.get('/admin/provider-errors', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.providerErrors));
router.get('/admin/api-health', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.health));
router.get('/admin/api-usage', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.usage));
router.get('/admin/api-usage/:merchantId', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.usageDetail));
router.post('/admin/api-blocks', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.block));
router.post('/admin/api-blocks/:merchantId/remove', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.unblock));
router.post('/admin/api-keys/:id/revoke', adminSession.requireAdminSession, apiTrafficAdmin(adminApiTrafficHandlers.revokeKey));
router.get('/admin/api-traffic', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminApiTrafficHandlers.snapshot(ctx); });
router.get('/admin/contracts', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminList));
router.post('/admin/contracts', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminCreate));
router.get('/admin/contracts/:id', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminGet));
router.get('/admin/contracts/:id/pdf', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminPdf));
router.post('/admin/contracts/:id/cancel', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminCancel));
router.post('/admin/contracts/:id/resend', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminResend));
router.post('/admin/contracts/:id/signers', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminAddSigner));
router.post('/admin/contracts/:id/signers/:sid/resend', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminResendSigner));
router.post('/admin/contracts/:id/signers/:sid/remove', adminSession.requireAdminSession, contractsAdmin(contractHandlers.adminRemoveSigner));
router.get('/dashboard/contracts', session.requireSession, contractHandlers.merchantList);
router.get('/dashboard/contracts/:id', session.requireSession, contractHandlers.merchantGet);
router.get('/dashboard/contracts/:id/pdf', session.requireSession, contractHandlers.merchantPdf);
router.post('/dashboard/contracts/:id/sign', session.requireSession, rateLimit.middleware('contract-sign', 30, 15 * 60 * 1000), contractHandlers.merchantSign);
router.get('/public/contracts/:token', rateLimit.middleware('contract-view', 60, 15 * 60 * 1000), contractHandlers.publicGet);
router.get('/public/contracts/:token/pdf', rateLimit.middleware('contract-pdf', 30, 15 * 60 * 1000), contractHandlers.publicPdf);
router.post('/public/contracts/:token/sign', rateLimit.middleware('contract-sign-public', 20, 15 * 60 * 1000), contractHandlers.publicSign);

router.get('/admin/deposits', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDepositHandlers.list(ctx); });
router.get('/admin/deposits/:id/receipt', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDepositHandlers.receipt(ctx); });
router.post('/admin/deposits/:id/approve', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDepositHandlers.approve(ctx); });
router.post('/admin/deposits/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminDepositHandlers.reject(ctx); });
router.post('/admin/issuing-access/:id/approve', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminIssuingAccessHandlers.approve(ctx); });
router.post('/admin/issuing-access/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminIssuingAccessHandlers.reject(ctx); });

// ---- Public blog (server-rendered HTML, indexable by search engines) ----
router.get('/blog', blogHandlers.listPage);
router.get('/blog/:slug', blogHandlers.postPage);
router.get('/api/blog', blogHandlers.listPublicJson);

// ---- Admin (Freda Pay staff only - separate login from merchants) ----
router.post('/admin/login', rateLimit.middleware('admin-login', 80, 15 * 60 * 1000), adminAuthHandlers.login);
router.post('/admin/login/verify', rateLimit.middleware('admin-login-verify', 120, 15 * 60 * 1000), adminAuthHandlers.verifyLogin);
router.post('/admin/login/resend', rateLimit.middleware('admin-login-resend', 20, 15 * 60 * 1000), adminAuthHandlers.resendLoginOtp);
router.get('/admin/invite-info', rateLimit.middleware('admin-invite-info', 30, 15 * 60 * 1000), adminTeamHandlers.inviteInfo);
router.post('/admin/accept-invite', rateLimit.middleware('admin-accept-invite', 20, 15 * 60 * 1000), adminTeamHandlers.acceptInvite);
router.get('/admin/me', adminSession.requireAdminSession, adminAuthHandlers.me);
router.post('/admin/account/password', adminSession.requireAdminSession, adminAuthHandlers.changePassword);

router.get('/admin/overview', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.overview(ctx); });
router.get('/admin/visits', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return trackHandlers.adminVisits(ctx); });
router.get('/admin/merchants', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.list(ctx); });
router.get('/admin/merchants/:id/diagnostic', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.diagnostic(ctx); });
router.get('/admin/merchants/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.get(ctx); });
router.get('/admin/issuers', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.issuers(ctx); });
router.get('/admin/merchants/:id/guarantee', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.getGuarantee(ctx); });
router.put('/admin/merchants/:id/guarantee', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.setGuarantee(ctx); });
router.post('/admin/merchants/:id/debit', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.debit(ctx); });
router.post('/admin/merchants/:id/credit', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.credit(ctx); });
router.put('/admin/merchants/:id/pricing', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.setPricing(ctx); });
router.del('/admin/merchants/:id/pricing', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.clearPricing(ctx); });
router.put('/admin/merchants/:id/live', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.setLive(ctx); });
router.put('/admin/merchants/:id/free-plan', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.setFreePlan(ctx); });
router.get('/admin/signup-guard', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: { settings: await require('./services/signupGuard').settings() } }; });
router.put('/admin/signup-guard', adminSession.requireAdminSession, async (ctx) => {
  adminSession.requireComplianceRole(ctx);
  if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut changer la protection des inscriptions.'), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' });
  return { status: 200, body: { settings: await require('./services/signupGuard').save(ctx.body || {}, ctx.admin && ctx.admin.email) } };
});
router.get('/admin/subscriptions', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminSubscriptions').list(ctx); });
router.post('/admin/subscriptions/run', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminSubscriptions').runAll(ctx); });
router.post('/admin/subscriptions/:id/:product/charge', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return require('./handlers/adminSubscriptions').chargeOne(ctx); });
router.get('/admin/signups', adminSession.requireAdminSession, async (ctx) => { adminSession.requireComplianceRole(ctx); return { status: 200, body: await require('./services/signupLog').summary(Math.min(500, parseInt((ctx.query || {}).limit || '200', 10) || 200)) }; });
router.post('/admin/merchants/suspend-suspects', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut suspendre en masse.'), { httpStatus: 403, code: 'INSUFFICIENT_ROLE' }); return adminMerchantHandlers.suspendSuspects(ctx); });
router.del('/admin/merchants/:id', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.remove(ctx); });
router.post('/admin/merchants/:id/restore', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminMerchantHandlers.restore(ctx); });

// ---- Admin team (owner only manages other admins) ----
router.get('/admin/team', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminTeamHandlers.list(ctx); });
router.post('/admin/team/invite', adminSession.requireAdminSession, (ctx) => { if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut inviter.'), { httpStatus: 403, code: 'OWNER_ONLY' }); return adminTeamHandlers.invite(ctx); });
router.post('/admin/team/:id/resend', adminSession.requireAdminSession, (ctx) => { if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut renvoyer une invitation.'), { httpStatus: 403, code: 'OWNER_ONLY' }); return adminTeamHandlers.resend(ctx); });
router.del('/admin/team/:id', adminSession.requireAdminSession, (ctx) => { if (ctx.adminRole !== 'owner') throw Object.assign(new Error('Seul le propriétaire peut retirer un accès.'), { httpStatus: 403, code: 'OWNER_ONLY' }); return adminTeamHandlers.remove(ctx); });

router.get('/admin/verifications', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.listPending(ctx); });
router.get('/admin/verifications/export-kyc', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.exportKyc(ctx); });
router.get('/admin/verifications/all', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.listAll(ctx); });
router.get('/admin/verifications/:id/download', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.download(ctx); });
router.get('/admin/verifications/:id/zip', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.zip(ctx); });
router.get('/admin/verifications/:id/document', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.viewDocument(ctx); });
router.post('/admin/verifications/:id/approve', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.approve(ctx); });
router.post('/admin/verifications/:id/reject', adminSession.requireAdminSession, (ctx) => { adminSession.requireComplianceRole(ctx); return adminVerificationHandlers.reject(ctx); });

router.get('/admin/blog', adminSession.requireAdminSession, adminBlogHandlers.list);
router.get('/admin/blog/:id', adminSession.requireAdminSession, adminBlogHandlers.get);
router.post('/admin/blog', adminSession.requireAdminSession, adminBlogHandlers.create);
router.put('/admin/blog/:id', adminSession.requireAdminSession, adminBlogHandlers.update);
router.post('/admin/blog/:id/publish', adminSession.requireAdminSession, adminBlogHandlers.publish);
router.post('/admin/blog/:id/unpublish', adminSession.requireAdminSession, adminBlogHandlers.unpublish);
router.del('/admin/blog/:id', adminSession.requireAdminSession, adminBlogHandlers.remove);
router.post('/admin/blog/upload-cover', adminSession.requireAdminSession, adminBlogHandlers.uploadCover);

// A bug in a fire-and-forget task must be logged, never take the whole API down (Node >= 15 exits on an unhandled rejection).
process.on('unhandledRejection', (err) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled rejection:', err);
});
process.on('uncaughtException', (err) => {
  // eslint-disable-next-line no-console
  console.error('Uncaught exception:', err);
});

const server = http.createServer(handler);
// Hosting proxies (Render, etc.) keep connections open longer than Node's 5s
// default; if Node closes first, the proxy occasionally reuses a dead socket
// and the client sees a spurious 502. Stay open longer than the proxy does.
server.keepAliveTimeout = 65 * 1000;
server.headersTimeout = 66 * 1000;

if (require.main === module) {
  server.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Freda Pay backend listening on http://localhost:${config.port}`);
    // API usage counters are saved every 30 s; blocks are re-read every 30 s. A redeploy flushes the counters first.
    require('./services/agent/secrets').load().catch((e) => console.error('Agent secrets:', e.message));
    require('./services/apiUsage').start();
    require('./services/apiCallLog').start();
    if (process.env.NODE_ENV !== 'test') require('./services/cardOrchestrator').backfillCardBalances().catch((e) => console.error('Card balance correction failed:', e.message));
    require('./services/apiBlocks').start();
    require('./services/adminAlerts').start();
    process.on('SIGTERM', () => { Promise.all([require('./services/apiUsage').flush(), require('./services/apiCallLog').flush()]).finally(() => process.exit(0)); });
    // Emails and the blog link to SITE_URL: verify it really serves the website (a wrong value breaks every button).
    if (process.env.NODE_ENV !== 'test' && process.env.SITE_URL_CHECK !== 'off') siteUrl.verify().catch(() => {});
    if (!config.plopplop.clientId || !config.plopplop.clientSecret) {
      console.warn(
        'WARNING: PLOPPLOP_CLIENT_ID / PLOPPLOP_CLIENT_SECRET are not set. ' +
        'Payments and payouts will fail until you configure them in .env'
      );
    }
    if (!config.maplerad.secretKey) {
      console.warn('WARNING: MAPLERAD_SECRET_KEY is not set. Card issuing will fail until you configure it in .env');
    }
    if (!config.maplerad.webhookSecret) {
      console.warn('WARNING: MAPLERAD_WEBHOOK_SECRET is not set. Card creation will never be confirmed (stuck pending) until you configure it in .env');
    }
    require('./services/selfPing').start();
    require('./services/settings').startRefresh();
    if (process.env.NODE_ENV !== 'test') require('./services/planRenewals').start();
    if (process.env.NODE_ENV !== 'test') require('./services/announcement').start();
    if (process.env.NODE_ENV !== 'test') {
      // Card payments: webhooks are the main path; this re-reads the old pending ones (expired payments send no webhook).
      setInterval(() => {
        require('./services/paymentOrchestrator').reconcilePendingCards(20).catch((e) => console.error('Card reconciliation:', e.message));
      }, 5 * 60 * 1000).unref();
      // MonCash / Natcash payments: nothing is pushed to us, so pending ones are re-read every minute (this is what makes
      // the merchant's payment.succeeded webhook and the credited balance arrive without anybody polling).
      // MonCash / Natcash withdrawals lost by a restart: looked up at the partner by reference (see reconcilePendingPayouts).
      let cardBusy = false;
      setInterval(() => {
        if (cardBusy) return;
        cardBusy = true;
        // The AI agent's housekeeping: failed cards are removed from the lists (new failures and the old ones).
        require('./services/cardOrchestrator').removeFailedCards()
          .then((r) => { if (r.removed) { console.log(`Failed cards removed: ${r.removed}`); require('./services/agent/settings').logRun({ kind: 'cleanup', outcome: `${r.removed} carte(s) échouée(s) supprimée(s)`, tools_used: ['delete_failed_cards'] }); } }) // eslint-disable-line no-console
          .catch((e) => console.error('Failed cards clean-up:', e.message)); // eslint-disable-line no-console
        require('./services/cardOrchestrator').reconcileMonerailsPending().catch((e) => console.error('Monerails pending cards:', e.message)); // eslint-disable-line no-console
        require('./services/cardOrchestrator').reconcilePendingCardCreations(10)
          .catch((e) => console.error('Card creation reconciliation:', e.message))
          .finally(() => { cardBusy = false; });
      }, 5 * 60 * 1000).unref();
      // A card that never reached the partner is closed and refunded within a few minutes (the merchant is emailed), not at the next 5-minute pass.
      // Once after every start: all live cards are read against the partner and aligned, so nothing has to be done by hand after a deploy.
      if (process.env.CARD_ALIGN_ON_BOOT !== 'false') {
        setTimeout(() => require('./services/cardOrchestrator').alignAllCards({ mode: 'live' }).catch((e) => console.error('Card alignment at start:', e.message)), 90 * 1000).unref();
      }
      // The agent: emails the live trigger missed (restart, key added later) are picked up.
      let agentBusy = false;
      setInterval(() => {
        if (agentBusy) return;
        agentBusy = true;
        require('./services/agent/secrets').load().catch(() => null).then(() => Promise.all([require('./services/fredaMail').answerPending({ days: 30, limit: 5 }).catch(() => null), require('./services/agent/emailAgent').catchUp(5), require('./services/agent/kycAgent').reviewPending(3).catch(() => null)]))
          .catch((e) => console.error('Agent email catch-up:', e.message))
          .finally(() => { agentBusy = false; });
      }, 2 * 60 * 1000).unref();
      // Card spending rules: cards frozen by a daily limit are unfrozen when the day changes (UTC); unused single-use cards close after 30 days.
      setInterval(() => { require('./services/cardRules').housekeeping().catch((e) => console.error('Card rules:', e.message)); }, 5 * 60 * 1000).unref(); // eslint-disable-line no-console
      setInterval(() => { require('./services/cardIssuer').checkMonerailsBalance().catch((e) => console.error('Monerails balance:', e.message)); }, 15 * 60 * 1000).unref(); // eslint-disable-line no-console
      // Once a day the agent turns what the team answered into knowledge (checked every hour).
      setInterval(() => { require('./services/agent/learning').maybeLearn().catch((e) => console.error('Agent learning:', e.message)); }, 60 * 60 * 1000).unref(); // eslint-disable-line no-console
      let unsentBusy = false;
      setInterval(() => {
        if (unsentBusy) return;
        unsentBusy = true;
        require('./services/cardOrchestrator').failUnsentPendingCards()
          .catch((e) => console.error('Unsent card clean-up:', e.message))
          .finally(() => { unsentBusy = false; });
      }, 60 * 1000).unref();
      let payoutBusy = false;
      setInterval(() => {
        if (payoutBusy) return;
        payoutBusy = true;
        require('./services/payoutOrchestrator').reconcilePendingPayouts(10)
          .catch((e) => console.error('Payout reconciliation:', e.message))
          .finally(() => { payoutBusy = false; });
      }, 3 * 60 * 1000).unref();
      // A card purchase whose webhook never arrived would leave the balance untouched: the partner's transaction list is read in turn.
      let cardTxBusy = false;
      setInterval(() => {
        if (cardTxBusy) return;
        cardTxBusy = true;
        require('./services/cardOrchestrator').reconcileCardTransactions(15)
          .catch((e) => console.error('Card transaction reconciliation:', e.message))
          .finally(() => { cardTxBusy = false; });
      }, 2 * 60 * 1000).unref();
      let mobileBusy = false;
      setInterval(() => {
        if (mobileBusy) return;
        mobileBusy = true;
        Promise.all([
          require('./services/paymentOrchestrator').reconcilePendingMobile(40),
          require('./services/walletTopupOrchestrator').reconcilePendingAutoTopups(40),
        ])
          .catch((e) => console.error('Mobile payment reconciliation:', e.message))
          .finally(() => { mobileBusy = false; });
      }, 60 * 1000).unref();
    }
  });
}

module.exports = server;
