interface Props {
  title: string;
  className?: string;
  disabled: boolean;
  runAction: () => void;
}

const BtnAction = ({ title, className, disabled, runAction }: Props) => {
  return (
    <button
      type="button"
      onClick={runAction}
      disabled={disabled}
      className={["action primary", className].join(" ")}
    >
      {title}
    </button>
  );
};

export default BtnAction;
