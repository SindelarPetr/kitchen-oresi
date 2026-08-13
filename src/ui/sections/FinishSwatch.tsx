import { assetUrl } from "../../assetUrl";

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
    style={{
      backgroundColor: color,
      backgroundImage: image ? `url(${assetUrl(image)})` : undefined,
      backgroundSize: "cover",
      backgroundPosition: "center",
    }}
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  />
);
