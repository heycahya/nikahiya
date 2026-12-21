import Image from "next/image";

interface MascotSlotProps {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly sizes: string;
  readonly className?: string;
  readonly imageClassName?: string;
  readonly priority?: boolean;
}

export function MascotSlot({
  src,
  alt,
  width,
  height,
  sizes,
  className = "",
  imageClassName = "",
  priority = false,
}: MascotSlotProps) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        unoptimized
        className={`h-full w-full object-cover object-top ${imageClassName}`}
      />
    </div>
  );
}
