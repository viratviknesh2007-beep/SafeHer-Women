/**
 * SafeHer - AI-Powered Women Safety & Social Impact Platform
 * Core Application Logic, Heart Cursor, Siri Assistant, Vocal "Hey SafeHer" Triggers
 */

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isVoiceListening = false;
let voiceAssistantRecognition = null;
let voiceRecorderRecognition = null;
let registeredContacts = []; // Global store for SOS emergency contacts dispatch
let userLat = null;
let userLng = null;
let sosAutoSendTimer = null;
let sosCountdownVal = 5;

// 3. HEART CUSTOM CURSOR & PARTICLES
const cursor = document.getElementById('custom-cursor');
const cursorGlow = document.getElementById('custom-cursor-glow');
const sparkles = ['❤', '✦', '🌸', '✨', '♀', '💪'];

const isMobileDevice = window.matchMedia("(max-width: 768px)").matches || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
if (isMobileDevice) {
  document.body.classList.add('mobile-device');
  if (cursor) cursor.style.display = 'none';
  if (cursorGlow) cursorGlow.style.display = 'none';
}

if (!isMobileDevice) {
  document.addEventListener('mousemove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    
    // Track cursor position
    if (cursor) {
      cursor.style.left = `${x}px`;
      cursor.style.top = `${y}px`;
    }
    
    if (cursorGlow) {
      cursorGlow.animate({
        left: `${x}px`,
        top: `${y}px`
      }, { duration: 150, fill: 'forwards' });
    }
    
    if (Math.random() < 0.1) {
      createCursorParticle(x, y);
    }
  });
  
  // Click Bump scaling animation toggles
  document.addEventListener('mousedown', () => {
    if (cursor) cursor.classList.add('click-bump');
  });
  
  document.addEventListener('mouseup', () => {
    if (cursor) {
      setTimeout(() => {
        cursor.classList.remove('click-bump');
      }, 300);
    }
  });
}

// Pulse Heartbeat Hover Effect on Links & Buttons
function bindHoverInteractions() {
  if (isMobileDevice) return;
  const hoverables = document.querySelectorAll('a, button, .route-option-card, .sos-panic-btn, .carousel-dot, .btn-wearable-pair, .btn-ask-help-crowd, .btn-hey-safeher');
  hoverables.forEach(item => {
    item.addEventListener('mouseenter', () => {
      if (cursor) cursor.classList.add('pulsing');
      if (cursorGlow) {
        cursorGlow.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursorGlow.style.borderColor = 'var(--primary-purple)';
      }
    });
    
    item.addEventListener('mouseleave', () => {
      if (cursor) cursor.classList.remove('pulsing');
      if (cursorGlow) {
        cursorGlow.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorGlow.style.borderColor = 'var(--accent-pink)';
      }
    });
  });

  // Hide custom cursor on text fields and selects to let system cursor take over cleanly
  const textInputs = document.querySelectorAll('input, textarea, select');
  textInputs.forEach(item => {
    item.addEventListener('mouseenter', () => {
      if (cursor) cursor.style.opacity = '0';
      if (cursorGlow) cursorGlow.style.opacity = '0';
    });
    item.addEventListener('mouseleave', () => {
      if (cursor) cursor.style.opacity = '1';
      if (cursorGlow) cursorGlow.style.opacity = '1';
    });
  });
}
bindHoverInteractions();

// Particle Generator
function createCursorParticle(x, y) {
  if (isMobileDevice) return;
  const particle = document.createElement('span');
  particle.className = 'cursor-particle';
  particle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.color = Math.random() > 0.5 ? 'var(--accent-pink)' : 'var(--primary-purple)';
  
  document.body.appendChild(particle);
  setTimeout(() => {
    particle.remove();
  }, 800);
}

// Click ripple burst
if (!isMobileDevice) {
  document.addEventListener('click', (e) => {
    for (let i = 0; i < 6; i++) {
      createBurstParticle(e.clientX, e.clientY);
    }
  });
}

function createBurstParticle(x, y) {
  if (isMobileDevice) return;
  const particle = document.createElement('span');
  particle.className = 'cursor-particle';
  particle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.color = 'var(--teal-safety)';
  
  const angle = Math.random() * Math.PI * 2;
  const speed = 2 + Math.random() * 4;
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed;
  
  document.body.appendChild(particle);
  
  let posX = x;
  let posY = y;
  let opacity = 1;
  
  const anim = setInterval(() => {
    posX += vx;
    posY += vy;
    opacity -= 0.05;
    
    particle.style.left = `${posX}px`;
    particle.style.top = `${posY}px`;
    particle.style.opacity = opacity;
    
    if (opacity <= 0) {
      clearInterval(anim);
      particle.remove();
    }
  }, 16);
}

// Page View Router
const mainHeader = document.getElementById('main-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    mainHeader.classList.add('scrolled');
  } else {
    mainHeader.classList.remove('scrolled');
  }
});

function switchView(viewId, panelId = 'sos') {
  document.querySelectorAll('.view-section').forEach(view => {
    view.classList.remove('active');
  });
  
  const activeView = document.getElementById(`${viewId}-view`);
  activeView.classList.add('active');
  
  if (viewId === 'dashboard') {
    mainHeader.style.display = 'none';
    switchDashboardTab(panelId);
  } else {
    mainHeader.style.display = 'flex';
  }
  bindHoverInteractions(); 
}

function switchDashboardTab(tabId) {
  if (tabId === 'comm') {
    alert("🛡️ Safety Circle: This community feature is coming soon in the next release of SafeHer!");
    return;
  }

  document.querySelectorAll('.db-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.classList.remove('active');
  });
  
  document.getElementById(`db-panel-${tabId}`).classList.add('active');
  
  const activeTabLink = document.getElementById(`sidebar-tab-${tabId}`);
  if (tabId !== 'sos') {
    activeTabLink.classList.add('active');
  }
}

// Landing Page Score Simulator
const timeSlider = document.getElementById('slider-time');
const locSlider = document.getElementById('slider-loc');
const scoreNum = document.getElementById('landing-score-num');
const scoreTag = document.getElementById('landing-score-tag');

const timeLabels = ["Daylight (12:00 PM)", "Twilight (7:30 PM)", "Midnight (2:30 AM)"];
const locLabels = ["Commercial Hub / Safe Area", "Suburbs Pedestrian Path", "Industrial / Low Coverage Zone"];

function updateLandingPrediction() {
  const timeVal = parseInt(timeSlider.value);
  const locVal = parseInt(locSlider.value);
  
  document.getElementById('lbl-val-time').textContent = timeLabels[timeVal - 1];
  document.getElementById('lbl-val-loc').textContent = locLabels[locVal - 1];
  
  let baseScore = 100;
  if (timeVal === 2) baseScore -= 15;
  if (timeVal === 3) baseScore -= 30;
  
  if (locVal === 2) baseScore -= 12;
  if (locVal === 3) baseScore -= 28;
  
  scoreNum.textContent = baseScore;
  
  scoreTag.className = 'score-status-tag';
  if (baseScore >= 90) {
    scoreTag.textContent = 'Safe';
    scoreNum.style.color = 'var(--teal-safety)';
  } else if (baseScore >= 70) {
    scoreTag.textContent = 'Moderate';
    scoreTag.classList.add('moderate');
    scoreNum.style.color = 'var(--warning-yellow)';
  } else {
    scoreTag.textContent = 'Alert';
    scoreTag.classList.add('alert');
    scoreNum.style.color = 'var(--primary-purple)';
  }
}

