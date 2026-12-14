import GetRun from "@/components/features/entity/run/Run";


export default async function RunPage({
  params,
}: {
  params: Promise<{ namespace: string; name: string }>;
}) {
  const { namespace, name } = await params;
  return (
    <GetRun namespace={namespace} name={name} />
  );
}
