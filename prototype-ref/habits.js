document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // Initial State & Data Setup
    // ----------------------------------------------------
    const defaultStats = {
        level: 1,
        hp: 50,
        maxHp: 50,
        xp: 0,
        maxXp: 100
    };

    const defaultHabits = [
        { id: 1, title: 'Drink Water', streak: 5, positive: true, negative: false },
        { id: 2, title: 'Eat Junk Food', streak: 0, positive: false, negative: true },
        { id: 3, title: 'Read 10 Pages', streak: 2, positive: true, negative: true }
    ];

    const defaultDailies = [
        { id: 1, title: 'Morning Workout', completed: false },
        { id: 2, title: 'Check Emails', completed: true },
        { id: 3, title: 'Journal', completed: false }
    ];

    // Load from localStorage or use defaults
    let stats = JSON.parse(localStorage.getItem('eleventines_stats')) || defaultStats;
    let habits = JSON.parse(localStorage.getItem('eleventines_habits')) || defaultHabits;
    let dailies = JSON.parse(localStorage.getItem('eleventines_dailies')) || defaultDailies;

    // ----------------------------------------------------
    // UI Elements
    // ----------------------------------------------------
    const hpBar = document.getElementById('hp-bar');
    const hpText = document.getElementById('hp-text');
    const xpBar = document.getElementById('xp-bar');
    const xpText = document.getElementById('xp-text');
    const levelText = document.getElementById('level-text');
    
    const habitsList = document.getElementById('habits-list');
    const dailiesList = document.getElementById('dailies-list');

    // ----------------------------------------------------
    // Core Functions
    // ----------------------------------------------------

    function saveState() {
        localStorage.setItem('eleventines_stats', JSON.stringify(stats));
        localStorage.setItem('eleventines_habits', JSON.stringify(habits));
        localStorage.setItem('eleventines_dailies', JSON.stringify(dailies));
    }

    function updateStatsUI() {
        // Calculate percentages
        const hpPercent = Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100));
        const xpPercent = Math.max(0, Math.min(100, (stats.xp / stats.maxXp) * 100));
        
        // Update bars
        hpBar.style.width = `${hpPercent}%`;
        xpBar.style.width = `${xpPercent}%`;
        
        // Update texts
        hpText.textContent = `${Math.floor(stats.hp)}/${stats.maxHp}`;
        xpText.textContent = `${Math.floor(stats.xp)}/${stats.maxXp}`;
        levelText.textContent = stats.level;
    }

    function addXP(amount) {
        stats.xp += amount;
        
        // Level up check
        if (stats.xp >= stats.maxXp) {
            stats.level++;
            stats.xp = stats.xp - stats.maxXp;
            stats.maxXp = Math.floor(stats.maxXp * 1.5); // Increase max xp for next level
            stats.hp = stats.maxHp; // Heal to full on level up
            
            // Show level up effect (optional enhancement)
            const avatar = document.querySelector('.avatar-large');
            avatar.style.borderColor = 'var(--color-warning)';
            setTimeout(() => { avatar.style.borderColor = 'var(--border-color)'; }, 500);
        }
        
        saveState();
        updateStatsUI();
    }

    function removeHP(amount) {
        stats.hp -= amount;
        
        // Death check
        if (stats.hp <= 0) {
            if (stats.level > 1) {
                stats.level--;
            }
            stats.hp = stats.maxHp; // Reset HP
            stats.xp = 0; // Lose all current XP
            
            // Show damage effect
            const avatar = document.querySelector('.avatar-large');
            avatar.style.borderColor = 'var(--color-danger)';
            setTimeout(() => { avatar.style.borderColor = 'var(--border-color)'; }, 500);
        }
        
        saveState();
        updateStatsUI();
    }

    // ----------------------------------------------------
    // Rendering
    // ----------------------------------------------------

    function renderHabits() {
        habitsList.innerHTML = '';
        habits.forEach(habit => {
            const card = document.createElement('div');
            card.className = 'habit-card';
            
            let controlsHTML = '';
            if (habit.positive) {
                controlsHTML += `<button class="habit-btn plus" onclick="window.triggerHabit(${habit.id}, 'positive')"><i class="ph ph-plus"></i></button>`;
            }
            if (habit.negative) {
                controlsHTML += `<button class="habit-btn minus" onclick="window.triggerHabit(${habit.id}, 'negative')"><i class="ph ph-minus"></i></button>`;
            }

            card.innerHTML = `
                <div class="habit-controls">
                    ${controlsHTML}
                </div>
                <div class="habit-content">
                    <div class="habit-title">${habit.title}</div>
                    ${habit.positive ? `<div class="habit-streak"><i class="ph-fill ph-trend-up"></i> ${habit.streak} streak</div>` : ''}
                </div>
            `;
            habitsList.appendChild(card);
        });
    }

    function renderDailies() {
        dailiesList.innerHTML = '';
        dailies.forEach(daily => {
            const card = document.createElement('div');
            card.className = `habit-card ${daily.completed ? 'completed' : ''}`;
            
            card.innerHTML = `
                <div class="daily-checkbox-container" onclick="window.toggleDaily(${daily.id})">
                    <i class="ph ${daily.completed ? 'ph-check-circle' : 'ph-circle'}"></i>
                </div>
                <div class="habit-content">
                    <div class="habit-title">${daily.title}</div>
                </div>
            `;
            dailiesList.appendChild(card);
        });
    }

    // ----------------------------------------------------
    // Global Event Handlers for onclick attributes
    // ----------------------------------------------------
    
    window.triggerHabit = (id, type) => {
        const habit = habits.find(h => h.id === id);
        if (!habit) return;

        if (type === 'positive') {
            habit.streak++;
            addXP(10); // Base XP gain
        } else if (type === 'negative') {
            if (habit.streak > 0) habit.streak--;
            removeHP(5); // Base HP loss
        }
        
        saveState();
        renderHabits();
    };

    window.toggleDaily = (id) => {
        const daily = dailies.find(d => d.id === id);
        if (!daily) return;
        
        if (!daily.completed) {
            daily.completed = true;
            addXP(20); // Dailies give more XP
        } else {
            // Reversing completion removes XP (but don't level down)
            daily.completed = false;
            stats.xp = Math.max(0, stats.xp - 20); 
            updateStatsUI();
        }
        
        saveState();
        renderDailies();
    };

    // ----------------------------------------------------
    // Initialize
    // ----------------------------------------------------
    updateStatsUI();
    renderHabits();
    renderDailies();
});
