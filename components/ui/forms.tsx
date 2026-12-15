"use client";
import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { X, LoaderCircle } from "lucide-react";
import { Button } from "./button";
export async function send(f: FormData) {
  const r = await fetch("/api/action", { method: "POST", body: f });
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Permintaan gagal. Periksa ukuran berkas dan koneksi.");
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
export function Form({
  action,
  children,
  label = "Simpan",
  id,
  confirm,
  variant,
  className = "stack",
  disabled = false,
}: {
  action: string;
  children?: ReactNode;
  label?: ReactNode;
  id?: string;
  confirm?: string;
  variant?: "ghost" | "outline" | "danger";
  className?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();
  const [error, setError] = useState("");
  return (
    <form
      className={className}
      onSubmit={handleSubmit(async (_, event) => {
        if (isSubmitting || (confirm && !window.confirm(confirm))) return;
        setError("");
        const f = new FormData(
          event!.target as HTMLFormElement,
          (event?.nativeEvent as SubmitEvent)?.submitter,
        );
        f.set("action", action);
        if (id) f.set("id", id);
        try {
          const data = await send(f);
          toast.success(data.message || "Berhasil disimpan");
          if (data.to) router.push(data.to);
          router.refresh();
        } catch (e) {
          const msg = (e as Error).message;
          setError(msg);
          toast.error(msg);
        }
      })}
    >
      {children}
      {error && (
        <small role="alert" className="text-red-600">
          {error}
        </small>
      )}
      {label && (
        <Button variant={variant} disabled={disabled || isSubmitting}>
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" size={17} />
          ) : (
            label
          )}
        </Button>
      )}
    </form>
  );
}
export function Drawer({
  title,
  trigger,
  children,
}: {
  title: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="inline-flex items-center gap-2 min-h-11 font-semibold"
        aria-label={title}
        onClick={() => ref.current?.showModal()}
      >
        {trigger}
      </button>
      <dialog
        aria-label={title}
        ref={ref}
        className="w-80 max-w-[90%] h-dvh max-h-dvh p-5 backdrop:bg-slate-950/40"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) ref.current?.close();
        }}
      >
        <div className="flex justify-between mb-6 items-center">
          <b>{title}</b>
          <Button
            variant="ghost"
            aria-label="Tutup"
            onClick={() => ref.current?.close()}
          >
            <X />
          </Button>
        </div>
        {children}
      </dialog>
    </>
  );
}
