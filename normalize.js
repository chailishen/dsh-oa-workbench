/**
 * Pure data-shape helpers for the current AgentOS OA MCP gateway.
 * The live OA MCP servers use concise lower-case names in some responses and
 * camelCase names in others, so readers accept the known aliases while the
 * public shape returned to the Client stays stable.
 */

export const STATUS_LABELS = Object.freeze({
  0: '草稿',
  1: '审批中',
  2: '已退回',
  3: '正常归档',
  4: '强制结束',
  5: '作废',
  6: '待提交',
  7: '暂停',
  8: '撤销',
});

export const DEFAULT_PRESET_WORKFLOWS = Object.freeze([
  '出差申请-产研院',
  '科研项目差旅费报销',
  '请假流程',
  '合同用印',
  '业务接待报销',
]);

function getPath(object, path) {
  let current = object;
  for (const key of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined;
    current = current[key];
  }
  return current;
}

export function pick(object, paths) {
  if (object == null || typeof object !== 'object') return undefined;
  for (const path of paths) {
    const value = getPath(object, path);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

export function asString(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

export function nameOf(value) {
  if (value && typeof value === 'object') {
    const nested = pick(value, [
      'name', 'label', 'text', 'title', 'username', 'userName',
      'realName', 'displayName', 'nickname', 'nodeName', 'stepName',
    ]);
    return asString(nested);
  }
  return asString(value);
}

function textOf(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join('；');
  if (typeof value === 'object') {
    return nameOf(value) || asString(value.content) || asString(value.text) || JSON.stringify(value);
  }
  return '';
}

function safeUrl(value) {
  const url = asString(value);
  if (!url) return '';
  // The current OA MCP returns site-relative links such as
  // /sp/workflow/flowpage/view/<id>. Keep those paths for the Host to resolve
  // against the configured OA web origin; never accept javascript: URLs.
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

function plainText(value) {
  const raw = textOf(value);
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function toCount(value) {
  if (value === undefined || value === null || value === '') return null;
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  return Number.isSafeInteger(number) ? number : null;
}

export function extractCount(raw) {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === 'number' || typeof raw === 'string') return toCount(raw);
  const inner = raw.data;
  if (typeof inner === 'number' || typeof inner === 'string') return toCount(inner);
  const direct = pick(raw, ['count', 'total', 'totalCount']);
  if (direct !== undefined) return toCount(direct);
  return toCount(pick(inner, ['count', 'total', 'totalCount']));
}

export function assertOaResponse(raw, label = 'OA') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const code = pick(raw, ['message.errcode', 'errcode', 'errorCode']);
  if (code === undefined || code === null) return;
  const text = String(code).trim().toLowerCase();
  if (text === '0' || text === '200' || text === 'ok' || text === 'success') return;
  const message = asString(pick(raw, ['message.errmsg', 'message.message', 'errmsg', 'message', 'error.message']))
    || `${label} 返回错误码 ${text}`;
  throw new Error(message);
}

export function normalizePaged(raw) {
  const root = raw && typeof raw === 'object' ? raw : {};
  const inner = root.data;
  let items = [];
  let total = null;
  let pageNo = null;
  let pageSize = null;
  let hasMore = null;

  if (Array.isArray(inner)) {
    items = inner;
  } else if (Array.isArray(root.items)) {
    items = root.items;
  } else if (Array.isArray(root.records)) {
    items = root.records;
  } else if (inner && typeof inner === 'object') {
    if (Array.isArray(inner.data)) items = inner.data;
    else if (Array.isArray(inner.items)) items = inner.items;
    else if (Array.isArray(inner.records)) items = inner.records;
    else if (Array.isArray(inner.list)) items = inner.list;
  }

  if (inner && !Array.isArray(inner) && typeof inner === 'object') {
    total = toCount(pick(inner, ['total', 'totalCount', 'count']));
    pageNo = toCount(pick(inner, ['pageNo', 'page']));
    pageSize = toCount(pick(inner, ['pageSize', 'size']));
    const more = pick(inner, ['hasMore', 'has_more']);
    if (typeof more === 'boolean') hasMore = more;
  }
  const rootTotal = toCount(pick(root, ['total', 'totalCount']));
  if (rootTotal !== null) total = rootTotal;
  const rootPageNo = toCount(pick(root, ['pageNo', 'page']));
  if (rootPageNo !== null) pageNo = rootPageNo;
  const rootPageSize = toCount(pick(root, ['pageSize', 'size']));
  if (rootPageSize !== null) pageSize = rootPageSize;
  const rootMore = pick(root, ['hasMore', 'has_more']);
  if (typeof rootMore === 'boolean') hasMore = rootMore;

  return { items, total, pageNo, pageSize, hasMore };
}

export function parseTime(value) {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const ms = value < 1e12 ? value * 1000 : value;
    return Number.isNaN(new Date(ms).getTime()) ? null : ms;
  }
  if (typeof value === 'object') {
    const nested = pick(value, ['$date', 'value', 'time', 'timestamp']);
    return nested === undefined ? null : parseTime(nested);
  }
  const text = String(value).trim();
  if (!text) return null;
  if (/^\d{10}$/.test(text)) return parseTime(Number(text));
  if (/^\d{13}$/.test(text)) return parseTime(Number(text));
  const local = text.match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/,
  );
  if (local) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = local;
    const date = new Date(
      Number(year), Number(month) - 1, Number(day),
      Number(hour), Number(minute), Number(second),
    );
    return Number.isNaN(date.getTime()) ? null : date.getTime();
  }
  const parsed = Date.parse(text);
  return Number.isNaN(parsed) ? null : parsed;
}

