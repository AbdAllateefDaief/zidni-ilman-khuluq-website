import { useState } from "react";
import { IconEye, IconEyeOff } from "./Icons";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  required?: boolean;
  minLength?: number;
  placeholder?: string;
};

export function PasswordField({ label, value, onChange, autoComplete, required, minLength, placeholder }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <label>
      {label}
      <span className="password-field">
        <input
          className="input-ltr"
          type={visible ? "text" : "password"}
          dir="ltr"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required={required}
          minLength={minLength}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="password-field__toggle"
          aria-pressed={visible}
          aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          title={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <IconEyeOff size={20} /> : <IconEye size={20} />}
        </button>
      </span>
    </label>
  );
}
