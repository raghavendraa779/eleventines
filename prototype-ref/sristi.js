/**
 * Sristi AI - Chat Interface Logic
 * This handles the UI interactions for the Sristi page.
 */

document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-msg-btn');
    const messagesContainer = document.getElementById('chat-messages');

    // Auto-resize textarea
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        
        // Toggle send button color
        if (this.value.trim().length > 0) {
            sendBtn.classList.add('active');
        } else {
            sendBtn.classList.remove('active');
        }
    });

    // Handle Enter key (Shift+Enter for new line)
    chatInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // 1. Add user message to UI
        appendMessage('user', text);
        
        // Clear input
        chatInput.value = '';
        chatInput.style.height = 'auto';
        sendBtn.classList.remove('active');

        // 2. Simulate AI Processing & Response
        simulateAIResponse(text);
    }

    function appendMessage(sender, text, widgetHtml = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatarIcon = sender === 'user' ? '<i class="ph-fill ph-user"></i>' : '<i class="ph-fill ph-heart"></i>';
        
        let contentHtml = `<p>${escapeHtml(text)}</p>`;
        
        // Append widget if provided (for AI actions)
        if (widgetHtml && sender === 'ai') {
            contentHtml += widgetHtml;
        }

        messageDiv.innerHTML = `
            <div class="message-avatar">${avatarIcon}</div>
            <div class="message-content">${contentHtml}</div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function simulateAIResponse(userText) {
        // Show typing indicator (simplified as an empty message for now, or just delay)
        const lowerText = userText.toLowerCase();
        
        setTimeout(() => {
            let responseText = "I've processed your request. Is there anything else you need?";
            let widget = null;

            // Simple Keyword Parsing for Mock AI Actions
            if (lowerText.includes('schedule') || lowerText.includes('calendar')) {
                responseText = "I've scheduled that for you. It's now in your Calendar.";
                widget = createActionWidget('Calendar Event', 'ph-calendar-plus', 'Study Session scheduled for Tomorrow at 3:00 PM.');
            } 
            else if (lowerText.includes('task') || lowerText.includes('todo')) {
                responseText = "Task created and added to your Inbox.";
                widget = createActionWidget('Task Created', 'ph-check-square', 'Added task to your active lists. Priority: Medium.');
            }
            else if (lowerText.includes('habit')) {
                responseText = "I have updated your habit tracker.";
                widget = createActionWidget('Habit Updated', 'ph-lightning', 'Drink Water logged for today. Streak: 5 days.');
            }
            else if (lowerText.includes('metric') || lowerText.includes('analytics')) {
                responseText = "Here is a quick summary of your recent metrics.";
                widget = createActionWidget('Metrics Snippet', 'ph-chart-polar', 'Focus score improved by +12% this week.');
            }
            else {
                // Generic response for conversation
                const genericResponses = [
                    "I see. I've noted that in your contextual memory.",
                    "That makes sense. I'll adjust my understanding of your goals.",
                    "Interesting. Do you want me to create an action item out of this?",
                    "I am constantly learning from these interactions. Your workflow context has been updated."
                ];
                responseText = genericResponses[Math.floor(Math.random() * genericResponses.length)];
            }

            appendMessage('ai', responseText, widget);

        }, 800 + Math.random() * 1000); // Simulate 0.8s to 1.8s delay
    }

    function createActionWidget(title, iconClass, content) {
        return `
            <div class="sristi-widget">
                <div class="sristi-widget-header">
                    <i class="ph ${iconClass}"></i>
                    <strong>${title}</strong>
                </div>
                <div class="sristi-widget-content">
                    ${content}
                </div>
            </div>
        `;
    }

    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }
});
