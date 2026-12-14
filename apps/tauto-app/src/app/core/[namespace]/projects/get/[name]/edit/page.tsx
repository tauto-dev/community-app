import { nameTitle } from "@/lib/metadata";
import GetAny from "@/components/features/entity/detail/Any";

export const generateMetadata = nameTitle((n) => `Edit ${n}`);

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return <GetAny namespace={namespace} name={name} entityGroup="projects" edit />;
}
