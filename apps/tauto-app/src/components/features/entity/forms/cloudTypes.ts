export const CLOUD_TYPES = [
  "aws",
  "azure",
  "gcp",
  "vmware",
  "hashicorp_vault",
  "aws_secrets_manager",
] as const;

export type CloudType = (typeof CLOUD_TYPES)[number];

export const CLOUD_LABELS: Record<CloudType, string> = {
  aws: "AWS",
  azure: "Azure",
  gcp: "Google Cloud",
  vmware: "VMware vCenter",
  hashicorp_vault: "HashiCorp Vault / OpenBao",
  aws_secrets_manager: "AWS Secrets Manager",
};

/** Secret stores: other credentials read their secret fields from them at run time. */
export const SECRET_STORE_TYPES: CloudType[] = ["hashicorp_vault", "aws_secrets_manager"];

export const isCloudType = (value: string): value is CloudType =>
  (CLOUD_TYPES as readonly string[]).includes(value);
