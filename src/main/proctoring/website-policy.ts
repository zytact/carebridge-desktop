import type { WebsitePolicyViolationRecord } from '../../shared/proctoring';

const ALLOWED_URL = 'https://example.com';

export class WebsitePolicyTracker {
  private openUrls: string[] = [];

  public setUrls(urls: string[]): void {
    this.openUrls = urls;
  }

  public evaluate(): WebsitePolicyViolationRecord | undefined {
    const unauthorizedUrls = collectUnauthorizedUrls(this.openUrls);

    if (unauthorizedUrls.length === 0) {
      return undefined;
    }

    return {
      kind: 'website-policy',
      violationId: 'unauthorized_website_detected',
      processName: 'Unauthorized websites detected',
      processId: 0,
      command: unauthorizedUrls.join(', '),
      platform: globalThis.process.platform,
      detectedAt: new Date().toISOString(),
      allowedUrl: ALLOWED_URL,
      unauthorizedUrls,
    };
  }
}

function collectUnauthorizedUrls(urls: string[]): string[] {
  const uniqueUrls = new Set<string>();

  for (const candidate of urls) {
    const normalizedUrl = normalizeUrl(candidate);

    if (!normalizedUrl) {
      continue;
    }

    if (
      normalizedUrl === ALLOWED_URL ||
      normalizedUrl.startsWith(`${ALLOWED_URL}/`)
    ) {
      continue;
    }

    uniqueUrls.add(normalizedUrl);
  }

  return Array.from(uniqueUrls).sort();
}

function normalizeUrl(candidate: string): string | undefined {
  const trimmedValue = candidate.trim();

  if (!trimmedValue) {
    return undefined;
  }

  try {
    const parsedUrl = new URL(trimmedValue);

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return undefined;
    }

    const pathWithoutTrailingSlash = parsedUrl.pathname.replace(/\/+$/u, '');
    const normalizedPath = pathWithoutTrailingSlash || '/';

    return `${parsedUrl.origin}${normalizedPath}`;
  } catch {
    return undefined;
  }
}
