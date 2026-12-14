import { config } from "@/config/app.config";
import { getRun } from '@/server/services/api.service';
import { getApiConfig } from '@/lib/api/root-config';
import RunDetailClient from './RunDetailClient';


export default async function GetRun({
  namespace,
  name,
}: {
  namespace: string;
  name: string;
}) {
  const [run, apiConfig] = await Promise.all([getRun(namespace, name), getApiConfig()]);

  return (
    <RunDetailClient
      namespace={namespace}
      run={run}
      pollInterval={config.logs.pollInterval}
      billingEnabled={apiConfig.billing_enabled}
    />
  );
}

