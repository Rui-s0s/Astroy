import { createSignal, createStore, useRef } from './framework';


function eventReducer(state: any, action: any) {
  switch (action.type) {

    case 'ADD_EVENT': {
      const { date, title } = action.payload;
      return {
        ...state,
        events: {
          ...state.events,
          [date]: [...(state.events[date] || []), title]
        }
      };
    }

    case 'EDIT_EVENT': {
      const { date, index, text} = action.payload;
      const updatedEvents = [...state.events[date]];
      updatedEvents[index] = text;
      return {
          ...state,
          events: {
              ...state.events,
              [date]: updatedEvents
          }
      };
    }

    case 'DELETE_EVENT': {
      const { date, index } = action.payload;
      const updatedEvents = state.events[date].filter((_, i) => i !== index);
      return {
          ...state,
          events: {
              ...state.events,
              [date]: updatedEvents
          }
      };
    }

    default:
      return state;
  }
}



const { getState: getEventState, dispatch: dispatchEvents } = createStore(eventReducer, {
  events: {} as Record<string, string[]>
});



function getDaysInMonth(year: number, month: number) {
  const date = new Date(year, month, 1);
  const days: { dayNumber: number; dateString: string }[] = [];
  
  while (date.getMonth() === month) {
    const dayNumber = date.getDate();
    const yearStr = date.getFullYear();
    const monthStr = String(date.getMonth() + 1).padStart(2, '0');
    const dayStr = String(dayNumber).padStart(2, '0');
    
    days.push({
      dayNumber,
      dateString: `${yearStr}-${monthStr}-${dayStr}`
    });
    date.setDate(dayNumber + 1);
  }
  return days;
}


// Individual Day Cell Component
function DayCell(props: { dateString: string; dayNumber: number; onSelect: () => void;}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddEvent = () => {
    const title = inputRef.current?.value.trim();
    if (!title) return;

    dispatchEvents({
      type: 'ADD_EVENT',
      payload: {
          date: props.dateString,
          title
      }
    });

    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
    onClick={props.onSelect}
    style="border: 1px solid #ccc; padding: 8px; min-height: 80px; background: #fff; cursor: pointer;">

      <div style="font-weight: bold; font-size: 14px;">
        {props.dayNumber}
      </div>
      
    </div>
  );
}

// Main Calendar Component
export function Calendar() {
  const [currentYear, setCurrentYear] = createSignal(2026);
  const [currentMonth, setCurrentMonth] = createSignal(5); // June
  
  // ---> NEW: Track which date is currently selected (e.g., "2026-06-15")
  const [selectedDate, setSelectedDate] = createSignal<string | null>(null);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const nextMonth = () => {
    if (currentMonth() === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear() + 1);
    } else {
      setCurrentMonth(currentMonth() + 1);
    }
  };

  const prevMonth = () => {
    if (currentMonth() === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear() - 1);
    } else {
      setCurrentMonth(currentMonth() - 1);
    }
  };

  return (
    <div style="max-width: 600px; margin: auto; font-family: sans-serif; padding: 16px;">
      {/* Header controls */}
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <button onClick={prevMonth}>&lt; Prev</button>
        <h2>{() => `${monthNames[currentMonth()]} ${currentYear()}`}</h2>
        <button onClick={nextMonth}>Next &gt;</button>
      </div>

      {/* Grid of days */}
      <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;">
                {() => {
          const days = getDaysInMonth(currentYear(), currentMonth());

          return days.map(day => (
            <DayCell
              dayNumber={day.dayNumber}
              dateString={day.dateString}
              onSelect={() => setSelectedDate(day.dateString)}
            />
          ));
        }}
      </div>

      {/* ---> NEW: Selected Day Details & CRUD Panel Below Calendar */}
      <div style="margin-top: 20px; border-top: 2px solid #eee; padding-top: 15px;">
        {() => {
          const date = selectedDate();
          if (!date) {
            return <p style="color: #666; font-style: italic;">Click a day on the calendar to view or manage events.</p>;
          }

          return (
            <div>
              <h3>Events for {date}</h3>
              <EventEditor dateString={date} />
            </div>
          );
        }}
      </div>
    </div>
  );
}


function EventEditor(props: { dateString: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const text = inputRef.current?.value.trim();
    if (!text) return;


    dispatchEvents({
      type: 'ADD_EVENT',
      payload: { date: props.dateString, title: text }
    });

    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      {/* List existing events with Edit & Delete */}
      <div style="margin-bottom: 10px;">
        {() => {
          const events = getEventState().events[props.dateString] || [];
          if (events.length === 0) return <p style="font-size: 12px; color: #888;">No events yet.</p>;

          return events.map((eventText, index) => (
            <div style="display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; padding: 6px; margin-bottom: 4px; border: 1px solid #ddd;">
              <span>{eventText}</span>
              <div>
                <button 
                  onClick={() => {
                    const newText = prompt("Edit event:", eventText);
                    if (newText) {
                      dispatchEvents({ type: 'EDIT_EVENT', payload: { date: props.dateString, index, text: newText } });
                    }
                  }}
                  style="margin-right: 4px; font-size: 10px;"
                >
                  Edit
                </button>
                <button 
                  onClick={() => {
                    dispatchEvents({ type: 'DELETE_EVENT', payload: { date: props.dateString, index } });
                  }}
                  style="font-size: 10px; background: #fee2e2; color: #b91c1c; border: 1px solid #f87171;"
                >
                  Delete
                </button>
              </div>
            </div>
          ));
        }}
      </div>

      {/* Add new event input */}
      <div style="display: flex; gap: 4px;">
        <input ref={inputRef} type="text" placeholder="New event title..." style="flex: 1; padding: 4px;" />
        <button onClick={handleAdd}>Add Event</button>
      </div>
    </div>
  );
}

const root = document.getElementById('app');
if (root) {

  root.appendChild(Calendar());
}