"use client"

import { useEffect } from "react"
import { toast } from "sonner"

export function SuccessAlert({ message }: { message: string }) {
  useEffect(() => {
    if (message) {
      toast.success(message)
    }
  }, [message])

  return null // nothing to render, Sonner handles the UI
}