if (timeSlider && locSlider) {
  timeSlider.addEventListener('input', updateLandingPrediction);
  locSlider.addEventListener('input', updateLandingPrediction);
}

// Testimonials Carousel
let activeTestimonial = 0;
let totalTestimonials = 4;
const sliderTrack = document.getElementById('testimonial-slider-track');
let dots = document.querySelectorAll('.carousel-dot');

function moveTestimonial(direction) {
  activeTestimonial = (activeTestimonial + direction + totalTestimonials) % totalTestimonials;
  updateTestimonialPosition();
}

function setTestimonial(index) {
  activeTestimonial = index;
  updateTestimonialPosition();
}

function updateTestimonialPosition() {
  if (sliderTrack) {
    sliderTrack.style.transform = `translateX(-${activeTestimonial * 100}%)`;
    dots.forEach((dot, idx) => {
      if (idx === activeTestimonial) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }
}

setInterval(() => {
  moveTestimonial(1);
}, 8000);


// -------------------------------------------------------------
// EMERGENCY SOS PANIC CENTER
// -------------------------------------------------------------
let sirenAudioContext = null;
let sirenOscillator = null;
let sirenOscillator2 = null;
let sirenGain = null;
let isSirenPlaying = false;
let checkinInterval = null;
let sirenModulator = null;

// Indian landmark GPS listings
const landmarks = [
  "Gateway of India (120m away)",
  "Colaba Metro Station (25m away)",
  "Chhatrapati Shivaji Terminal (450m away)",
  "Linking Road Market (50m away)",
  "Marine Drive Promenade (300m away)",
  "Dadar Central Plaza (80m away)"
];
let activeLandmarkIdx = 0;

function startSirenSound() {
  if (isSirenPlaying) return;
  
  sirenAudioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  sirenOscillator = sirenAudioContext.createOscillator();
  sirenOscillator.type = 'sawtooth';
  sirenOscillator.frequency.value = 800; 
  
  sirenOscillator2 = sirenAudioContext.createOscillator();
  sirenOscillator2.type = 'sine';
  sirenOscillator2.frequency.value = 600; 

  sirenGain = sirenAudioContext.createGain();
  sirenGain.gain.setValueAtTime(0.3, sirenAudioContext.currentTime);

  sirenOscillator.connect(sirenGain);
  sirenOscillator2.connect(sirenGain);
  sirenGain.connect(sirenAudioContext.destination);

  sirenOscillator.start();
  sirenOscillator2.start();
  isSirenPlaying = true;

  let count = 0;
  sirenModulator = setInterval(() => {
    if (!isSirenPlaying) return;
    const freq = 650 + Math.sin(count) * 350;
    sirenOscillator.frequency.setValueAtTime(freq, sirenAudioContext.currentTime);
    sirenOscillator2.frequency.setValueAtTime(freq - 150, sirenAudioContext.currentTime);
    count += 0.25;
  }, 60);
}

function stopSirenSound() {
  if (!isSirenPlaying) return;
  sirenOscillator.stop();
  sirenOscillator2.stop();
  sirenAudioContext.close();
  isSirenPlaying = false;
  clearInterval(sirenModulator);
}

// SOS Button Triggers
const panicSOSBtn = document.getElementById('panic-sos-button');
const strobeOverlay = document.getElementById('sos-strobe');
const sosModal = document.getElementById('sos-trigger-modal');
let panicTimer = null;

if (panicSOSBtn) {
  panicSOSBtn.addEventListener('mousedown', () => {
    panicTimer = setTimeout(triggerSOSCoreSystem, 800); 
  });
  panicSOSBtn.addEventListener('mouseup', () => {
    clearTimeout(panicTimer);
  });
  panicSOSBtn.addEventListener('mouseleave', () => {
    clearTimeout(panicTimer);
  });
  panicSOSBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    panicTimer = setTimeout(triggerSOSCoreSystem, 800);
  });
  panicSOSBtn.addEventListener('touchend', () => {
    clearTimeout(panicTimer);
  });
}

async function getAddressFromCoords(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'SafeHer-WomenSafety-App'
      }
    });
    if (res.ok) {
      const data = await res.json();
      const addr = data.address;
      if (addr) {
        const road = addr.road || addr.pedestrian || addr.suburb || '';
        const city = addr.city || addr.town || addr.village || addr.county || '';
        const state = addr.state || '';
        let shortAddr = [road, city, state].filter(Boolean).join(', ');
        return shortAddr || data.display_name;
      }
      return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  } catch (e) {
    console.error("Reverse geocoding failed:", e);
  }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function triggerSOSCoreSystem() {
  const sirenChecked = document.getElementById('check-siren-trigger').checked;
  if (sirenChecked) {
    startSirenSound();
  }

  const strobeChecked = document.getElementById('check-strobe-trigger').checked;
  if (strobeChecked) {
    strobeOverlay.style.display = 'block';
  }

  // Get real-life GPS coordinates using browser Geolocation API
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        userLat = position.coords.latitude;
        userLng = position.coords.longitude;
        
        // Get reverse geocoded address
        const address = await getAddressFromCoords(userLat, userLng);
        
        document.getElementById('modal-val-gps').textContent = address;
        document.getElementById('sos-coord-val').textContent = address;
        
        sosModal.style.display = 'flex';
        startSOSCountdown();
      },
      (error) => {
        console.warn("Geolocation failed, using landmark backup:", error);
        const currentLandmark = landmarks[activeLandmarkIdx];
        
        document.getElementById('modal-val-gps').textContent = currentLandmark;
        document.getElementById('sos-coord-val').textContent = currentLandmark;
        
        sosModal.style.display = 'flex';
        startSOSCountdown();
      }
    );
  } else {
    const currentLandmark = landmarks[activeLandmarkIdx];
    
    document.getElementById('modal-val-gps').textContent = currentLandmark;
    document.getElementById('sos-coord-val').textContent = currentLandmark;
    
    sosModal.style.display = 'flex';
    startSOSCountdown();
  }
}

function startSOSCountdown() {
  if (sosAutoSendTimer) {
    clearInterval(sosAutoSendTimer);
  }
  
  sosCountdownVal = 5;
  const btnText = document.getElementById('sos-whatsapp-btn-text');
  if (btnText) {
    btnText.textContent = `Send Location on WhatsApp (Auto-sending in ${sosCountdownVal}s)`;
  }

  sosAutoSendTimer = setInterval(() => {
    sosCountdownVal--;
    if (btnText) {
      btnText.textContent = `Send Location on WhatsApp (Auto-sending in ${sosCountdownVal}s)`;
    }
    
    if (sosCountdownVal <= 0) {
      clearInterval(sosAutoSendTimer);
      sosAutoSendTimer = null;
      if (btnText) {
        btnText.textContent = "Send Location on WhatsApp";
      }
      dispatchWhatsAppLocation();
    }
  }, 1000);
}

function handleWhatsAppBtnClick() {
  stopSOSCountdown();
  dispatchWhatsAppLocation();
}

function stopSOSCountdown() {
  if (sosAutoSendTimer) {
    clearInterval(sosAutoSendTimer);
    sosAutoSendTimer = null;
  }
  const btnText = document.getElementById('sos-whatsapp-btn-text');
  if (btnText) {
    btnText.textContent = "Send Location on WhatsApp";
  }
}

