"use client";

import { usePathname } from "next/navigation";
import { useTransitionRouter } from "next-view-transitions";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { useEffect, useEffectEvent, useMemo, useCallback } from "react";
import { Divider } from "@mantine/core";
import { setLastNamespace } from "@/lib/utils/storage";

interface NamespaceSelectorProps {
  namespaces: string[];
  currentNamespace: string;
}

export default function NamespaceSelector({
  namespaces,
  currentNamespace,
}: NamespaceSelectorProps) {
  const router = useTransitionRouter();
  const pathname = usePathname();

  const safeNamespaces = useMemo(() => (Array.isArray(namespaces) ? namespaces : []), [namespaces]);

  const handleNamespaceChange = useCallback((namespace: string) => {
    if (namespace === currentNamespace) return;

    // Persist the new namespace so the logo click / middleware redirect works
    setLastNamespace(namespace);
    document.cookie = `last_namespace=${encodeURIComponent(namespace)};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`;

    // Signal that this is a namespace switch so the view transition animation fires
    document.documentElement.dataset.nsSwitch = "true";
    const newPath = pathname.replace(`/core/${currentNamespace}`, `/core/${namespace}`);
    router.push(newPath);
    // push() consumes the flag synchronously when view transitions run; clear
    // it anyway so an unsupported browser doesn't animate a later navigation.
    delete document.documentElement.dataset.nsSwitch;
  }, [currentNamespace, pathname, router]);

  const sortedNamespaces = useMemo(() => [
    currentNamespace,
    ...safeNamespaces.filter((ns) => ns !== currentNamespace).sort(),
  ], [safeNamespaces, currentNamespace]);

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey && event.key >= '1' && event.key <= '9') {
      event.preventDefault();
      const index = parseInt(event.key) - 1;
      const target = sortedNamespaces[index];
      if (target !== undefined) {
        handleNamespaceChange(target);
      }
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (safeNamespaces.length <= 1) {
    return null;
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto scrollbar-hide">
        {sortedNamespaces.map((namespace, index) => {
          const isActive = namespace === currentNamespace;
          const shortcutKey = index < 9 ? `Ctrl+${index + 1}` : null;

          return (
            <button
              type="button"
              key={namespace}
              onClick={() => handleNamespaceChange(namespace)}
              disabled={isActive}
              title={
                isActive
                  ? "Current workspace"
                  : `Switch to ${namespace}${shortcutKey ? ` (Press Ctrl+${index + 1})` : ""}`
              }
              className={`
                group relative flex items-center gap-1.5 px-2.5 py-1 rounded-md
                text-xs font-medium whitespace-nowrap
                transition-all duration-150 ease-in-out
                ${isActive
                  ? "bg-brand-600 dark:bg-brand-400 text-white cursor-default"
                  : "bg-surface-2 text-content-secondary hover:bg-hover hover:text-content-primary cursor-pointer"
                }
                border ${isActive
                  ? "border-brand-500 dark:border-brand-400"
                  : "border-line hover:border-line-strong"
                }
              `}
            >
              <HiOutlineOfficeBuilding
                className={`w-3 h-3 ${isActive ? "text-white" : "text-content-muted group-hover:text-content-secondary"
                  }`}
              />
              <span className="text-xs">{namespace}</span>

              {shortcutKey && (
                <span
                  className={`
                    px-1 py-0.5 rounded text-[10px] font-mono leading-none
                    ${isActive
                      ? "bg-brand-700/60 text-brand-200"
                      : "bg-surface-2 text-content-muted group-hover:bg-hover group-hover:text-content-secondary"
                    }
                  `}
                >
                  {shortcutKey}
                </span>
              )}

              {isActive && (
                <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Divider />
    </div>
  );
}
