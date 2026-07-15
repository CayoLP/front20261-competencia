export default function FormInput({
  label,
  type = "text",
  name,
  value,
  onChange,
  error,
  required = false,
  placeholder = "",
  children,
}) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      {children ? (
        <select id={name} name={name} value={value} onChange={onChange} required={required}>
          {children}
        </select>
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
        />
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
