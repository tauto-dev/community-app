import GetAny from "@/components/features/entity/detail/Any";
import ModalLayout from "@/components/ui/layout/Modal";


export default async function CredentialPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return (
    <ModalLayout size="xl">
      <GetAny 
        namespace={namespace} 
        name={name} 
        entityGroup="credentials"
      />
    </ModalLayout>
  );
}
