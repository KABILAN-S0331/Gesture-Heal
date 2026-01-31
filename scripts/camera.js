// ===================================
// CAMERA ACCESS & MANAGEMENT
// ===================================

class CameraManager {
    constructor() {
        this.video = document.getElementById('cameraVideo');
        this.canvas = document.getElementById('gestureCanvas');
        this.overlay = document.getElementById('cameraOverlay');
        this.enableBtn = document.getElementById('enableCameraBtn');
        this.statusDot = document.getElementById('cameraStatus');
        this.statusText = document.getElementById('cameraStatusText');
        this.stream = null;
        this.isActive = false;

        this.init();
    }

    init() {
        if (this.enableBtn) {
            this.enableBtn.addEventListener('click', () => this.enableCamera());
        }

        // Auto-request camera on page load (optional)
        // this.enableCamera();
    }

    async enableCamera() {
        try {
            this.updateStatus('requesting', 'Requesting camera access...');

            const constraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);

            if (this.video) {
                this.video.srcObject = this.stream;
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.isActive = true;
                    this.updateStatus('active', 'Camera active');
                    this.hideOverlay();
                    this.enableControls();

                    // Setup canvas
                    if (this.canvas) {
                        this.canvas.width = this.video.videoWidth;
                        this.canvas.height = this.video.videoHeight;
                    }
                };
            }
        } catch (error) {
            console.error('Camera access error:', error);
            this.updateStatus('error', 'Camera access denied');
            this.showError(error);
        }
    }

    updateStatus(state, text) {
        if (this.statusText) {
            this.statusText.textContent = text;
        }

        if (this.statusDot) {
            this.statusDot.className = 'status-dot';
            if (state === 'active') {
                this.statusDot.classList.add('active');
            } else if (state === 'scanning') {
                this.statusDot.classList.add('scanning');
            }
        }
    }

    hideOverlay() {
        if (this.overlay) {
            this.overlay.classList.add('hidden');
        }
    }

    showError(error) {
        if (this.overlay) {
            const content = this.overlay.querySelector('.overlay-content');
            if (content) {
                content.innerHTML = `
                    <div class="camera-icon-large">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="15" y1="9" x2="9" y2="15"/>
                            <line x1="9" y1="9" x2="15" y2="15"/>
                        </svg>
                    </div>
                    <h3>Camera Access Error</h3>
                    <p>${error.message || 'Unable to access camera. Please check permissions.'}</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <span>Try Again</span>
                    </button>
                `;
            }
        }
    }

    enableControls() {
        const startBtn = document.getElementById('startScanBtn');
        const sendBtn = document.getElementById('sendToDoctorBtn');

        if (startBtn) startBtn.disabled = false;
        if (sendBtn) sendBtn.disabled = false;
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.isActive = false;
            this.updateStatus('inactive', 'Camera stopped');
        }
    }
}

// Initialize camera manager
let cameraManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        cameraManager = new CameraManager();
    });
} else {
    cameraManager = new CameraManager();
}
