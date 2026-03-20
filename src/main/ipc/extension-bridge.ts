import type { AddressInfo } from 'node:net';
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import type { ProcessMonitor } from '../proctoring/process-monitor';

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 17333;
const BRIDGE_PATH = '/extension/open-urls';
const BRIDGE_TOKEN =
  process.env.CAREBRIDGE_EXTENSION_TOKEN ?? 'carebridge-local-token';

type OpenUrlsPayload = {
  urls: string[];
};

export function registerExtensionBridge(
  processMonitor: ProcessMonitor,
): () => void {
  const server = http.createServer((request, response) => {
    handleRequest(request, response, processMonitor);
  });

  server.on('error', (error) => {
    console.error('[proctoring] Extension bridge failed', error);
  });

  server.listen(DEFAULT_PORT, DEFAULT_HOST, () => {
    const address = server.address() as AddressInfo | null;

    if (!address) {
      return;
    }

    console.info('[proctoring] Extension bridge listening', {
      host: address.address,
      port: address.port,
      path: BRIDGE_PATH,
    });
  });

  return () => {
    server.close();
  };
}

function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
  processMonitor: ProcessMonitor,
): void {
  if (request.method !== 'POST' || request.url !== BRIDGE_PATH) {
    sendJson(response, 404, { error: 'Not found' });
    return;
  }

  const token = request.headers['x-carebridge-token'];

  if (token !== BRIDGE_TOKEN) {
    sendJson(response, 401, { error: 'Unauthorized' });
    return;
  }

  void parseJsonBody(request)
    .then((payload) => {
      if (!isOpenUrlsPayload(payload)) {
        sendJson(response, 400, { error: 'Invalid payload' });
        return;
      }

      processMonitor.reportOpenUrls(payload.urls);
      sendJson(response, 200, { ok: true });
    })
    .catch(() => {
      sendJson(response, 400, { error: 'Invalid JSON body' });
    });
}

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: Record<string, unknown>,
): void {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify(payload));
}

async function parseJsonBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.from(chunk));
  }

  const rawBody = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(rawBody);
}

function isOpenUrlsPayload(payload: unknown): payload is OpenUrlsPayload {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const maybeUrls = (payload as { urls?: unknown }).urls;

  if (!Array.isArray(maybeUrls)) {
    return false;
  }

  return maybeUrls.every((entry) => typeof entry === 'string');
}
