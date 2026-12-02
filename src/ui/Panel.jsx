function Panel({ title, body, stats = [], side }) {
  const column = side === 'left'
    ? 'col-start-1'
    : 'col-start-1 md:col-start-7 lg:col-start-9'

  return (
    <div className="grid h-full grid-cols-12 items-center px-[var(--gutter)] max-md:items-end">
      <div data-reveal className={`col-span-12 min-w-0 [container-type:inline-size] ${column} md:col-span-6 lg:col-span-4`}>
        <h2 className="-ml-title-optical mb-title-body font-archivo text-[clamp(2rem,11cqi,5.5rem)] font-black uppercase leading-section-title tracking-section-title text-white text-balance [hyphens:none] [overflow-wrap:break-word]">
          {title}
        </h2>
        <p className="max-w-[36ch] font-archivo text-body-copy font-normal leading-body-copy text-copy text-pretty">
          {body}
        </p>
        {stats.length > 0 && (
          <ul className="mt-body-stats grid gap-stat-rows border-t border-rule pt-stat-rows">
            {stats.map(({ label, value }) => (
              <li key={label} className="flex items-start justify-between gap-5">
                <span className="font-archivo text-stat-label font-normal text-muted">{label}</span>
                <span className="min-w-0 text-right font-plex text-stat-value tabular-nums text-white [overflow-wrap:anywhere]">
                  {value}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Panel