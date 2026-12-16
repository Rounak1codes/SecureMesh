import { CheckIcon, CopyIcon, EyeIcon, EyeSlashIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useState, type MouseEvent } from "react";
import { useIdPrivacy, encryptId } from "../lib/idPrivacy";
import { shortenId } from "../lib/format";

interface EncryptedIdProps {
  id: string;
  lead?: number;
  tail?: number;
  full?: boolean;
  type?: "incident" | "node";
  className?: string;
  showCopy?: boolean;
  showToggle?: boolean;
  visible?: boolean;
  onToggle?: () => void;
  style?: React.CSSProperties;
}

export function EncryptedId({
  id,
  lead = 6,
  tail = 4,
  full = false,
  type = "incident",
  className = "",
  showCopy = false,
  showToggle = true,
  visible,
  onToggle,
  style,
}: EncryptedIdProps) {
  const { isEncrypted, isIdRevealed, toggleRevealId } = useIdPrivacy();
  const [copied, setCopied] = useState(false);

  // Explicit prop overrides, otherwise individual reveal or global setting
  const isIndividualRevealed = isIdRevealed(id);
  const isVisible = visible !== undefined ? visible : (!isEncrypted || isIndividualRevealed);

  const displayText = isVisible
    ? full
      ? id
      : shortenId(id, lead, tail)
    : encryptId(id, lead, tail, full);

  const handleToggle = (e: MouseEvent) => {
    e.stopPropagation();
    if (onToggle) {
      onToggle();
    } else {
      toggleRevealId(id);
    }
  };

  const handleCopy = async (e: MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard write error
    }
  };

  return (
    <span
      className={`encrypted-id ${
        isVisible ? "encrypted-id--visible" : "encrypted-id--encrypted"
      } ${className}`.trim()}
      style={style}
      data-tip={
        isVisible
          ? `${type === "node" ? "Node ID" : "Incident ID"}: ${id}`
          : "ID is hidden (encrypted) · Click eye to show"
      }
    >
      <span className="encrypted-id__badge">
        {!isVisible ? (
          <LockSimpleIcon size={11} weight="fill" className="encrypted-id__icon" aria-hidden="true" />
        ) : (
          <span className="encrypted-id__unlocked-dot" aria-hidden="true" />
        )}
        <span className="encrypted-id__text mono">{displayText}</span>
      </span>

      {showToggle && (
        <button
          type="button"
          className="encrypted-id__btn"
          onClick={handleToggle}
          data-tip={isVisible ? "Hide ID (Encrypt)" : "Show ID (Decrypt)"}
          aria-label={isVisible ? "Hide ID" : "Show ID"}
        >
          {isVisible ? (
            <EyeSlashIcon size={13} aria-hidden="true" />
          ) : (
            <EyeIcon size={13} aria-hidden="true" />
          )}
        </button>
      )}

      {showCopy && (
        <button
          type="button"
          className="encrypted-id__btn"
          onClick={handleCopy}
          data-tip={copied ? "Copied to clipboard!" : "Copy full real ID"}
          aria-label={copied ? "Copied" : "Copy ID"}
        >
          {copied ? (
            <CheckIcon size={13} weight="bold" color="var(--state-ok)" aria-hidden="true" />
          ) : (
            <CopyIcon size={13} aria-hidden="true" />
          )}
        </button>
      )}
    </span>
  );
}
