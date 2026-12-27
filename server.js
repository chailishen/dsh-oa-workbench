import { OaError, OaMcpClient } from './mcp.js';
import {
  DEFAULT_PRESET_WORKFLOWS,
  assertOaResponse,
  buildRecommendations,
  dedupeRequests,
  enrichWorkflowFields,
  extractCount,
  normalizeLogList,
  normalizeMine,
  normalizePaged,
  normalizeProfile,
  normalizeTemplate,
  normalizeTodo,
} from './normalize.js';

export const OA_ROUTE = '/api/oa-workbench';
export const DEFAULT_GATEWAY_URL = 'http://192.168.2.11/api/ai-gateway/api/v1/mcp/';

const SAFE_ID = /^[1-9][0-9]{0,18}$/;
const MAX_API_PAGE_SIZE = 100;
const LOG_PAGE_SIZE = 100;

function normalizeWebOrigin(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  try {
    const url = new URL(text);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.origin;
  } catch {
    return '';
  }
}

function resolveOaLink(value, origin) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (!origin) return '';
  try {
    return new URL(raw.startsWith('/') ? raw : `/${raw}`, `${origin}/`).toString();
  } catch {
    return '';
  }
}

export function buildWorkflowOptions(items) {
  const byId = new Map();
  for (const item of items || []) {
    const id = String(item?.workflowId || '');
    if (!id || byId.has(id)) continue;
    byId.set(id, {
      id,
      name: item.workflowName || `流程 ${id.slice(-6)}`,
      typeName: item.workflowTypeName || '',
    });
  }
  return [...byId.values()];
}

function clamp(value, fallback, min, max) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

export function resolveOaConfig(raw = {}) {
  const environment = raw.environment === 'production' ? 'production' : 'test';
  const presetWorkflows = Array.isArray(raw.presetWorkflows)
    ? raw.presetWorkflows.map(value => String(value || '').trim()).filter(Boolean)
    : [...DEFAULT_PRESET_WORKFLOWS];
  return {
    environment,
    prefix: environment === 'production' ? 'product_oa' : 'oa',
    gatewayUrl: String(raw.gatewayUrl || DEFAULT_GATEWAY_URL).trim(),
    oaWebOrigin: normalizeWebOrigin(raw.oaWebOrigin ?? raw.oaBaseUrl ?? raw.oaWebUrl),
    timeoutMs: clamp(raw.timeoutMs ?? raw.requestTimeoutMs, 30_000, 1_000, 120_000),
    maxPages: clamp(raw.maxPages, 50, 1, 100),
    templateCacheTtlMs: clamp(raw.templateCacheTtlMs, 300_000, 0, 3_600_000),
    presetWorkflows,
  };
}