function dispatchWhatsAppLocation() {
  const currentGps = document.getElementById('modal-val-gps').textContent;
  let mapsUrl = "";
  if (userLat !== null && userLng !== null) {
    mapsUrl = `https://www.google.com/maps?q=${userLat},${userLng}`;
  }
  const message = `URGENT: SafeHer SOS Alert! I feel unsafe. My current location is: ${currentGps}${mapsUrl ? ' - ' + mapsUrl : ''}`;
  
  // Filter for family and friend contacts (exclude Support helplines)
  const familyFriendContacts = registeredContacts.filter(c => c.relation !== 'Support Center');
  
  if (familyFriendContacts.length > 0) {
    // Open subsequent contacts in new tabs
    for (let i = 1; i < familyFriendContacts.length; i++) {
      const contact = familyFriendContacts[i];
      const phone = contact.phone.replace(/[^0-9+]/g, '');
      const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
      setTimeout(() => {
        window.open(url, '_blank');
      }, i * 600);
    }
    
    // Redirect current window for the first contact (bypasses browser popup blocker)
    const firstContact = familyFriendContacts[0];
    const firstPhone = firstContact.phone.replace(/[^0-9+]/g, '');
    const firstUrl = `https://api.whatsapp.com/send?phone=${firstPhone}&text=${encodeURIComponent(message)}`;
    window.location.href = firstUrl;
  } else {
    // Fallback: Open general WhatsApp share in current window
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.location.href = url;
  }
}

function sendWhatsAppAlert(phone, message) {
  let whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  if (phone) {
    whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
  }
  window.open(whatsappUrl, '_blank');
}

function dismissSOSAlert(isCallRescue = false) {
  stopSOSCountdown();
  stopSirenSound();
  strobeOverlay.style.display = 'none';
  sosModal.style.display = 'none';
  
  if (isCallRescue) {
    alert("Synthesizing urgent emergency calling to local Mumbai Police Rescue Center... Directing lines.");
  }
}

async function refreshGPSLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        userLat = position.coords.latitude;
        userLng = position.coords.longitude;
        const address = await getAddressFromCoords(userLat, userLng);
        document.getElementById('sos-coord-val').textContent = address;
        createBurstParticle(100, 100);
      },
      (error) => {
        console.warn("Geolocation failed on refresh:", error);
        alert("Could not retrieve GPS coordinates. Please check location permissions.");
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}


// -------------------------------------------------------------
// "HEY SAFEHER" ACTIVE VOICE ASSISTANT ENGINE
// -------------------------------------------------------------
let speechAssistantActive = false;

function activateVoiceAssistantHey() {
  const btn = document.getElementById('btn-voice-assistant-hey');
  speechAssistantActive = !speechAssistantActive;
  
  if (speechAssistantActive) {
    btn.innerHTML = `<i class="fa-solid fa-microphone-lines animate-pulse"></i> Siri Listening... say 'Hey SafeHer'`;
    btn.style.background = "linear-gradient(135deg, var(--teal-safety), var(--primary-purple))";
    
    // Enable system microphone stream
    if (SpeechRecognition) {
      voiceAssistantRecognition = new SpeechRecognition();
      voiceAssistantRecognition.continuous = true;
      voiceAssistantRecognition.lang = 'en-IN';
      
      voiceAssistantRecognition.onresult = (e) => {
        const text = e.results[e.results.length - 1][0].transcript.trim().toLowerCase();
        console.log("Recognized phrase:", text);
        
        if (text.includes('hey safeher') || text.includes('hey safer her') || text.includes('hey safe her')) {
          voiceAssistantRecognition.stop();
          triggerVoiceSOSRedirection();
        }
      };
      
      voiceAssistantRecognition.start();
    } else {
      // Mock vocal trigger after 4 seconds
      setTimeout(() => {
        if (speechAssistantActive) {
          triggerVoiceSOSRedirection();
        }
      }, 4000);
    }
  } else {
    btn.innerHTML = `<i class="fa-solid fa-microphone"></i> Just say "Hey SafeHer"`;
    btn.style.background = "linear-gradient(135deg, var(--accent-pink), var(--primary-purple))";
  }
}

function triggerVoiceSOSRedirection() {
  speechAssistantActive = false;
  const btn = document.getElementById('btn-voice-assistant-hey');
  if (btn) {
    btn.innerHTML = `<i class="fa-solid fa-microphone"></i> Just say "Hey SafeHer"`;
    btn.style.background = "linear-gradient(135deg, var(--accent-pink), var(--primary-purple))";
  }
  
  alert("✨ Voice Trigger 'Hey SafeHer' Recognized! Redirecting to SOS panic center.");
  switchView('dashboard', 'sos');
  triggerSOSCoreSystem();
}


// -------------------------------------------------------------
// TALK WITH SIRI
// -------------------------------------------------------------
const chatSendBtn = document.getElementById('chat-send-btn');
const chatInput = document.getElementById('chat-input-field');
const chatMessageBox = document.getElementById('chat-messages-box');
const chatMicBtn = document.getElementById('chat-voice-listen-btn');

const distressRegex = /(scared|stalk|unsafe|follow|help|danger|dark|afraid|harass|threat|emergency|run|terror|threatened|hurt|bhai)/i;

if (chatSendBtn) {
  chatSendBtn.addEventListener('click', processUserChatMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'ENTER' || e.keyCode === 13) {
      processUserChatMessage();
    }
  });
}

function processUserChatMessage() {
  const messageText = chatInput.value.trim();
  if (!messageText) return;
  
  appendChatBubble(messageText, 'user');
  chatInput.value = '';
  
  const isDistressed = distressRegex.test(messageText);
  
  setTimeout(() => {
    chatMessageBox.scrollTop = chatMessageBox.scrollHeight;
  }, 100);

  setTimeout(() => {
    generateSiriResponse(messageText, isDistressed);
  }, 1100);
}

function appendChatBubble(text, sender, tagLabel = null) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  
  let formattedText = text;
  if (tagLabel) {
    formattedText += `<br><span class="emotion-badge ${sender === 'ai' ? 'ai-detected' : ''}"><i class="fa-solid fa-face-sad-tear"></i> ${tagLabel}</span>`;
  }
  
  bubble.innerHTML = formattedText;
  chatMessageBox.appendChild(bubble);
  chatMessageBox.scrollTop = chatMessageBox.scrollHeight;
}

async function generateSiriResponse(userInput, isDistressed) {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userInput })
    });
    if (res.ok) {
      const data = await res.json();
      
      if (data.is_distressed) {
        let mapsPoliceUrl = "https://www.google.com/maps/search/?api=1&query=police+station";
        if (userLat !== null && userLng !== null) {
          mapsPoliceUrl = `https://www.google.com/maps/search/?api=1&query=police+station&center=${userLat},${userLng}`;
        }
        
        data.response = `🚨 <strong>No Problem - Be Calm</strong><br>` +
          `1. Dial the national emergency helpline: <strong>112</strong> or Women helpline: <strong>1091</strong> immediately.<br>` +
          `2. Click the emergency <button class="btn-danger" style="padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; font-weight:800; cursor:pointer;" onclick="switchDashboardTab('sos')">SOS panic button</button> now to alert your contacts.<br>` +
          `3. Visit nearest police station <a href="${mapsPoliceUrl}" target="_blank" class="btn-primary" style="display:inline-flex; align-items:center; gap:0.3rem; padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; text-decoration:none; margin-left:0.5rem; font-weight:800; cursor:pointer; color:white;">Click Here</a>`;
      }
      
      appendChatBubble(data.response, 'ai', data.emotion_detected);
    } else {
      throw new Error("API call failed");
    }
  } catch (err) {
    console.error("Failed to generate Siri response:", err);
    if (isDistressed) {
      let mapsPoliceUrl = "https://www.google.com/maps/search/?api=1&query=police+station";
      if (userLat !== null && userLng !== null) {
        mapsPoliceUrl = `https://www.google.com/maps/search/?api=1&query=police+station&center=${userLat},${userLng}`;
      }

      appendChatBubble(
        `🚨 <strong>No Problem - Be Calm</strong><br>` +
        `1. Dial the national emergency helpline: <strong>112</strong> or Women helpline: <strong>1091</strong> immediately.<br>` +
        `2. Click the emergency <button class="btn-danger" style="padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; font-weight:800; cursor:pointer;" onclick="switchDashboardTab('sos')">SOS panic button</button> now to alert your contacts.<br>` +
        `3. Visit nearest police station <a href="${mapsPoliceUrl}" target="_blank" class="btn-primary" style="display:inline-flex; align-items:center; gap:0.3rem; padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; text-decoration:none; margin-left:0.5rem; font-weight:800; cursor:pointer; color:white;">Click Here</a>`,
        'ai',
        'Distress Sentiments Detected / Threat Level High'
      );
    } else {
      appendChatBubble("I am scanning your local coordinates. (Backend connection offline/error)", "ai");
    }
  }
}

