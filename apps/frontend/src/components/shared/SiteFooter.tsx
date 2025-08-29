// src/components/shared/SiteFooter.tsx

export function SiteFooter() {
  return (
    <footer className="w-full max-w-full overflow-x-hidden bg-primary text-primary-foreground border-t border-border/40 py-6 mt-12">
      <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-9 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
        <span>&copy; {new Date().getFullYear()} Pulse Stage. Todos os direitos reservados.</span>
        <span className="text-xs text-primary-foreground/80">Feito por Marco</span>
      </div>
    </footer>
  )
}
