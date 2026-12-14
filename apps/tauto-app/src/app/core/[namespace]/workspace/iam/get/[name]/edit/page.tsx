import { nameTitle } from "@/lib/metadata";
import GetAny from "@/components/features/entity/detail/Any";

export const generateMetadata = nameTitle((n) => `Edit ${n}`);

export default async function EditRolePage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  // The built-in admin role is not editable.
  const isActionable = name !== "admin";
  return (
    <GetAny
      namespace={namespace}
      name={name}
      entityGroup="roles"
      isActionable={isActionable}
      edit={isActionable}
    />
  );
}
