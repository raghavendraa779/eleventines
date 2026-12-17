document.addEventListener('DOMContentLoaded', () => {
    
    // --- State ---
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    // --- DOM Elements ---
    const monthYearDisplay = document.getElementById('calendar-month-year');
    const calendarGrid = document.getElementById('full-calendar-grid');
    const prevBtn = document.getElementById('prev-month-btn');
    const nextBtn = document.getElementById('next-month-btn');
    const todayBtn = document.getElementById('today-btn');

    // --- Dummy Data (Tasks, Study, Notes) ---
    // We'll generate some dynamic dummy data based on the current month so it always looks populated.
    function generateMockEvents(year, month) {
        return [
            { type: 'study', title: 'Deep Work: Physics', date: new Date(year, month, 2), icon: 'ph-book-open', color: 'var(--color-success)' },
            { type: 'task', title: 'Submit assignment', date: new Date(year, month, 5), icon: 'ph-check-square', color: 'var(--text-primary)' },
            { type: 'note', title: 'Project ideas brainstorm', date: new Date(year, month, 8), icon: 'ph-notebook', color: 'var(--color-warning)' },
            { type: 'study', title: 'Math Practice', date: new Date(year, month, 10), icon: 'ph-book-open', color: 'var(--color-success)' },
            { type: 'task', title: 'Review PRs', date: new Date(year, month, 12), icon: 'ph-check-square', color: 'var(--text-primary)' },
            { type: 'study', title: 'History Reading', date: new Date(year, month, 15), icon: 'ph-book-open', color: 'var(--color-success)' },
            { type: 'note', title: 'Meeting notes', date: new Date(year, month, 15), icon: 'ph-notebook', color: 'var(--color-warning)' },
            { type: 'task', title: 'Buy groceries', date: new Date(year, month, 18), icon: 'ph-check-square', color: 'var(--text-primary)' },
            { type: 'task', title: 'Call mom', date: new Date(year, month, 20), icon: 'ph-check-square', color: 'var(--text-primary)' },
            { type: 'study', title: 'Coding Session', date: new Date(year, month, 22), icon: 'ph-book-open', color: 'var(--color-success)' },
            { type: 'task', title: 'Pay bills', date: new Date(year, month, 25), icon: 'ph-check-square', color: 'var(--text-primary)' },
            { type: 'note', title: 'Journal entry', date: new Date(year, month, 28), icon: 'ph-notebook', color: 'var(--color-warning)' }
        ];
    }
    
    // --- Render Logic ---
    function renderCalendar(month, year) {
        calendarGrid.innerHTML = '';
        monthYearDisplay.textContent = `${monthNames[month]} ${year}`;
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const today = new Date();
        const isCurrentMonth = (month === today.getMonth() && year === today.getFullYear());
        
        const events = generateMockEvents(year, month);
        
        // Render empty cells for offset
        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('cal-cell', 'empty');
            calendarGrid.appendChild(emptyCell);
        }
        
        // Render days
        for (let day = 1; day <= daysInMonth; day++) {
            const cell = document.createElement('div');
            cell.classList.add('cal-cell');
            
            // Highlight today
            if (isCurrentMonth && day === today.getDate()) {
                cell.classList.add('today-cell');
            }
            
            // Day number
            const dateLabel = document.createElement('div');
            dateLabel.classList.add('cal-date');
            dateLabel.textContent = day;
            cell.appendChild(dateLabel);
            
            // Filter events for this day
            const dayEvents = events.filter(e => e.date.getDate() === day);
            dayEvents.forEach(event => {
                const eventEl = document.createElement('div');
                eventEl.classList.add('cal-task');
                
                // Styling based on event type
                eventEl.style.borderLeftColor = event.color;
                
                eventEl.innerHTML = `<i class="ph ${event.icon}"></i> ${event.title}`;
                
                // Subtle visual flair
                if (event.type === 'study') {
                    eventEl.style.backgroundColor = 'rgba(76, 175, 80, 0.1)'; // faint green
                    eventEl.style.color = 'var(--color-success)';
                } else if (event.type === 'note') {
                    eventEl.style.backgroundColor = 'rgba(255, 152, 0, 0.1)'; // faint orange
                    eventEl.style.color = 'var(--color-warning)';
                } else {
                    eventEl.style.backgroundColor = 'var(--bg-main)';
                }

                cell.appendChild(eventEl);
            });
            
            calendarGrid.appendChild(cell);
        }
        
        // Fill remaining cells in the last row to maintain grid shape
        const totalCells = firstDay + daysInMonth;
        const remainingCells = (7 - (totalCells % 7)) % 7;
        for (let i = 0; i < remainingCells; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('cal-cell', 'empty');
            calendarGrid.appendChild(emptyCell);
        }
    }

    // --- Listeners ---
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            renderCalendar(currentMonth, currentYear);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            renderCalendar(currentMonth, currentYear);
        });
    }

    if (todayBtn) {
        todayBtn.addEventListener('click', () => {
            const now = new Date();
            currentMonth = now.getMonth();
            currentYear = now.getFullYear();
            renderCalendar(currentMonth, currentYear);
        });
    }

    // Initial render
    renderCalendar(currentMonth, currentYear);
});
