import { createHash } from "node:crypto";

const DEFAULT_PREVIEW_API_DOMAIN = "preview-api.sovrum.dev";
const MAX_DNS_LABEL_LENGTH = 63;

export function slugifyBranch(branchName) {
  const normalized = branchName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  const slug = normalized || "preview";
  if (slug.length <= MAX_DNS_LABEL_LENGTH) {
    return slug;
  }

  const hash = createHash("sha256").update(branchName).digest("hex").slice(0, 8);
  return `${slug.slice(0, MAX_DNS_LABEL_LENGTH - hash.length - 1).replace(/-+$/g, "")}-${hash}`;
}

export function resolvePreviewBackendUrl({ branchName, domain = DEFAULT_PREVIEW_API_DOMAIN } = {}) {
  if (!branchName) {
    throw new Error("Missing branch name for backend preview URL resolution.");
  }

  const cleanedDomain = domain.replace(/^https?:\/\//, "").replace(/\/+$/g, "");
  return `https://${slugifyBranch(branchName)}.${cleanedDomain}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const branchName = process.env.PREVIEW_BRANCH_NAME ?? process.env.GITHUB_REF_NAME;
  const domain = process.env.PREVIEW_API_BASE_DOMAIN ?? DEFAULT_PREVIEW_API_DOMAIN;
  const backendUrl = resolvePreviewBackendUrl({ branchName, domain });

  console.log(backendUrl);
}
