const http = require('http');
const { URL } = require('url');

const BRIDGE_URL = (process.env.VECTOR_BRIDGE_URL || 'http://localhost:8787').replace(/\\/?$/, '/mcp');
const BRIDGE_TOKEN = process.env.VECTOR_BRIDGE_TOKEN || process.env.BRIDGE_TOKEN || process.env.JADE_BRIDGE_TOKEN;

function bridgeCall(method, params, id = 1, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const url = new URL(BRIDGE_URL);
    const body = JSON.stringify({ jsonrpc: '2.0', id, method, params });
    const opts = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Accept': 'application/json, text/event-stream',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BRIDGE_TOKEN}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const trimmed = data.trim();
          let parsed;
          if (trimmed.startsWith('{')) {
            parsed = JSON.parse(trimmed);
          } else {
            const m = trimmed.match(/data: ({[\\s\\S]+})/);
            parsed = m ? JSON.parse(m[1]) : { raw: data };
          }
          resolve(parsed);
        } catch (e) {
          reject(new Error(`Invalid response from bridge: ${data.slice(0, 200)}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(timeoutMs, () => { req.destroy(); reject(new Error('Bridge request timed out')); });
    req.write(body);
    req.end();
  });
}

async function bridgeInit() {
  const init = await bridgeCall('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'pandora-mcp-vector', version: '1.0.0' }
  }, 1, 10000);
  if (init.error) throw new Error(init.error.message);
  await bridgeCall('notifications/initialized', {}, 2, 10000);
  return init;
}

async function callTool(name, args, id = 1, timeoutMs = 60000) {
  const r = await bridgeCall('tools/call', { name, arguments: args }, id, timeoutMs);
  if (r.error) throw new Error(r.error.message);
  const text = (r.result?.content || []).filter(c => c.type === 'text').map(c => c.text).join('\\n');
  return { text, result: r.result };
}

const tools = [
  {
    name: 'vector_create_channel',
    description: 'Create a channel in a Vector community via the bridge, then sync communities so it propagates. Returns the new channel id.',
    inputSchema: {
      type: 'object',
      properties: {
        community_id: { type: 'string', description: 'Community id (hex)' },
        name: { type: 'string', description: 'Channel name' },
        private: { type: 'boolean', default: false, description: 'Private channel' }
      },
      required: ['community_id', 'name']
    }
  },
  {
    name: 'vector_delete_channel',
    description: 'Delete a Vector community channel via the bridge.',
    inputSchema: {
      type: 'object',
      properties: {
        community_id: { type: 'string', description: 'Community id (hex)' },
        channel_id: { type: 'string', description: 'Channel id (hex)' }
      },
      required: ['community_id', 'channel_id']
    }
  },
  {
    name: 'vector_list_communities',
    description: 'List Vector communities and their channels via the bridge.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'vector_sync_communities',
    description: 'Sync every Vector community from relays.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'vector_repair_community_roster',
    description: 'Repair/reconcile a community roster via the bridge, then sync.',
    inputSchema: {
      type: 'object',
      properties: {
        community_id: { type: 'string', description: 'Community id (hex)' }
      },
      required: ['community_id']
    }
  },
  {
    name: 'vector_channel_access',
    description: 'Get bridge-side channel access metadata (owner, readable, members).',
    inputSchema: {
      type: 'object',
      properties: {
        community_id: { type: 'string', description: 'Community id (hex)' },
        channel_id: { type: 'string', description: 'Channel id (hex)' }
      },
      required: ['community_id', 'channel_id']
    }
  },
  {
    name: 'vector_explain_epoch_state',
    description: 'Ask the bridge to explain a community epoch state.',
    inputSchema: {
      type: 'object',
      properties: {
        community_id: { type: 'string', description: 'Community id (hex)' }
      },
      required: ['community_id']
    }
  }
];

const handlers = {
  async vector_create_channel(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const create = await callTool('create_channel', {
      community_id: args.community_id,
      name: args.name,
      private: args.private || false
    }, 3, 30000);
    const channel_id = create.text.match(/[0-9a-f]{64}/)?.[0];
    if (!channel_id) throw new Error(`create_channel did not return a channel id: ${create.text}`);
    await callTool('sync_communities', {}, 4, 120000).catch(() => {});
    return { channel_id, name: args.name, community_id: args.community_id };
  },
  async vector_delete_channel(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const del = await callTool('delete_channel', {
      community_id: args.community_id,
      channel_id: args.channel_id
    }, 3, 30000);
    await callTool('sync_communities', {}, 4, 120000).catch(() => {});
    return { deleted: true, channel_id: args.channel_id, result: del.text };
  },
  async vector_list_communities(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const list = await callTool('list_communities', {}, 3, 30000);
    return JSON.parse(list.text || '[]');
  },
  async vector_sync_communities(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const sync = await callTool('sync_communities', {}, 3, 120000);
    return { synced: true, result: sync.text };
  },
  async vector_repair_community_roster(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const repair = await callTool('repair_community_roster', {
      community_id: args.community_id
    }, 3, 60000);
    await callTool('sync_communities', {}, 4, 120000).catch(() => {});
    return { repaired: true, result: repair.text };
  },
  async vector_channel_access(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const access = await callTool('channel_access', {
      community_id: args.community_id,
      channel_id: args.channel_id
    }, 3, 30000);
    return JSON.parse(access.text || '{}');
  },
  async vector_explain_epoch_state(args) {
    if (!BRIDGE_TOKEN) throw new Error('VECTOR_BRIDGE_TOKEN not set');
    await bridgeInit();
    const state = await callTool('explain_epoch_state', {
      community_id: args.community_id
    }, 3, 30000);
    return JSON.parse(state.text || '{}');
  }
};

module.exports = { tools, handlers };
