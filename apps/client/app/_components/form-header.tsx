type Props = {
  title: string;
  icon?: React.ReactNode;
};

export function FormHeader({ title }: Props) {
  return (
    <div className="flex items-center gap-2 m-8">
      <h5 className="text-xl text-red">{title}</h5>
    </div>
  );
}
