document.addEventListener('DOMContentLoaded', () => {
    // Shared Chart.js options for dark theme
    Chart.defaults.color = '#888888'; // var(--text-secondary)
    Chart.defaults.font.family = "'Inter', sans-serif";
    
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#EDEDED' // var(--text-primary)
                }
            }
        }
    };

    // 1. Focus Score Trend (Line Chart)
    const ctxFocus = document.getElementById('focusChart');
    if (ctxFocus) {
        new Chart(ctxFocus, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Focus Score',
                    data: [65, 72, 85, 81, 90, 78, 88],
                    borderColor: '#8A7BCC', // var(--color-ai)
                    backgroundColor: 'rgba(138, 123, 204, 0.1)',
                    borderWidth: 2,
                    pointBackgroundColor: '#0E0E0E',
                    pointBorderColor: '#8A7BCC',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                ...commonOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: '#222222' } // var(--border-color)
                    },
                    x: {
                        grid: { color: '#222222' }
                    }
                }
            }
        });
    }

    // 2. Task Completion Rate (Doughnut Chart)
    const ctxTask = document.getElementById('taskChart');
    if (ctxTask) {
        new Chart(ctxTask, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending', 'Overdue'],
                datasets: [{
                    data: [65, 25, 10],
                    backgroundColor: [
                        '#5E9C76', // var(--color-success)
                        '#333333', // var(--accent-muted)
                        '#C96A6A'  // var(--color-danger)
                    ],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                ...commonOptions,
                cutout: '75%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#EDEDED', padding: 20 }
                    }
                }
            }
        });
    }

    // 3. Habit Consistency (Radar Chart)
    const ctxHabit = document.getElementById('habitChart');
    if (ctxHabit) {
        new Chart(ctxHabit, {
            type: 'radar',
            data: {
                labels: ['Health', 'Learning', 'Productivity', 'Mindfulness', 'Fitness'],
                datasets: [{
                    label: 'Consistency %',
                    data: [90, 75, 85, 60, 80],
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: '#FFFFFF',
                    pointBackgroundColor: '#FFFFFF',
                    pointBorderColor: '#0E0E0E',
                    pointHoverBackgroundColor: '#0E0E0E',
                    pointHoverBorderColor: '#FFFFFF',
                    borderWidth: 1.5
                }]
            },
            options: {
                ...commonOptions,
                scales: {
                    r: {
                        angleLines: { color: '#333333' },
                        grid: { color: '#222222' },
                        pointLabels: { color: '#888888', font: { size: 12 } },
                        ticks: { display: false, min: 0, max: 100 }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
});
