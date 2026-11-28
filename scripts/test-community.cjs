// Isolated service tests: no browser profile or real persisted data is touched.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key), values };
}
const localStorage = memoryStorage(); const sessionStorage = memoryStorage(); const cache = new Map();
const globals = { localStorage, sessionStorage, window: new EventTarget(), Event, structuredClone, crypto: require('node:crypto'), Date, Map, Set, console, process: { env: { NEXT_PUBLIC_ADMIN_PREVIEW: 'false' } } };
function load(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} }; cache.set(filename, module);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const resolve = name => {
    const target = name.startsWith('@/') ? path.join(root, name.slice(2)) : path.resolve(path.dirname(filename), name);
    return load(`${target}.ts`);
  };
  vm.runInNewContext(`(function(require,module,exports){${code}\n})`, globals, { filename })(resolve, module, module.exports);
  return module.exports;
}
const api = load(path.join(root, 'lib/community/service.ts'));
const models = load(path.join(root, 'lib/community/model.ts'));
const operations = load(path.join(root, 'lib/artisan/operations.ts'));
assert.throws(() => api.decideApplication('gom-an-nhien', 1, 'approved', ''), /quyền/);
api.loginDemo('khach@vcraft.demo', 'Demo2026!');
assert.throws(() => api.decideApplication('gom-an-nhien', 1, 'approved', ''), /quyền/);
api.loginDemo('admin@vcraft.demo', 'Demo2026!');
assert.throws(() => api.decideApplication('gom-an-nhien', 1, 'rejected', ' '), /lý do/);
api.decideApplication('gom-an-nhien', 1, 'supplement', 'Bổ sung ảnh địa chỉ xưởng.');
assert.equal(api.readCommunity().applications[0].status, 'supplement');
assert.throws(() => api.decideApplication('gom-an-nhien', 1, 'approved', ''), /phiên khác/);
api.loginDemo('nghenhan@vcraft.demo', 'Demo2026!');
api.submitApplication(operations.defaultWorkshop, []);
assert.equal(api.readCommunity().applications[2].accountId, 'artisan-an-nhien');
assert.throws(() => api.submitApplication(operations.defaultWorkshop, []), /trùng/);
api.loginDemo('admin@vcraft.demo', 'Demo2026!');
let app = api.readCommunity().applications.find(item => item.id === 'gom-an-nhien');
api.decideApplication(app.id, app.revision, 'approved', 'Đã xác minh hộ nghề.');
assert.equal(api.canArtisanBid(app.id), true);
assert.equal(api.readCommunity().applications.filter(item => item.accountId === 'artisan-an-nhien').length, 1);
let state = api.readCommunity();
const article = { id: 'test-news', title: 'Thông báo thử', category: models.categories[0], summary: '', content: '', image: '', status: 'draft', updatedAt: new Date().toISOString() };
api.saveNews(article, state.revision);
assert.throws(() => api.saveNews({ ...article, status: 'published' }, api.readCommunity().revision), /tóm tắt/);
state = api.readCommunity();
api.saveNews({ ...article, summary: 'Tóm tắt', content: 'Nội dung', status: 'published' }, state.revision);
assert.equal(api.readCommunity().news.find(item => item.id === article.id).status, 'published');
assert.throws(() => api.saveNews(article, state.revision), /phiên khác/);
api.saveNews({ ...article, status: 'withdrawn' }, api.readCommunity().revision);
assert.equal(api.readCommunity().news.filter(item => item.status === 'published').some(item => item.id === article.id), false);
api.dispatchRequest('RFQ-5000', ['gia-hung-demo', 'phuc-loc-demo']);
api.dispatchRequest('RFQ-5000', ['gia-hung-demo', 'phuc-loc-demo']);
assert.equal(api.readSharedCatalog().requests.filter(item => item.sourceId === 'RFQ-5000').length, 2);
assert.throws(() => api.dispatchRequest('RFQ-5000', ['unknown']), /đã được duyệt/);
assert.throws(() => api.acceptOffer('RFQ-5000@gia-hung-demo'), /quyền/);
const catalog = api.readSharedCatalog();
for (const delivery of catalog.requests.filter(item => item.sourceId === 'RFQ-5000')) {
  delivery.status = 'offered';
  delivery.offer = { unitPrice: 45000, finish: '2027-01-10', note: 'Mẫu', sentAt: new Date().toISOString() };
}
localStorage.setItem(api.catalogKey, JSON.stringify(catalog));
api.loginDemo('khach@vcraft.demo', 'Demo2026!');
api.acceptOffer('RFQ-5000@gia-hung-demo');
assert.equal(api.readSharedCatalog().requests.find(item => item.id === 'RFQ-5000@gia-hung-demo').status, 'accepted');
assert.throws(() => api.acceptOffer('RFQ-5000@gia-hung-demo'), /không còn/);
assert.throws(() => api.acceptOffer('RFQ-5000@phuc-loc-demo'), /một xưởng/);
assert.throws(() => api.createPurchaseRequest({ item: 'Cốc', quantity: 1, deadline: 'invalid', description: 'Mẫu' }), /hợp lệ/);
const requestId = api.createPurchaseRequest({ item: 'Cốc thử', quantity: 10, deadline: '2027-12-30', description: 'Dữ liệu hư cấu' });
assert.equal(api.readPurchaseRequests().find(item => item.id === requestId).buyerId, 'buyer-demo');
assert.throws(() => api.dispatchRequest(requestId, ['gia-hung-demo']), /quyền/);
assert.equal([...sessionStorage.values.values()].join('').includes('Demo2026!'), false);
api.loginDemo('admin@vcraft.demo', 'Demo2026!');
const setItem = localStorage.setItem;
localStorage.setItem = () => { throw new Error('Storage blocked'); };
assert.throws(() => api.saveNews({ ...article, id: 'unsaved-news' }, api.readCommunity().revision), /Storage blocked/);
localStorage.setItem = setItem;
assert.equal(api.readCommunity().news.some(item => item.id === 'unsaved-news'), false);
console.log('Community service tests passed: role gates, review revisions/resubmission, account reuse, news lifecycle, dispatch deduplication, shared buyer requests, buyer-only acceptance, storage failures, no password persistence.');

// A fresh module scope checks the explicit UI-preview configuration separately.
globals.process.env.NEXT_PUBLIC_ADMIN_PREVIEW = 'true';
cache.clear();
const previewApi = load(path.join(root, 'lib/community/service.ts'));
previewApi.logoutDemo();
previewApi.saveNews({ ...article, id: 'preview-draft' }, previewApi.readCommunity().revision);
assert.equal(previewApi.readCommunity().news.some(item => item.id === 'preview-draft'), true);
assert.equal(previewApi.readSession(), null);
assert.throws(() => previewApi.requireRole('buyer'), /quyền/);
assert.throws(() => previewApi.requireRole('artisan'), /quyền/);
console.log('Admin preview passed: no login/session required; buyer/artisan actions still require their own role.');
