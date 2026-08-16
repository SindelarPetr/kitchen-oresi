import { assetUrl } from "../../assetUrl";
import { Icon } from "../menu/Icon";

type Props = {
  color: string;
  label: string;
  image?: string;
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export const FinishSwatch = ({
  color,
  label,
  image,
  selected,
  disabled,
  onClick,
}: Props) => (
  <button
    type="button"
    className={`swatch${selected ? " swatch--selected" : ""}${disabled ? " swatch--disabled" : ""}`}
    title={label}
    aria-label={label}
    aria-pressed={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <span
      className="swatch-face"
      style={{
        backgroundColor: color,
        backgroundImage: image ? `url(${assetUrl(image)})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {selected && (
        <span className="swatch-check">
          <Icon name="check" size={12} />
        </span>
      )}
    </span>
    <span className="swatch-label">{label}</span>
  </button>
);
