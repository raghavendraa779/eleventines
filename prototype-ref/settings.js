/**
 * Settings Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Tab Navigation Logic
    const tabs = document.querySelectorAll('.settings-nav-list li');
    const sections = document.querySelectorAll('.settings-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and sections
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked tab and corresponding section
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Color Picker Logic
    const colorBlobs = document.querySelectorAll('.color-blob');
    colorBlobs.forEach(blob => {
        blob.addEventListener('click', () => {
            colorBlobs.forEach(b => b.classList.remove('selected'));
            blob.classList.add('selected');
            // In a real app, this would update CSS variables
        });
    });

    // Select default color (first one)
    if (colorBlobs.length > 0) {
        colorBlobs[0].classList.add('selected');
    }
});

// Global functions for settings actions
function saveSettings() {
    const btn = document.querySelector('.primary-btn');
    const originalText = btn.textContent;
    btn.textContent = 'Saved!';
    btn.style.backgroundColor = 'var(--color-success)';
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = ''; // Revert to default
    }, 2000);
}

function confirmClearData() {
    if (confirm("Are you absolutely sure you want to wipe all local data? This action cannot be undone.")) {
        // localStorage.clear();
        alert("Data wipe simulated successfully.");
    }
}
