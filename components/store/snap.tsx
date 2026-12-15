"use client";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { send } from "@/components/ui/forms";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
declare global {
  interface Window {
    snap: {
      pay: (token: string, handlers: Record<string, () => void>) => void;
    };
  }
}
export function Snap({ id }: { id: string }) {
  const [ready, set] = useState(false),
    router = useRouter();
  async function open() {
    set(false);
    const f = new FormData();
    f.set("id", id);
    f.set("action", "pay");
    async function refresh() {
      f.set("action", "sync");
      try {
        await send(f);
      } catch {
        toast.error("Coba periksa status lagi.");
      }
      set(true);
      router.refresh();
    }
    try {
      const { token } = await send(f);
      if (!token) return refresh();
      window.snap.pay(token, {
        onSuccess: refresh,
        onPending: refresh,
        onError: refresh,
        onClose: refresh,
      });
    } catch (e) {
      toast.error((e as Error).message);
      set(true);
    }
  }
  return (
    <>
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        onReady={() => set(true)}
        onError={() => toast.error("Snap tidak dapat dimuat.")}
      />
      <Button disabled={!ready} onClick={open}>
        Bayar dengan Midtrans Sandbox
      </Button>
    </>
  );
}
