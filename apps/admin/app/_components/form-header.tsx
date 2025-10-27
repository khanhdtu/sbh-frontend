type Props = {
  title: string;
  icon?: React.ReactNode;
};

export function FormHeader({ title, icon }: Props) {
  return (
    <div className="flex items-center gap-2">
      {icon && (
        <div className="border-icon-circle-border text-icon-default border-1 flex size-9 items-center justify-center gap-2 rounded-full">
          {icon}
        </div>
      )}
      <h5 className="text-xl text-black">{title}</h5>
    </div>
  );
}
