"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Combobox, Loader, ScrollArea, Text, useCombobox } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { HiOutlineSearch } from "react-icons/hi";
import { searchPlays, type PlayChoice } from "@/server/actions/workflow.actions";

const PAGE = 30;

/**
 * Pick a play from a search dropdown: the first plays show at once, typing
 * searches the namespace's plays on the server (so hundreds stay quick), and
 * arrows + Enter pick from the keyboard. `renderTarget` draws what opens it
 * (a toolbar button, or a step's Play field).
 */
export default function PlayPicker({
  namespace,
  initial,
  onPick,
  renderTarget,
}: {
  namespace: string;
  /** Plays loaded with the page, shown before anything is typed. */
  initial: PlayChoice[];
  onPick: (play: PlayChoice) => void;
  renderTarget: (toggle: () => void) => ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [query] = useDebouncedValue(search.trim(), 250);
  const [found, setFound] = useState<{ query: string; plays: PlayChoice[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const combobox = useCombobox({
    onDropdownOpen: () => combobox.focusSearchInput(),
    onDropdownClose: () => {
      combobox.resetSelectedOption();
      setSearch("");
    },
  });

  useEffect(() => {
    if (!query) return;
    let live = true;
    searchPlays(namespace, query).then((result) => {
      if (!live) return;
      if (result.success) {
        setFound({ query, plays: result.data ?? [] });
        setError(null);
      } else setError(result.error ?? "Search failed");
    });
    return () => {
      live = false;
    };
  }, [namespace, query]);

  // While the server answers, narrow what is already here so typing feels instant.
  const typed = search.trim().toLowerCase();
  const plays = useMemo(() => {
    if (!typed) return initial.slice(0, PAGE);
    if (found && found.query.toLowerCase() === typed) return found.plays;
    return initial.filter((p) => p.name.toLowerCase().includes(typed)).slice(0, PAGE);
  }, [typed, found, initial]);
  const loading = Boolean(typed) && found?.query.toLowerCase() !== typed && !error;

  return (
    <Combobox
      store={combobox}
      width={340}
      position="bottom-start"
      shadow="md"
      withinPortal
      onOptionSubmit={(name) => {
        const play = plays.find((p) => p.name === name);
        if (play) onPick(play);
        combobox.closeDropdown();
      }}
    >
      <Combobox.Target withAriaAttributes={false}>{renderTarget(() => combobox.toggleDropdown())}</Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Search
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
          placeholder="Search plays…"
          aria-label="Search plays"
          leftSection={<HiOutlineSearch size={14} />}
          rightSection={loading ? <Loader size={14} /> : null}
        />
        <Combobox.Options>
          <ScrollArea.Autosize mah={300} type="scroll">
            {plays.map((p) => (
              <Combobox.Option value={p.name} key={p.name}>
                <Text size="sm" fw={500} truncate>
                  {p.name}
                </Text>
                {(p.project || p.inventory) && (
                  <Text size="xs" c="dimmed" truncate>
                    {[p.project, p.inventory].filter(Boolean).join(" · ")}
                  </Text>
                )}
              </Combobox.Option>
            ))}
            {plays.length === 0 && !loading && (
              <Combobox.Empty>
                {error ?? (typed ? `No play matches "${search.trim()}"` : "No plays in this namespace yet")}
              </Combobox.Empty>
            )}
          </ScrollArea.Autosize>
        </Combobox.Options>
        {plays.length >= PAGE && (
          <Combobox.Footer>
            <Text size="xs" c="dimmed">
              First {PAGE} shown: type to narrow.
            </Text>
          </Combobox.Footer>
        )}
      </Combobox.Dropdown>
    </Combobox>
  );
}
