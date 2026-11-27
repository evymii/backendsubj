"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/lib/types";
import { updateEvent } from "@/lib/api/events";
import { ApiError, errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Props = {
  /** The event being edited; null = closed. */
  event: Event | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

/** "Онцлох тоглолт болгох" (design 297:7410 = yes, 297:8023 = no). */
export function FeatureDialog({ event, onOpenChange, onSaved }: Props) {
  return (
    <Dialog open={event !== null} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 rounded-md p-6 sm:max-w-[515px]">
        <DialogTitle className="text-lg font-semibold">Онцлох тоглолт болгох</DialogTitle>
        {event && (
          <FeatureForm event={event} onDone={() => onOpenChange(false)} onSaved={onSaved} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function FeatureForm({
  event,
  onDone,
  onSaved,
}: {
  event: Event;
  onDone: () => void;
  onSaved: () => void;
}) {
  const [featured, setFeatured] = useState(event.isFeatured);
  const [imageUrl, setImageUrl] = useState(event.imageUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const url = imageUrl.trim();
  const validUrl = /^(https?:\/\/|\/)/.test(url);

  async function save() {
    if (url && !validUrl) {
      setError("http://, https:// эсвэл / -ээр эхэлнэ");
      return;
    }
    // Send only what changed; the banner image is kept when left empty.
    const body: { isFeatured?: boolean; imageUrl?: string } = {};
    if (featured !== event.isFeatured) body.isFeatured = featured;
    if (featured && url && url !== event.imageUrl) body.imageUrl = url;
    if (Object.keys(body).length === 0) {
      onDone();
      return;
    }

    setSaving(true);
    try {
      await updateEvent(event.id, body);
      toast.success(featured ? "Онцлох тоглолт боллоо" : "Онцлохоос хаслаа");
      onSaved();
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
      if (err instanceof ApiError && err.field === "imageUrl") setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground -mt-4 text-sm">{event.title}</p>
      <RadioGroup
        value={featured ? "yes" : "no"}
        onValueChange={(v) => setFeatured(v === "yes")}
        className="flex gap-6"
      >
        <Label className="flex cursor-pointer items-center gap-2 text-base font-medium">
          <RadioGroupItem value="yes" /> Тийм
        </Label>
        <Label className="flex cursor-pointer items-center gap-2 text-base font-medium">
          <RadioGroupItem value="no" /> Үгүй
        </Label>
      </RadioGroup>

      {featured && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Input
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setError(null);
              }}
              placeholder="Баннер зургийн холбоос оруулах"
              aria-label="Баннер зургийн холбоос"
              aria-invalid={!!error}
              className="h-10 rounded-md px-3"
            />
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <div className="bg-secondary relative flex h-40 items-center justify-center overflow-hidden rounded-md border">
            {url && validUrl ? (
              <Image src={url} alt="" fill unoptimized className="object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-sm">
                <Plus className="size-4 text-blue-600" />
                Зураг оруулах
              </div>
            )}
          </div>
        </div>
      )}

      <Button className="h-9 w-full rounded-md" onClick={save} disabled={saving}>
        {saving ? "Хадгалж байна…" : "Хадгалах"}
      </Button>
    </div>
  );
}
