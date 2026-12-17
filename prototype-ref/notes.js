document.addEventListener('DOMContentLoaded', () => {
    
    // --- File Explorer Toggling ---
    const folders = document.querySelectorAll('.tree-folder > .folder-title');
    folders.forEach(folder => {
        folder.addEventListener('click', () => {
            const parent = folder.parentElement;
            parent.classList.toggle('open');
        });
    });

    // --- Split Pane Logic ---
    const splitPaneBtn = document.getElementById('split-pane-btn');
    const secondaryPane = document.getElementById('secondary-pane');
    
    if (splitPaneBtn && secondaryPane) {
        splitPaneBtn.addEventListener('click', () => {
            secondaryPane.classList.toggle('split-pane-hidden');
            if (secondaryPane.classList.contains('split-pane-hidden')) {
                splitPaneBtn.classList.remove('active');
                splitPaneBtn.style.color = 'var(--text-secondary)';
            } else {
                splitPaneBtn.classList.add('active');
                splitPaneBtn.style.color = 'var(--text-primary)';
            }
        });
    }

    // --- Command Palette Logic ---
    const cmdPaletteModal = document.getElementById('command-palette-modal');
    const cmdInput = document.getElementById('command-input');
    
    function toggleCommandPalette() {
        if (cmdPaletteModal.classList.contains('active')) {
            cmdPaletteModal.classList.remove('active');
        } else {
            cmdPaletteModal.classList.add('active');
            if (cmdInput) cmdInput.focus();
        }
    }

    // Listen for Ctrl+P (or Cmd+P)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            toggleCommandPalette();
        }
        // Close on Escape
        if (e.key === 'Escape') {
            if (cmdPaletteModal) cmdPaletteModal.classList.remove('active');
            if (flashcardModal) flashcardModal.classList.remove('active');
        }
    });
    
    // Close modal if clicked outside
    if (cmdPaletteModal) {
        cmdPaletteModal.addEventListener('click', (e) => {
            if (e.target === cmdPaletteModal) {
                cmdPaletteModal.classList.remove('active');
            }
        });
    }

    // --- Logseq Flashcard Logic ---
    const flashcardModal = document.getElementById('flashcard-modal');
    const triggerBtn = document.getElementById('trigger-flashcards-btn');
    const closeFcBtn = document.getElementById('close-flashcard-btn');
    const fcContainer = document.getElementById('fc-container');
    
    if (triggerBtn && flashcardModal) {
        triggerBtn.addEventListener('click', () => {
            // Reset state
            if (fcContainer) {
                fcContainer.classList.remove('is-flipped');
            }
            flashcardModal.classList.add('active');
        });
    }
    
    if (closeFcBtn && flashcardModal) {
        closeFcBtn.addEventListener('click', () => {
            flashcardModal.classList.remove('active');
        });
    }
    
    if (fcContainer) {
        fcContainer.addEventListener('click', (e) => {
            // Don't flip back if they are clicking the rating buttons
            if (!e.target.closest('.fc-rate-btn')) {
                fcContainer.classList.toggle('is-flipped');
            }
        });
    }
    
    // Handle rating buttons (close modal for mock purposes)
    const rateBtns = document.querySelectorAll('.fc-rate-btn');
    rateBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent flipping
            flashcardModal.classList.remove('active');
            // In a real app, this would save the spaced repetition data and load the next card
        });
    });
    
    // Remove blur on inline flashcard click
    const inlineBlur = document.querySelector('.hidden-in-edit');
    if (inlineBlur) {
        inlineBlur.addEventListener('click', function() {
            this.style.filter = 'none';
        });
    }

    // --- Mock Graph View (Canvas) ---
    const canvas = document.getElementById('mock-graph-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const nodes = [
            { x: 130, y: 100, radius: 10, color: '#E6C9A8', title: 'Context Engine' }, // Center node
            { x: 60, y: 50, radius: 6, color: '#888', title: 'OS Architecture' },
            { x: 200, y: 60, radius: 8, color: '#888', title: 'Daily Note' },
            { x: 100, y: 160, radius: 5, color: '#888', title: 'React Hooks' },
            { x: 180, y: 150, radius: 7, color: '#888', title: 'GATE Notes' }
        ];
        
        // Draw lines (edges) to center node (index 0)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        
        for (let i = 1; i < nodes.length; i++) {
            ctx.beginPath();
            ctx.moveTo(nodes[0].x, nodes[0].y);
            ctx.lineTo(nodes[i].x, nodes[i].y);
            ctx.stroke();
        }
        
        // Draw nodes
        nodes.forEach(node => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
            ctx.fillStyle = node.color;
            ctx.fill();
        });
    }

});
