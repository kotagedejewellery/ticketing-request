"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function CopyLinkButton({ path, label = "Salin tautan pelacakan", ...props }: { path: string; label?: string } & Omit<React.ComponentProps<typeof Button>, "onClick" | "children">) {
  const [result, setResult] = useState<"copied" | "failed">();

  const copy = async () => {
    const copied = await copyText(new URL(path, window.location.origin).href);
    setResult(copied ? "copied" : "failed");
    window.setTimeout(() => setResult(undefined), 2500);
  };

  return (
    <Button type="button" variant="outline" {...props} onClick={() => void copy()}>
      {result === "copied" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      <span aria-live="polite">{result === "copied" ? "Tautan tersalin" : result === "failed" ? "Gagal menyalin" : label}</span>
    </Button>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The Clipboard API is missing on plain http, which an internal address may use.
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
}
