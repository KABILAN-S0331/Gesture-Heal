// ===================================
// GESTURE DETECTION & SIMULATION
// ===================================

class GestureDetector {
    constructor() {
        this.canvas = document.getElementById('gestureCanvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.isScanning = false;
        this.detectionInterval = null;
        this.currentGesture = null;
        this.urgencyLevel = 'high';
        this.detectionHistory = [];

        // Medical gesture library (Indian Sign Language)
        this.gestureLibrary = [
            { name: 'PAIN', icon: '😣', description: 'Experiencing pain', urgency: 'high' },
            { name: 'DIZZY', icon: '😵', description: 'Feeling dizzy', urgency: 'medium' },
            { name: 'NAUSEA', icon: '🤢', description: 'Feeling nauseous', urgency: 'medium' },
            { name: 'CHEST PAIN', icon: '💔', description: 'Chest pain', urgency: 'critical' },
            { name: 'HEADACHE', icon: '🤕', description: 'Headache', urgency: 'medium' },
            { name: 'FEVER', icon: '🤒', description: 'Fever', urgency: 'high' },
            { name: 'BREATHING DIFFICULTY', icon: '😮‍💨', description: 'Difficulty breathing', urgency: 'critical' },
            { name: 'STOMACH ACHE', icon: '🤢', description: 'Stomach pain', urgency: 'medium' },
            { name: 'HELP', icon: '🆘', description: 'Need help', urgency: 'critical' },
            { name: 'MEDICINE', icon: '💊', description: 'Need medicine', urgency: 'medium' },
            { name: 'WATER', icon: '💧', description: 'Need water', urgency: 'low' },
            { name: 'DOCTOR', icon: '👨‍⚕️', description: 'Need doctor', urgency: 'high' },
        ];

        this.init();
    }

    init() {
        this.setupControls();
        this.setupUrgencySelector();
    }

    setupControls() {
        const startBtn = document.getElementById('startScanBtn');
        const stopBtn = document.getElementById('stopScanBtn');
        const sendBtn = document.getElementById('sendToDoctorBtn');

        if (startBtn) {
            startBtn.addEventListener('click', () => this.startScanning());
        }

        if (stopBtn) {
            stopBtn.addEventListener('click', () => this.stopScanning());
        }

        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendToDoctor());
        }
    }

    setupUrgencySelector() {
        const urgencyBtns = document.querySelectorAll('.urgency-btn');
        urgencyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                urgencyBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.urgencyLevel = btn.dataset.level;
            });
        });
    }

    startScanning() {
        if (this.isScanning) return;

        this.isScanning = true;
        const startBtn = document.getElementById('startScanBtn');
        const stopBtn = document.getElementById('stopScanBtn');

        if (startBtn) startBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = false;

        // Update camera status
        if (cameraManager) {
            cameraManager.updateStatus('scanning', 'Scanning for gestures...');
        }

        // Start detection simulation
        this.detectionInterval = setInterval(() => {
            this.simulateDetection();
        }, 3000);

        // Immediate first detection
        this.simulateDetection();
    }

    stopScanning() {
        if (!this.isScanning) return;

        this.isScanning = false;
        const startBtn = document.getElementById('startScanBtn');
        const stopBtn = document.getElementById('stopScanBtn');

        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;

        if (this.detectionInterval) {
            clearInterval(this.detectionInterval);
            this.detectionInterval = null;
        }

        // Update camera status
        if (cameraManager) {
            cameraManager.updateStatus('active', 'Camera active');
        }

        // Clear canvas
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    simulateDetection() {
        // Randomly select a gesture from library
        const gesture = this.gestureLibrary[Math.floor(Math.random() * this.gestureLibrary.length)];
        const confidence = Math.floor(Math.random() * 20) + 80; // 80-100%

        this.currentGesture = {
            ...gesture,
            confidence: confidence,
            timestamp: new Date()
        };

        // Update UI
        this.updateGestureDisplay();
        this.drawHandLandmarks();
        this.addToHistory();
    }

    updateGestureDisplay() {
        if (!this.currentGesture) return;

        const gestureIcon = document.getElementById('gestureIcon');
        const gestureName = document.getElementById('gestureName');
        const confidenceBar = document.getElementById('confidenceBar');
        const confidenceText = document.getElementById('confidenceText');

        if (gestureIcon) {
            gestureIcon.textContent = this.currentGesture.icon;
            gestureIcon.style.animation = 'none';
            setTimeout(() => {
                gestureIcon.style.animation = 'iconFloat 3s ease-in-out infinite';
            }, 10);
        }

        if (gestureName) {
            gestureName.textContent = this.currentGesture.name;
        }

        if (confidenceBar) {
            confidenceBar.style.width = this.currentGesture.confidence + '%';
        }

        if (confidenceText) {
            confidenceText.textContent = this.currentGesture.confidence + '%';
        }
    }

    drawHandLandmarks() {
        if (!this.ctx || !this.canvas) return;

        const width = this.canvas.width;
        const height = this.canvas.height;

        // Clear previous drawings
        this.ctx.clearRect(0, 0, width, height);

        // Simulate hand landmarks (21 points for MediaPipe Hands)
        const landmarks = this.generateHandLandmarks(width, height);

        // Draw connections
        this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.6)';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [0, 9], [9, 10], [10, 11], [11, 12], // Middle
            [0, 13], [13, 14], [14, 15], [15, 16], // Ring
            [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
            [5, 9], [9, 13], [13, 17] // Palm
        ];

        connections.forEach(([start, end]) => {
            this.ctx.beginPath();
            this.ctx.moveTo(landmarks[start].x, landmarks[start].y);
            this.ctx.lineTo(landmarks[end].x, landmarks[end].y);
            this.ctx.stroke();
        });

        // Draw points
        landmarks.forEach((point, index) => {
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, index === 0 ? 8 : 6, 0, Math.PI * 2);
            this.ctx.fillStyle = index === 0 ? '#ec4899' : '#00f5ff';
            this.ctx.fill();

            // Add glow effect
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = index === 0 ? '#ec4899' : '#00f5ff';
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });
    }

    generateHandLandmarks(width, height) {
        // Generate realistic hand landmark positions
        const centerX = width * 0.5 + (Math.random() - 0.5) * 100;
        const centerY = height * 0.5 + (Math.random() - 0.5) * 100;
        const scale = Math.min(width, height) * 0.3;

        const landmarks = [];

        // Wrist (0)
        landmarks.push({ x: centerX, y: centerY });

        // Thumb (1-4)
        for (let i = 1; i <= 4; i++) {
            landmarks.push({
                x: centerX - scale * 0.3 + i * scale * 0.15,
                y: centerY - scale * 0.2 - i * scale * 0.1
            });
        }

        // Index (5-8)
        for (let i = 1; i <= 4; i++) {
            landmarks.push({
                x: centerX - scale * 0.15 + i * scale * 0.05,
                y: centerY - i * scale * 0.2
            });
        }

        // Middle (9-12)
        for (let i = 1; i <= 4; i++) {
            landmarks.push({
                x: centerX + i * scale * 0.02,
                y: centerY - i * scale * 0.22
            });
        }

        // Ring (13-16)
        for (let i = 1; i <= 4; i++) {
            landmarks.push({
                x: centerX + scale * 0.15 - i * scale * 0.02,
                y: centerY - i * scale * 0.2
            });
        }

        // Pinky (17-20)
        for (let i = 1; i <= 4; i++) {
            landmarks.push({
                x: centerX + scale * 0.25 - i * scale * 0.05,
                y: centerY - i * scale * 0.15
            });
        }

        return landmarks;
    }

    addToHistory() {
        if (!this.currentGesture) return;

        this.detectionHistory.unshift(this.currentGesture);
        if (this.detectionHistory.length > 10) {
            this.detectionHistory.pop();
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        if (this.detectionHistory.length === 0) {
            historyList.innerHTML = `
                <div class="history-empty">
                    <p>No detections yet. Start scanning to begin.</p>
                </div>
            `;
            return;
        }

        historyList.innerHTML = this.detectionHistory.map(item => `
            <div class="history-item">
                <div class="history-icon">${item.icon}</div>
                <div class="history-details">
                    <div class="history-gesture">${item.name}</div>
                    <div class="history-time">${this.formatTime(item.timestamp)}</div>
                </div>
                <div class="history-confidence">${item.confidence}%</div>
            </div>
        `).join('');
    }

    formatTime(date) {
        const now = new Date();
        const diff = Math.floor((now - date) / 1000); // seconds

        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return date.toLocaleTimeString();
    }

    sendToDoctor() {
        if (!this.currentGesture) {
            alert('No gesture detected yet. Please start scanning first.');
            return;
        }

        // Simulate sending to doctor
        const message = {
            gesture: this.currentGesture.name,
            confidence: this.currentGesture.confidence,
            urgency: this.urgencyLevel,
            timestamp: new Date(),
            description: this.currentGesture.description
        };

        console.log('Sending to doctor:', message);

        // Show success notification
        this.showNotification('Alert sent to doctor successfully!', 'success');

        // Store in localStorage for doctor dashboard
        const alerts = JSON.parse(localStorage.getItem('patientAlerts') || '[]');
        alerts.unshift(message);
        localStorage.setItem('patientAlerts', JSON.stringify(alerts));
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: rgba(16, 185, 129, 0.9);
            backdrop-filter: blur(10px);
            border-radius: 0.5rem;
            color: white;
            font-weight: 600;
            box-shadow: 0 4px 20px rgba(16, 185, 129, 0.4);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize gesture detector
let gestureDetector;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        gestureDetector = new GestureDetector();
    });
} else {
    gestureDetector = new GestureDetector();
}
