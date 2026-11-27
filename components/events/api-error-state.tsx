import { TriangleAlert } from "lucide-react";

/** Shown by server pages when the API can't be reached. */
export function ApiErrorState({ message }: { message: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <TriangleAlert className="text-destructive size-8" />
      <p className="text-lg">{message}</p>
      <p className="text-muted-foreground text-sm">
        Backend (bd) ажиллаж байгаа эсэхийг шалгаад хуудсаа шинэчилнэ үү.
      </p>
    </div>
  );
}
