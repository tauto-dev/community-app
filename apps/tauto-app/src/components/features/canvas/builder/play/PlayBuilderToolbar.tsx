"use client";

import { Button } from "@mantine/core";
import { HiOutlineLink, HiOutlinePlus } from "react-icons/hi";
import { SOURCE_NODE_IDS, type SourceNodeId } from "./playBuilderNodes";

const NODE_BUTTONS: Record<SourceNodeId, { label: string; color: string }> = {
  project: { label: "Project", color: "violet" },
  inventory: { label: "Inventory", color: "violet" },
  environment: { label: "Environment", color: "violet" },
  "ansible-options": { label: "Ansible Options", color: "teal" },
  infrastructure: { label: "Infrastructure", color: "blue" },
  "launch-locks": { label: "Locked at launch", color: "gray" },
  survey: { label: "Survey", color: "green" },
};

/**
 * Add a missing node, or reconnect one whose edge to the play was deleted.
 * Both create the edge, so the graph can be built without dragging (WCAG 2.5.7).
 */
export function PlayBuilderToolbar({
  presentNodes,
  connectedNodes,
  onAddNode,
}: {
  presentNodes: ReadonlySet<SourceNodeId>;
  connectedNodes: ReadonlySet<string>;
  onAddNode: (source: SourceNodeId) => void;
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {SOURCE_NODE_IDS.flatMap((id) => {
        const { label, color } = NODE_BUTTONS[id];
        if (presentNodes.has(id)) {
          if (connectedNodes.has(id)) return [];
          return (
            <Button
              key={id}
              size="xs"
              variant="outline"
              color={color}
              onClick={() => onAddNode(id)}
              aria-label={`Connect ${label.toLowerCase()} to the play`}
            >
              <span className="inline-flex items-center gap-2">
                <HiOutlineLink size={16} aria-hidden />
                <span>Connect {label}</span>
              </span>
            </Button>
          );
        }
        return (
          <Button
            key={id}
            size="xs"
            variant="light"
            color={color}
            onClick={() => onAddNode(id)}
            aria-label={`Add ${label.toLowerCase()}`}
          >
            <span className="inline-flex items-center gap-2">
              <HiOutlinePlus size={16} aria-hidden />
              <span>{label}</span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}
