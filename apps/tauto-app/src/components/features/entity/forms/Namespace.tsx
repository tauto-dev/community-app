"use client";

import { Button, Select, Text, Paper, Stack, Group } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useTransitionRouter } from "next-view-transitions";
import { useNamespaces } from "@/contexts/NamespaceContext";
import { setLastNamespace } from "@/lib/utils/storage";
import { HiOutlineOfficeBuilding, HiOutlinePlusCircle } from "react-icons/hi";
import { GradientOrb } from "@/components/ui/motion";

export default function NamespaceForm() {
  const { namespaces } = useNamespaces();
  const form = useForm({
    initialValues: {
      namespace: "",
    },
  });
  const router = useTransitionRouter();

  const handleNamespaceChange = (value: string | null) => {
    if (value) {
      setLastNamespace(value);
      document.cookie = `last_namespace=${encodeURIComponent(value)};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;
      document.documentElement.dataset.nsSwitch = "true";
      router.push(`/core/${value}`);
      // See NamespaceSelector: clear in case no view transition consumed it.
      delete document.documentElement.dataset.nsSwitch;
    }
  };

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-4xl">
      <div className="relative w-full bg-surface rounded-lg shadow-md dark:shadow-lg dark:shadow-black/20 border border-line transition-colors overflow-hidden">
        <GradientOrb variant="brand" size="md" className="-top-32 -right-32 opacity-40" />
        <GradientOrb variant="cool" size="sm" className="-bottom-20 -left-20 opacity-30" />

        <div className="relative z-10 p-6 space-y-4 md:space-y-6 sm:p-8">
          <h1 className="text-xl font-bold leading-tight tracking-tight md:text-2xl text-brand-600 dark:text-brand-400">
            Your working namespace
          </h1>

          <Stack gap="lg">
            <Paper
              p="md"
              radius="md"
              withBorder
              className="bg-[image:var(--gradient-form-primary)] backdrop-blur-sm transition-[box-shadow,border-color] duration-200 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-800"
            >
              <Stack gap="md">
                <Group gap="xs">
                  <HiOutlineOfficeBuilding className="text-brand-600 dark:text-brand-400" size={20} />
                  <Text size="sm" fw={600} c="dimmed">
                    Select Namespace
                  </Text>
                </Group>
                <Select
                  name="namespace"
                  placeholder="Select a namespace to get started"
                  leftSection={<HiOutlineOfficeBuilding size={16} />}
                  data={namespaces}
                  nothingFoundMessage="No namespace found..."
                  searchable
                  value={form.values.namespace}
                  onChange={handleNamespaceChange}
                  classNames={{
                    input: "focus:border-brand-500 dark:focus:border-brand-400",
                  }}
                />
              </Stack>
            </Paper>

            <Paper
              p="md"
              radius="md"
              withBorder
              className="bg-[image:var(--gradient-form-secondary)] backdrop-blur-sm transition-[box-shadow,border-color] duration-200 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800"
            >
              <Stack gap="md" align="center">
                <Text size="sm" c="dimmed" className="italic text-center">
                  Not part of a namespace yet? Create your own:
                </Text>
                <Button
                  color="blue"
                  variant="light"
                  leftSection={<HiOutlinePlusCircle size={18} />}
                  onClick={() => router.push("/core/namespaces/create")}
                >
                  Create a new namespace
                </Button>
              </Stack>
            </Paper>
          </Stack>
        </div>
      </div>
    </div>
  );
}
