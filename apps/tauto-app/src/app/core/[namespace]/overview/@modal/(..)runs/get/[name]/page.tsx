import GetRun from "@/components/features/entity/run/Run";
import ModalLayout from "@/components/ui/layout/Modal";


export default async function RunPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;

  return (
    <ModalLayout size="80%">
      <GetRun namespace={namespace} name={name} />
    </ModalLayout>
  );
}
