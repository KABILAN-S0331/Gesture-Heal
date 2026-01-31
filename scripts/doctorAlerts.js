// ===================================
// DOCTOR ALERTS MANAGEMENT
// ===================================

class AlertsManager {
    constructor() {
        this.alertsList = document.getElementById('alertsList');
        this.activeAlertsCount = document.getElementById('activeAlerts');
        this.criticalCount = document.getElementById('criticalCount');
        this.refreshBtn = document.getElementById('refreshAlertsBtn');
        this.alerts = [];

        this.init();
    }

    init() {
        this.loadAlerts();
        this.setupRefresh();

        // Auto-refresh every 5 seconds
        setInterval(() => this.loadAlerts(), 5000);
    }

    setupRefresh() {
        if (this.refreshBtn) {
            this.refreshBtn.addEventListener('click', () => {
                this.loadAlerts();
            });
        }
    }

    loadAlerts() {
        // Load from localStorage (simulating real-time alerts)
        const storedAlerts = JSON.parse(localStorage.getItem('patientAlerts') || '[]');
        this.alerts = storedAlerts;

        this.updateStats();
        this.renderAlerts();
    }

    updateStats() {
        const activeCount = this.alerts.length;
        const criticalCount = this.alerts.filter(a => a.urgency === 'critical').length;

        if (this.activeAlertsCount) {
            this.activeAlertsCount.textContent = activeCount;
        }

        if (this.criticalCount) {
            this.criticalCount.textContent = criticalCount;
        }
    }

    renderAlerts() {
        if (!this.alertsList) return;

        if (this.alerts.length === 0) {
            this.alertsList.innerHTML = `
                <div class="alerts-empty">
                    <div class="empty-icon">📭</div>
                    <p>No patient alerts at the moment</p>
                    <p class="empty-hint">Alerts will appear here when patients send their signs</p>
                </div>
            `;
            return;
        }

        this.alertsList.innerHTML = this.alerts.map((alert, index) =>
            this.createAlertCard(alert, index)
        ).join('');

        // Add event listeners to action buttons
        this.setupAlertActions();
    }

    createAlertCard(alert, index) {
        const timeAgo = this.getTimeAgo(new Date(alert.timestamp));
        const patientId = `Patient ${String(index + 1).padStart(3, '0')}`;

        return `
            <div class="alert-card glass-card" data-index="${index}">
                <div class="alert-header">
                    <div class="alert-patient">
                        <div class="patient-avatar">👤</div>
                        <div class="patient-info">
                            <h4>${patientId}</h4>
                            <div class="patient-time">${timeAgo}</div>
                        </div>
                    </div>
                    <div class="urgency-badge urgency-${alert.urgency}">
                        ${alert.urgency}
                    </div>
                </div>
                
                <div class="alert-content">
                    <div class="alert-gesture">
                        <div class="gesture-icon-large">${this.getGestureIcon(alert.gesture)}</div>
                        <div class="gesture-details">
                            <h5>${alert.gesture}</h5>
                            <div class="gesture-description">${alert.description}</div>
                        </div>
                    </div>
                    <div class="alert-confidence">
                        Confidence: ${alert.confidence}%
                    </div>
                </div>
                
                <div class="alert-actions">
                    <button class="alert-action-btn" data-action="respond" data-index="${index}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px; display: inline;">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        Respond
                    </button>
                    <button class="alert-action-btn" data-action="details" data-index="${index}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px; display: inline;">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="12" y1="16" x2="12" y2="12"/>
                            <line x1="12" y1="8" x2="12.01" y2="8"/>
                        </svg>
                        Details
                    </button>
                    <button class="alert-action-btn" data-action="dismiss" data-index="${index}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px; display: inline;">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                        Dismiss
                    </button>
                </div>
            </div>
        `;
    }

    getGestureIcon(gesture) {
        const icons = {
            'PAIN': '😣',
            'DIZZY': '😵',
            'NAUSEA': '🤢',
            'CHEST PAIN': '💔',
            'HEADACHE': '🤕',
            'FEVER': '🤒',
            'BREATHING DIFFICULTY': '😮‍💨',
            'STOMACH ACHE': '🤢',
            'HELP': '🆘',
            'MEDICINE': '💊',
            'WATER': '💧',
            'DOCTOR': '👨‍⚕️'
        };
        return icons[gesture] || '👋';
    }

    getTimeAgo(date) {
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);

        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return date.toLocaleDateString();
    }

    setupAlertActions() {
        document.querySelectorAll('.alert-action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = btn.dataset.action;
                const index = parseInt(btn.dataset.index);
                this.handleAction(action, index);
            });
        });
    }

    handleAction(action, index) {
        const alert = this.alerts[index];

        switch (action) {
            case 'respond':
                this.respondToAlert(alert);
                break;
            case 'details':
                this.showDetails(alert);
                break;
            case 'dismiss':
                this.dismissAlert(index);
                break;
        }
    }

    respondToAlert(alert) {
        // Scroll to voice input section
        const voiceCard = document.querySelector('.voice-card');
        if (voiceCard) {
            voiceCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            voiceCard.style.animation = 'pulse 1s ease';
            setTimeout(() => {
                voiceCard.style.animation = '';
            }, 1000);
        }

        // Set suggested response based on gesture
        const suggestions = {
            'PAIN': 'Please describe where the pain is located and its severity.',
            'FEVER': 'How long have you had the fever? Have you taken any medication?',
            'CHEST PAIN': 'This is urgent. Please stay calm. Help is on the way.',
            'HELP': 'I am here to help. Please tell me what you need.'
        };

        const transcriptText = document.getElementById('transcriptText');
        if (transcriptText && suggestions[alert.gesture]) {
            transcriptText.textContent = suggestions[alert.gesture];
            transcriptText.style.color = 'var(--color-primary)';
        }
    }

    showDetails(alert) {
        alert(`
            Patient Alert Details
            
            Gesture: ${alert.gesture}
            Description: ${alert.description}
            Confidence: ${alert.confidence}%
            Urgency: ${alert.urgency}
            Time: ${new Date(alert.timestamp).toLocaleString()}
        `);
    }

    dismissAlert(index) {
        this.alerts.splice(index, 1);
        localStorage.setItem('patientAlerts', JSON.stringify(this.alerts));
        this.loadAlerts();
    }
}

// Initialize alerts manager
let alertsManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        alertsManager = new AlertsManager();
    });
} else {
    alertsManager = new AlertsManager();
}
