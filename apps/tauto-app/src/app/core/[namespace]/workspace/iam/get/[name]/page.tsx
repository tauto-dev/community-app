import { nameTitle } from "@/lib/metadata";
import GetAny from "@/components/features/entity/detail/Any";

export const generateMetadata = nameTitle((n) => `${n} · IAM`);

export default async function RolePage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  const isActionable = name !== "admin";
  return (
    <GetAny namespace={namespace} name={name} entityGroup="roles" isActionable={isActionable} />
  );
}