export function normalizeProfile(raw) {
  const user = raw?.user ?? raw?.data?.user ?? raw?.data ?? raw;
  return {
    id: asString(pick(user, ['userid', 'userId', 'user_id', 'id', 'operatorId', 'operator_id'])),
    name: nameOf(pick(user, ['username', 'userName', 'name', 'realName', 'displayName'])),
    company: nameOf(pick(user, ['subcompanyName', 'subcompanyName', 'companyName', 'company'])),
    department: nameOf(pick(user, ['departmentName', 'deptName', 'department'])),
    status: asString(pick(user, ['status', 'accountStatus'])),
  };
}

export function normalizeTemplate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = asString(pick(raw, ['id', 'workflowId', 'workflowid', 'workflow_id']));
  const name = nameOf(pick(raw, ['workflowName', 'workflowname', 'workflow_name', 'name', 'title']));
  if (!id || !name) return null;
  return {
    id,
    name,
    typeName: nameOf(pick(raw, ['workflowTypeName', 'workflowtypename', 'workflow_type_name', 'typeName', 'workflowType'])),
    versionId: asString(pick(raw, ['versionId', 'versionid', 'version'])),
  };
}

export function normalizeTodo(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const requestId = asString(pick(raw, ['requestid', 'requestId', 'request_id', 'requestID', 'id']));
  if (!requestId) return null;
  const receivedRaw = pick(raw, [
    'receiveTime', 'receive_time', 'receiveDate', 'receive_date',
    'receiveTimeStr', 'acceptTime', 'accept_time', 'receiveAt', 'receive_at',
  ]);
  const nodeRaw = pick(raw, [
    'currentNodeNames', 'currentNodeName', 'currentNodename', 'current_node_names',
    'currentNode', 'current_node', 'nodeName', 'nodeNames', 'currentNodes',
    // Actual testOA todo rows expose the current node summary in `status`.
    'status',
  ]);
  let currentNodeNames = '';
  if (Array.isArray(nodeRaw)) currentNodeNames = nodeRaw.map(nameOf).filter(Boolean).join('、');
  else if (nodeRaw && typeof nodeRaw === 'object') currentNodeNames = nameOf(nodeRaw);
  else currentNodeNames = textOf(nodeRaw);

  return {
    requestId,
    requestName: textOf(pick(raw, ['requestName', 'requestname', 'request_name', 'title', 'name'])),
    workflowId: asString(pick(raw, ['workflowId', 'workflowid', 'workflow_id', 'workflowID'])),
    workflowName: nameOf(pick(raw, ['workflowName', 'workflowname', 'workflow_name', 'templateName'])),
    creatorName: nameOf(pick(raw, [
      'creatorName', 'creatorname', 'creator_name', 'creator', 'createName',
      'senderName', 'sender', 'applicantName', 'applyUserName', 'userName', 'username',
    ])),
    currentNodeNames,
    requestMark: asString(pick(raw, ['requestMark', 'requestmark', 'requestNo', 'requestCode'])),
    receiveTime: asString(receivedRaw),
    receivedAt: parseTime(receivedRaw),
    pcUrl: safeUrl(pick(raw, ['pcUrl', 'pcurl', 'pc_url', 'url', 'oaUrl', 'link'])),
  };
}

