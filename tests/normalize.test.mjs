import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertOaResponse,
  buildRecommendations,
  classifyStatus,
  dedupeRequests,
  extractCount,
  normalizeLogList,
  normalizeMine,
  normalizePaged,
  normalizeProfile,
  normalizeTemplate,
  normalizeTodo,
  parseTime,
  toCount,
} from '../normalize.js';
import { buildWorkflowOptions, resolveOaConfig } from '../server.js';

test('actual testOA profile response is normalized without numeric ID loss', () => {
  const raw = {
    message: { errcode: 0 },
    user: {
      userid: '1342084487440809989',
      username: '柴立身',
      status: 'normal',
      department: ['1342084191046123523'],
      departmentName: 'Agent OS 团队',
      subcompany: '1349048493276897281',
      subcompanyName: '雄安华清智言科技有限公司',
    },
  };
  assert.deepEqual(normalizeProfile(raw), {
    id: '1342084487440809989',
    name: '柴立身',
    company: '雄安华清智言科技有限公司',
    department: 'Agent OS 团队',
    status: 'normal',
  });
});

test('template and count responses use the real gateway shape', () => {
  assert.deepEqual(normalizeTemplate({
    id: '1258526250774200320', workflowName: '出差申请-产研院',
    workflowTypeName: '综合行政', versionId: '1',
  }), {
    id: '1258526250774200320', name: '出差申请-产研院',
    typeName: '综合行政', versionId: '1',
  });
  assert.equal(extractCount({ data: { count: '148' } }), 148);
  assert.equal(extractCount({ data: { count: '0' } }), 0);
  assert.equal(extractCount({ count: '3' }), 3);
  assert.equal(toCount('12'), 12);
  assert.equal(toCount('not-a-count'), null);
});

test('paged response supports both gateway list envelopes', () => {
  const empty = normalizePaged({ message: { errcode: '0', errmsg: 'success' }, data: [] });
  assert.deepEqual(empty.items, []);
  assert.equal(empty.total, null);
  assert.equal(empty.hasMore, null);

  const templates = normalizePaged({
    pageNo: 2, pageSize: 100, total: 148,
    data: [{ id: 'a', workflowName: 'A' }],
  });
  assert.equal(templates.items.length, 1);
  assert.equal(templates.total, 148);
  assert.equal(templates.pageNo, 2);
  assert.equal(templates.pageSize, 100);
});

test('todo fields accept documented and legacy aliases while preserving optional fields', () => {
  const item = normalizeTodo({
    requestid: '2604186',
    requestname: '采购申请',
    workflowid: '1253419856701939791',
    creatorname: '周雨桐',
    status: '部门负责人审批 至 分管领导审批',
    receiveTime: '2026-12-24 10:30:00',
    pcUrl: '/sp/workflow/flowpage/view/2604186',
  });
  assert.equal(item.requestId, '2604186');
  assert.equal(item.requestName, '采购申请');
  assert.equal(item.creatorName, '周雨桐');
  assert.equal(item.currentNodeNames, '部门负责人审批 至 分管领导审批');
  assert.equal(item.receivedAt, new Date(2026, 11, 24, 10, 30, 0).getTime());
  assert.equal(item.pcUrl, '/sp/workflow/flowpage/view/2604186');
  assert.equal(normalizeTodo({ requestid: '1' }).receivedAt, null);
});

test('mine status code maps to the three target tabs and unmatched stays neutral', () => {
  assert.equal(normalizeMine({ requestid: '1', flowStatus: 1 }).statusCategory, 'progress');
  assert.equal(normalizeMine({ requestid: '2', flowStatus: 2 }).statusCategory, 'returned');
  assert.equal(normalizeMine({ requestid: '3', flowStatus: 3 }).statusCategory, 'completed');
  const canceled = normalizeMine({ requestid: '4', flowStatus: 5 });
  assert.equal(canceled.statusCategory, 'other');
  assert.equal(canceled.statusLabel, '作废');
  assert.equal(classifyStatus('', '审批中'), 'progress');
  assert.equal(classifyStatus('', '已退回'), 'returned');
});

test('actual mine row keeps flow status label separate from its current-node text', () => {
  const item = normalizeMine({
    requestid: '1352465638161309707',
    requestname: '关于《xxxx制度》 - KCP20260390',
    workflowid: '1250072513914576974',
    flowStatus: 1,
    status: '1级审批 至 2级审批',
    creatorName: '辛公舜',
    pcUrl: '/sp/workflow/flowpage/view/1352465638161309707',
  });
  assert.equal(item.statusCode, '1');
  assert.equal(item.statusLabel, '审批中');
  assert.equal(item.statusCategory, 'progress');
  assert.equal(normalizeMine({ requestid: 'x', flowStatus: 6 }).statusLabel, '待提交');
  assert.equal(normalizeMine({ requestid: 'x', flowStatus: 0 }).statusLabel, '草稿');
});

