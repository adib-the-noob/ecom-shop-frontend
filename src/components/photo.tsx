"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { changePhoto } from "@/app/actions";
import { UserIcon } from "./icons";
import { link } from "./ui";

const SIZE = 512;

/** A small square from the middle. Photos of a phone are often too large to send, and hold where they were taken. */
async function shrink(file: File) {
  const photo = await createImageBitmap(file);
  const side = Math.min(photo.width, photo.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  // For see-through pictures, which JPG would make black.
  context.fillStyle = "white";
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(photo, (photo.width - side) / 2, (photo.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The photo is empty."))), "image/jpeg", 0.85),
  );
}

export function Photo({ file, name }: { file: string | null; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const save = (chosen: File | null) =>
    startTransition(async () => {
      const data = new FormData();
      try {
        if (chosen) data.set("picture", await shrink(chosen));
      } catch {
        return setError("This file can't be read as a photo. Choose a JPG or PNG.");
      }
      setError((await changePhoto(data)).error);
    });

  return (
    <div className="flex items-center gap-5">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-mist">
        {file ? (
          <Image src={`/uploads/${file}`} alt={`Photo of ${name}`} fill sizes="6rem" className="object-cover" />
        ) : (
          <UserIcon className="absolute inset-0 m-auto size-12 text-quiet" aria-hidden />
        )}
      </div>
      <div className="flex flex-col items-start gap-1">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Photo"
          hidden
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            event.target.value = ""; // so the same file can be chosen again
            if (chosen) save(chosen);
          }}
        />
        <button type="button" disabled={isPending} onClick={() => input.current?.click()} className={`${link} min-h-11`}>
          {isPending ? "One moment" : file ? "Change photo" : "Add a photo"}
        </button>
        {file && !isPending && (
          <button type="button" onClick={() => save(null)} className="min-h-11 font-semibold text-quiet underline underline-offset-4 hover:text-bad">
            Remove photo
          </button>
        )}
        {error && (
          <p role="alert" className="font-semibold text-bad">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