export function classifyStatus(code, label) {
  const normalizedCode = String(code ?? '').trim();
  const normalizedLabel = String(label ?? '').trim();
  if (normalizedCode === '1' || normalizedLabel === '审批中') return 'progress';
  if (normalizedCode === '2' || normalizedLabel.includes('退回')) return 'returned';
  if (normalizedCode === '3' || normalizedLabel === '已完成' || normalizedLabel === '正常归档') return 'completed';
  return 'other';
}

export function normalizeMine(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const requestId = asString(pick(raw, ['requestid', 'requestId', 'request_id', 'requestID', 'id']));
  if (!requestId) return null;
  const statusObject = raw.status && typeof raw.status === 'object' ? raw.status : null;
  let code = pick(raw, ['flowStatus', 'flowstatus', 'flow_status', 'statusCode', 'statuscode', 'status.code', 'status.value']);
  let label = textOf(pick(raw, [
    'flowStatusName', 'flowstatusname', 'flow_status_name', 'statusName',
    'statusLabel', 'status.name', 'status.label', 'status.text',
  ]));
  if (code === undefined && typeof raw.status === 'string') {
    const status = raw.status.trim();
    if (/^\d+$/.test(status)) code = status;
    else if (status) label = status;
  }
  if (statusObject) {
    if (code === undefined) code = pick(statusObject, ['code', 'value', 'id']);
    if (!label) label = textOf(pick(statusObject, ['label', 'name', 'text', 'title']));
  }
  code = asString(code);
  const codeNumber = /^\d+$/.test(code) ? Number(code) : null;
  if (!label && codeNumber !== null && STATUS_LABELS[codeNumber]) label = STATUS_LABELS[codeNumber];

  return {
    requestId,
    requestName: textOf(pick(raw, ['requestName', 'requestname', 'request_name', 'title', 'name'])),
    workflowId: asString(pick(raw, ['workflowId', 'workflowid', 'workflow_id', 'workflowID'])),
    workflowName: nameOf(pick(raw, ['workflowName', 'workflowname', 'workflow_name', 'templateName'])),
    formUrl: safeUrl(pick(raw, ['formUrl', 'formurl', 'form_url', 'pcUrl', 'pcurl', 'url', 'oaUrl'])),
    statusCode: code,
    statusLabel: label,
    statusCategory: classifyStatus(code, label),
  };
}

export function normalizeLog(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const userId = asString(pick(raw, [
    'userId', 'userid', 'user_id', 'operatorId', 'operatorid', 'operator_id',
  ]));
  const userName = nameOf(pick(raw, [
    'userName', 'username', 'user_name', 'operatorName', 'operatorname', 'operator_name',
    'operator', 'creatorName', 'creator', 'addUserName', 'approverName', 'handlerName',
    'user', 'employeeName',
  ]));
  const timeRaw = pick(raw, [
    'addTime', 'addtime', 'add_time', 'operateTime', 'operatetime', 'operate_time',
    'operateDatetime', 'operatedatetime', 'operate_datetime', 'operateDateTime',
    'createTime', 'create_time', 'createdTime', 'time', 'date',
  ]);
  const actionRaw = asString(pick(raw, ['logType', 'logtype', 'log_type', 'actionType']));
  const actionName = textOf(pick(raw, [
    'commentName', 'commentname', 'comment_name', 'actionName', 'action',
    'operation', 'result',
  ])) || ({
    SUBMIT: '提交',
    REJECT_APPLY: '申请退回',
    REJECT_APPLY_AGREE: '同意退回',
  }[actionRaw] || actionRaw);
  const content = plainText(pick(raw, ['content', 'opinion', 'comment', 'remark', 'comments', 'suggestion']));
  return {
    id: asString(pick(raw, ['id', 'logId', 'logid', 'recordId'])),
    stepName: textOf(pick(raw, ['stepName', 'stepname', 'step_name', 'nodeName', 'nodename', 'node', 'step'])),
    actionName,
    actionRaw,
    commentType: asString(pick(raw, ['commentType', 'commenttype', 'comment_type'])),
    userName,
    userId,
    displayName: userName || userId || '—',
    addTime: asString(timeRaw),
    at: parseTime(timeRaw),
    content,
  };
}

