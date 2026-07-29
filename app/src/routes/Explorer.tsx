import { useState } from 'react'
import { AlertCircle, Database, Loader2, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RecordsTable } from '@/components/records-table'
import { useRecords } from '@/data'

const PAGE_SIZES = [10, 25, 50, 100] as const
const DEFAULT_PAGE_SIZE = 25
const QUICK_ENTITIES = ['accounts', 'contacts', 'orders', 'products'] as const

export default function Explorer() {
  const { run, rows, total, isPending, error, reset } = useRecords()
  const [entity, setEntity] = useState('')
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [loadedEntity, setLoadedEntity] = useState('')

  const canLoad = entity.trim().length > 0 && !isPending

  async function load(nextOffset: number) {
    const trimmed = entity.trim()
    if (!trimmed) return
    await run({ entity: trimmed, pageSize, offset: nextOffset, searchQuery: search.trim() || undefined })
    setOffset(nextOffset)
    setLoadedEntity(trimmed)
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    reset()
    load(0)
  }

  const hasResult = loadedEntity.length > 0 && !isPending && !error
  const rangeStart = total === 0 ? 0 : offset + 1
  const rangeEnd = Math.min(offset + rows.length, total)
  const hasPrev = offset > 0
  const hasNext = offset + pageSize < total

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <Database className="size-5" />
          <span className="font-heading text-sm font-medium uppercase tracking-wide">
            Record Explorer
          </span>
        </div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance text-foreground">
          Load records from any entity
        </h1>
        <p
          className="max-w-[65ch] text-muted-foreground"
          style={{
            color: "#D92074"
          }}>
          Enter an entity name and run the query to browse its records in a live table.
        </p>
      </header>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-end"
      >
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="entity">Entity</Label>
          <Input
            id="entity"
            placeholder="e.g. accounts"
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              className="pl-9"
              placeholder="Optional keyword"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="page-size">Page size</Label>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
            <SelectTrigger id="page-size" className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={!canLoad} className="sm:w-auto">
          {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          Load
        </Button>
      </form>
      <section className="flex flex-col gap-4">
        {isPending ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : null}

        {error ? (
          <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-1">
              <p className="font-medium">Couldn't load records</p>
              <p className="text-sm text-destructive/90">
                {error instanceof Error ? error.message : 'Please check the entity name and try again.'}
              </p>
            </div>
          </div>
        ) : null}

        {hasResult && rows.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{rangeStart}–{rangeEnd}</span> of{' '}
                <span className="font-medium text-foreground">{total}</span> in{' '}
                <span className="font-medium text-foreground">{loadedEntity}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasPrev || isPending}
                  onClick={() => load(Math.max(0, offset - pageSize))}
                >
                  <ChevronLeft className="size-4" /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasNext || isPending}
                  onClick={() => load(offset + pageSize)}
                >
                  Next <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
            <RecordsTable rows={rows} />
          </>
        ) : null}

        {hasResult && rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
            <Database className="size-8 text-muted-foreground" />
            <p className="font-medium text-foreground">No records found</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              The entity <span className="font-medium">{loadedEntity}</span> returned no rows. Try a
              different entity or search term.
            </p>
          </div>
        ) : null}

        {!isPending && !error && loadedEntity.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
            <Search className="size-8 text-muted-foreground" />
            <p className="font-medium text-foreground">Ready when you are</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Enter an entity name above and press Load to fetch its records, or start with one of
              these:
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {QUICK_ENTITIES.map((name) => (
                <Button
                  key={name}
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setEntity(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
