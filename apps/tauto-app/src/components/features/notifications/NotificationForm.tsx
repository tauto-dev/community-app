"use client";

import { useState } from "react";
import {
  Button,
  Chip,
  Group,
  MultiSelect,
  PasswordInput,
  SegmentedControl,
  Stack,
  Switch,
  TagsInput,
  Text,
  TextInput,
} from "@mantine/core";
import type { NotificationInput, NotificationTarget } from "@/types";

type Kind = NotificationInput["type"];
type Event = NonNullable<NotificationInput["events"]>[number];

const URL_HELP: Record<Exclude<Kind, "email">, string> = {
  webhook: "POSTs a JSON event. Must be a public https URL.",
  slack: "A Slack incoming-webhook URL (https://hooks.slack.com/...).",
};

/** The form's first values: the target being edited, or a new webhook for failed runs. */
function startValues(initial?: NotificationTarget) {
  return {
    name: initial?.name ?? "",
    type: (initial?.type as Kind) ?? "webhook",
    emails: initial?.emails ?? [],
    events: (initial?.events as Event[]) ?? ["failed"],
    plays: initial?.plays ?? [],
    enabled: initial?.enabled ?? true,
  };
}

/** Where it sends, as the API wants it: an empty URL or secret on edit keeps the saved one (null). */
function destination(
  type: Kind,
  editing: boolean,
  { url, secret, emails }: { url: string; secret: string; emails: string[] },
) {
  return {
    url: type === "email" || (editing && !url.trim()) ? null : url.trim(),
    secret: type !== "webhook" || (editing && !secret) ? null : secret,
    emails: type === "email" ? emails : [],
  };
}

/** Webhook or Slack: the URL, and a webhook's signing secret. Saved values are never shown. */
function UrlFields({
  type,
  initial,
  url,
  onUrl,
  secret,
  onSecret,
}: {
  type: Exclude<Kind, "email">;
  initial?: NotificationTarget;
  url: string;
  onUrl: (value: string) => void;
  secret: string;
  onSecret: (value: string) => void;
}) {
  return (
    <>
      <PasswordInput
        label="URL"
        description={`${URL_HELP[type]}${initial ? ` Leave empty to keep the saved URL (${initial?.url_host || "none"}).` : ""}`}
        value={url}
        onChange={(e) => onUrl(e.currentTarget.value)}
        autoComplete="off"
      />
      {type === "webhook" && (
        <PasswordInput
          label="Signing secret"
          description={
            "Optional. Signs each body: X-Tauto-Signature = sha256 HMAC of \"<X-Tauto-Timestamp>.<body>\"." +
            (initial?.has_secret ? " Leave empty to keep the saved secret." : "")
          }
          value={secret}
          onChange={(e) => onSecret(e.currentTarget.value)}
          autoComplete="new-password"
        />
      )}
    </>
  );
}

/**
 * Create or edit a notification target. On edit the saved URL and secret are
 * never sent back to the browser: leaving those fields empty keeps them.
 */
export default function NotificationForm({
  initial,
  community = false,
  plays,
  pending,
  onSubmit,
  onCancel,
}: {
  initial?: NotificationTarget;
  /** Community edition sends no email: hide the Email type. */
  community?: boolean;
  plays: string[];
  pending: boolean;
  onSubmit: (body: NotificationInput) => void;
  onCancel: () => void;
}) {
  const editing = Boolean(initial);
  const [start] = useState(() => startValues(initial));
  const [name, setName] = useState(start.name);
  const [type, setType] = useState<Kind>(start.type);
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [emails, setEmails] = useState<string[]>(start.emails);
  const [events, setEvents] = useState<Event[]>(start.events);
  const [selectedPlays, setSelectedPlays] = useState<string[]>(start.plays);
  const [enabled, setEnabled] = useState(start.enabled);

  const submit = () =>
    onSubmit({
      name: name.trim(),
      type,
      ...destination(type, editing, { url, secret, emails }),
      events,
      plays: selectedPlays,
      enabled,
    });
  const destinationMissing = type === "email" ? !emails.length : !editing && !url.trim();

  return (
    <Stack gap="md">
      <TextInput label="Name" required value={name} onChange={(e) => setName(e.currentTarget.value)} />
      <SegmentedControl
        value={type}
        onChange={(v) => setType(v as Kind)}
        data={[
          { label: "Webhook", value: "webhook" },
          { label: "Slack", value: "slack" },
          ...(community && type !== "email" ? [] : [{ label: "Email", value: "email" }]),
        ]}
      />
      {type === "email" ? (
        <TagsInput
          label="Recipients"
          description="Press Enter after each address"
          value={emails}
          onChange={setEmails}
          maxTags={20}
        />
      ) : (
        <UrlFields type={type} initial={initial} url={url} onUrl={setUrl} secret={secret} onSecret={setSecret} />
      )}
      <div>
        <Text size="sm" fw={500} mb={6}>Send when a run, or a workflow</Text>
        <Chip.Group multiple value={events} onChange={(v) => setEvents(v as Event[])}>
          <Group gap="xs">
            <Chip value="failed" color="red">fails</Chip>
            <Chip value="succeeded" color="teal">succeeds</Chip>
            <Chip value="cancelled" color="gray">is cancelled</Chip>
            <Chip value="approval_pending" color="grape">waits for an approval</Chip>
            <Chip value="drift" color="yellow">finds drift (check runs)</Chip>
          </Group>
        </Chip.Group>
      </div>
      <MultiSelect
        label="Plays"
        placeholder={selectedPlays.length ? undefined : "All plays"}
        description="Leave empty for every play in this workspace"
        data={plays}
        value={selectedPlays}
        onChange={setSelectedPlays}
        searchable
        clearable
      />
      <Switch label="On" checked={enabled} onChange={(e) => setEnabled(e.currentTarget.checked)} />
      <Group justify="flex-end">
        <Button variant="default" onClick={onCancel} disabled={pending}>Cancel</Button>
        <Button
          onClick={submit}
          loading={pending}
          disabled={!name.trim() || !events.length || destinationMissing}
        >
          {editing ? "Save" : "Add notification"}
        </Button>
      </Group>
    </Stack>
  );
}
