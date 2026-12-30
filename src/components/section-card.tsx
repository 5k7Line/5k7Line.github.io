import type { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function SectionCard({
  title,
  description,
  notes,
  children,
}: {
  title: string
  description: string
  notes?: ReactNode[]
  children?: ReactNode
}) {
  return (
    <Card className="self-start bg-neutral-900/90 text-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          <h2>{title}</h2>
        </CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {children}
        {notes && (
          <ul className="mt-4 list-disc space-y-1 pl-4 text-muted-foreground">
            {notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
