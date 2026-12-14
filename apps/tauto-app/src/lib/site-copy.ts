/**
 * Root-layout titles, descriptions and organisation JSON-LD per edition. The
 * SaaS gets the marketing copy and structured data; the self-hosted community
 * edition gets neutral copy and no organisation data (it is not our site).
 */
const CLOUD_TITLE = 'Tauto — Infrastructure Automation Platform for Ansible & Kubernetes';
const CLOUD_DESCRIPTION =
  'Tauto is the GitOps-native SaaS platform DevOps and platform teams use to manage Ansible playbooks, execute runs on Kubernetes, and observe infrastructure state — all from one place. Projects stay bound to Git as the source of truth, so every run traces back to a concrete repository and commit. Runs execute inside your own Kubernetes cluster, behind your existing network policies and credentials. Each organization gets an isolated namespace with its own credentials, inventories, and membership model, backed by fine-grained, endpoint-level IAM roles and Keycloak-based SSO. Live-streamed task output, host-level results, and cluster events surface in one workflow.';
const COMMUNITY_TITLE = 'Tauto';
const COMMUNITY_DESCRIPTION = 'Self-hosted Tauto: manage Ansible playbooks and run them on Kubernetes.';

export function siteCopy(community: boolean): { title: string; description: string } {
  return community
    ? { title: COMMUNITY_TITLE, description: COMMUNITY_DESCRIPTION }
    : { title: CLOUD_TITLE, description: CLOUD_DESCRIPTION };
}

/** Organisation + software JSON-LD for the SaaS; `null` in community (emit nothing). */
export function siteJsonLd(community: boolean, appUrl: string, socialImage: string) {
  if (community) return null;
  const { description } = siteCopy(false);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: 'Tauto', url: appUrl, description, logo: `${appUrl}${socialImage}` },
      {
        '@type': 'SoftwareApplication',
        name: 'Tauto',
        description,
        applicationCategory: 'DeveloperApplication',
        applicationSubCategory: 'Infrastructure Automation / Ansible Orchestration',
        operatingSystem: 'Web',
        url: appUrl,
      },
    ],
  };
}
