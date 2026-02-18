type Props = {
  title: string
  subtitle?: string
  description?: string
}

export default function Header({ title, subtitle, description }: Readonly<Props>) {
  return (
    <header className="text-center space-y-3">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      {subtitle ? <p className="text-base text-slate-700">{subtitle}</p> : null}
      {description ? (
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      ) : null}
    </header>
  )
}
