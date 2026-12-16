import { useEffect } from "react";
import { XIcon } from "@phosphor-icons/react";
import { NAV_LABELS, NAV_ORDER } from "./BottomNav";

interface ShortcutsDialogProps {
  onClose: () => void;
}

const GENERAL: { keys: string[]; action: string }[] = [
  { keys: ["N"], action: "Report an incident" },
  { keys: ["/"], action: "Search incidents" },
  { keys: ["Ctrl", "K"], action: "Ask the local AI" },
  { keys: ["Esc"], action: "Close a dialog or clear the map selection" },
  { keys: ["?"], action: "Show these shortcuts" },
];

/** The keyboard shortcuts, listed. Opened with "?". */
export function ShortcutsDialog({ onClose }: ShortcutsDialogProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        className="dialog dialog--narrow shortcuts"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="dialog__header">
          <h2 id="shortcuts-title" className="dialog__title">Keyboard shortcuts</h2>
          <button type="button" className="dialog__close-btn" onClick={onClose} aria-label="Close" autoFocus>
            <XIcon size={16} aria-hidden="true" />
          </button>
        </header>
        <div className="dialog__body">
          <h3 className="shortcuts__group">Go to</h3>
          <dl className="shortcuts__list">
            {NAV_ORDER.map((tab, index) => (
              <div key={tab} className="shortcuts__row">
                <dt>{NAV_LABELS[tab]}</dt>
                <dd><kbd>{index + 1}</kbd></dd>
              </div>
            ))}
          </dl>
          <h3 className="shortcuts__group">Actions</h3>
          <dl className="shortcuts__list">
            {GENERAL.map(({ keys, action }) => (
              <div key={action} className="shortcuts__row">
                <dt>{action}</dt>
                <dd>{keys.map((key) => <kbd key={key}>{key}</kbd>)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