test('datetime parsing treats OA local timestamps as local time', () => {
  assert.equal(parseTime('2026-12-24 08:05'), new Date(2026, 11, 24, 8, 5).getTime());
  assert.equal(parseTime(1798095600), 1798095600000);
  assert.equal(parseTime(''), null);
  assert.equal(parseTime('not-a-date'), null);
});

test('approval logs are ordered chronologically and fall back to the user ID', () => {
  const raw = {
    data: [
      { id: '2', stepName: '复核', commentName: '同意', userId: '200', addTime: '2026-12-24 11:00:00', content: '同意。' },
      { id: '1', stepName: '提交', commentName: '发起', userName: '林悦', addTime: '2026-12-24 09:00:00' },
    ],
  };
  const result = normalizeLogList(raw);
  assert.deepEqual(result.items.map(item => item.id), ['1', '2']);
  assert.equal(result.items[0].displayName, '林悦');
  assert.equal(result.items[1].displayName, '200');
});

test('actual testOA logs map logType and strip HTML from rich remarks', () => {
  const raw = {
    requestId: '1339033110728720386',
    logs: [
      { nodeName: '发起', logType: 'SUBMIT', operateDatetime: '2026-11-18 10:12:39', userName: '李桂才', remark: '' },
      { nodeName: '部门负责人', logType: 'REJECT_APPLY_AGREE', operateDatetime: '2026-11-18 10:15:09', userName: '辛公舜', remark: '<span style="color:#999">接受退回申请，从部门负责人退回到发起</span>' },
    ],
  };
  const result = normalizeLogList(raw);
  assert.deepEqual(result.items.map(item => item.stepName), ['发起', '部门负责人']);
  assert.deepEqual(result.items.map(item => item.actionName), ['提交', '同意退回']);
  assert.equal(result.items[1].actionRaw, 'REJECT_APPLY_AGREE');
  assert.equal(result.items[1].content, '接受退回申请，从部门负责人退回到发起');
  assert.equal(result.items[0].at, new Date(2026, 10, 18, 10, 12, 39).getTime());
});

test('recommendations count only verified workflows, dedupe requests, and fill presets', () => {
  const templates = [
    { id: 'a', name: '出差申请-产研院', typeName: '综合行政' },
    { id: 'b', name: '请假流程', typeName: '综合行政' },
    { id: 'c', name: '合同用印', typeName: '用印管理' },
  ];
  const history = [
    { requestId: '1', workflowId: 'a' },
    { requestId: '1', workflowId: 'a' },
    { requestId: '2', workflowId: 'a' },
    { requestId: '3', workflowId: 'unknown' },
  ];
  const items = buildRecommendations({
    templates, historyItems: history, presetWorkflows: ['请假流程'], historyComplete: true,
  });
  assert.deepEqual(items.map(item => [item.name, item.reason, item.count]), [
    ['出差申请-产研院', '历史发起 2 次', 2],
    ['请假流程', '常用入口', null],
  ]);
  const partial = buildRecommendations({
    templates, historyItems: history, presetWorkflows: [], historyComplete: false,
  });
  assert.equal(partial[0].reason, '常用');
  assert.equal(partial[0].count, null);
});

test('duplicate request IDs are removed before counting', () => {
  assert.deepEqual(dedupeRequests([{ requestId: '1' }, { requestId: '1' }, { requestId: '2' }]).map(x => x.requestId), ['1', '2']);
});

test('gateway envelope errors are thrown rather than treated as empty data', () => {
  assert.doesNotThrow(() => assertOaResponse({ message: { errcode: '0' } }));
  assert.throws(() => assertOaResponse({ message: { errcode: '401', errmsg: '登录过期' } }), /登录过期/);
});

test('config defaults to testOA and preserves preset workflow configuration', () => {
  const config = resolveOaConfig({});
  assert.equal(config.environment, 'test');
  assert.equal(config.prefix, 'oa');
  assert.equal(config.gatewayUrl, 'http://192.168.2.11/api/ai-gateway/api/v1/mcp/');
  assert.deepEqual(config.presetWorkflows, [
    '出差申请-产研院', '科研项目差旅费报销', '请假流程', '合同用印', '业务接待报销',
  ]);
  assert.equal(resolveOaConfig({ environment: 'production' }).prefix, 'product_oa');
  assert.equal(resolveOaConfig({ oaWebOrigin: 'https://oa.example.test/' }).oaWebOrigin, 'https://oa.example.test');
  assert.equal(resolveOaConfig({ oaWebOrigin: 'javascript:alert(1)' }).oaWebOrigin, '');
});

test('filter options are built only from workflows present in the current rows', () => {
  const options = buildWorkflowOptions([
    { workflowId: '1', workflowName: '公司收文', workflowTypeName: '公文' },
    { workflowId: '1', workflowName: '公司收文', workflowTypeName: '公文' },
    { workflowId: '2', workflowName: '', workflowTypeName: '' },
  ]);
  assert.deepEqual(options, [
    { id: '1', name: '公司收文', typeName: '公文' },
    { id: '2', name: '流程 2', typeName: '' },
  ]);
});
