/** The top of every inner page: its name, and at most one line about it. */
export function PageHeader({ title, lede }: { title: string; lede?: string }) {
  return (
    <header className="mx-auto w-full max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      {lede && <p className="mt-4 text-lg text-muted-foreground">{lede}</p>}
    </header>
  );
}
