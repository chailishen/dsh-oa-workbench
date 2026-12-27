import { OaError } from './mcp.js';
import { OA_ROUTE, OaService, createOaHandler, resolveOaConfig } from './server.js';

export const name = 'oa-workbench';
export const inject = ['connection', 'connection:authentication', 'credentials'];

export function apply(ctx, config = {}) {
  const normalized = resolveOaConfig(config);
  const credentialRef = String(config.credentialRef || 'MCP_AGENTOS_TOKEN').trim() || 'MCP_AGENTOS_TOKEN';

  const service = new OaService({
    config: normalized,
    getToken: async () => {
      let record;
      try {
        record = await ctx.credentials.resolve(credentialRef);
      } catch {
        // Fall through to the explicit error below and, for development
        // shells only, an environment variable of the same name.
      }
      if (record?.value) return String(record.value);
      if (process.env[credentialRef]) return process.env[credentialRef];
      throw new OaError(
        'OA_CREDENTIAL_UNAVAILABLE',
        `未找到 DSH 凭据 ${credentialRef}。请先在 DSH 中配置 AgentOS MCP 令牌。`,
        { retryable: false },
      );
    },
  });

  const handler = createOaHandler({ connection: ctx.connection, service });

  ctx.effect(() => ctx.connection.fetch.register({
    path: OA_ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: handler,
  }), 'OA工作台只读接口');
}
