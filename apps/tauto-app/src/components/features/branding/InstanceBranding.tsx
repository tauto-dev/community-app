import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';

/** Community login page: the instance's display name (public, from GET /api/v1/config). Its logo is the page logo. */
export default async function InstanceBranding() {
  const cfg = await getApiConfig();
  if (!isCommunity(cfg) || !cfg.instance_name) return null;
  return <p className="mb-4 truncate text-center text-sm font-semibold">{cfg.instance_name}</p>;
}