if (chatMicBtn) {
  chatMicBtn.addEventListener('click', () => {
    if (!recognition) {
      isVoiceListening = !isVoiceListening;
      if (isVoiceListening) {
        chatMicBtn.classList.add('listening');
        chatInput.placeholder = "Speak 'Help me' now (Siri Simulator)...";
        setTimeout(() => {
          chatInput.value = "Help me, someone is following me!";
          chatMicBtn.classList.remove('listening');
          processUserChatMessage();
        }, 3000);
      }
      return;
    }
    
    if (isVoiceListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });
}

const voiceToggleCheck = document.getElementById('check-voice-trigger');
if (voiceToggleCheck) {
  voiceToggleCheck.addEventListener('change', () => {
    if (voiceToggleCheck.checked) {
      if (recognition) {
        recognition.start();
      } else {
        alert("AI Speech Activation Mode Enabled! Vocalizing 'Help me' triggers instant alarms.");
      }
    } else {
      if (recognition) recognition.stop();
    }
  });
}


// -------------------------------------------------------------
// SMART NAVIGATION & INTERACTIVE MAP OVERLAYS
// -------------------------------------------------------------
let isHeatmapActive = false;
let isLightingActive = false;
let activeSelectedRoute = 'safest';

const heatmapC1 = document.getElementById('map-heatmap-c1');
const heatmapC2 = document.getElementById('map-heatmap-c2');
const userGpsNode = document.getElementById('map-gps-user-node');

const routeSafestPath = document.getElementById('route-path-safest');
const routeRecommendedPath = document.getElementById('route-path-recommended');
const routeFastestPath = document.getElementById('route-path-fastest');

const scoreValText = document.getElementById('hud-val-score');
const crowdValText = document.getElementById('hud-val-crowd');
const alertValText = document.getElementById('hud-val-alerts');

function toggleMapHeatmap() {
  isHeatmapActive = !isHeatmapActive;
  const btn = document.getElementById('btn-toggle-heatmap');
  
  if (isHeatmapActive) {
    btn.classList.add('active');
    heatmapC1.style.display = 'block';
    heatmapC2.style.display = 'block';
    alertValText.textContent = "2 Active Incidents";
    alertValText.style.color = "var(--danger-red)";
  } else {
    btn.classList.remove('active');
    heatmapC1.style.display = 'none';
    heatmapC2.style.display = 'none';
    alertValText.textContent = "0 Active";
    alertValText.style.color = "var(--teal-safety)";
  }
  recalculateMapScores();
}

function toggleMapLighting() {
  isLightingActive = !isLightingActive;
  const btn = document.getElementById('btn-toggle-lighting');
  
  if (isLightingActive) {
    btn.classList.add('active');
    routeSafestPath.style.strokeWidth = "12px";
    routeRecommendedPath.style.strokeWidth = "12px";
  } else {
    btn.classList.remove('active');
    routeSafestPath.style.strokeWidth = "6px";
    routeRecommendedPath.style.strokeWidth = "6px";
  }
}

function selectActiveRoute(routeType) {
  activeSelectedRoute = routeType;
  
  document.querySelectorAll('.route-option-card').forEach(card => {
    card.classList.remove('active');
  });
  
  if (routeSafestPath) {
    routeSafestPath.style.display = 'none';
    routeRecommendedPath.style.display = 'none';
    routeFastestPath.style.display = 'none';
    
    document.getElementById(`route-card-${routeType}`).classList.add('active');
    const activePath = document.getElementById(`route-path-${routeType}`);
    activePath.style.display = 'block';
  }
  recalculateMapScores();
}

function recalculateMapScores() {
  let score = 98;
  let crowd = "High";
  
  if (activeSelectedRoute === 'recommended') {
    score = 88;
    crowd = "Moderate";
  } else if (activeSelectedRoute === 'fastest') {
    score = 62;
    crowd = "Low";
  }
  
  if (isHeatmapActive && activeSelectedRoute === 'fastest') {
    score -= 15;
  }
  
  if (scoreValText) {
    scoreValText.textContent = score;
    crowdValText.textContent = crowd;
    document.getElementById('sidebar-hud-score').textContent = score;
    
    if (score >= 90) {
      scoreValText.style.color = 'var(--teal-safety)';
    } else if (score >= 70) {
      scoreValText.style.color = 'var(--warning-yellow)';
    } else {
      scoreValText.style.color = 'var(--primary-purple)';
    }
  }
}

selectActiveRoute('safest');


// -------------------------------------------------------------
// REPORT INCIDENT MANAGEMENT
// -------------------------------------------------------------
const incidentForm = document.getElementById('incident-report-form');
const recentReportsList = document.querySelector('.recent-reports-panel');
const mapIncidentPin = document.getElementById('map-pin-incident');

function handleMockFileChange(event) {
  const lbl = document.getElementById('mock-upload-lbl');
  if (event.target.files.length > 0) {
    lbl.textContent = `Attached: ${event.target.files[0].name} (Evidence Saved)`;
    lbl.style.color = 'var(--teal-safety)';
  }
}

const uploadBox = document.getElementById('drag-drop-upload-box');
if (uploadBox) {
  uploadBox.addEventListener('click', () => {
    document.getElementById('incident-file-mock').click();
  });
}

async function submitIncidentReport(event) {
  event.preventDefault();
  
  const category = document.getElementById('incident-category').value;
  const location = document.getElementById('incident-location').value;
  const details = document.getElementById('incident-details').value;
  const isAnon = document.getElementById('check-anon-submit').checked;
  const fileInput = document.getElementById('incident-file-mock');
  
  const formData = new FormData();
  formData.append('category', category);
  formData.append('location', location);
  formData.append('details', details);
  formData.append('is_anonymous', isAnon);
  if (fileInput.files.length > 0) {
    formData.append('evidence_file', fileInput.files[0]);
  }
  
  try {
    const res = await fetch('/api/incidents', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      alert("Anonymous Indian safety incident logged successfully! Security scores recalculated.");
      incidentForm.reset();
      document.getElementById('mock-upload-lbl').textContent = "Drag files here or click to browse";
      document.getElementById('mock-upload-lbl').style.color = "var(--text-secondary)";
      await loadIncidents();
    } else {
      const errData = await res.json();
      alert("Failed to log incident: " + (errData.detail || "Unknown error"));
    }
  } catch (err) {
    console.error("Error submitting incident report:", err);
    alert("Network error: Could not log incident to backend.");
  }
}


// -------------------------------------------------------------
// SAFE CHECK-IN SYSTEM
// -------------------------------------------------------------
let checkinSeconds = 0;
const countdownCircle = document.getElementById('countdown-circle');
const countdownText = document.getElementById('countdown-timer-text');
const countdownTitle = document.getElementById('countdown-status-title');
const countdownDesc = document.getElementById('countdown-desc');
const cancelCheckinBtn = document.getElementById('btn-cancel-checkin');

async function startCheckinTimer(event) {
  event.preventDefault();
  
  const dest = document.getElementById('checkin-destination').value;
  const minutes = parseInt(document.getElementById('checkin-duration').value);
  const passcode = document.getElementById('checkin-passcode').value;
  const contactSelect = document.getElementById('checkin-contact-select').value;
  
  try {
    const res = await fetch('/api/check-in/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: dest,
        duration_minutes: minutes,
        passcode: passcode,
        contact_name: contactSelect
      })
    });
    if (res.ok) {
      checkinSeconds = minutes * 60;
      
      countdownCircle.classList.add('active');
      cancelCheckinBtn.style.display = 'inline-flex';
      countdownTitle.textContent = "Safe Check-In Active";
      countdownTitle.style.color = "var(--accent-pink)";
      countdownDesc.textContent = `Monitoring travel path to: ${dest}. If PIN validation fails, alert chains activate.`;
      
      updateTimerUI();
      
      clearInterval(checkinInterval);
      checkinInterval = setInterval(() => {
        checkinSeconds--;
        updateTimerUI();
        
        if (checkinSeconds <= 0) {
          clearInterval(checkinInterval);
          triggerSOSCoreSystem();
          cancelCheckinTimer(true);
        }
      }, 1000);
    } else {
      const errData = await res.json();
      alert("Failed to start check-in: " + (errData.detail || "Unknown error"));
    }
  } catch (err) {
    console.error("Failed to start check-in:", err);
  }
}