export function normalizeLogList(raw) {
  const paged = normalizePaged(raw);
  let items = paged.items;
  if (!items.length && Array.isArray(raw?.data?.logs)) items = raw.data.logs;
  if (!items.length && Array.isArray(raw?.logs)) items = raw.logs;
  const result = items.map(normalizeLog).filter(Boolean);
  // The approval log API has no page number. Display returned entries in
  // chronological order where timestamps are available.
  const ordered = result.every(item => item.at === null)
    ? result
    : result.map((item, index) => ({ item, index }))
      .sort((a, b) => {
        const left = a.item.at ?? Number.MAX_SAFE_INTEGER;
        const right = b.item.at ?? Number.MAX_SAFE_INTEGER;
        return left === right ? a.index - b.index : left - right;
      })
      .map(entry => entry.item);
  return { items: ordered, hasMore: paged.hasMore === true };
}

export function dedupeRequests(items) {
  const seen = new Set();
  const unique = [];
  for (const item of items) {
    if (!item?.requestId || seen.has(item.requestId)) continue;
    seen.add(item.requestId);
    unique.push(item);
  }
  return unique;
}

export function enrichWorkflowFields(items, templates) {
  const byId = new Map((templates || []).map(template => [String(template.id), template]));
  return (items || []).map(item => {
    const template = byId.get(String(item.workflowId || ''));
    return {
      ...item,
      workflowName: template?.name || item.workflowName || '',
      workflowTypeName: template?.typeName || item.workflowTypeName || '',
    };
  });
}

export function buildRecommendations({ templates, historyItems, presetWorkflows, historyComplete }) {
  const list = Array.isArray(templates) ? templates : [];
  const byId = new Map(list.map((template, index) => [String(template.id), { template, index }]));
  const uniqueHistory = dedupeRequests(historyItems || []);
  const counts = new Map();
  for (const item of uniqueHistory) {
    const key = String(item.workflowId || '');
    if (!key || !byId.has(key)) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const candidates = [...counts.entries()]
    .map(([workflowId, count]) => ({ workflowId, count, ...byId.get(workflowId) }))
    .sort((a, b) => b.count - a.count || a.index - b.index);
  const selected = [];
  const selectedIds = new Set();
  for (const candidate of candidates) {
    if (selected.length >= 5) break;
    selectedIds.add(candidate.workflowId);
    selected.push({
      workflowId: candidate.workflowId,
      name: candidate.template.name,
      typeName: candidate.template.typeName,
      reason: historyComplete ? `历史发起 ${candidate.count} 次` : '常用',
      count: historyComplete ? candidate.count : null,
      source: 'history',
    });
  }

  const nameCounts = new Map();
  for (const template of list) {
    nameCounts.set(template.name, (nameCounts.get(template.name) || 0) + 1);
  }
  for (const preset of presetWorkflows || []) {
    if (selected.length >= 5) break;
    const wanted = String(preset || '').trim();
    if (!wanted) continue;
    let template = list.find(item => String(item.id) === wanted);
    if (!template) {
      const named = list.filter(item => item.name === wanted);
      if (named.length === 1) template = named[0];
    }
    if (!template || selectedIds.has(String(template.id))) continue;
    selectedIds.add(String(template.id));
    selected.push({
      workflowId: String(template.id),
      name: template.name,
      typeName: template.typeName,
      reason: '常用入口',
      count: null,
      source: 'preset',
    });
  }
  return selected;
}
