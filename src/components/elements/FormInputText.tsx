"use client";

interface Props {
  name?: string;
  type?: "text" | "email";
  autoComplete?: string;
  required?: boolean;
  value: string;
  onChange(e: React.ChangeEvent<HTMLInputElement>): void;
  error?: string;
  disabled?: boolean;
  maxLength?: number;
  minLength?: number;
  label?: string;
  className?: string;
  classNameInput?: string;
}

const FormInputText = ({
  name,
  type = "text",
  autoComplete,
  required,
  value = "",
  onChange,
  error = "",
  disabled,
  maxLength,
  minLength,
  label,
  className,
  classNameInput,
}: Props) => {
  const isValid = error?.length < 1;
  return (
    <div className={["w-full", className].join(" ")}>
      <label htmlFor={name} className="relative">
        <input
          type={type}
          required={required}
          id={name}
          aria-invalid={!isValid}
          aria-describedby={!isValid && name ? name + "-error" : undefined}
          name={name}
          maxLength={maxLength}
          minLength={minLength}
          onChange={onChange}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          className={[
            "h-11 border border-gray focus:border-accent bg-secondary dark:bg-secondary-dark outline-none flex-1 px-4 text-16 w-full peer",
            !isValid ? "!border-red-500" : "",
            disabled && "cursor-progress opacity-50",
            classNameInput,
          ].join(" ")}
        />
        {label && (
          <span
            className={[
              "absolute left-2 translate-y-1/2 px-2 transition-all ease-linear cursor-text select-none",
              "peer-focus:opacity-100 peer-focus:text-[12px] peer-focus:font-bold peer-focus:translate-y-[-0.7rem]",
              value.length > 0
                ? "opacity-100 text-[12px] font-bold translate-y-[-0.7rem]"
                : "text-16 opacity-80",
            ].join(" ")}
          >
            {label}
          </span>
        )}
      </label>
      {error && (
        <p
          id={name ? name + "-error" : undefined}
          className="field-error text-sm mt-2 text-red-500"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default FormInputText;
