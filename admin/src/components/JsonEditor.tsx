import { useState } from "react";

type Props = {
  title: string;
  initial: unknown;
  saving?: boolean;
  onSave: (value: unknown) => void;
  onClose: () => void;
  error?: string | null;
};

export function JsonEditor({ title, initial, saving, onSave, onClose, error }: Props) {
  const [text, setText] = useState(() => JSON.stringify(initial ?? {}, null, 2));
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = () => {
    try {
      const parsed = JSON.parse(text);
      setLocalError(null);
      onSave(parsed);
    } catch (parseError) {
      setLocalError(parseError instanceof Error ? parseError.message : "Invalid JSON");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <textarea
          className="json-editor"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
        />
        {(localError || error) && <div className="form-error">{localError || error}</div>}
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn primary" onClick={submit} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
