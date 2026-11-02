/** A number with a small label under it, e.g. the counts in an import summary. */
export function ResultStat({label, value}: {label: string; value: number}) {
  return (
    <div className="flex flex-col">
      <span className="font-medium">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}
