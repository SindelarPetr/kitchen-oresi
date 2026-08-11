import { assetUrl } from "../../assetUrl";

type Props = {
  color: string;
  label: string;
  image?: string;
  selected?: boolean;
  onClick: () => void;
};

export const FinishSwatch = ({
  color,
  label,
  image,
  selected,
  onClick,
}: Props) => (
  <button
    type="button"
    className={`swatch${selected ? " swatch--selected" : ""}`}
    style={{
      backgroundColor: color,
      backgroundImage: image ? `url(${assetUrl(image)})` : undefined,
      backgroundSize: "cover",
      backgroundPosition: "center",
    }}
    title={label}
    aria-label={label}
    onClick={onClick}
  />
);
