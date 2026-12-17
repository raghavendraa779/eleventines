document.addEventListener('DOMContentLoaded', () => {
    
    // --- Audio Synthesis Engine ---
    // We use the Web Audio API to create nice, premium OS-like UI sounds without needing external files.
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    function playChimeSound() {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        // A nice pleasant chime (E5 -> G5)
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
        osc.frequency.exponentialRampToValueAtTime(783.99, audioCtx.currentTime + 0.1); // G5
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
    
    function playPopSound() {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    }

    // --- Task UI Logic ---
    const taskRows = document.querySelectorAll('.task-row');
    const detailsPanel = document.getElementById('details-panel');
    const closeDetailsBtn = document.getElementById('close-details-btn');
    
    // Selecting tasks opens the right panel
    taskRows.forEach(row => {
        row.addEventListener('click', (e) => {
            // Prevent panel opening if we click the checkbox directly
            if (e.target.closest('.task-checkbox')) return;
            
            // Remove active class from all rows
            taskRows.forEach(r => r.classList.remove('task-row-active'));
            // Add to clicked
            row.classList.add('task-row-active');
            
            // Open panel
            detailsPanel.classList.add('panel-open');
        });
    });

    // Close panel
    if (closeDetailsBtn) {
        closeDetailsBtn.addEventListener('click', () => {
            detailsPanel.classList.remove('panel-open');
            taskRows.forEach(r => r.classList.remove('task-row-active'));
        });
    }

    // Checkbox toggling and sounds
    const checkboxes = document.querySelectorAll('.task-checkbox .check-circle');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('click', (e) => {
            e.stopPropagation();
            const isChecked = checkbox.classList.contains('checked');
            
            if (isChecked) {
                // Uncheck
                checkbox.classList.remove('checked');
                const row = checkbox.closest('.task-row');
                if (row) {
                    const title = row.querySelector('.task-title');
                    if (title) title.classList.remove('completed');
                }
            } else {
                // Check (Complete Task)
                checkbox.classList.add('checked');
                playChimeSound(); // Play success sound
                
                const row = checkbox.closest('.task-row');
                if (row) {
                    const title = row.querySelector('.task-title');
                    if (title) title.classList.add('completed');
                }
            }
        });
    });

    // New Task Button logic
    const newTaskBtn = document.getElementById('new-task-btn');
    if (newTaskBtn) {
        newTaskBtn.addEventListener('click', () => {
            playPopSound(); // Play pop sound
            console.log("Opening new task modal...");
        });
    }

    // --- View Toggling (List, Kanban, Matrix, Calendar) ---
    const views = {
        list: { btn: document.getElementById('view-list-btn'), container: document.getElementById('task-list-view'), display: 'block' },
        board: { btn: document.getElementById('view-board-btn'), container: document.getElementById('task-board-view'), display: 'flex' },
        matrix: { btn: document.getElementById('view-matrix-btn'), container: document.getElementById('task-matrix-view'), display: 'flex' },
        calendar: { btn: document.getElementById('view-calendar-btn'), container: document.getElementById('task-calendar-view'), display: 'flex' }
    };

    function switchView(viewName) {
        Object.keys(views).forEach(key => {
            const view = views[key];
            if (view.btn && view.container) {
                if (key === viewName) {
                    view.btn.classList.add('active');
                    view.btn.style.background = 'var(--bg-surface)';
                    view.container.style.display = view.display;
                } else {
                    view.btn.classList.remove('active');
                    view.btn.style.background = 'transparent';
                    view.container.style.display = 'none';
                }
            }
        });
    }

    if (views.list.btn) views.list.btn.addEventListener('click', () => switchView('list'));
    if (views.board.btn) views.board.btn.addEventListener('click', () => switchView('board'));
    if (views.matrix.btn) views.matrix.btn.addEventListener('click', () => switchView('matrix'));
    if (views.calendar.btn) views.calendar.btn.addEventListener('click', () => switchView('calendar'));

    // --- AI Prioritize ---
    function playShimmerSound() {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        osc.frequency.linearRampToValueAtTime(1000, audioCtx.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }

    const aiPrioritizeBtn = document.getElementById('ai-prioritize-btn');
    if (aiPrioritizeBtn) {
        aiPrioritizeBtn.addEventListener('click', () => {
            playShimmerSound();
            const icon = aiPrioritizeBtn.querySelector('i');
            icon.classList.add('ph-spin');
            
            setTimeout(() => {
                icon.classList.remove('ph-spin');
                // Highlight critical tasks in List view
                taskRows.forEach(row => {
                    const checkbox = row.querySelector('.task-checkbox');
                    if (checkbox && checkbox.dataset.priority === 'critical') {
                        row.classList.add('ai-prioritized');
                        setTimeout(() => row.classList.remove('ai-prioritized'), 4000);
                    }
                });
                
                // Highlight critical tasks in Board view
                const kanbanCards = document.querySelectorAll('.kanban-card');
                kanbanCards.forEach(card => {
                    const title = card.querySelector('.kanban-card-title');
                    if (title && title.innerHTML.includes('priority-critical')) {
                        card.classList.add('ai-prioritized');
                        setTimeout(() => card.classList.remove('ai-prioritized'), 4000);
                    }
                });
            }, 800);
        });
    }

    // --- Smart Lists Filtering ---
    const smartLists = document.querySelectorAll('#smart-lists li');
    const taskGroupHeaders = document.querySelectorAll('.task-group-header');
    
    if (smartLists.length > 0) {
        smartLists.forEach(listBtn => {
            listBtn.addEventListener('click', () => {
                // Remove active class from all
                smartLists.forEach(l => l.classList.remove('active'));
                // Add active class to clicked
                listBtn.classList.add('active');
                
                const filter = listBtn.dataset.list;
                
                // Very basic mock filtering for the List View
                taskRows.forEach(row => {
                    const title = row.querySelector('.task-title');
                    const metaStr = row.querySelector('.task-meta').innerText.toLowerCase();
                    const isCompleted = title && title.classList.contains('completed');
                    
                    let shouldShow = false;
                    
                    if (filter === 'inbox') {
                        shouldShow = true; // Show all
                    } else if (filter === 'today') {
                        shouldShow = metaStr.includes('today') && !isCompleted;
                    } else if (filter === 'upcoming') {
                        shouldShow = metaStr.includes('tomorrow') && !isCompleted;
                    } else if (filter === 'completed') {
                        shouldShow = isCompleted || metaStr.includes('done');
                    } else if (filter === 'overdue') {
                        shouldShow = false; // Mock data doesn't have overdue items
                    } else if (filter === 'someday') {
                        shouldShow = false; 
                    }

                    row.style.display = shouldShow ? 'flex' : 'none';
                });
                
                // Hide headers dynamically if needed (mock behavior)
                taskGroupHeaders.forEach(header => {
                    if (filter === 'inbox') {
                        header.style.display = 'flex';
                    } else {
                        // For simplicity in mock, hide headers when filtering specific lists
                        header.style.display = 'none';
                    }
                });
            });
        });
    }
});
