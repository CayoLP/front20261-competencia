export default function Button({
  type = "button",
  onClick,
  children,
  className = "",
  variant = "primary",
  disabled = false,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`button button-${variant} ${className}`.trim()}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