function updateTimerUI() {
  if (countdownText) {
    const m = Math.floor(checkinSeconds / 60).toString().padStart(2, '0');
    const s = (checkinSeconds % 60).toString().padStart(2, '0');
    countdownText.textContent = `${m}:${s}`;
  }
}

async function cancelCheckinTimer(isTimeout = false) {
  if (!isTimeout) {
    const pin = prompt("Enter 4-Digit Security PIN to cancel travel check-in:");
    try {
      const res = await fetch('/api/check-in/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pin })
      });
      if (!res.ok) {
        alert("INCORRECT PIN! Security alarm continues.");
        return;
      }
    } catch (err) {
      console.error("Failed to cancel check-in:", err);
      alert("Server error when validating PIN. Check-in remains active.");
      return;
    }
  }
  
  clearInterval(checkinInterval);
  countdownCircle.classList.remove('active');
  cancelCheckinBtn.style.display = 'none';
  countdownText.textContent = "00:00";
  countdownTitle.textContent = "No Check-In Active";
  countdownTitle.style.color = "var(--text-primary)";
  countdownDesc.textContent = "Enter details and activate the tracker above. We will monitor your travel in the background.";
  document.getElementById('checkin-planner-form').reset();
}


// -------------------------------------------------------------
// EMERGENCY CONTACTS
// -------------------------------------------------------------
const contactsGrid = document.getElementById('contacts-grid-box');
const addContactModal = document.getElementById('add-contact-modal');

function openAddContactModal() {
  addContactModal.style.display = 'flex';
}

function closeAddContactModal() {
  addContactModal.style.display = 'none';
}

async function saveNewContact(event) {
  event.preventDefault();
  
  const name = document.getElementById('new-contact-name').value;
  const phone = document.getElementById('new-contact-phone').value;
  const relation = document.getElementById('new-contact-relation').value;
  
  try {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, relation })
    });
    if (res.ok) {
      alert(`${name} registered in emergency contact list!`);
      closeAddContactModal();
      document.getElementById('add-contact-modal').querySelector('form').reset();
      await loadContacts();
    } else {
      const errData = await res.json();
      alert("Failed to save contact: " + (errData.detail || "Unknown error"));
    }
  } catch (err) {
    console.error("Failed to save contact:", err);
  }
}

function callContactMock(contactName) {
  alert(`📞 [Simulating Ringing] SafeHer calling secure contact: ${contactName}...`);
}


// -------------------------------------------------------------
// INDIAN GOVT SCHEMES & COUNSELLING POPUP LOGIC
// -------------------------------------------------------------
const schemesModal = document.getElementById('schemes-detail-modal');
const counsellingModal = document.getElementById('counselling-booking-modal');

function openSchemesModal() {
  schemesModal.style.display = 'flex';
}

function closeSchemesModal() {
  schemesModal.style.display = 'none';
}

function openCounsellingModal() {
  alert("🌿 Counselling Bookings: This feature is coming soon in the next release of SafeHer!");
}

function closeCounsellingModal() {
  counsellingModal.style.display = 'none';
}

async function submitCounsellingBooking(event) {
  event.preventDefault();
  
  const name = document.getElementById('counsel-name').value;
  const concern = document.getElementById('counsel-concern').value;
  const date = document.getElementById('counsel-date').value;
  
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, concern, preferred_date: date })
    });
    if (res.ok) {
      alert(`🌟 Counselling Session Booked successfully!\nName: ${name}\nConcern: ${concern}\nPreferred Date: ${date}\nOur verified therapists will reach you via email.`);
      closeCounsellingModal();
      counsellingModal.querySelector('form').reset();
    } else {
      const errData = await res.json();
      alert("Booking failed: " + (errData.detail || "Unknown error"));
    }
  } catch (err) {
    console.error("Failed to book session:", err);
  }
}


// -------------------------------------------------------------
// EXPLICIT REQUESTED COMPONENT SIMULATORS
// -------------------------------------------------------------

// 1. "Tap to Leave a Message" Voice Assistant Recorder Simulator
const voiceRecModal = document.getElementById('voice-recorder-modal');
const voiceTranscriptText = document.getElementById('voice-mock-transcript');
let voiceRecInterval = null;
let voiceTranscripts = [
  "Namaste... Priya here...",
  "I am currently leaving Link Road crossroads...",
  "Walking past the Dadar central market, linking Juhu...",
  "I feel a group of males are trailing... sending audio...",
  "Coordinates recorded! Voice dispatch active."
];
let activeVoiceIdx = 0;

function startVoiceRecorderSim() {
  voiceRecModal.style.display = 'flex';
  voiceTranscriptText.textContent = "Listening to your voice... Speak in English now.";
  activeVoiceIdx = 0;
  
  if (SpeechRecognition) {
    if (voiceRecorderRecognition) {
      try {
        voiceRecorderRecognition.onend = null;
        voiceRecorderRecognition.stop();
      } catch(e) {}
    }
    
    voiceRecorderRecognition = new SpeechRecognition();
    voiceRecorderRecognition.continuous = false; // Auto-stop when the user stops speaking
    voiceRecorderRecognition.interimResults = true;
    voiceRecorderRecognition.lang = 'en-US'; // English listening mode
    
    let finalTranscript = '';
    
    voiceRecorderRecognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      const currentText = finalTranscript + interimTranscript;
      voiceTranscriptText.textContent = currentText || "Listening... speak now.";
    };
    
    voiceRecorderRecognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        voiceTranscriptText.textContent = "Microphone access denied. Please check site permissions.";
      } else {
        voiceTranscriptText.textContent = "Recognition error: " + event.error;
      }
    };
    
    voiceRecorderRecognition.onend = () => {
      console.log("Speech recognition stopped automatically.");
      // Small timeout to allow final states to propagate, then automatically stop modal and send message
      setTimeout(stopVoiceRecorderSim, 500);
    };
    
    voiceRecorderRecognition.start();
  } else {
    // Fallback: Browser does not support speech recognition, run simulation
    voiceTranscriptText.textContent = "Speech recognition not supported in this browser. (Simulated message)";
    clearInterval(voiceRecInterval);
    voiceRecInterval = setInterval(() => {
      if (activeVoiceIdx < voiceTranscripts.length) {
        voiceTranscriptText.textContent = voiceTranscripts[activeVoiceIdx];
        activeVoiceIdx++;
      } else {
        clearInterval(voiceRecInterval);
        stopVoiceRecorderSim();
      }
    }, 1800);
  }
}

