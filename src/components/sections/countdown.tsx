"use client"

import { useState, useEffect } from "react"

interface CountdownProps {
  targetDate: string
}

function calcTimeLeft(target: Date) {
  const now = new Date()
  const diff = target.getTime() - now.getTime()

  if (diff <= 0) return { dias: 0, horas: 0, min: 0 }

  const dias = Math.floor(diff / (1000 * 60 * 60 * 24))
  const horas = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const min = Math.floor((diff / (1000 * 60)) % 60)

  return { dias, horas, min }
}

const PLACEHOLDER = "--"

function pad(value: number | undefined): string {
  return value === undefined ? PLACEHOLDER : String(value).padStart(2, "0")
}

export function Countdown({ targetDate }: CountdownProps) {
  // null en el primer render: el HTML prerenderizado (ISR) y la hidratación
  // deben coincidir; los valores reales se calculan tras montar.
  const [timeLeft, setTimeLeft] = useState<ReturnType<
    typeof calcTimeLeft
  > | null>(null)

  useEffect(() => {
    const target = new Date(targetDate)

    const updateTime = () => {
      setTimeLeft(calcTimeLeft(target))
    }

    // Initial update via RAF to avoid setState in effect body
    const rafId = requestAnimationFrame(updateTime)

    const interval = setInterval(updateTime, 60_000)

    return () => {
      cancelAnimationFrame(rafId)
      clearInterval(interval)
    }
  }, [targetDate])

  const items = [
    { value: pad(timeLeft?.dias), label: "Días" },
    { value: pad(timeLeft?.horas), label: "Horas" },
    { value: pad(timeLeft?.min), label: "Min" },
  ]

  return (
    <div className="flex gap-4">
      {items.map((item) => (
        <div key={item.label} className="text-center">
          <div className="bg-cream text-foreground flex size-16 items-center justify-center rounded-xl text-2xl font-bold">
            {item.value}
          </div>
          <span className="text-muted-foreground mt-1 block text-xs">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
