import { Separator } from "@/components/ui/separator";

type Props = { title: string; description?: string; action?: React.ReactNode };

/** Title + subtitle + right action, then a divider (design 297:9415). */
export function PageHeading({ title, description, action }: Props) {
  return (
    <div className="mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-px">
          <h1 className="text-lg leading-7 font-medium">{title}</h1>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
        </div>
        {action}
      </div>
      <Separator className="mt-6" />
    </div>
  );
}
