import { detectLinkType, platform } from "../lib/appLinks";
import type { AppType } from "../types";

type Props<T extends AppType> = {
  legend: string;
  /** اسم مجموعة أزرار الاختيار، فريد لكل حقل */
  name: string;
  types: readonly T[];
  url: string;
  type: T | "";
  onChange: (next: { url: string; type: T | "" }) => void;
};

/** رابط ونوع منصته في لوحة الإدارة: بلا نوع افتراضي، ويُقترح النوع من الرابط */
export function BookLinkField<T extends AppType>({ legend, name, types, url, type, onChange }: Props<T>) {
  const detected = detectLinkType(url, types);
  const mismatch = Boolean(type && detected && detected !== type);

  return (
    <fieldset className="admin-link-field">
      <legend>{legend}</legend>
      <div className="link-type-options">
        {types.map((option) => {
          const { name: label, Icon } = platform(option);
          return (
            <label key={option} className={`link-type-option${type === option ? " is-selected" : ""}`}>
              <input
                type="radio"
                name={name}
                value={option}
                checked={type === option}
                onChange={() => onChange({ url, type: option })}
              />
              <Icon size={20} aria-hidden="true" />
              {label}
            </label>
          );
        })}
      </div>
      <label>
        الرابط
        <input
          type="url"
          dir="ltr"
          placeholder={type ? platform(type).placeholder : "https://..."}
          value={url}
          // يُقترح النوع من الرابط ما دام المشرف لم يختر بعد
          onChange={(e) => onChange({ url: e.target.value, type: type || detectLinkType(e.target.value, types) || "" })}
        />
      </label>
      {mismatch && detected && type && (
        <p className="form-note form-note--warn">
          الرابط يبدو رابط {platform(detected).name}، والنوع المختار {platform(type).name}.
        </p>
      )}
      {(url || type) && (
        <button
          type="button"
          className="btn btn-ghost btn-sm link-type-clear"
          onClick={() => onChange({ url: "", type: "" })}
        >
          إزالة الرابط
        </button>
      )}
    </fieldset>
  );
}
