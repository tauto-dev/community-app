import { Code } from '@mantine/core';
import { ROUTES } from '@/config/constants';
import type { SetupGuide, SetupGuideContext } from '@/types';

/**
 * Backend source of truth: api/tenant/routes/v1/kubernetes.py.
 * Note `/cluster/{name}/test` only tests a saved runner; ad-hoc hosts are refused —
 * the config has to be saved before a connection test can run.
 */
export function kubernetesGuide(ctx: SetupGuideContext): SetupGuide {
  return {
    id: 'kubernetes',
    title: 'Connect your own cluster',
    subtitle: 'Run plays on your own cluster as an external runner: a flat fee per run instead of per-second managed-cluster billing',
    estimate: '~10 min',
    prerequisites: [
      'Cluster-admin access to the Kubernetes cluster you want to use',
      'kubectl configured against that cluster',
    ],
    steps: [
      {
        id: 'service-account',
        title: 'Create a ServiceAccount for Tauto',
        blocks: [
          {
            kind: 'text',
            body: 'Tauto runs each play as a Job, so it needs an identity in your cluster. Put it in a namespace you control — it is only the account\u2019s home, not where jobs run.',
          },
          {
            kind: 'code',
            label: 'Create the ServiceAccount',
            code: 'kubectl create namespace tauto-system\nkubectl create serviceaccount tauto-runner -n tauto-system',
          },
        ],
      },
      {
        id: 'rbac',
        title: 'Bind a ClusterRole to it',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                It has to be a <strong>ClusterRole</strong>, not a namespaced Role. Tauto creates a
                Kubernetes namespace named after each workspace and runs that workspace’s jobs
                inside it, so the account needs permissions that are not confined to one namespace.
              </>
            ),
          },
          {
            kind: 'code',
            label: 'ClusterRole and binding',
            code: `cat <<'EOF' | kubectl apply -f -
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: tauto-runner
rules:
  - apiGroups: [""]
    resources: ["namespaces"]
    verbs: ["create", "get", "list", "delete"]
  - apiGroups: [""]
    resources: ["configmaps", "secrets"]
    verbs: ["create", "delete"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "patch"]
  - apiGroups: [""]
    resources: ["events"]
    verbs: ["get", "list"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get"]
  - apiGroups: ["batch"]
    resources: ["jobs"]
    verbs: ["create", "get", "delete", "patch"]
EOF

kubectl create clusterrolebinding tauto-runner \\
  --clusterrole=tauto-runner \\
  --serviceaccount=tauto-system:tauto-runner`,
          },
          {
            kind: 'note',
            tone: 'info',
            body: (
              <>
                <strong>secrets</strong> and <strong>configmaps</strong> carry the playbook and its
                credentials into each run and are deleted afterwards;{' '}
                <strong>events</strong> are what surface scheduling problems in your run logs.
              </>
            ),
          },
        ],
      },
      {
        id: 'token',
        title: 'Mint a token for the account',
        blocks: [
          {
            kind: 'text',
            body: 'Kubernetes 1.24 and later no longer auto-creates token secrets, so request one explicitly. Pick a duration you are willing to rotate on.',
          },
          {
            kind: 'code',
            label: 'Request a token',
            code: 'kubectl create token tauto-runner -n tauto-system --duration=8760h',
          },
          {
            kind: 'note',
            tone: 'warning',
            body: 'The token grants everything the role above allows. Treat it like a password — it is encrypted at rest in Tauto and never shown again after you save it.',
          },
        ],
        result: 'A JWT starting with eyJ. Keep the terminal open — you need it in the form.',
      },
      {
        id: 'ca-and-host',
        title: 'Collect the API server URL and CA certificate',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                The API server URL is the <Code>server:</Code> field of your kubeconfig. The CA
                certificate must be base64-encoded — leave it empty to use the system CA bundle
                instead, which is right for a cluster with a publicly trusted certificate.
              </>
            ),
          },
          {
            kind: 'code',
            label: 'From your kubeconfig',
            code: `kubectl config view --minify --raw \\
  -o jsonpath='{.clusters[0].cluster.server}'

kubectl config view --minify --raw \\
  -o jsonpath='{.clusters[0].cluster.certificate-authority-data}'`,
          },
        ],
      },
      {
        id: 'save-and-test',
        title: 'Save the config, then test the connection',
        blocks: [
          {
            kind: 'text',
            body: 'Name the runner, paste the three values into the runner form and save. Tauto only tests a stored runner, so the Test connection action becomes available once it exists.',
          },
          {
            kind: 'note',
            tone: 'info',
            body: 'Saving does not switch your jobs over. A new runner stays off until you enable it on the workspace card, so you can verify the connection first. Once enabled, "auto" plays run on the least busy enabled runner.',
          },
          {
            kind: 'note',
            tone: 'info',
            body: (
              <>
                A test that fails with <Code>403</Code> on <Code>namespaces</Code> means the binding
                is namespaced rather than cluster-wide — the test lists namespaces before anything
                else.
              </>
            ),
          },
        ],
        result: 'A successful test reports your cluster’s Kubernetes server version.',
      },
    ],
    cta: {
      label: 'Add runner',
      href: ROUTES.kubernetesCreate(ctx.namespace),
      disabled: !ctx.canWrite,
      disabledReason: ctx.writeDisabledReason,
    },
  };
}
