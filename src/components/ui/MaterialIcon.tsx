interface MaterialIconProps {
  readonly name: string;
  readonly filled?: boolean;
  readonly className?: string;
}

export function MaterialIcon({
  name,
  filled = false,
  className = "",
}: MaterialIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-rounded shrink-0 ${
        filled ? "material-symbols-filled" : ""
      } ${className}`.trim()}
    >
      {name}
    </span>
  );
}
