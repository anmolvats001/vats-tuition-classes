import { useState } from "react";

export default function TeacherPortrait({
  src,
  alt,
  initials,
  subtitle,
  objectPosition = "object-top"
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="aspect-[4/5] w-full overflow-hidden border border-[#E2E0D8] bg-[#F3F1EA]">
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover ${objectPosition}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <span className="font-serif text-4xl font-semibold tracking-tight text-[#111111]">
            {initials}
          </span>
          <span className="mt-2 border-t border-[#E2E0D8] pt-2 text-xs uppercase tracking-widest text-[#4B5563]">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