async function stopVoiceRecorderSim() {
  if (voiceRecorderRecognition) {
    try {
      voiceRecorderRecognition.onend = null;
      voiceRecorderRecognition.stop();
    } catch(e) {}
  }
  
  clearInterval(voiceRecInterval);
  voiceRecModal.style.display = 'none';
  
  let mapsUrl = "";
  let address = "Dadar Central Market, Mumbai";
  if (userLat !== null && userLng !== null) {
    mapsUrl = `https://www.google.com/maps?q=${userLat},${userLng}`;
    address = await getAddressFromCoords(userLat, userLng);
  }
  
  let transcriptText = voiceTranscriptText.textContent.trim();
  if (transcriptText.startsWith("Listening") || transcriptText.startsWith("Microphone") || transcriptText.startsWith("Speech recognition")) {
    transcriptText = "Emergency voice note dispatch.";
  }
  
  const message = `URGENT Voice Dispatch: "${transcriptText}". My location: ${address}${mapsUrl ? ' - ' + mapsUrl : ''}`;
  
  const familyFriendContacts = registeredContacts.filter(c => c.relation !== 'Support Center');
  
  if (familyFriendContacts.length > 0) {
    // Open subsequent contacts in new tabs immediately
    for (let i = 1; i < familyFriendContacts.length; i++) {
      const contact = familyFriendContacts[i];
      const phone = contact.phone.replace(/[^0-9+]/g, '');
      const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    }
    
    // Redirect current window to the first contact
    const firstContact = familyFriendContacts[0];
    const firstPhone = firstContact.phone.replace(/[^0-9+]/g, '');
    const firstUrl = `https://api.whatsapp.com/send?phone=${firstPhone}&text=${encodeURIComponent(message)}`;
    window.location.href = firstUrl;
  } else {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.location.href = url;
  }
}

// 2. "Smart Wearable Integration" Pairing simulator
function pairWearableDevice(deviceName) {
  alert(`🔌 Smart Wearable Integration: Connecting to ${deviceName} is coming soon!`);
}

// 3. "Crowd Shield" ASK FOR HELP simulator
const askHelpBtn = document.getElementById('btn-ask-help-crowd');
let askHelpHoldTimer = null;

if (askHelpBtn) {
  askHelpBtn.addEventListener('mousedown', startAskHelpFlow);
  askHelpBtn.addEventListener('mouseup', cancelAskHelpFlow);
  askHelpBtn.addEventListener('mouseleave', cancelAskHelpFlow);
  askHelpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startAskHelpFlow();
  });
  askHelpBtn.addEventListener('touchend', cancelAskHelpFlow);
}

function startAskHelpFlow() {
  askHelpBtn.style.transform = "scale(0.95)";
  askHelpBtn.innerHTML = `<i class="fa-solid fa-triangle-exclamation animate-pulse"></i> ALERTING VOLUNTEERS...`;
  
  clearTimeout(askHelpHoldTimer);
  askHelpHoldTimer = setTimeout(() => {
    alert("🛡️ Crowd Shield Rapid Response: This community network feature is coming soon in the next release!");
    cancelAskHelpFlow();
  }, 1200); // Trigger after holding 1.2 seconds
}

function cancelAskHelpFlow() {
  askHelpBtn.style.transform = "scale(1)";
  askHelpBtn.innerHTML = `<i class="fa-solid fa-bullhorn"></i> ASK FOR HELP`;
  clearTimeout(askHelpHoldTimer);
}


// -------------------------------------------------------------
// THEME & CORE DEFAULTS
// -------------------------------------------------------------
const themeBtn = document.getElementById('theme-btn');
const themeIcon = themeBtn.querySelector('i');

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    let newTheme = 'light';
    
    if (currentTheme === 'light') {
      newTheme = 'dark';
      themeIcon.className = 'fa-solid fa-sun';
    } else {
      themeIcon.className = 'fa-solid fa-moon';
    }
    
    document.documentElement.setAttribute('data-theme', newTheme);
  });
}

// -------------------------------------------------------------
// WRITE A REVIEW
// -------------------------------------------------------------
const reviewModal = document.getElementById('write-review-modal');
const reviewStars = document.querySelectorAll('#review-star-rating .star-sel');
const reviewRatingVal = document.getElementById('review-rating-val');

function openReviewModal() {
  if (reviewModal) reviewModal.style.display = 'flex';
}

function closeReviewModal() {
  if (reviewModal) reviewModal.style.display = 'none';
}

if (reviewStars) {
  reviewStars.forEach(star => {
    star.addEventListener('click', (e) => {
      const val = parseInt(e.target.getAttribute('data-val'));
      reviewRatingVal.value = val;
      
      reviewStars.forEach(s => {
        const sVal = parseInt(s.getAttribute('data-val'));
        if (sVal <= val) {
          s.classList.add('active');
          s.style.color = 'var(--warning-yellow)';
        } else {
          s.classList.remove('active');
          s.style.color = 'var(--text-muted)';
        }
      });
    });
  });
}

async function submitReview(event) {
  event.preventDefault();
  
  const name = document.getElementById('review-name').value;
  const place = document.getElementById('review-place').value;
  const feedback = document.getElementById('review-feedback').value;
  const rating = parseInt(reviewRatingVal.value);
  
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, place, feedback, rating })
    });
    if (res.ok) {
      alert("Thank you for sharing your experience! Your review has been added.");
      closeReviewModal();
      document.getElementById('review-name').value = '';
      document.getElementById('review-place').value = '';
      document.getElementById('review-feedback').value = '';
      reviewRatingVal.value = 5;
      
      // Reload reviews from backend
      await loadReviews();
      // Go to new slide
      setTestimonial(totalTestimonials - 1);
    } else {
      const errData = await res.json();
      alert("Review submission failed: " + (errData.detail || "Unknown error"));
    }
  } catch (err) {
    console.error("Error submitting review:", err);
  }
}

// -------------------------------------------------------------
// SMART DESTINATIONS PLANNING HUB
// -------------------------------------------------------------
async function updateNavigationUserLocation() {
  const userAddressEl = document.getElementById('nav-user-address');
  if (userAddressEl) {
    userAddressEl.textContent = "Locating your GPS coordinates...";
  }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        userLat = position.coords.latitude;
        userLng = position.coords.longitude;
        const address = await getAddressFromCoords(userLat, userLng);
        if (userAddressEl) {
          userAddressEl.textContent = address;
        }
      },
      (error) => {
        console.warn("Navigation geoloc failed:", error);
        if (userAddressEl) {
          userAddressEl.textContent = "Could not retrieve GPS location automatically. (Permission Denied)";
        }
      }
    );
  } else {
    if (userAddressEl) {
      userAddressEl.textContent = "Geolocation not supported by browser.";
    }
  }
}

