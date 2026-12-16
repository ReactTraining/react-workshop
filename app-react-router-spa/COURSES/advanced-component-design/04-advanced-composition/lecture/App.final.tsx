import {
  DatePicker,
  DatePickerCalendar,
  DatePickerChangeMonth,
  DatePickerLabel,
  type DayInfo,
} from './DatePicker.final'

function renderDay({ day, isSelected }: DayInfo) {
  return isSelected ? <strong>✓ {day}</strong> : day
}

export function App() {
  return (
    <div className="space-y-3">
      <DatePicker selectRange>
        <div className="space-x-3">
          <DatePickerChangeMonth to={-1} className="button">
            Previous
          </DatePickerChangeMonth>
          <DatePickerChangeMonth to={1} className="button">
            Next
          </DatePickerChangeMonth>
        </div>
        <hr />
        <div className="flex gap-6">
          <div className="flex-1 space-y-3">
            <h1>
              <DatePickerLabel />
            </h1>
            <DatePickerCalendar renderDay={renderDay} />
          </div>
          <div className="flex-1 space-y-3">
            <h1>
              <DatePickerLabel offset={1} />
            </h1>
            <DatePickerCalendar offset={1} renderDay={renderDay} />
          </div>
        </div>
      </DatePicker>
    </div>
  )
}
