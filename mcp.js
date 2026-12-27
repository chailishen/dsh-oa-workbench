/**
 * Minimal Streamable HTTP MCP client used by the OA Workbench Host plugin.
 * It deliberately implements only initialize + tools/call; all OA operations
 * used by this plugin are read-only.
 */

export class OaError extends Error {
  constructor(code, message, options = {}) {
    super(message);
    this.name = 'OaError';
    this.code = code;
    this.retryable = options.retryable !== false;
    this.status = options.status;
  }
}

function abortError(message) {
  const error = new Error(message);
  error.name = 'AbortError';
  return error;
}

function readEventStream(text, expectedId) {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const messages = [];
  for (const block of normalized.split('\n\n')) {
    const data = block.split('\n')
      .filter(line => line.startsWith('data:'))
      .map(line => line.slice(5).replace(/^ /, ''))
      .join('\n');
    if (!data) continue;
    try {
      messages.push(JSON.parse(data));
    } catch {
      // Ignore non-JSON keep-alive frames from gateways.
    }
  }
  if (expectedId === undefined) return messages[messages.length - 1] ?? null;
  return messages.find(message => message?.id === expectedId) ?? messages[messages.length - 1] ?? null;
}

function readToolPayload(result) {
  if (result && result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent;
  }
  const content = Array.isArray(result?.content) ? result.content : [];
  const text = content
    .filter(part => part?.type === 'text' && typeof part.text === 'string')
    .map(part => part.text)
    .join('\n')
    .trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export class OaMcpClient {
  constructor({ endpoint, token, prefix, timeoutMs = 30_000, fetchImpl = fetch }) {
    this.endpoint = endpoint;
    this.token = token;
    this.prefix = prefix;
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
    this.sessionId = '';
    this.nextId = 0;
    this.ready = false;
  }

  async post(payload, signal) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.timeoutMs);
    const onAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener('abort', onAbort, { once: true });
    }
    try {
      const headers = {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'MCP-Protocol-Version': '2025-03-26',
      };
      if (this.sessionId) headers['Mcp-Session-Id'] = this.sessionId;
      const response = await this.fetchImpl(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const sessionId = response.headers.get('mcp-session-id');
      if (sessionId) this.sessionId = sessionId;
      if (!response.ok) {
        let detail = '';
        try {
          detail = (await response.text()).slice(0, 300);
        } catch {
          // Ignore body read errors while reporting the HTTP status.
        }
        throw new OaError(
          'OA_MCP_HTTP_ERROR',
          `OA MCP 服务返回 HTTP ${response.status}${detail ? `：${detail}` : ''}`,
          { status: response.status },
        );
      }
      if (response.status === 202 || response.status === 204) return null;
      const text = await response.text();
      if (!text.trim()) return null;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.toLowerCase().includes('text/event-stream')) {
        return readEventStream(text, payload.id);
      }
      return JSON.parse(text);
    } catch (error) {
      if (error instanceof OaError) throw error;
      if (timedOut) {
        throw new OaError('OA_MCP_TIMEOUT', 'OA 服务响应超时，请稍后重试。');
      }
      if (error?.name === 'AbortError' || signal?.aborted) {
        throw new OaError('OA_REQUEST_ABORTED', '请求已取消。', { retryable: false });
      }
      throw new OaError('OA_MCP_UNREACHABLE', `无法连接 OA 服务：${error instanceof Error ? error.message : String(error)}`);
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
    }
  }

  async connect(signal) {
    if (this.ready) return;
    const id = ++this.nextId;
    const message = await this.post({
      jsonrpc: '2.0',
      id,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'dsh-oa-workbench', version: '0.1.0' },
      },
    }, signal);
    if (message?.error) {
      throw new OaError('OA_MCP_INITIALIZE_FAILED', `OA MCP 初始化失败：${message.error.message || '未知错误'}`);
    }
    await this.post({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }, signal);
    this.ready = true;
  }

  async callTool(toolSuffix, args = {}, signal) {
    await this.connect(signal);
    const id = ++this.nextId;
    const name = `${this.prefix}-${toolSuffix}`;
    const message = await this.post({
      jsonrpc: '2.0',
      id,
      method: 'tools/call',
      params: { name, arguments: args },
    }, signal);
    if (!message) {
      throw new OaError('OA_MCP_EMPTY_RESPONSE', `OA 工具 ${name} 没有返回内容。`);
    }
    if (message.error) {
      throw new OaError('OA_MCP_RPC_ERROR', `OA 工具 ${name} 调用失败：${message.error.message || '未知错误'}`);
    }
    const result = message.result || {};
    if (result.isError) {
      const payload = readToolPayload(result);
      const messageText = typeof payload === 'string'
        ? payload
        : (payload?.message?.errmsg || payload?.message || payload?.error?.message || 'OA 工具返回错误');
      throw new OaError('OA_TOOL_ERROR', typeof messageText === 'string' ? messageText : JSON.stringify(messageText));
    }
    return readToolPayload(result);
  }
}
