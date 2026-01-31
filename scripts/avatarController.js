// ===================================
// AVATAR CONTROLLER & SIGN LANGUAGE
// ===================================

class AvatarController {
    constructor() {
        this.avatarContainer = document.getElementById('avatarContainer');
        this.avatarStatus = document.getElementById('avatarStatus');
        this.avatarStatusText = document.getElementById('avatarStatusText');
        this.leftArm = document.getElementById('avatarArmLeft');
        this.rightArm = document.getElementById('avatarArmRight');

        this.isAnimating = false;
        this.currentGesture = null;

        // Sign language gesture mappings
        this.signGestures = {
            'hello': { left: 'rotate(20deg)', right: 'rotate(-20deg)', duration: 1000 },
            'pain': { left: 'rotate(-30deg)', right: 'rotate(30deg)', duration: 1500 },
            'help': { left: 'rotate(45deg)', right: 'rotate(-45deg)', duration: 800 },
            'medicine': { left: 'rotate(10deg)', right: 'rotate(-10deg)', duration: 1200 },
            'rest': { left: 'rotate(-15deg)', right: 'rotate(15deg)', duration: 2000 },
            'water': { left: 'rotate(25deg)', right: 'rotate(-25deg)', duration: 1000 },
            'doctor': { left: 'rotate(-20deg)', right: 'rotate(20deg)', duration: 1300 },
            'test': { left: 'rotate(35deg)', right: 'rotate(-35deg)', duration: 1100 },
        };

        this.init();
    }

    init() {
        this.updateStatus('ready', 'Ready');
    }

    updateStatus(state, text) {
        if (this.avatarStatusText) {
            this.avatarStatusText.textContent = text;
        }

        if (this.avatarStatus) {
            this.avatarStatus.className = 'status-indicator';
            if (state === 'active') {
                this.avatarStatus.classList.add('active');
            } else if (state === 'animating') {
                this.avatarStatus.classList.add('scanning');
            }
        }
    }

    performSignLanguage(text) {
        if (this.isAnimating) {
            console.log('Avatar is already animating');
            return;
        }

        this.isAnimating = true;
        this.updateStatus('animating', 'Performing sign language...');

        // Parse text and extract key words
        const words = this.extractKeyWords(text.toLowerCase());

        // Perform gesture sequence
        this.performGestureSequence(words);
    }

    extractKeyWords(text) {
        const keywords = [];

        // Check for medical terms
        const medicalTerms = {
            'hello': ['hello', 'hi', 'greet'],
            'pain': ['pain', 'hurt', 'ache'],
            'help': ['help', 'assist', 'emergency'],
            'medicine': ['medicine', 'medication', 'drug', 'pill'],
            'rest': ['rest', 'sleep', 'relax'],
            'water': ['water', 'drink', 'hydrate'],
            'doctor': ['doctor', 'physician', 'examine'],
            'test': ['test', 'examination', 'check']
        };

        for (const [gesture, terms] of Object.entries(medicalTerms)) {
            if (terms.some(term => text.includes(term))) {
                keywords.push(gesture);
            }
        }

        // If no keywords found, use default greeting
        if (keywords.length === 0) {
            keywords.push('hello');
        }

        return keywords;
    }

    async performGestureSequence(gestures) {
        for (const gesture of gestures) {
            await this.performGesture(gesture);
            await this.wait(500); // Pause between gestures
        }

        // Reset to neutral position
        await this.resetPosition();

        this.isAnimating = false;
        this.updateStatus('ready', 'Ready');
    }

    performGesture(gestureName) {
        return new Promise((resolve) => {
            const gesture = this.signGestures[gestureName] || this.signGestures['hello'];

            if (this.leftArm && this.rightArm) {
                // Apply transforms
                this.leftArm.style.transform = gesture.left;
                this.rightArm.style.transform = gesture.right;

                // Add animation class
                this.leftArm.classList.add('sign-' + gestureName);
                this.rightArm.classList.add('sign-' + gestureName);

                // Remove animation class after duration
                setTimeout(() => {
                    this.leftArm.classList.remove('sign-' + gestureName);
                    this.rightArm.classList.remove('sign-' + gestureName);
                    resolve();
                }, gesture.duration);
            } else {
                resolve();
            }
        });
    }

    resetPosition() {
        return new Promise((resolve) => {
            if (this.leftArm && this.rightArm) {
                this.leftArm.style.transform = 'rotate(0deg)';
                this.rightArm.style.transform = 'rotate(0deg)';
            }
            setTimeout(resolve, 500);
        });
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Predefined gesture demonstrations
    demonstrateGesture(gestureName) {
        if (this.signGestures[gestureName]) {
            this.performSignLanguage(gestureName);
        }
    }

    // Random idle animation
    startIdleAnimation() {
        if (this.isAnimating) return;

        const idleGestures = ['hello', 'rest'];
        const randomGesture = idleGestures[Math.floor(Math.random() * idleGestures.length)];

        this.performGesture(randomGesture).then(() => {
            this.resetPosition();
        });
    }
}

// Initialize avatar controller
let avatarController;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        avatarController = new AvatarController();

        // Optional: Start idle animation every 10 seconds
        // setInterval(() => {
        //     if (avatarController && !avatarController.isAnimating) {
        //         avatarController.startIdleAnimation();
        //     }
        // }, 10000);
    });
} else {
    avatarController = new AvatarController();
}

// Make it globally available
window.avatarController = avatarController;
