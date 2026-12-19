interface Props {
  id?: string;
  title: string;
  className?: string;
  disabled: boolean;
}

const BtnSubmit = ({ id, title, className, disabled }: Props) => {
  return (
    <input
      id={id}
      type="submit"
      value={title}
      disabled={disabled}
      className={["action primary", className].join(" ")}
    />
  );
};

export default BtnSubmit;
