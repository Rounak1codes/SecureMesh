import { EyeIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useIdPrivacy } from "../lib/idPrivacy";

export function IdPrivacyToggle() {
  const { isEncrypted, toggleEncryption } = useIdPrivacy();

  return (
    <button
      type="button"
      className={`ixigo-header__shield-pill ${
        isEncrypted
          ? "ixigo-header__shield-pill--encrypted"
          : "ixigo-header__shield-pill--visible"
      }`}
      onClick={toggleEncryption}
      data-tip={
        isEncrypted
          ? "Operational ID Privacy Shield is ACTIVE. Incident IDs and Node IDs are encrypted. Click to make all visible."
          : "IDs are currently visible in plain text. Click to encrypt all IDs."
      }
      aria-label={
        isEncrypted ? "IDs are encrypted. Click to show." : "IDs are visible. Click to encrypt."
      }
    >
      {isEncrypted ? (
        <LockSimpleIcon size={14} weight="duotone" className="ixigo-header__shield-icon" aria-hidden="true" />
      ) : (
        <EyeIcon size={14} weight="duotone" className="ixigo-header__shield-icon" aria-hidden="true" />
      )}
      <span className="ixigo-header__shield-label">
        {isEncrypted ? "IDs Encrypted" : "IDs Visible"}
      </span>
    </button>
  );
}
