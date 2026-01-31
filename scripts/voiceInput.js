// ===================================
// VOICE INPUT & SPEECH RECOGNITION
// ===================================

class VoiceInputManager {
    constructor() {
        this.voiceBtn = document.getElementById('voiceBtn');
        this.voiceBtnText = document.getElementById('voiceBtnText');
        this.transcriptText = document.getElementById('transcriptText');
        this.languageSelect = document.getElementById('languageSelect');
        this.voiceVisualizer = document.getElementById('voiceVisualizer');
        this.convertBtn = document.getElementById('convertToSignBtn');
        this.sendBtn = document.getElementById('sendResponseBtn');

        this.isListening = false;
        this.recognition = null;
        this.transcript = '';

        this.init();
    }

    init() {
        this.setupSpeechRecognition();
        this.setupControls();
        this.setupTemplates();
    }

    setupSpeechRecognition() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.warn('Speech recognition not supported');
            if (this.voiceBtn) {
                this.voiceBtn.disabled = true;
                this.voiceBtnText.textContent = 'Not Supported';
            }
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;

        if (this.languageSelect) {
            this.recognition.lang = this.languageSelect.value;

            this.languageSelect.addEventListener('change', () => {
                this.recognition.lang = this.languageSelect.value;
            });
        }

        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateUI(true);
        };

        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }

            this.transcript = finalTranscript || interimTranscript;
            this.updateTranscript();
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.stopListening();
        };

        this.recognition.onend = () => {
            if (this.isListening) {
                // Restart if still supposed to be listening
                this.recognition.start();
            }
        };
    }

    setupControls() {
        if (this.voiceBtn) {
            this.voiceBtn.addEventListener('click', () => {
                if (this.isListening) {
                    this.stopListening();
                } else {
                    this.startListening();
                }
            });
        }

        if (this.convertBtn) {
            this.convertBtn.addEventListener('click', () => {
                this.convertToSignLanguage();
            });
        }

        if (this.sendBtn) {
            this.sendBtn.addEventListener('click', () => {
                this.sendResponse();
            });
        }
    }

    setupTemplates() {
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const response = btn.dataset.response;
                this.transcript = response;
                this.updateTranscript();
                this.enableButtons();
            });
        });
    }

    startListening() {
        if (!this.recognition) {
            alert('Speech recognition is not supported in your browser.');
            return;
        }

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
        }
    }

    stopListening() {
        this.isListening = false;
        if (this.recognition) {
            this.recognition.stop();
        }
        this.updateUI(false);
    }

    updateUI(isActive) {
        if (this.voiceBtn) {
            if (isActive) {
                this.voiceBtn.classList.add('active');
                this.voiceBtnText.textContent = 'Stop Speaking';
            } else {
                this.voiceBtn.classList.remove('active');
                this.voiceBtnText.textContent = 'Start Speaking';
            }
        }

        if (this.voiceVisualizer) {
            const wave = this.voiceVisualizer.querySelector('.voice-wave');
            if (wave) {
                if (isActive) {
                    wave.classList.add('active');
                } else {
                    wave.classList.remove('active');
                }
            }
        }
    }

    updateTranscript() {
        if (this.transcriptText) {
            this.transcriptText.textContent = this.transcript || 'Your speech will appear here...';
            this.transcriptText.style.color = this.transcript ? 'var(--color-text-primary)' : 'var(--color-text-muted)';
        }

        if (this.transcript) {
            this.enableButtons();
        }
    }

    enableButtons() {
        if (this.convertBtn) this.convertBtn.disabled = false;
        if (this.sendBtn) this.sendBtn.disabled = false;
    }

    convertToSignLanguage() {
        if (!this.transcript) {
            alert('Please speak or select a template first.');
            return;
        }

        // Trigger avatar animation
        if (window.avatarController) {
            avatarController.performSignLanguage(this.transcript);
        }

        this.showNotification('Converting to sign language...', 'info');
    }

    sendResponse() {
        if (!this.transcript) {
            alert('Please speak or select a template first.');
            return;
        }

        // Simulate sending response to patient
        const response = {
            text: this.transcript,
            timestamp: new Date(),
            type: 'doctor_response'
        };

        console.log('Sending response:', response);

        // Store response
        const responses = JSON.parse(localStorage.getItem('doctorResponses') || '[]');
        responses.unshift(response);
        localStorage.setItem('doctorResponses', JSON.stringify(responses));

        this.showNotification('Response sent to patient successfully!', 'success');

        // Clear transcript
        this.transcript = '';
        this.updateTranscript();

        if (this.convertBtn) this.convertBtn.disabled = true;
        if (this.sendBtn) this.sendBtn.disabled = true;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(0, 245, 255, 0.9)'};
            backdrop-filter: blur(10px);
            border-radius: 0.5rem;
            color: white;
            font-weight: 600;
            box-shadow: 0 4px 20px rgba(0, 245, 255, 0.4);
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

// Initialize voice input manager
let voiceInputManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        voiceInputManager = new VoiceInputManager();
    });
} else {
    voiceInputManager = new VoiceInputManager();
}
