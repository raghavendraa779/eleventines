// Clock and Greeting logic
function updateClockAndGreeting() {
    const now = new Date();
    
    // Determine Greeting
    const hour = now.getHours();
    let greeting = 'Good Evening';
    if (hour >= 5 && hour < 12) {
        greeting = 'Good Morning';
    } else if (hour >= 12 && hour < 18) {
        greeting = 'Good Afternoon';
    }
    
    // You can replace "User" with a dynamic name later
    const greetingEl = document.getElementById('greeting-text');
    if (greetingEl) {
        greetingEl.textContent = `${greeting}, Creator`;
    }

    // Format time (HH:MM:SS AM/PM)
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: true, 
        hour: 'numeric', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    const clockEl = document.getElementById('real-time-clock');
    if (clockEl) {
        clockEl.textContent = timeString;
    }
}

// Update every second
setInterval(updateClockAndGreeting, 1000);
updateClockAndGreeting(); // Initial call

// Popover Logic for Focus Score and Create Button
document.addEventListener('DOMContentLoaded', () => {
    const focusContainer = document.getElementById('focus-score-btn');

    if (focusContainer) {
        focusContainer.addEventListener('click', (e) => {
            // Toggle only if clicking the badge itself, not inside the popover
            if (!e.target.closest('.popover-content')) {
                focusContainer.classList.toggle('active');
            }
        });

        // Close on outside click
        window.addEventListener('click', (e) => {
            if (!focusContainer.contains(e.target)) {
                focusContainer.classList.remove('active');
            }
        });
    }

    // Streak Popover Logic
    const streakContainer = document.getElementById('streak-btn');
    
    if (streakContainer) {
        streakContainer.addEventListener('click', (e) => {
            if (!e.target.closest('.popover-content')) {
                streakContainer.classList.toggle('active');
            }
        });

        window.addEventListener('click', (e) => {
            if (!streakContainer.contains(e.target)) {
                streakContainer.classList.remove('active');
            }
        });
    }

    // Create Entity Popover Logic
    const createContainer = document.getElementById('create-btn');
    const createTypeSelect = document.getElementById('create-type');
    const formActions = document.getElementById('form-actions-submit');
    const submitCreateBtn = document.getElementById('submit-create');
    const dynamicForms = document.querySelectorAll('.dynamic-form');

    if (createContainer) {
        createContainer.addEventListener('click', (e) => {
            // Only open/close if clicking the main button
            if (e.target.closest('.action-btn') && !e.target.closest('.popover-content')) {
                const isActive = createContainer.classList.toggle('active');
                if (isActive) {
                    createTypeSelect.value = 'none';
                    dynamicForms.forEach(form => form.style.display = 'none');
                    formActions.style.display = 'none';
                }
            }
        });

        window.addEventListener('click', (e) => {
            if (!createContainer.contains(e.target)) {
                createContainer.classList.remove('active');
            }
        });

        if (createTypeSelect) {
            createTypeSelect.addEventListener('change', (e) => {
                // Hide all dynamic forms
                dynamicForms.forEach(form => form.style.display = 'none');
                
                // Show the selected one
                const selectedType = e.target.value;
                if (selectedType !== 'none') {
                    const targetForm = document.getElementById(`form-${selectedType}`);
                    if (targetForm) {
                        targetForm.style.display = 'block';
                        formActions.style.display = 'block';
                    }
                } else {
                    formActions.style.display = 'none';
                }
            });
        }

        if (submitCreateBtn) {
            submitCreateBtn.addEventListener('click', () => {
                console.log(`Processed new ${createTypeSelect.value}`);
                createContainer.classList.remove('active');
            });
        }

        // Study duration slider logic
        const studySlider = document.querySelector('.form-slider');
        const studyVal = document.getElementById('study-duration-val');
        if (studySlider && studyVal) {
            studySlider.addEventListener('input', (e) => {
                const val = parseInt(e.target.value);
                const hours = Math.floor(val / 60);
                const mins = val % 60;
                let text = '';
                if (hours > 0) text += `${hours}h `;
                if (mins > 0 || hours === 0) text += `${mins}m`;
                studyVal.textContent = text.trim();
            });
        }
    }
});
