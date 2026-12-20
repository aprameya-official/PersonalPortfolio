interface Props {
  id?: string;
  title: string;
  className?: string;
  disabled: boolean;
}

const BtnSubmit = ({ id, title, className, disabled }: Props) => {
  return (
    <button
      id={id}
      type="submit"
      disabled={disabled}
      className={["action primary", className].join(" ")}
    >
      {title}
    </button>
  );
};

export default BtnSubmit;