function combineWarnings(...warnings) {
  const unique = [];
  for (const warning of warnings) {
    if (typeof warning !== 'string') continue;
    const text = warning.trim();
    if (text && !unique.includes(text)) unique.push(text);
  }
  return unique.length ? unique.join('；') : null;
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function isAbort(error) {
  return error instanceof OaError && error.code === 'OA_REQUEST_ABORTED';
}

export class OaService {
  constructor({ config = {}, getToken }) {
    this.config = resolveOaConfig(config);
    this.getToken = getToken;
    this.templateCache = null;
    this.templatePromise = null;
  }

  async withClient(callback, signal) {
    const token = await this.getToken();
    if (!token) {
      throw new OaError('OA_CREDENTIAL_UNAVAILABLE', '未取得 OA MCP 凭据，请在 DSH 中配置 MCP 凭据。');
    }
    const client = new OaMcpClient({
      endpoint: this.config.gatewayUrl,
      token,
      prefix: this.config.prefix,
      timeoutMs: this.config.timeoutMs,
    });
    return callback(client);
  }

  async call(client, toolSuffix, args, signal) {
    const raw = await client.callTool(`oa_${toolSuffix}`, args, signal);
    assertOaResponse(raw, toolSuffix);
    return raw;
  }

  async fetchAllPages(client, toolSuffix, baseArgs, signal, mapper) {
    const pageSize = MAX_API_PAGE_SIZE;
    const items = [];
    let rawCount = 0;
    let total = null;
    let pagesRead = 0;
    let complete = false;
    let warning = null;
    let droppedCount = 0;

    for (let pageNo = 1; pageNo <= this.config.maxPages; pageNo += 1) {
      let raw;
      try {
        raw = await this.call(client, toolSuffix, { ...baseArgs, pageNo, pageSize }, signal);
      } catch (error) {
        if (isAbort(error) || pageNo === 1) throw error;
        warning = `仅加载到第 ${pagesRead} 页，后续内容未取齐`;
        break;
      }
      const page = normalizePaged(raw);
      pagesRead += 1;
      rawCount += page.items.length;
      if (page.total !== null) total = page.total;
      for (const item of page.items) {
        const mapped = mapper(item);
        if (mapped) items.push(mapped);
        else droppedCount += 1;
      }

      if (page.items.length === 0) {
        complete = total === null ? true : rawCount >= total;
        break;
      }
      if (total !== null && rawCount >= total) {
        complete = true;
        break;
      }
      if (page.hasMore === false) {
        complete = total === null ? true : rawCount >= total;
        break;
      }
      if (total === null && page.items.length < pageSize) {
        complete = true;
        break;
      }
    }

    if (!complete && !warning) {
      warning = `当前仅加载前 ${this.config.maxPages} 页，内容未取齐`;
    }
    if (droppedCount > 0) {
      complete = false;
      const parseWarning = `${droppedCount} 条记录无法解析，已跳过`;
      warning = warning ? `${warning}；${parseWarning}` : parseWarning;
    }
    return { items, rawCount, total, pagesRead, complete, warning, droppedCount };
  }

  async getTemplateCatalog(client, signal, { fresh = false } = {}) {
    if (!fresh && this.templateCache && this.templateCache.expiresAt > Date.now()) {
      return this.templateCache.value;
    }
    if (!fresh && this.templatePromise) return this.templatePromise;

    const load = (async () => {
      const page = await this.fetchAllPages(
        client,
        'workflow_templates',
        {},
        signal,
        normalizeTemplate,
      );
      const byId = new Map();
      for (const item of page.items) {
        if (!byId.has(String(item.id))) byId.set(String(item.id), item);
      }
      const value = {
        items: [...byId.values()],
        total: page.total,
        complete: page.complete,
        warning: page.warning,
      };
      if (value.complete) {
        this.templateCache = {
          value,
          expiresAt: Date.now() + this.config.templateCacheTtlMs,
        };
      }
      return value;
    })();

    if (fresh) return load;
    let tracked;
    tracked = load.finally(() => {
      if (this.templatePromise === tracked) this.templatePromise = null;
    });
    this.templatePromise = tracked;
    return tracked;
  }

  async getSummary(signal) {
    return this.withClient(async client => {
      let profile = null;
      let todoCount = null;
      const warnings = [];
      try {
        const raw = await this.call(client, 'profile_show', {}, signal);
        profile = normalizeProfile(raw);
      } catch (error) {
        if (isAbort(error)) throw error;
        warnings.push('当前账号信息获取失败');
      }
      try {
        const raw = await this.call(client, 'workflow_todo_count', {}, signal);
        todoCount = extractCount(raw);
        if (todoCount === null) warnings.push('待办总数获取失败');
      } catch (error) {
        if (isAbort(error)) throw error;
        warnings.push('待办总数获取失败');
      }
      return {
        profile,
        todoCount,
        environment: this.config.environment,
        warning: combineWarnings(...warnings),
      };
    }, signal);
  }

  async getCatalog(signal, { fresh = false } = {}) {
    return this.withClient(async client => {
      const catalog = await this.getTemplateCatalog(client, signal, { fresh });
      return {
        items: catalog.items,
        total: catalog.total ?? catalog.items.length,
        complete: catalog.complete,
        warning: catalog.warning || null,
        environment: this.config.environment,
      };
    }, signal);
  }

  cleanListArgs({ title, workflowId } = {}) {
    const args = {};
    const cleanTitle = String(title || '').trim();
    if (cleanTitle) args.title = cleanTitle.slice(0, 128);
    const id = String(workflowId || '').trim();
    if (SAFE_ID.test(id)) args.workflowId = id;
    return args;
  }

  async getTodos({ title, workflowId, fresh = false } = {}, signal) {
    const args = this.cleanListArgs({ title, workflowId });
    // Fetch by search only for the filter menu, so switching the selected
    // workflow never collapses the menu to that single option. The selected
    // workflow is applied below; its count still comes from the count tool.
    const listArgs = args.workflowId ? { ...(args.title ? { title: args.title } : {}) } : args;
    return this.withClient(async client => {
      let allCount = null;
      let countWarning = null;
      try {
        const countRaw = await this.call(client, 'workflow_todo_count', args, signal);
        allCount = extractCount(countRaw);
        if (allCount === null) countWarning = '待办总数获取失败';
      } catch (error) {
        if (isAbort(error)) throw error;
        countWarning = '待办总数获取失败';
      }

      const page = await this.fetchAllPages(
        client,
        'workflow_todo_list',
        listArgs,
        signal,
        normalizeTodo,
      );
      let catalog = null;
      let catalogWarning = null;
      try {
        catalog = await this.getTemplateCatalog(client, signal, { fresh });
        if (catalog.warning) catalogWarning = '部分流程名称暂无法匹配';
      } catch (error) {
        if (isAbort(error)) throw error;
        catalogWarning = '流程目录读取失败，流程类型显示可能不完整';
      }
      const allItems = enrichWorkflowFields(page.items, catalog?.items || []);
      const workflowOptions = buildWorkflowOptions(allItems);
      const scopedItems = args.workflowId
        ? allItems.filter(item => String(item.workflowId) === String(args.workflowId))
        : allItems;
      const items = scopedItems.map(item => ({
        ...item,
        pcUrl: resolveOaLink(item.pcUrl, this.config.oaWebOrigin),
      }));
      return {
        items,
        allCount,
        workflowOptions,
        complete: page.complete,
        pagesRead: page.pagesRead,
        totalFromList: page.total,
        warning: combineWarnings(countWarning, page.warning, catalogWarning),
        environment: this.config.environment,
      };
    }, signal);
  }

  async getMine({ title, workflowId, fresh = false } = {}, signal) {
    const args = this.cleanListArgs({ title, workflowId });
    const listArgs = args.workflowId ? { ...(args.title ? { title: args.title } : {}) } : args;
    return this.withClient(async client => {
      const page = await this.fetchAllPages(
        client,
        'workflow_my_list',
        listArgs,
        signal,
        normalizeMine,
      );
      // page.total belongs to the search-only fetch when a workflow filter is
      // active, so use the count tool with the selected filter in that case.
      let allCount = args.workflowId ? null : page.total;
      let countWarning = null;
      if (allCount === null) {
        try {
          const countRaw = await this.call(client, 'workflow_my_count', args, signal);
          allCount = extractCount(countRaw);
          if (allCount === null) countWarning = '申请总数获取失败';
        } catch (error) {
          if (isAbort(error)) throw error;
          countWarning = '申请总数获取失败';
        }
      }

      let catalog = null;
      let catalogWarning = null;
      try {
        catalog = await this.getTemplateCatalog(client, signal, { fresh });
        if (catalog.warning) catalogWarning = '部分流程类型暂无法匹配';
      } catch (error) {
        if (isAbort(error)) throw error;
        catalogWarning = '流程目录读取失败，流程类型显示可能不完整';
      }

      const allItems = enrichWorkflowFields(dedupeRequests(page.items), catalog?.items || []);
      const workflowOptions = buildWorkflowOptions(allItems);
      const scopedItems = args.workflowId
        ? allItems.filter(item => String(item.workflowId) === String(args.workflowId))
        : allItems;
      const items = scopedItems.map(item => ({
        ...item,
        formUrl: resolveOaLink(item.formUrl, this.config.oaWebOrigin),
      }));
      return {
        items,
        allCount,
        workflowOptions,
        complete: page.complete,
        pagesRead: page.pagesRead,
        totalFromList: page.total,
        warning: combineWarnings(countWarning, page.warning, catalogWarning),
        environment: this.config.environment,
      };
    }, signal);
  }

  async getSmart(signal, { fresh = false } = {}) {
    return this.withClient(async client => {
      const catalog = await this.getTemplateCatalog(client, signal, { fresh });
      let historyItems = [];
      let historyComplete = false;
      let historyWarning = null;
      try {
        const history = await this.fetchAllPages(
          client,
          'workflow_my_list',
          {},
          signal,
          normalizeMine,
        );
        historyItems = history.items;
        historyComplete = history.complete;
        historyWarning = history.warning;
      } catch (error) {
        if (isAbort(error)) throw error;
        historyWarning = '历史发起记录读取失败，当前仅显示常用入口';
      }

      const effectiveComplete = historyComplete && catalog.complete;
      const items = buildRecommendations({
        templates: catalog.items,
        historyItems,
        presetWorkflows: this.config.presetWorkflows,
        historyComplete: effectiveComplete,
      });
      const warnings = [];
      if (historyWarning) warnings.push(historyWarning);
      if (!historyComplete && !historyWarning) warnings.push('历史发起记录未取齐，仅显示常用入口');
      if (!catalog.complete) warnings.push('流程目录未完全加载，仅展示已核验的流程');
      return {
        items,
        historyComplete: effectiveComplete,
        templateCount: catalog.items.length,
        environment: this.config.environment,
        warning: combineWarnings(...warnings),
      };
    }, signal);
  }

  async getLogs(requestId, signal) {
    const id = String(requestId || '').trim();
    if (!SAFE_ID.test(id)) {
      throw new OaError('OA_INVALID_REQUEST_ID', '申请 ID 无效。', { retryable: false, status: 400 });
    }
    return this.withClient(async client => {
      const raw = await this.call(client, 'workflow_logs', { requestId: id, pageSize: LOG_PAGE_SIZE }, signal);
      const logList = normalizeLogList(raw);
      return {
        requestId: id,
        items: logList.items,
        hasMore: logList.hasMore,
        limit: LOG_PAGE_SIZE,
        warning: logList.items.length >= LOG_PAGE_SIZE
          ? `当前接口单次最多返回 ${LOG_PAGE_SIZE} 条审批记录，可能未显示全部记录`
          : null,
      };
    }, signal);
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function admitBrowser(connection, request) {
  const admission = connection.admit({ headers: request.headers });
  if (admission && 'rejection' in admission) return admission.rejection;
  const peer = admission?.peer;
  if (peer !== connection.browserPeer && peer?.principal?.kind !== 'owner') return 403;
  return null;
}

export function createOaHandler({ connection, service }) {
  return async request => {
    const rejected = admitBrowser(connection, request);
    if (rejected === 403) return jsonResponse({ ok: false, error: { code: 'OA_FORBIDDEN', message: '无权访问 OA 工作台。' } }, 403);
    if (rejected instanceof Response) return rejected;

    if (request.method !== 'GET') {
      return jsonResponse({ ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: '仅支持 GET 请求。' } }, 405);
    }

    const url = new URL(request.url);
    const action = url.searchParams.get('action') || 'summary';
    const params = url.searchParams;
    const fresh = params.get('fresh') === '1';
    const signal = request.signal;

    try {
      let data;
      switch (action) {
        case 'summary':
          data = await service.getSummary(signal);
          break;
        case 'catalog':
          data = await service.getCatalog(signal, { fresh });
          break;
        case 'todos':
          data = await service.getTodos({
            title: params.get('title') || '',
            workflowId: params.get('workflowId') || '',
            fresh,
          }, signal);
          break;
        case 'mine':
          data = await service.getMine({
            title: params.get('title') || '',
            workflowId: params.get('workflowId') || '',
            fresh,
          }, signal);
          break;
        case 'smart':
          data = await service.getSmart(signal, { fresh });
          break;
        case 'logs':
          data = await service.getLogs(params.get('requestId') || '', signal);
          break;
        case 'health':
          data = { environment: service.config.environment, gateway: Boolean(service.config.gatewayUrl) };
          break;
        default:
          return jsonResponse({ ok: false, error: { code: 'UNKNOWN_ACTION', message: '未知操作。' } }, 404);
      }
      return jsonResponse({ ok: true, data });
    } catch (error) {
      const status = error instanceof OaError && error.status
        ? error.status
        : (error instanceof OaError && error.code === 'OA_REQUEST_ABORTED' ? 499 : 502);
      const code = error instanceof OaError ? error.code : 'OA_INTERNAL_ERROR';
      return jsonResponse({
        ok: false,
        error: {
          code,
          message: errorMessage(error),
          retryable: error instanceof OaError ? error.retryable : true,
        },
      }, status);
    }
  };
}
