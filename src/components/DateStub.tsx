import { splitDate } from '../utils/date'

type DateStubProps = {
  isoDate: string
}

export function DateStub({ isoDate }: DateStubProps) {
  const { weekday, day, monthAndYear } = splitDate(isoDate)

  return (
    <time
      dateTime={isoDate}
      className="flex items-center gap-2 border-b-4 border-dotted border-page bg-leaf-tint px-4 py-2 text-leaf-dark md:flex-col md:justify-center md:gap-0 md:border-r-4 md:border-b-0"
    >
      <span className="font-semibold">{weekday}</span>{' '}
      <span className="font-display text-3xl leading-none font-bold">{day}</span>{' '}
      <span className="font-semibold">{monthAndYear}</span>
    </time>
  )
}
