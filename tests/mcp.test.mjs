import test from 'node:test';
import assert from 'node:assert/strict';
import { OaMcpClient, OaError } from '../mcp.js';

function jsonResponse(body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

test('MCP client initializes once and calls the prefixed testOA tool', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    const payload = JSON.parse(options.body);
    calls.push({ payload, headers: options.headers });
    if (payload.method === 'initialize') {
      return jsonResponse({
        jsonrpc: '2.0', id: payload.id,
        result: { protocolVersion: '2025-03-26', serverInfo: { name: 'fake' } },
      }, { 'mcp-session-id': 'session-1' });
    }
    if (payload.method === 'notifications/initialized') {
      return new Response(null, { status: 202 });
    }
    if (payload.method === 'tools/call') {
      return jsonResponse({
        jsonrpc: '2.0', id: payload.id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ data: { count: '7' } }) }],
          isError: false,
        },
      });
    }
    throw new Error(`unexpected method ${payload.method}`);
  };
  const client = new OaMcpClient({
    endpoint: 'http://oa.example.test/mcp', token: 'secret-token',
    prefix: 'testoa', fetchImpl,
  });
  const result = await client.callTool('oa_workflow_todo_count', { workflowId: '123' });
  assert.equal(result.data.count, '7');
  assert.equal(calls.length, 3);
  assert.equal(calls[0].payload.method, 'initialize');
  assert.equal(calls[1].payload.method, 'notifications/initialized');
  assert.equal(calls[2].payload.method, 'tools/call');
  assert.equal(calls[2].payload.params.name, 'testoa-oa_workflow_todo_count');
  assert.deepEqual(calls[2].payload.params.arguments, { workflowId: '123' });
  assert.equal(calls[2].headers.Authorization, 'Bearer secret-token');
  assert.equal(calls[2].headers['Mcp-Session-Id'], 'session-1');
});

test('MCP client accepts an SSE response and selects the matching message id', async () => {
  const fetchImpl = async (url, options) => {
    const payload = JSON.parse(options.body);
    if (payload.method === 'initialize') {
      return new Response(
        'event: message\ndata: {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-03-26"}}\n\n',
        { status: 200, headers: { 'Content-Type': 'text/event-stream', 'mcp-session-id': 'sse-session' } },
      );
    }
    if (payload.method === 'notifications/initialized') return new Response(null, { status: 202 });
    return new Response(
      'event: message\ndata: {"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"{\\"data\\":[1,2]}"}]}}\n\n',
      { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
    );
  };
  const client = new OaMcpClient({
    endpoint: 'http://oa.example.test/mcp', token: 't', prefix: 'oa', fetchImpl,
  });
  const data = await client.callTool('oa_workflow_my_list', {});
  assert.deepEqual(data.data, [1, 2]);
});

test('MCP tool errors become OaError and are not treated as empty results', async () => {
  const fetchImpl = async (url, options) => {
    const payload = JSON.parse(options.body);
    if (payload.method === 'initialize') {
      return jsonResponse({ jsonrpc: '2.0', id: payload.id, result: {} });
    }
    if (payload.method === 'notifications/initialized') return new Response(null, { status: 202 });
    return jsonResponse({
      jsonrpc: '2.0', id: payload.id,
      result: { isError: true, content: [{ type: 'text', text: 'No reviewed template mapping for this workflow' }] },
    });
  };
  const client = new OaMcpClient({
    endpoint: 'http://oa.example.test/mcp', token: 't', prefix: 'testoa', fetchImpl,
  });
  await assert.rejects(
    () => client.callTool('oa_workflow_template_schema', { workflowId: '1' }),
    error => error instanceof OaError && error.code === 'OA_TOOL_ERROR' && /No reviewed template/.test(error.message),
  );
});