function initDestinationsHub() {
  const types = ['home', 'work', 'friend'];
  types.forEach(type => {
    const container = document.getElementById(`dest-content-${type}`);
    if (!container) return;
    
    const address = localStorage.getItem(`safeher_dest_${type}`);
    if (address) {
      container.innerHTML = `
        <p class="dest-address-text">${address}</p>
        <div class="dest-btn-group">
          <button class="btn-primary" style="flex: 1; padding: 0.5rem 0.8rem; font-size: 0.78rem;" onclick="routeToDestination('${type}')">
            <i class="fa-solid fa-directions"></i> Directions
          </button>
          <button class="btn-secondary" style="padding: 0.5rem 0.8rem; font-size: 0.78rem;" onclick="editDestination('${type}')">
            <i class="fa-solid fa-pen"></i> Edit
          </button>
        </div>
      `;
    } else {
      container.innerHTML = `
        <input type="text" class="dest-input" id="dest-input-${type}" placeholder="Enter address here...">
        <button class="btn-primary" style="width: 100%; padding: 0.5rem; font-size: 0.8rem; justify-content: center;" onclick="saveDestination('${type}')">
          <i class="fa-solid fa-floppy-disk"></i> Save Destination
        </button>
      `;
    }
  });
  bindHoverInteractions();
  updateIncidentFormRoutes();
}

function saveDestination(type) {
  const input = document.getElementById(`dest-input-${type}`);
  if (!input) return;
  const address = input.value.trim();
  if (!address) {
    alert("Please enter a valid address.");
    return;
  }
  localStorage.setItem(`safeher_dest_${type}`, address);
  initDestinationsHub();
}

function editDestination(type) {
  const container = document.getElementById(`dest-content-${type}`);
  if (!container) return;
  
  const currentVal = localStorage.getItem(`safeher_dest_${type}`) || "";
  container.innerHTML = `
    <input type="text" class="dest-input" id="dest-input-${type}" placeholder="Enter address here..." value="${currentVal}">
    <button class="btn-primary" style="width: 100%; padding: 0.5rem; font-size: 0.8rem; justify-content: center;" onclick="saveDestination('${type}')">
      <i class="fa-solid fa-floppy-disk"></i> Save Destination
    </button>
  `;
  bindHoverInteractions();
}

function routeToDestination(type) {
  const address = localStorage.getItem(`safeher_dest_${type}`);
  if (!address) return;
  
  let mapsUrl = "";
  if (userLat !== null && userLng !== null) {
    mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${encodeURIComponent(address)}`;
  } else {
    mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  }
  window.open(mapsUrl, '_blank');
}

function updateIncidentFormRoutes() {
  const container = document.getElementById('quick-incident-routes');
  if (!container) return;
  
  container.innerHTML = '';
  
  const home = localStorage.getItem('safeher_dest_home');
  const work = localStorage.getItem('safeher_dest_work');
  const friend = localStorage.getItem('safeher_dest_friend');
  
  const locationInput = document.getElementById('incident-location');
  
  const addBadge = (label, value) => {
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'route-badge';
    badge.textContent = label;
    badge.onclick = () => {
      if (locationInput) {
        locationInput.value = value;
      }
    };
    container.appendChild(badge);
  };
  
  if (home) {
    addBadge("At Home", home);
  }
  if (work) {
    addBadge("At Work", work);
  }
  if (friend) {
    addBadge("At Friend's", friend);
  }
  if (home && work) {
    addBadge("Home ↔ Work", `Between Home (${home}) and Work (${work})`);
  }
  if (home && friend) {
    addBadge("Home ↔ Friend", `Between Home (${home}) and Friend's Place (${friend})`);
  }
  if (work && friend) {
    addBadge("Work ↔ Friend", `Between Work (${work}) and Friend's Place (${friend})`);
  }
  bindHoverInteractions();
}

async function loadReviews() {
  try {
    const res = await fetch('/api/reviews');
    const reviews = await res.json();
    const track = document.getElementById('testimonial-slider-track');
    const dotsContainer = document.getElementById('carousel-dots-container');
    if (!track) return;
    
    track.innerHTML = '';
    if (dotsContainer) dotsContainer.innerHTML = '';
    totalTestimonials = reviews.length;
    
    reviews.forEach((review, idx) => {
      const slide = document.createElement('div');
      slide.className = 'testimonial-slide';
      
      // Format rating stars
      const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      
      // Generate a color based on ID to look neat
      const avatarColors = ['#FF5E9C', '#6C63FF', '#00C2A8', '#FFB703'];
      const color = avatarColors[review.id % avatarColors.length];
      
      slide.innerHTML = `
        <div class="testimonial-card">
          <div class="testimonial-quote-icon">“</div>
          <p class="testimonial-text">
            "${review.feedback}"
          </p>
          <div class="testimonial-user">
            <svg class="testimonial-avatar" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="${color}" fill-opacity="0.2"/>
              <circle cx="50" cy="40" r="18" fill="${color}"/>
              <path d="M15 78C15 63 30 55 50 55C70 55 85 63 85 78V82H15V78Z" fill="${color}"/>
            </svg>
            <div class="testimonial-details">
              <div class="testimonial-name-group">
                <span class="testimonial-name">${review.name}</span>
                <span class="testimonial-expression" style="color: var(--warning-yellow);">${stars}</span>
              </div>
              <span class="testimonial-meta">
                User | Home State: <span class="testimonial-state">${review.place}</span>
              </span>
            </div>
          </div>
        </div>
      `;
      track.appendChild(slide);
      
      if (dotsContainer) {
        const dot = document.createElement('div');
        dot.className = `carousel-dot ${idx === activeTestimonial ? 'active' : ''}`;
        dot.onclick = () => setTestimonial(idx);
        dotsContainer.appendChild(dot);
      }
    });
    
    dots = document.querySelectorAll('.carousel-dot');
    updateTestimonialPosition();
  } catch (err) {
    console.error("Failed to load reviews:", err);
  }
}

async function loadContacts() {
  try {
    const res = await fetch('/api/contacts');
    const contacts = await res.json();
    registeredContacts = contacts; // Save globally for SOS WhatsApp dispatch
    
    const statsContactsCount = document.getElementById('stats-contacts-count');
    if (statsContactsCount) {
      statsContactsCount.textContent = contacts.length;
    }
    
    const contactsGrid = document.getElementById('contacts-grid-box');
    const selector = document.getElementById('checkin-contact-select');
    if (!contactsGrid) return;
    
    contactsGrid.innerHTML = '';
    if (selector) {
      selector.innerHTML = '<option value="Family contacts">Family Contacts Group</option>';
    }
    
    contacts.forEach(contact => {
      const isAuthority = contact.relation === 'Support Center';
      const card = document.createElement('div');
      card.className = `glass-panel contact-card ${isAuthority ? 'authority' : ''}`;
      
      let avatarIcon = 'fa-user-shield';
      if (contact.name.includes('Sister')) avatarIcon = 'fa-house-chimney-user';
      else if (contact.relation.includes('Friend')) avatarIcon = 'fa-heart';
      else if (isAuthority) {
        avatarIcon = contact.name.includes('Police') ? 'fa-shield-halved' : 'fa-building-shield';
      }
      
      card.innerHTML = `
        <div class="contact-left">
          <div class="contact-avatar"><i class="fa-solid ${avatarIcon}"></i></div>
          <div class="contact-meta">
            <h4>${contact.name}</h4>
            <p>${contact.relation} | Alert Channel</p>
            <span style="font-size: 0.8rem; color: ${isAuthority ? 'var(--teal-safety)' : 'var(--accent-pink)'}; font-weight: 800;">${contact.phone}</span>
          </div>
        </div>
        <div style="display: flex; gap: 0.4rem;">
          <button class="contact-call-btn" onclick="callContactMock('${contact.name}')"><i class="fa-solid fa-phone"></i></button>
          ${!isAuthority ? `<button class="contact-call-btn" style="background: rgba(255, 59, 48, 0.1); color: var(--danger-red);" onclick="deleteContact(${contact.id})"><i class="fa-solid fa-trash-can"></i></button>` : ''}
        </div>
      `;
      contactsGrid.appendChild(card);
      
      if (selector && !isAuthority) {
        const opt = document.createElement('option');
        opt.value = contact.name;
        opt.textContent = contact.name;
        selector.appendChild(opt);
      }
    });
    bindHoverInteractions();
  } catch (err) {
    console.error("Failed to load contacts:", err);
  }
}

