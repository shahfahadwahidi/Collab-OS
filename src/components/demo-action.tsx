"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export function DemoAction({
  children,
  successLabel = "Saved",
  ...props
}: ButtonProps & { successLabel?: string }) {
  const [state, setState] = useState<"idle" | "saved">("idle");
  return (
    <Button
      {...props}
      onClick={() => {
        setState("saved");
        window.setTimeout(() => setState("idle"), 1800);
      }}
    >
      {state === "saved" ? (
        <>
          <Check className="size-4" />
          {successLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function DemoSubmit({
  children,
  successLabel = "Submitted",
  ...props
}: ButtonProps & { successLabel?: string }) {
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Button
      {...props}
      onClick={() => {
        setPending(true);
        window.setTimeout(() => {
          setPending(false);
          setSaved(true);
        }, 650);
      }}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : saved ? (
        <>
          <Check className="size-4" />
          {successLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
