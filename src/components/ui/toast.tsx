"use client"

import type { ReactNode } from "react"
import { Toast } from "@base-ui/react/toast"
import { CircleCheckIcon, XIcon } from "lucide-react"

/** Short success messages. They outlive page changes. Errors stay beside the control that failed. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider timeout={5000} limit={3}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] left-4 z-50 flex flex-col gap-2.5 sm:left-auto sm:w-96 lg:right-6 lg:bottom-6">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function ToastList() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["right", "down"]}
      className="on-shell rounded-lg bg-shell text-shell-foreground transition-[opacity,translate] duration-200 ease-out data-ending-style:translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 py-1.5 pr-1.5 pl-4">
        <CircleCheckIcon aria-hidden="true" className="mt-[0.8125rem] size-[1.125rem] shrink-0 text-accent" />
        <Toast.Title render={<p />} className="min-w-0 flex-1 py-2.5 text-[0.9375rem] leading-6 font-medium break-words" />
        <Toast.Close aria-label="Tutup pesan" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-shell-active hover:text-shell-foreground">
          <XIcon aria-hidden="true" className="size-4" />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

export function useNotify() {
  const { add } = Toast.useToastManager()
  return (message: string) => { add({ title: message }) }
}
