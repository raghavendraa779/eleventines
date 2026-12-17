document.addEventListener('DOMContentLoaded', () => {
    
    // --- Timer State ---
    let timerInterval;
    let timeRemaining = 25 * 60; // default 25 mins
    let currentMode = 'pomodoro'; // pomodoro, shortBreak, longBreak, deepWork
    let isRunning = false;
    
    // --- Audio Context for Chimes ---
    let audioCtx;
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }
    
    function playChimeSound() {
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.5); // C6
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 1.5);
    }
    
    // --- Notification API ---
    let notificationsEnabled = false;
    
    function requestNotificationPermission() {
        if (!("Notification" in window)) {
            console.log("This browser does not support desktop notification");
            return;
        }
        
        if (Notification.permission === "granted") {
            notificationsEnabled = true;
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    notificationsEnabled = true;
                }
            });
        }
    }
    
    function sendNotification(title, body) {
        if (notificationsEnabled && Notification.permission === "granted") {
            new Notification(title, {
                body: body,
                icon: 'favicon.ico' // Assuming a favicon exists or browser defaults
            });
        }
    }

    // --- DOM Elements ---
    const minDisplay = document.getElementById('timer-minutes');
    const secDisplay = document.getElementById('timer-seconds');
    
    // Setup Elements
    const setupForm = document.getElementById('session-setup');
    const activeDisplay = document.getElementById('session-active');
    const setupDurationSlider = document.getElementById('setup-duration');
    const setupDurationVal = document.getElementById('setup-duration-val');
    const startSessionBtn = document.getElementById('btn-start-session');
    
    // Active Elements
    const activeTopic = document.getElementById('active-topic');
    const activeType = document.getElementById('active-type');
    const activeIntensity = document.getElementById('active-intensity');
    const resumeBtn = document.getElementById('timer-resume');
    const pauseBtn = document.getElementById('timer-pause');
    const endBtn = document.getElementById('timer-end');
    
    // --- Session Metrics ---
    let sessionMetrics = {
        topic: 'Study Session',
        type: 'Reading',
        intensity: 'Moderate',
        duration: 60
    };
    
    // --- Setup Logic ---
    if (setupDurationSlider && setupDurationVal) {
        setupDurationSlider.addEventListener('input', (e) => {
            setupDurationVal.textContent = `${e.target.value} mins`;
        });
    }
    
    // --- Format Display ---
    function updateDisplay() {
        if (!minDisplay || !secDisplay) return;
        const mins = Math.floor(timeRemaining / 60);
        const secs = timeRemaining % 60;
        
        minDisplay.textContent = mins.toString().padStart(2, '0');
        secDisplay.textContent = secs.toString().padStart(2, '0');
        
        document.title = `${minDisplay.textContent}:${secDisplay.textContent} - Focus`;
    }
    
    // --- Timer Logic ---
    function startTimer() {
        if (isRunning) return;
        
        initAudio(); 
        requestNotificationPermission();
        
        isRunning = true;
        if (resumeBtn) resumeBtn.style.display = 'none';
        if (pauseBtn) pauseBtn.style.display = 'flex';
        
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateDisplay();
            
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                isRunning = false;
                if (resumeBtn) resumeBtn.style.display = 'flex';
                if (pauseBtn) pauseBtn.style.display = 'none';
                
                playChimeSound();
                handleSessionComplete();
            }
        }, 1000);
    }
    
    function pauseTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        if (resumeBtn) resumeBtn.style.display = 'flex';
        if (pauseBtn) pauseBtn.style.display = 'none';
    }
    
    function endSession() {
        clearInterval(timerInterval);
        isRunning = false;
        
        // Reset UI to setup mode
        if (setupForm) setupForm.style.display = 'block';
        if (activeDisplay) activeDisplay.style.display = 'none';
        document.title = "Eleventines - Study";
    }
    
    function handleSessionComplete() {
        sendNotification("Study Session Complete!", `Great job focusing on ${sessionMetrics.topic} for ${sessionMetrics.duration} minutes! Take a well-deserved break.`);
        endSession();
    }
    
    // --- Event Listeners ---
    if (startSessionBtn) {
        startSessionBtn.addEventListener('click', () => {
            // Collect metrics
            const topicInput = document.getElementById('setup-topic');
            const typeInput = document.getElementById('setup-type');
            const intensityInput = document.getElementById('setup-intensity');
            
            sessionMetrics.topic = topicInput && topicInput.value.trim() !== '' ? topicInput.value : 'Study Session';
            sessionMetrics.type = typeInput ? typeInput.value : 'Reading';
            sessionMetrics.intensity = intensityInput ? intensityInput.value : 'Moderate';
            sessionMetrics.duration = parseInt(setupDurationSlider ? setupDurationSlider.value : 60);
            
            // Set active display info
            if (activeTopic) activeTopic.textContent = sessionMetrics.topic;
            if (activeType) activeType.innerHTML = `<i class="ph ph-book-open"></i> ${sessionMetrics.type}`;
            if (activeIntensity) activeIntensity.innerHTML = `<i class="ph ph-brain"></i> ${sessionMetrics.intensity}`;
            
            // Transition UI
            if (setupForm) setupForm.style.display = 'none';
            if (activeDisplay) activeDisplay.style.display = 'flex';
            
            // Setup Timer
            timeRemaining = sessionMetrics.duration * 60;
            updateDisplay();
            startTimer();
        });
    }
    
    if (resumeBtn) resumeBtn.addEventListener('click', startTimer);
    if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
    if (endBtn) endBtn.addEventListener('click', endSession);

    // --- Flashcards Logic for Study Page ---
    // (If the flashcard UI exists on study.html)
    const fcContainer = document.getElementById('flashcard');
    if (fcContainer) {
        fcContainer.addEventListener('click', (e) => {
            // Don't flip back if they are clicking the rating buttons
            if (!e.target.closest('.flashcard-btn')) {
                fcContainer.classList.toggle('is-flipped');
            }
        });
    }

});
