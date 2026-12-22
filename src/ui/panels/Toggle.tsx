type Props = {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
};

export const Toggle = ({ label, checked, onChange }: Props) => (
  <label className="toggle-row">
    <span>{label}</span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  </label>
);
