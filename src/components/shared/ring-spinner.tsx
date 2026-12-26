/** The site loader: a ring with a dot rolling round its inside. Colour follows the text colour; the dot can be tinted separately. */
export function RingSpinner({ className = "h-8 w-8", dotClassName = "bg-current" }: { className?: string; dotClassName?: string }) {
  return (
    <span aria-hidden className={`relative inline-block shrink-0 rounded-full border-2 border-current ${className}`}>
      <span className="absolute inset-0 animate-[spin_1.1s_linear_infinite] motion-reduce:animate-[spin_5s_linear_infinite]">
        <span className={`absolute bottom-[14%] left-1/2 h-[26%] w-[26%] -translate-x-1/2 rounded-full ${dotClassName}`} />
      </span>
    </span>
  );
}