async function deleteContact(id) {
  if (!confirm("Are you sure you want to remove this emergency contact?")) return;
  try {
    const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      alert("Contact deleted successfully!");
      await loadContacts();
    }
  } catch (err) {
    console.error("Failed to delete contact:", err);
  }
}

async function loadIncidents() {
  try {
    const res = await fetch('/api/incidents');
    const incidents = await res.json();
    const list = document.querySelector('.recent-reports-panel');
    if (!list) return;
    
    // Clear reports list and add header with delete icon
    list.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; width: 100%;">
        <h3 style="font-weight: 800; margin: 0;">Recent Indian Alert Feed</h3>
        <button onclick="clearAllIncidents()" style="background: none; border: none; color: var(--danger-red); cursor: pointer; font-size: 1.15rem; display: flex; align-items: center; justify-content: center; padding: 0.3rem;" title="Clear Alert Feed">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
    
    if (incidents.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'glass-panel';
      emptyMsg.style.padding = '1.5rem';
      emptyMsg.style.textAlign = 'center';
      emptyMsg.style.color = 'var(--text-muted)';
      emptyMsg.textContent = 'No active alerts in the last 15 minutes.';
      list.appendChild(emptyMsg);
      return;
    }
    
    incidents.forEach((inc, idx) => {
      const card = document.createElement('div');
      card.className = 'glass-panel recent-report-card';
      card.style.borderLeftColor = 'var(--accent-pink)';
      card.style.animation = 'fadeIn 0.5s ease-out';
      
      const timeText = formatTimeAgo(new Date(inc.created_at));
      
      let evidenceHtml = '';
      if (inc.evidence_filename) {
        evidenceHtml = `<br><a href="/uploads/${inc.evidence_filename}" target="_blank" style="font-size: 0.75rem; color: var(--teal-safety); text-decoration: underline;"><i class="fa-solid fa-file-image"></i> View Attached Evidence</a>`;
      }
      
      card.innerHTML = `
        <div class="recent-report-header">
          <span class="report-tag" style="background: rgba(255, 94, 156, 0.15); color: var(--accent-pink);">${inc.category}</span>
          <span style="color: var(--text-muted);">${timeText}</span>
        </div>
        <p class="report-desc">"${inc.details}"</p>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
          <span style="font-size: 0.8rem; color: var(--primary-purple); font-weight: 800;">
            <i class="fa-solid fa-location-dot"></i> ${inc.location} ${inc.is_anonymous ? '(Anonymous Entry)' : ''}
          </span>
          ${evidenceHtml}
        </div>
      `;
      list.appendChild(card);
      
      if (idx === 0) {
        const pin = document.getElementById('map-pin-incident');
        if (pin) pin.style.display = 'block';
      }
    });
    bindHoverInteractions();
  } catch (err) {
    console.error("Failed to load incidents:", err);
  }
}

async function clearAllIncidents() {
  if (!confirm("Are you sure you want to clear the alert feed? This will delete all logged incidents.")) return;
  try {
    const res = await fetch('/api/incidents', { method: 'DELETE' });
    if (res.ok) {
      await loadIncidents();
    } else {
      alert("Failed to clear incidents.");
    }
  } catch (err) {
    console.error("Failed to clear incidents:", err);
  }
}

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

// Helper to calculate distance between coordinates in meters (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Fetch the nearest police station utilizing Nominatim search endpoint
async function getNearestPoliceStation(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=police&lat=${lat}&lon=${lng}&limit=1`, {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'SafeHer-WomenSafety-App'
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0) {
        const station = data[0];
        const name = station.display_name.split(',')[0];
        const dist = calculateDistance(lat, lng, parseFloat(station.lat), parseFloat(station.lon));
        return { name, distance: Math.round(dist) };
      }
    }
  } catch (e) {
    console.error("Failed to query nearest police station:", e);
  }
  return { name: "Mumbai Police Station", distance: 150 };
}

// Initializer for the AI Risk Predictor landing card with geocoding address
function initLandingPredictorCoordinates() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        userLat = position.coords.latitude;
        userLng = position.coords.longitude;
        const address = await getAddressFromCoords(userLat, userLng);
        const locLblVal = document.getElementById('lbl-val-loc');
        if (locLblVal) {
          locLabels[0] = address; // Override default "Daylight" with actual address
          locLblVal.textContent = address;
        }
        updateLandingPrediction();
      }
    );
  }
}

// Swipe to Leave a Message logic
const swipeHandle = document.getElementById('swipe-handle');
const swipeContainer = document.getElementById('voice-swipe-slider');

if (swipeHandle && swipeContainer) {
  let isDragging = false;
  let startX = 0;
  let maxSwipe = 264; // default safety backup

  const onDragStart = (e) => {
    isDragging = true;
    startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    swipeHandle.style.transition = 'none';
    maxSwipe = swipeContainer.clientWidth - swipeHandle.clientWidth - 6;
    if (maxSwipe <= 0) maxSwipe = 264;
  };

  const onDragMove = (e) => {
    if (!isDragging) return;
    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    let deltaX = clientX - startX;
    
    if (deltaX < 0) deltaX = 0;
    if (deltaX > maxSwipe) deltaX = maxSwipe;
    
    swipeHandle.style.transform = `translateX(${deltaX}px)`;
  };

  const onDragEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    swipeHandle.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    
    const currentTranslate = parseFloat(swipeHandle.style.transform.replace(/[^0-9.]/g, '')) || 0;
    if (currentTranslate >= maxSwipe * 0.8) {
      swipeHandle.style.transform = `translateX(${maxSwipe}px)`;
      setTimeout(() => {
        swipeHandle.style.transform = 'translateX(0px)';
        startVoiceRecorderSim();
      }, 300);
    } else {
      swipeHandle.style.transform = 'translateX(0px)';
    }
  };

  swipeHandle.addEventListener('mousedown', onDragStart);
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('mouseup', onDragEnd);

  swipeHandle.addEventListener('touchstart', onDragStart);
  window.addEventListener('touchmove', onDragMove);
  window.addEventListener('touchend', onDragEnd);
}

// Initial API Load calls on script finish execution
loadReviews();
loadContacts();
loadIncidents();
updateNavigationUserLocation();
initDestinationsHub();
updateIncidentFormRoutes();
initLandingPredictorCoordinates();

// Poll recent alerts every 20 seconds to display new entries and auto-expire old ones (>15 mins) dynamically
setInterval(loadIncidents, 20000);
 
