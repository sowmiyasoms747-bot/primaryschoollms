/* ==========================================================================
   Learning Universe LMS - Interactive Vanilla JavaScript
   Web Audio Synthesizer, Confetti FX, Modals, Progress Tracking
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initAudio();
  initNav();
  initJourneyPath();
  initSubjects();
  initFoxInteractions();
  initModals();
  initLiveClass();
  initFlowFeatures();
  initChapterJourneyFlow();
  initQuizFlow();
  initAssignmentsFlow();
  initLiveClassesFlow();
  initProgressFlow();
  initAchievementsFlow();
  initAiBuddyFlow();
  initMobileNavigation();
  switchView('home');
});

// ==========================================================================
// 1. WEB AUDIO API SYNTHESIZER
// ==========================================================================
let audioCtx = null;

function initAudio() {
  const startAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };
  window.addEventListener('click', startAudio, { once: true });
}

function playSound(type) {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      return;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'chime') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.3); // D6
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'celebration') {
    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C Major
    freqs.forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now + idx * 0.08);
      g.gain.setValueAtTime(0.18, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);
      o.start(now + idx * 0.08);
      o.stop(now + idx * 0.08 + 0.6);
    });
  } else if (type === 'pop') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (type === 'click') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

// ==========================================================================
// 2. CONFETTI PARTICLE SYSTEM
// ==========================================================================
function triggerConfetti(originX, originY) {
  const colors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#facc15'];
  const count = 40;

  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.pointerEvents = 'none';
    confetti.style.zIndex = '9999';
    confetti.style.left = (originX || window.innerWidth / 2) + 'px';
    confetti.style.top = (originY || window.innerHeight / 2) + 'px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    const angle = Math.random() * Math.PI * 2;
    const velocity = 80 + Math.random() * 200;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity - 90;

    const size = 6 + Math.random() * 8;
    confetti.style.width = size + 'px';
    confetti.style.height = (size * (Math.random() > 0.5 ? 1 : 2)) + 'px';
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';

    document.body.appendChild(confetti);

    let posX = originX || window.innerWidth / 2;
    let posY = originY || window.innerHeight / 2;
    let currentVx = vx;
    let currentVy = vy;
    let opacity = 1;

    const startTime = performance.now();
    function animate(time) {
      const elapsed = (time - startTime) / 1000;
      currentVy += 500 * 0.016;
      posX += currentVx * 0.016;
      posY += currentVy * 0.016;
      opacity = Math.max(0, 1 - elapsed / 2);

      confetti.style.transform = `translate3d(${posX - (originX || window.innerWidth / 2)}px, ${posY - (originY || window.innerHeight / 2)}px, 0) rotate(${elapsed * 400}deg)`;
      confetti.style.opacity = opacity;

      if (opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        confetti.remove();
      }
    }
    requestAnimationFrame(animate);
  }
}


// ==========================================================================
// 3. NAVIGATION & VIEW ROUTING CONTROLLER (12-SCREEN MASTER FLOW)
// ==========================================================================
function switchView(targetViewId) {
  const viewport = document.querySelector('.lms-screen-container') || document.querySelector('.dashboard-viewport');
  const allViews = document.querySelectorAll('.app-view');
  const navItems = document.querySelectorAll('.nav-item');

  let normalizedId = targetViewId;
  if (!normalizedId.startsWith('view-')) {
    normalizedId = 'view-' + normalizedId;
  }

  const targetEl = document.getElementById(normalizedId);
  if (!targetEl) return;

  // Toggle active view
  allViews.forEach(v => v.classList.remove('active'));
  targetEl.classList.add('active');

  // Handle right sidebar visibility & 2-column grid expansion (Right panel ONLY on Home Dashboard)
  const viewports = document.querySelectorAll('.lms-screen-container, .dashboard-viewport');
  viewports.forEach(vp => {
    if (normalizedId === 'view-home') {
      vp.classList.remove('subview-active');
    } else {
      vp.classList.add('subview-active');
    }
  });

  // Update Left Sidebar active nav item (adds green pill .active to the selected nav item)
  navItems.forEach(item => {
    const link = item.querySelector('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';

    const isHome = (href === '#home' && normalizedId === 'view-home');
    const isLearning = (href === '#learning' && [
      'view-learning-subjects',
      'view-chapter-list',
      'view-chapter-journey',
      'view-theory-lesson',
      'view-video-lesson',
      'view-game-practice',
      'view-class-challenge'
    ].includes(normalizedId));
    const isQuizzes = (href === '#quizzes' && normalizedId === 'view-quiz');
    const isAssignments = (href === '#assignments' && normalizedId === 'view-assignments');
    const isLive = (href === '#live' && normalizedId === 'view-live-classes');
    const isProgress = (href === '#progress' && normalizedId === 'view-progress');
    const isAchievements = (href === '#achievements' && normalizedId === 'view-achievements');
    const isAiBuddy = (href === '#ai-buddy' && normalizedId === 'view-ai-buddy');

    if (isHome || isLearning || isQuizzes || isAssignments || isLive || isProgress || isAchievements || isAiBuddy) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // On mobile/tablet, ensure mobile drawer closes and scroll to top
  closeMobileSidebar();
  const panel = document.querySelector('.main-dashboard-panel');
  if (panel) panel.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initNav() {
  // Delegated click handler on sidebar nav for 100% reliable clicks
  const sidebarNav = document.querySelector('.sidebar-nav');
  if (sidebarNav) {
    sidebarNav.addEventListener('click', (e) => {
      const item = e.target.closest('.nav-item');
      if (!item) return;
      const link = item.querySelector('a');
      if (!link) return;
      e.preventDefault();
      const href = link.getAttribute('href');
      playSound('pop');

      if (href === '#home') switchView('home');
      else if (href === '#learning') switchView('learning-subjects');
      else if (href === '#quizzes') { switchView('quiz'); if (typeof qzStopTimer === 'function') qzStopTimer(); setQuizScreen(1); }
      else if (href === '#assignments') switchView('assignments');
      else if (href === '#live') switchView('live-classes');
      else if (href === '#progress') switchView('progress');
      else if (href === '#achievements') { switchView('achievements'); setAchievementsScreen(1); }
      else if (href === '#ai-buddy') switchView('ai-buddy');
    });
  }

  // Direct click handler fallback on each nav link
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const link = item.querySelector('a');
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      playSound('pop');

      if (href === '#home') switchView('home');
      else if (href === '#learning') switchView('learning-subjects');
      else if (href === '#quizzes') { switchView('quiz'); if (typeof qzStopTimer === 'function') qzStopTimer(); setQuizScreen(1); }
      else if (href === '#assignments') switchView('assignments');
      else if (href === '#live') switchView('live-classes');
      else if (href === '#progress') switchView('progress');
      else if (href === '#achievements') { switchView('achievements'); setAchievementsScreen(1); }
      else if (href === '#ai-buddy') switchView('ai-buddy');
    });
  });

  // Support elements with data-route attributes
  document.addEventListener('click', (e) => {
    const routeTrigger = e.target.closest('[data-route]');
    if (routeTrigger) {
      e.preventDefault();
      const route = routeTrigger.getAttribute('data-route');
      playSound('pop');
      if (route === 'chapter-journey') {
        if (currentJourneyStage % 2 === 0) {
          // If returning from lesson stage (2, 4, 6, 8), go to preceding map stage (1, 3, 5, 7)
          setJourneyStage(Math.max(1, currentJourneyStage - 1));
        } else {
          setJourneyStage(currentJourneyStage);
        }
      } else {
        switchView(route);
      }
    }
  });

  // Home Dashboard subject tiles navigate to Chapter List (Screen 3)
  const homeSubjectCards = document.querySelectorAll('.subject-card-box');
  homeSubjectCards.forEach(card => {
    card.addEventListener('click', () => {
      playSound('chime');
      switchView('chapter-list');
    });
  });

  // My Learning screen subject cards navigate to Chapter List (Screen 3)
  const learningSubjectCards = document.querySelectorAll('.subject-card-clay');
  learningSubjectCards.forEach(card => {
    card.addEventListener('click', () => {
      playSound('chime');
      switchView('chapter-list');
    });
  });

  // Hanging Wooden Signboard Ladder interactions
  const woodenPlanks = document.querySelectorAll('.wooden-plank-row');
  woodenPlanks.forEach(plank => {
    plank.addEventListener('click', (e) => {
      if (e.target.closest('.plank-btn-continue')) return;
      const ch = plank.getAttribute('data-chapter');
      if (ch === '1') {
        playSound('chime');
        showModal('✓ Chapter 1 Completed', 'Numbers and Place Value is 100% completed! 50 Stars earned. Review lessons anytime!');
      } else if (ch === '2') {
        playSound('pop');
        setJourneyStage(currentJourneyStage);
      } else {
        playSound('pop');
        showModal('🔒 Chapter Locked', `Chapter ${ch} is locked! Complete Chapter 2: Addition first to unlock this chapter.`);
      }
    });
  });
}

// ==========================================================================
// 3B. MOBILE NAVIGATION & DRAWER CONTROLLER
// ==========================================================================
function closeMobileSidebar() {
  const sidebar = document.getElementById('mainSidebarPanel') || document.querySelector('.sidebar-panel');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  if (sidebar) sidebar.classList.remove('mobile-open');
  if (backdrop) backdrop.classList.remove('active');
  document.body.classList.remove('drawer-open');
}

function openMobileSidebar() {
  const sidebar = document.getElementById('mainSidebarPanel') || document.querySelector('.sidebar-panel');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  if (sidebar) sidebar.classList.add('mobile-open');
  if (backdrop) backdrop.classList.add('active');
  document.body.classList.add('drawer-open');
  playSound('pop');
}

function initMobileNavigation() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('mobileSidebarClose');
  const backdrop = document.getElementById('mobileSidebarBackdrop');
  const sidebar = document.getElementById('mainSidebarPanel') || document.querySelector('.sidebar-panel');
  const soundBtn = document.getElementById('mobileSoundBtn');

  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openMobileSidebar();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileSidebar();
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      closeMobileSidebar();
    });
  }

  // Prevent clicks inside the drawer from bubbling to backdrop
  if (sidebar) {
    sidebar.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  // Auto-close drawer when any navigation link is clicked
  const navLinks = document.querySelectorAll('.sidebar-nav .nav-pill');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileSidebar();
    });
  });

  // Sound toggle on mobile header
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      playSound('chime');
      const isMuted = soundBtn.textContent.trim() === '🔇';
      soundBtn.textContent = isMuted ? '🔊' : '🔇';
      const desktopSound = document.querySelector('.sound-toggle-btn');
      if (desktopSound) {
        desktopSound.textContent = soundBtn.textContent;
      }
    });
  }
}

// ==========================================================================
// 9. MULTI-SCREEN INTERACTIVE FLOW FEATURES
// ==========================================================================
function initFlowFeatures() {
  // 1. Quizzes 9-Screen Master Flow
  initQuizFlow();

  // 2. Achievements Tab Switcher (Screen 10 & 11)
  const achTabs = document.querySelectorAll('.ach-tab-btn');
  const tabContentMap = document.getElementById('tabContentMap');
  const tabContentBadges = document.getElementById('tabContentBadges');
  const achMainTitle = document.getElementById('achievementsMainTitle');

  achTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      achTabs.forEach(t => t.classList.remove('active-ach-tab'));
      tab.classList.add('active-ach-tab');
      playSound('pop');

      const viewMode = tab.getAttribute('data-ach-view');
      if (viewMode === 'map') {
        if (tabContentMap) tabContentMap.style.display = 'block';
        if (tabContentBadges) tabContentBadges.style.display = 'none';
        if (achMainTitle) achMainTitle.innerText = 'Achievements';
      } else if (viewMode === 'badges') {
        if (tabContentMap) tabContentMap.style.display = 'none';
        if (tabContentBadges) tabContentBadges.style.display = 'block';
        if (achMainTitle) achMainTitle.innerText = 'My Badges';
      } else if (viewMode === 'rewards') {
        playSound('celebration');
        showModal('🎁 Milestone Rewards', 'Aarav, you are 3 lessons away from unlocking the Diamond Star Trophy! 💎🏆');
      }
    });
  });

  // 3. Assignments Tab Switcher (Screen 7)
  const asgTabs = document.querySelectorAll('.asg-tab-btn');
  asgTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      asgTabs.forEach(t => t.classList.remove('active-tab'));
      tab.classList.add('active-tab');
      playSound('pop');
    });
  });

  const asgStartBtns = document.querySelectorAll('.btn-asg-start');
  asgStartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const asgName = btn.getAttribute('data-assignment') || 'Assignment';
      playSound('chime');
      showModal(`📝 Starting: ${asgName}`, 'Your worksheet is loading... Remember to show your work step-by-step for full star bonus! ⭐');
    });
  });

  // 4. Live Classes Join Button (Screen 8)
  const liveJoinBtn = document.getElementById('btnJoinLiveClass');
  if (liveJoinBtn) {
    liveJoinBtn.addEventListener('click', () => {
      playSound('celebration');
      const rect = liveJoinBtn.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      showModal('🔴 Connecting to Live Stream', 'Welcome to Maths - Addition with Ms. Nandhini! Your camera and microphone are connected. 👩‍🏫📐');
    });
  }

  const liveTabs = document.querySelectorAll('.live-tab-btn');
  liveTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      liveTabs.forEach(t => t.classList.remove('active-live-tab'));
      tab.classList.add('active-live-tab');
      playSound('pop');
    });
  });

  // 5. AI Study Buddy Chat (Screen 12)
  const chatForm = document.getElementById('chatInputForm');
  const chatInput = document.getElementById('chatInputField');
  const chatScroll = document.getElementById('aiChatMessages');
  const quickPills = document.querySelectorAll('.chat-quick-pill');

  function appendChat(role, text, isMath) {
    if (!chatScroll) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${role}-msg`;

    if (role === 'user') {
      msgDiv.innerHTML = `
        <div class="chat-bubble user-bubble"><p>${escapeHtml(text)}</p></div>
        <img src="assets/characters/aarav_avatar.png" alt="Aarav" class="chat-avatar user-avatar">
      `;
    } else {
      let mathContent = isMath ? `<p class="chat-math-example">${isMath}</p>` : '';
      msgDiv.innerHTML = `
        <img src="assets/icons/nav_ai_buddy_3d.png" alt="Bot Avatar" class="chat-avatar bot-avatar">
        <div class="chat-bubble ai-bubble">
          <p>${escapeHtml(text)}</p>
          ${mathContent}
        </div>
      `;
    }
    chatScroll.appendChild(msgDiv);
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  }

  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      playSound('pop');
      appendChat('user', val);
      chatInput.value = '';

      setTimeout(() => {
        playSound('chime');
        appendChat('ai', `Great question about "${val}"! Remember, practice makes you a Maths Star! 🌟`, '3 + 4 = 7');
      }, 700);
    });
  }

  quickPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const prompt = pill.getAttribute('data-prompt');
      playSound('pop');
      appendChat('user', prompt);

      setTimeout(() => {
        playSound('chime');
        if (prompt === 'Explain Again') {
          appendChat('ai', 'Sure! Addition is simply counting items from two sets into one big group. 🍎', '1 + 2 = 3');
        } else if (prompt === 'Give a Hint') {
          appendChat('ai', '💡 Hint: Count forward from the largest number! For 5 + 3, start at 5 and count 3 more: 6, 7, 8!', '');
        } else {
          appendChat('ai', 'Here is a quick practice question for you: What is 4 + 4 ? Can you solve it?', '4 + 4 = ?');
        }
      }, 700);
    });
  });
}


// ==========================================================================
// 4. JOURNEY STEPPING PATH
// ==========================================================================
function initJourneyPath() {
  const steps = document.querySelectorAll('#view-home .stepping-island');
  steps.forEach(step => {
    step.addEventListener('click', () => {
      const stepType = step.getAttribute('data-step');
      const rect = step.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      if (stepType === 'theory') {
        playSound('chime');
        showModal('📚 Lesson Theory: Addition Facts', 'You have mastered basic addition! 3-digit addition rules are unlocked. Review questions anytime!');
      } else if (stepType === 'video') {
        playSound('chime');
        showModal('▶️ Video Lesson Completed', 'You watched "Maths Adventure: Adding with Carrots & Apples"! 20 Stars earned.');
      } else if (stepType === 'game') {
        playSound('pop');
        showModal('🎮 Practice Game Locked', 'Complete the video lesson review to unlock Math Blaster 3000!');
      } else if (stepType === 'challenge') {
        playSound('pop');
        showModal('🏆 Class Challenge Locked', 'Upcoming weekend tournament against Class 3-B!');
      } else if (stepType === 'treasure') {
        playSound('celebration');
        triggerConfetti(centerX, centerY);
        showModal('✨ Magical Treasure Reward!', '🎉 You unlocked the Mystery Chest! Inside: 50 Bonus Gold Stars & New Wizard Hat for your Fox Avatar! 🦊⭐');
      }
    });
  });
}

// ==========================================================================
// 5. SUBJECT CARDS
// ==========================================================================
function initSubjects() {
  const subjectCards = document.querySelectorAll('.subject-card-box');
  subjectCards.forEach(card => {
    card.addEventListener('click', () => {
      const title = card.querySelector('.subject-card-title').innerText;
      playSound('pop');
      showModal(`📖 ${title} Subject`, `Welcome to ${title}! You have completed 65% of the syllabus. Ready for today's exercises?`);
    });
  });
}

// ==========================================================================
// 6. FOX MASCOT INTERACTIONS
// ==========================================================================
const foxQuotes = [
  "Hi Aarav! Ready for our maths adventure today? 🌟",
  "You're on a 5-day streak! Don't let the fire go out! 🔥",
  "Reading books is like discovering secret worlds! 📚✨",
  "320 Stars! We're almost ready to unlock the Golden Trophy! 🏆",
  "Maths addition class is at 4:00 PM today! See you there! ⏰"
];

function initFoxInteractions() {
  const wavingFox = document.querySelector('.waving-fox-graphic');
  const readingFox = document.querySelector('.reading-fox-img');
  const treehouse = document.querySelector('.treehouse-anchor');

  if (wavingFox) {
    wavingFox.addEventListener('click', () => {
      const rect = wavingFox.getBoundingClientRect();
      playSound('chime');
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      const quote = foxQuotes[Math.floor(Math.random() * foxQuotes.length)];
      showModal('🦊 Friendly Fox Mascot Says:', quote);
    });
  }

  if (readingFox) {
    readingFox.addEventListener('click', () => {
      playSound('chime');
      showModal('🦊 Friendly Fox Mascot', 'Ready to write, learn, and explore exciting new adventures today! ✏️🎒🌟');
    });
  }

  if (treehouse) {
    treehouse.addEventListener('click', () => {
      const rect = treehouse.getBoundingClientRect();
      playSound('celebration');
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      showModal('🏡 My Learning World Treehouse', 'Welcome to the clubhouse! Here you can trade your badges, visit friend treehouses, and customize your study room!');
    });
  }
}

// ==========================================================================
// 7. MODAL DIALOG SYSTEM
// ==========================================================================
function initModals() {
  const overlay = document.getElementById('lms-modal');
  const closeBtn = document.querySelector('.modal-close-cross');

  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', () => {
      overlay.classList.remove('active');
      playSound('click');
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  }

  const notifBtn = document.querySelector('.bell-btn');
  if (notifBtn) {
    notifBtn.addEventListener('click', () => {
      playSound('pop');
      showModal('🔔 Notifications', '1. Maths Worksheet due tomorrow at 5 PM.\n2. EVS project submission open.\n3. Aarav moved up to 3rd place on leaderboard!');
    });
  }

  const badges = document.querySelectorAll('.badge-capsule-card');
  badges.forEach(badge => {
    badge.addEventListener('click', () => {
      const name = badge.querySelector('.badge-caption').innerText;
      playSound('chime');
      showModal(`🏆 Badge: ${name}`, `Congratulations! You unlocked the '${name}' badge for active classroom participation and quiz excellence!`);
    });
  });
}

function showModal(title, message) {
  const overlay = document.getElementById('lms-modal');
  const modalTitle = document.getElementById('modal-header-title');
  const modalMsg = document.getElementById('modal-body-desc');

  if (overlay && modalTitle && modalMsg) {
    modalTitle.innerText = title;
    modalMsg.innerText = message;
    overlay.classList.add('active');
  }
}

// ==========================================================================
// 8. LIVE CLASS INTERACTION
// ==========================================================================
function initLiveClass() {
  const joinBtn = document.querySelector('.join-class-btn-pill');
  if (joinBtn) {
    joinBtn.addEventListener('click', () => {
      playSound('celebration');
      showModal('🎥 Joining Live Class', 'Connecting to Maths – Addition with Ms. Priya... Please ensure your camera and microphone are ready! 👩‍🏫📐');
    });
  }
}

// ==========================================================================
// 10. DYNAMIC 9-STAGE MY LEARNING CHAPTER JOURNEY FLOW CONTROLLER
// ==========================================================================
let currentJourneyStage = 1;

function initChapterJourneyFlow() {
  // Initial render at Stage 1 (Start)
  renderJourneyStage(1);

  // Fast-jump stage pills (1 to 9)
  const stagePills = document.querySelectorAll('.stage-nav-pill');
  stagePills.forEach(pill => {
    pill.addEventListener('click', () => {
      const stage = parseInt(pill.getAttribute('data-set-stage'), 10);
      playSound('pop');
      setJourneyStage(stage);
    });
  });

  // Reset button
  const resetBtn = document.getElementById('btnResetJourney');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      playSound('pop');
      setJourneyStage(1);
      showModal('↺ Journey Reset', 'Chapter Addition has been reset to Step 1 (Start). Have fun learning!');
    });
  }

  // Interactive Chapter Islands (Theory, Video, Game, Challenge, Treasure)
  const journeyNodes = document.querySelectorAll('#journeySteppingStonesContainer .stepping-island, #journeySteppingStonesContainer .journey-node');
  journeyNodes.forEach(node => {
    node.addEventListener('click', () => {
      const station = node.getAttribute('data-station');
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      if (station === 'theory') {
        playSound('chime');
        setJourneyStage(2); // Jump into Theory Lesson
      } else if (station === 'video') {
        if (currentJourneyStage < 3) {
          playSound('pop');
          showModal('🔒 Video Lesson Locked', 'Please complete the Theory lesson first to unlock this video lesson!');
        } else {
          playSound('chime');
          setJourneyStage(4); // Jump into Video Lesson
        }
      } else if (station === 'game') {
        if (currentJourneyStage < 5) {
          playSound('pop');
          showModal('🔒 Game Practice Locked', 'Watch and complete the Video lesson first to unlock Game Practice!');
        } else {
          playSound('chime');
          setJourneyStage(6); // Jump into Game Practice
        }
      } else if (station === 'challenge') {
        if (currentJourneyStage < 7) {
          playSound('pop');
          showModal('🔒 Class Challenge Locked', 'Complete the Game Practice first to unlock the Class Challenge!');
        } else {
          playSound('chime');
          setJourneyStage(8); // Jump into Class Challenge Quiz
        }
      } else if (station === 'treasure') {
        if (currentJourneyStage < 9) {
          playSound('pop');
          showModal('🔒 Magical Treasure Locked', 'Complete all chapter stages (Theory, Video, Game Practice & Challenge) to unlock the Treasure Chest!');
        } else {
          playSound('celebration');
          triggerConfetti(cx, cy);
          triggerConfetti(cx - 80, cy - 50);
          triggerConfetti(cx + 80, cy - 50);
          openTreasureChestReward();
        }
      }
    });
  });

  // Step 2 (Theory): "Complete & Continue >"
  const btnCompleteTheory = document.getElementById('btnCompleteTheory');
  if (btnCompleteTheory) {
    btnCompleteTheory.addEventListener('click', () => {
      playSound('celebration');
      const rect = btnCompleteTheory.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      setJourneyStage(3);
    });
  }

  // Step 4 (Video): Center Play button toggle
  const btnVideoPlayToggle = document.getElementById('btnVideoPlayToggle');
  const videoPlayIcon = document.getElementById('videoPlayIcon');
  let isVideoPlaying = false;
  let videoProgressTimer = null;
  if (btnVideoPlayToggle) {
    btnVideoPlayToggle.addEventListener('click', () => {
      isVideoPlaying = !isVideoPlaying;
      playSound(isVideoPlaying ? 'pop' : 'click');
      if (videoPlayIcon) videoPlayIcon.innerText = isVideoPlaying ? '❚❚' : '▶';

      const progressFill = document.getElementById('videoProgressFill');
      const timeDisplay = document.getElementById('videoTimeDisplay');
      if (isVideoPlaying) {
        let p = 51;
        videoProgressTimer = setInterval(() => {
          if (p < 100) {
            p += 2;
            if (progressFill) progressFill.style.width = p + '%';
            const totalSecs = 300;
            const curSecs = Math.floor((p / 100) * totalSecs);
            const m = Math.floor(curSecs / 60);
            const s = curSecs % 60;
            if (timeDisplay) timeDisplay.innerText = `0${m}:${s.toString().padStart(2, '0')} / 05:00`;
          } else {
            clearInterval(videoProgressTimer);
          }
        }, 300);
      } else {
        if (videoProgressTimer) clearInterval(videoProgressTimer);
      }
    });
  }

  // Step 4 (Video): "Mark as Completed"
  const btnCompleteVideo = document.getElementById('btnCompleteVideo');
  if (btnCompleteVideo) {
    btnCompleteVideo.addEventListener('click', () => {
      playSound('celebration');
      const rect = btnCompleteVideo.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      setJourneyStage(5);
    });
  }

  // Step 6 (Game Practice): Interactive Answer Cards 5, 6, 7
  const gameOptCards = document.querySelectorAll('.game-opt-card');
  const btnContinueGame = document.getElementById('btnContinueGame');
  gameOptCards.forEach(card => {
    card.addEventListener('click', () => {
      const isCorrect = card.getAttribute('data-ans') === '6';
      const scoreEl = document.getElementById('gamePracticeScore');
      const feedbackEl = document.getElementById('gameFeedbackMsg');

      // Clear any previous choice so every option can be picked again
      gameOptCards.forEach(c => {
        c.classList.remove('opt-correct-glow', 'opt-wrong', 'opt-shake');
        c.setAttribute('aria-pressed', 'false');
      });
      card.setAttribute('aria-pressed', 'true');

      if (isCorrect) {
        playSound('celebration');
        const rect = card.getBoundingClientRect();
        triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
        card.classList.add('opt-correct-glow');
        if (scoreEl) scoreEl.innerText = 'Score: 3 / 5';
        if (feedbackEl) {
          feedbackEl.textContent = 'Great job! 4 + 2 = 6 🎉';
          feedbackEl.className = 'game-feedback-msg is-correct';
        }
        if (btnContinueGame) btnContinueGame.style.display = 'inline-block';
      } else {
        playSound('pop');
        card.classList.add('opt-wrong');
        void card.offsetWidth; // restart the shake animation
        card.classList.add('opt-shake');
        setTimeout(() => card.classList.remove('opt-shake'), 400);
        if (scoreEl) scoreEl.innerText = 'Score: 2 / 5';
        if (feedbackEl) {
          feedbackEl.textContent = 'Oops! Not quite. Try again 💪';
          feedbackEl.className = 'game-feedback-msg is-wrong';
        }
        if (btnContinueGame) btnContinueGame.style.display = 'none';
      }
    });
  });

  if (btnContinueGame) {
    btnContinueGame.addEventListener('click', () => {
      playSound('chime');
      setJourneyStage(7);
    });
  }

  // Step 8 (Class Challenge): Interactive Options 8, 9, 10, 11
  const challengeOptBtns = document.querySelectorAll('.challenge-opt-btn');
  let challengeAnswerSelected = false;
  challengeOptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const ans = btn.getAttribute('data-ans');
      if (ans === '10') {
        playSound('celebration');
        const rect = btn.getBoundingClientRect();
        triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
        btn.classList.add('opt-correct-glow');
        challengeAnswerSelected = true;
      } else {
        playSound('pop');
        btn.classList.add('opt-shake');
        setTimeout(() => btn.classList.remove('opt-shake'), 400);
      }
    });
  });

  const btnFinishChallenge = document.getElementById('btnFinishChallenge');
  if (btnFinishChallenge) {
    btnFinishChallenge.addEventListener('click', () => {
      playSound('celebration');
      const rect = btnFinishChallenge.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      setJourneyStage(9);
    });
  }

  // Step 9 (Chapter Completed): Claim Reward Button
  const btnClaimChest = document.getElementById('btnClaimChest');
  if (btnClaimChest) {
    btnClaimChest.addEventListener('click', () => {
      playSound('celebration');
      const rect = btnClaimChest.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      triggerConfetti(window.innerWidth / 2, window.innerHeight / 2);
      openTreasureChestReward();
    });
  }
}

function openTreasureChestReward() {
  playSound('celebration');
  // Update user score displays to 370 Points
  const userPointsEls = document.querySelectorAll('.user-points-val, #userScoreDisplay, .points-display');
  userPointsEls.forEach(el => {
    el.innerText = '370 Points';
  });
  showModal(
    '🎉 Addition Chapter Mastered! 🏆',
    'Congratulations Aarav! You have successfully completed Theory, Video, Game Practice, and Class Challenge! 🌟\n\n' +
    '🎁 Rewards Claimed:\n' +
    '• +50 Bonus Stars (Total: 370 Points)\n' +
    '• Chapter Badge: Addition Expert 👑\n' +
    '• Unlocked Chapter 3: Subtraction! 🚀'
  );
}

function setJourneyStage(stageNum) {
  currentJourneyStage = stageNum;

  // Highlight active stage pill
  document.querySelectorAll('.stage-nav-pill').forEach(pill => {
    const s = parseInt(pill.getAttribute('data-set-stage'), 10);
    if (s === stageNum) {
      pill.classList.add('active-stage');
    } else {
      pill.classList.remove('active-stage');
    }
  });

  if ([1, 3, 5, 7, 9].includes(stageNum)) {
    switchView('chapter-journey');
    renderJourneyStage(stageNum);
  } else if (stageNum === 2) {
    switchView('theory-lesson');
  } else if (stageNum === 4) {
    switchView('video-lesson');
  } else if (stageNum === 6) {
    resetGamePractice();
    switchView('game-practice');
  } else if (stageNum === 8) {
    switchView('class-challenge');
  }
}

function renderJourneyStage(stageNum) {
  const bannerSlot = document.getElementById('journeyBannerSlot');
  const progressLabel = document.getElementById('journeyProgressLabel');

  const imgTheory = document.getElementById('imgIslandTheory');
  const haloTheory = document.getElementById('haloTheory');

  const imgVideo = document.getElementById('imgIslandVideo');
  const haloVideo = document.getElementById('haloVideo');

  const imgGame = document.getElementById('imgIslandGame');
  const haloGame = document.getElementById('haloGame');

  const imgChallenge = document.getElementById('imgIslandChallenge');
  const haloChallenge = document.getElementById('haloChallenge');

  const imgTreasure = document.getElementById('imgIslandTreasure');
  const haloTreasure = document.getElementById('haloTreasure');
  const sparkleTreasure = document.getElementById('treasureSparkleFx');

  if (!bannerSlot) return;

  const lockedStepsByStage = {
    1: ['video', 'game', 'challenge', 'treasure'],
    3: ['game', 'challenge', 'treasure'],
    5: ['challenge', 'treasure'],
    7: ['treasure'],
    9: []
  };
  const lockedSteps = lockedStepsByStage[stageNum] || [];
  document.querySelectorAll('#journeySteppingStonesContainer .stepping-island').forEach(island => {
    island.classList.toggle('island-locked', lockedSteps.includes(island.dataset.step));
  });

  // Reset pulsing halos and sparkle fx
  if (haloTheory) haloTheory.style.display = 'none';
  if (haloVideo) haloVideo.style.display = 'none';
  if (haloGame) haloGame.style.display = 'none';
  if (haloChallenge) haloChallenge.style.display = 'none';
  if (haloTreasure) haloTreasure.style.display = 'none';
  if (sparkleTreasure) sparkleTreasure.style.display = 'none';

  if (stageNum === 1) {
    // 1. Chapter Journey - Start
    bannerSlot.innerHTML = `
      <div class="journey-notice-capsule">
        <span class="notice-icon">ℹ️</span>
        <span class="notice-text">Start the chapter! Only Theory is available now.</span>
      </div>
    `;
    if (progressLabel) progressLabel.innerText = '0 of 4 Completed';

    if (imgTheory) imgTheory.src = 'assets/illustrations/island_theory_active.png';
    if (haloTheory) haloTheory.style.display = 'block';

    if (imgVideo) imgVideo.src = 'assets/illustrations/island_video_active.png';
    if (imgGame) imgGame.src = 'assets/illustrations/island_game_active.png';
    if (imgChallenge) imgChallenge.src = 'assets/illustrations/island_challenge_active.png';
    if (imgTreasure) imgTreasure.src = 'assets/illustrations/island_treasure_done.png';

  } else if (stageNum === 3) {
    // 3. Theory Completed - Video Unlocked
    bannerSlot.innerHTML = `
      <div class="journey-success-capsule">
        <span class="success-check-badge">✓</span>
        <span class="success-text">Theory Completed! Video Unlocked!</span>
      </div>
    `;
    if (progressLabel) progressLabel.innerText = '1 of 4 Completed';

    if (imgTheory) imgTheory.src = 'assets/illustrations/island_theory_done.png';
    if (imgVideo) imgVideo.src = 'assets/illustrations/island_video_active.png';
    if (haloVideo) haloVideo.style.display = 'block';

    if (imgGame) imgGame.src = 'assets/illustrations/island_game_active.png';
    if (imgChallenge) imgChallenge.src = 'assets/illustrations/island_challenge_active.png';
    if (imgTreasure) imgTreasure.src = 'assets/illustrations/island_treasure_done.png';

  } else if (stageNum === 5) {
    // 5. Video Completed - Game Practice Unlocked
    bannerSlot.innerHTML = `
      <div class="journey-success-capsule">
        <span class="success-check-badge">✓</span>
        <span class="success-text">Video Completed! Game Practice Unlocked!</span>
      </div>
    `;
    if (progressLabel) progressLabel.innerText = '2 of 4 Completed';

    if (imgTheory) imgTheory.src = 'assets/illustrations/island_theory_done.png';
    if (imgVideo) imgVideo.src = 'assets/illustrations/island_video_done.png';
    if (imgGame) imgGame.src = 'assets/illustrations/island_game_active.png';
    if (haloGame) haloGame.style.display = 'block';

    if (imgChallenge) imgChallenge.src = 'assets/illustrations/island_challenge_active.png';
    if (imgTreasure) imgTreasure.src = 'assets/illustrations/island_treasure_done.png';

  } else if (stageNum === 7) {
    // 7. Game Practice Completed - Class Challenge Unlocked
    bannerSlot.innerHTML = `
      <div class="journey-success-capsule">
        <span class="success-check-badge">✓</span>
        <span class="success-text">Game Practice Completed! Class Challenge Unlocked!</span>
      </div>
    `;
    if (progressLabel) progressLabel.innerText = '3 of 4 Completed';

    if (imgTheory) imgTheory.src = 'assets/illustrations/island_theory_done.png';
    if (imgVideo) imgVideo.src = 'assets/illustrations/island_video_done.png';
    if (imgGame) imgGame.src = 'assets/illustrations/island_game_done.png';
    if (imgChallenge) imgChallenge.src = 'assets/illustrations/island_challenge_active.png';
    if (haloChallenge) haloChallenge.style.display = 'block';

    if (imgTreasure) imgTreasure.src = 'assets/illustrations/island_treasure_done.png';

  } else if (stageNum === 9) {
    // 9. Chapter Completed - Treasure Unlocked
    bannerSlot.innerHTML = `
      <div class="chapter-completed-ribbon-wrap">
        <div class="celebration-ribbon-tail left-tail"></div>
        <div class="celebration-ribbon-body">
          <span class="ribbon-sparkle">✨</span>
          <span class="ribbon-text">Chapter Completed!</span>
          <span class="ribbon-sparkle">🎉</span>
        </div>
        <div class="celebration-ribbon-tail right-tail"></div>
      </div>
    `;
    if (progressLabel) progressLabel.innerText = '4 of 4 Completed';

    if (imgTheory) imgTheory.src = 'assets/illustrations/island_theory_done.png';
    if (imgVideo) imgVideo.src = 'assets/illustrations/island_video_done.png';
    if (imgGame) imgGame.src = 'assets/illustrations/island_game_done.png';
    if (imgChallenge) imgChallenge.src = 'assets/illustrations/island_challenge_done.png';
    if (imgTreasure) imgTreasure.src = 'assets/illustrations/island_treasure_done.png';

    if (haloTreasure) haloTreasure.style.display = 'block';
    if (sparkleTreasure) sparkleTreasure.style.display = 'block';
  }
}

// ==========================================================================
// QUIZZES: 9-SCREEN FLOW WITH A REAL QUIZ ENGINE
// ==========================================================================
function qzAddQ(a, b) {
  return {
    q: `What is ${a} + ${b} ?`,
    answer: a + b,
    equation: `${a} + ${b} = ${a + b}`,
    explain: `${a} + ${b} means we add ${a} and ${b}.<br>So, <strong>${a} + ${b} = ${a + b}</strong>`
  };
}

const QUIZ_BANK = {
  addition: {
    title: 'Chapter Quiz – Addition',
    crumbParent: 'Maths',
    crumb: 'Chapter 2 – Addition',
    hud: 'Maths – Addition',
    historyName: 'Addition – Chapter Quiz',
    questions: [
      qzAddQ(4, 3), qzAddQ(5, 2), qzAddQ(6, 3), qzAddQ(8, 4), qzAddQ(7, 5),
      qzAddQ(9, 6), qzAddQ(12, 5), qzAddQ(15, 4), qzAddQ(23, 14), qzAddQ(36, 21)
    ]
  },
  numbers: {
    title: 'Chapter Quiz – Numbers and Place Value',
    crumbParent: 'Maths',
    crumb: 'Chapter 1 – Numbers and Place Value',
    hud: 'Maths – Numbers',
    historyName: 'Numbers – Chapter Quiz',
    questions: [
      { q: 'What number comes after 99 ?', answer: 100, options: [98, 100, 101, 90], equation: 'After 99 comes 100', explain: 'When we count 97, 98, 99… the next number is <strong>100</strong>.' },
      { q: 'What is the place value of 5 in 352 ?', answer: 50, options: [5, 50, 500, 35], equation: '5 in 352 = 50', explain: 'In 352, the 5 is in the <strong>tens</strong> place, so its value is 5 tens = <strong>50</strong>.' },
      { q: 'Which number is the biggest ?', answer: 503, options: [305, 350, 503, 53], equation: '503 is the biggest', explain: 'Compare the hundreds first: 5 hundreds is more than 3 hundreds, so <strong>503</strong> is the biggest.' },
      { q: 'Which number is the smallest ?', answer: 199, options: [199, 209, 290, 921], equation: '199 is the smallest', explain: '199 has only 1 hundred, fewer than the others, so <strong>199</strong> is the smallest.' },
      { q: 'How many tens are in 70 ?', answer: 7, options: [7, 70, 10, 17], equation: '70 = 7 tens', explain: '70 is made of 7 groups of 10, so there are <strong>7 tens</strong>.' },
      { q: 'What number is 4 hundreds, 2 tens and 6 ones ?', answer: 426, options: [246, 426, 642, 462], equation: '400 + 20 + 6 = 426', explain: '4 hundreds = 400, 2 tens = 20, 6 ones = 6. Together: <strong>426</strong>.' },
      { q: 'What number comes just before 300 ?', answer: 299, options: [301, 290, 299, 200], equation: 'Before 300 comes 299', explain: 'Counting backwards from 300, the number just before is <strong>299</strong>.' },
      { q: 'What is the place value of 8 in 816 ?', answer: 800, options: [8, 80, 800, 16], equation: '8 in 816 = 800', explain: 'The 8 is in the <strong>hundreds</strong> place, so its value is <strong>800</strong>.' },
      { q: 'Which number is even ?', answer: 48, options: [35, 48, 57, 91], equation: '48 is even', explain: 'Even numbers end in 0, 2, 4, 6 or 8. <strong>48</strong> ends in 8, so it is even.' },
      { q: 'What is 10 more than 245 ?', answer: 255, options: [246, 255, 345, 235], equation: '245 + 10 = 255', explain: 'Adding 10 increases the tens digit by 1: 245 → <strong>255</strong>.' }
    ]
  },
  weekly: {
    title: 'Weekly Challenge',
    crumbParent: 'Quizzes',
    crumb: 'Weekly Challenge',
    hud: 'Weekly Challenge',
    historyName: 'Weekly Challenge',
    questions: [
      qzAddQ(9, 8),
      { q: 'What is 15 − 7 ?', answer: 8, equation: '15 − 7 = 8', explain: 'Start at 15 and count back 7: 14, 13, 12, 11, 10, 9, 8. So <strong>15 − 7 = 8</strong>.' },
      { q: 'What is 3 × 4 ?', answer: 12, equation: '3 × 4 = 12', explain: '3 × 4 means 3 groups of 4: 4 + 4 + 4 = <strong>12</strong>.' },
      { q: 'What is 20 − 9 ?', answer: 11, equation: '20 − 9 = 11', explain: 'Take 10 from 20 to get 10, then add 1 back: <strong>11</strong>.' },
      qzAddQ(25, 13),
      { q: 'What is 5 × 2 ?', answer: 10, equation: '5 × 2 = 10', explain: '5 × 2 means 5 groups of 2: 2 + 2 + 2 + 2 + 2 = <strong>10</strong>.' },
      { q: 'What is 50 − 20 ?', answer: 30, equation: '50 − 20 = 30', explain: '5 tens take away 2 tens leaves 3 tens = <strong>30</strong>.' },
      qzAddQ(46, 32),
      { q: 'What is 12 ÷ 3 ?', answer: 4, equation: '12 ÷ 3 = 4', explain: 'Share 12 into 3 equal groups: each group gets <strong>4</strong>.' },
      { q: 'What is double 15 ?', answer: 30, equation: '15 + 15 = 30', explain: 'Double means add the number to itself: 15 + 15 = <strong>30</strong>.' }
    ]
  }
};

const QZ_TIME_LIMIT = 600; // 10 minutes
const QZ_HISTORY_KEY = 'lu_quiz_history_v1';
const QZ_SEED_HISTORY = [
  { name: 'Addition – Chapter Quiz', score: 8, total: 10, date: '19 Nov 2026', correct: 8, wrong: 2, time: 456 },
  { name: 'Numbers – Chapter Quiz', score: 10, total: 10, date: '16 Nov 2026', correct: 10, wrong: 0, time: 384 },
  { name: 'Weekly Challenge', score: 7, total: 10, date: '14 Nov 2026', correct: 7, wrong: 3, time: 512 },
  { name: 'Subtraction – Practice', score: 9, total: 10, date: '12 Nov 2026', correct: 9, wrong: 1, time: 421 }
];

const qzState = {
  quizKey: 'addition',
  mode: 'chapter',
  questions: [],   // [{...question, options:[...]}]
  answers: [],     // chosen value per question (or null)
  index: 0,
  selected: null,
  reviewing: false,
  finished: false,
  startedAt: 0,
  remaining: QZ_TIME_LIMIT,
  timer: null,
  lastResult: null
};

let currentQuizScreen = 1;
let qzInitialised = false;

function qzShuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function qzBuildOptions(question) {
  if (question.options) return qzShuffle(question.options);
  const ans = question.answer;
  const pool = new Set([ans]);
  const deltas = qzShuffle([-2, -1, 1, 2, 3, -3, 10, -10]);
  for (const d of deltas) {
    if (pool.size >= 4) break;
    if (ans + d > 0) pool.add(ans + d);
  }
  return qzShuffle([...pool]);
}

function qzFormatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function qzEl(id) { return document.getElementById(id); }

function initQuizFlow() {
  if (qzInitialised) return; // guard against being called twice
  qzInitialised = true;

  const view = document.getElementById('view-quiz');
  if (!view) return;

  view.addEventListener('click', (e) => {
    const go = e.target.closest('[data-qz-go]');
    if (go) {
      playSound('pop');
      const target = parseInt(go.getAttribute('data-qz-go'), 10);
      if (target === 1 || target === 2 || target === 3) qzStopTimer();
      setQuizScreen(target);
      return;
    }

    const btn = e.target.closest('[data-qz-action]');
    if (!btn || btn.disabled) return;
    const action = btn.getAttribute('data-qz-action');

    switch (action) {
      case 'mode':
        playSound('pop');
        qzState.mode = btn.getAttribute('data-mode');
        qzEl('qzModeCrumb').textContent = qzState.mode === 'practice' ? 'Practice Quiz' : 'Chapter Quiz';
        setQuizScreen(2);
        break;
      case 'weekly':
        playSound('pop');
        qzPrepareQuiz('weekly');
        break;
      case 'results':
        playSound('pop');
        qzRenderHistory();
        setQuizScreen(9);
        break;
      case 'subject':
        if (btn.getAttribute('data-subject') === 'maths') {
          playSound('pop');
          setQuizScreen(3);
        } else {
          playSound('pop');
          const name = btn.querySelector('span').textContent;
          showModal(`📚 ${name} Quizzes`, `${name} quizzes are coming soon! Try the Maths quizzes for now.`);
        }
        break;
      case 'chapter':
        playSound('pop');
        qzPrepareQuiz(btn.getAttribute('data-quiz'));
        break;
      case 'locked':
        playSound('pop');
        showModal('🔒 Chapter Locked', `${btn.getAttribute('data-chapter')} is locked. Finish Chapter 2 – Addition to unlock it!`);
        break;
      case 'start':
      case 'retry':
        playSound('chime');
        qzStartQuiz();
        break;
      case 'select':
        qzSelectOption(btn);
        break;
      case 'next':
        qzNext();
        break;
      case 'prev':
        qzPrev();
        break;
      case 'continue':
        qzContinue();
        break;
      case 'review':
        playSound('pop');
        qzStartReview();
        break;
      case 'history-view':
        playSound('pop');
        qzShowHistoryEntry(parseInt(btn.getAttribute('data-index'), 10));
        break;
    }
  });

  qzRenderHistory();
}

function setQuizScreen(screenNum) {
  currentQuizScreen = screenNum;
  document.querySelectorAll('#view-quiz .qz-screen').forEach(panel => {
    panel.classList.toggle('is-active', parseInt(panel.getAttribute('data-qz-screen'), 10) === screenNum);
  });
  const panel = document.querySelector('.main-dashboard-panel');
  if (panel) panel.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function qzPrepareQuiz(key) {
  const quiz = QUIZ_BANK[key];
  if (!quiz) return;
  qzState.quizKey = key;
  qzEl('qzInstrTitle').textContent = qzState.mode === 'practice' && key !== 'weekly'
    ? quiz.title.replace('Chapter Quiz', 'Practice Quiz')
    : quiz.title;
  qzEl('qzInstrCrumb').textContent = quiz.crumb;
  const parent = qzEl('qzInstrCrumbParent');
  parent.textContent = quiz.crumbParent;
  parent.setAttribute('data-qz-go', key === 'weekly' ? '1' : '3');
  qzEl('qzInstrCount').textContent = quiz.questions.length;
  qzEl('qzInstrMarks').textContent = quiz.questions.length;
  setQuizScreen(4);
}

function qzStartQuiz() {
  const quiz = QUIZ_BANK[qzState.quizKey];
  qzState.questions = quiz.questions.map(q => ({ ...q, options: qzBuildOptions(q) }));
  qzState.answers = quiz.questions.map(() => null);
  qzState.index = 0;
  qzState.selected = null;
  qzState.reviewing = false;
  qzState.finished = false;
  qzState.startedAt = Date.now();
  qzState.remaining = QZ_TIME_LIMIT;
  qzEl('qzHudSubject').textContent = quiz.hud;
  qzStartTimer();
  qzRenderQuestion();
  setQuizScreen(5);
}

function qzStartTimer() {
  qzStopTimer();
  const timerText = qzEl('qzTimerText');
  const timerPill = qzEl('qzHudTimer');
  timerPill.hidden = false;
  timerText.textContent = qzFormatTime(qzState.remaining);
  timerPill.classList.remove('is-low');
  qzState.timer = setInterval(() => {
    qzState.remaining = Math.max(0, qzState.remaining - 1);
    timerText.textContent = qzFormatTime(qzState.remaining);
    timerPill.classList.toggle('is-low', qzState.remaining <= 60);
    if (qzState.remaining === 0) {
      qzStopTimer();
      showModal('⏰ Time is up!', 'Great effort! Let\'s see how you did.');
      qzFinish();
    }
  }, 1000);
}

function qzStopTimer() {
  if (qzState.timer) clearInterval(qzState.timer);
  qzState.timer = null;
}

function qzRenderQuestion() {
  const q = qzState.questions[qzState.index];
  const total = qzState.questions.length;
  const answered = qzState.answers[qzState.index];
  const locked = qzState.reviewing || answered !== null;

  qzEl('qzQuestionText').textContent = q.q;
  qzEl('qzHudCounter').textContent = `${qzState.reviewing ? 'Review ' : 'Q '}${qzState.index + 1} of ${total}`;
  qzEl('qzHudTimer').hidden = qzState.reviewing;

  // progress dots
  qzEl('qzDots').innerHTML = qzState.questions.map((item, i) => {
    const a = qzState.answers[i];
    let cls = 'qz-dot';
    if (a !== null) cls += a === item.answer ? ' dot-right' : ' dot-wrong';
    if (i === qzState.index) cls += ' dot-current';
    return `<span class="${cls}"></span>`;
  }).join('');

  // options
  qzState.selected = locked ? answered : null;
  qzEl('qzOptions').innerHTML = q.options.map(opt => {
    let cls = 'qz-option';
    if (locked) {
      if (opt === q.answer) cls += ' is-right';
      else if (opt === answered) cls += ' is-wrong';
    }
    return `<button class="${cls}" data-qz-action="select" data-value="${opt}" ${locked ? 'disabled' : ''} aria-pressed="false">${opt}</button>`;
  }).join('');

  const note = qzEl('qzReviewNote');
  if (locked) {
    const right = answered === q.answer;
    note.hidden = false;
    note.className = 'qz-review-note ' + (right ? 'note-right' : 'note-wrong');
    note.innerHTML = answered === null
      ? `⏰ Not answered. The correct answer is <strong>${q.answer}</strong>.`
      : right
        ? `✓ You answered <strong>${answered}</strong> — correct!`
        : `✕ You answered <strong>${answered}</strong>. The correct answer is <strong>${q.answer}</strong>.`;
  } else {
    note.hidden = true;
  }

  const nextBtn = qzEl('qzNextBtn');
  nextBtn.disabled = !locked;
  const isLast = qzState.index === total - 1;
  nextBtn.textContent = qzState.reviewing && isLast ? 'Back to Results ›' : 'Next ›';
}

function qzSelectOption(btn) {
  playSound('pop');
  qzState.selected = Number(btn.getAttribute('data-value'));
  document.querySelectorAll('#qzOptions .qz-option').forEach(b => {
    const on = b === btn;
    b.classList.toggle('is-selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  qzEl('qzNextBtn').disabled = false;
}

function qzNext() {
  const total = qzState.questions.length;
  const answered = qzState.answers[qzState.index];

  if (qzState.reviewing) {
    if (qzState.index < total - 1) { qzState.index++; qzRenderQuestion(); }
    else setQuizScreen(8);
    return;
  }

  // Already answered (user came back with Previous): just move forward
  if (answered !== null) {
    qzGoToNextUnanswered();
    return;
  }

  if (qzState.selected === null) return;
  const q = qzState.questions[qzState.index];
  qzState.answers[qzState.index] = qzState.selected;

  const isLastPending = qzState.answers.every(a => a !== null);
  document.querySelectorAll('#view-quiz .qz-continue-label').forEach(el => {
    el.textContent = isLastPending ? 'See My Score' : 'Next Question';
  });

  if (qzState.selected === q.answer) {
    qzEl('qzCorrectEquation').textContent = q.equation;
    setQuizScreen(6);
    playSound('celebration');
    triggerConfetti(window.innerWidth / 2, window.innerHeight / 2 - 50);
  } else {
    playSound('pop');
    qzEl('qzCorrectAnswer').textContent = q.answer;
    qzEl('qzExplainText').innerHTML = q.explain;
    setQuizScreen(7);
  }
}

function qzGoToNextUnanswered() {
  const next = qzState.answers.findIndex((a, i) => a === null && i > qzState.index);
  const any = next !== -1 ? next : qzState.answers.findIndex(a => a === null);
  if (any === -1) { qzFinish(); return; }
  qzState.index = any;
  qzRenderQuestion();
  setQuizScreen(5);
}

function qzContinue() {
  playSound('pop');
  if (qzState.answers.every(a => a !== null)) qzFinish();
  else qzGoToNextUnanswered();
}

function qzPrev() {
  playSound('pop');
  if (qzState.index > 0) {
    qzState.index--;
    qzRenderQuestion();
  } else if (qzState.reviewing) {
    setQuizScreen(8);
  } else {
    qzStopTimer();
    setQuizScreen(4);
  }
}

function qzFinish() {
  if (qzState.finished) return;
  qzState.finished = true;
  qzStopTimer();
  const quiz = QUIZ_BANK[qzState.quizKey];
  const total = qzState.questions.length;
  const correct = qzState.questions.filter((q, i) => qzState.answers[i] === q.answer).length;
  const time = Math.min(QZ_TIME_LIMIT, Math.round((Date.now() - qzState.startedAt) / 1000));
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const name = qzState.mode === 'practice' && qzState.quizKey !== 'weekly'
    ? quiz.historyName.replace('Chapter Quiz', 'Practice')
    : quiz.historyName;

  const result = {
    name, score: correct, total, date, correct, wrong: total - correct, time,
    title: qzEl('qzInstrTitle').textContent,
    questions: qzState.questions.map(q => ({ q: q.q, answer: q.answer, options: q.options, equation: q.equation, explain: q.explain })),
    answers: qzState.answers.slice()
  };
  qzState.lastResult = result;

  const history = qzLoadHistory();
  history.unshift(result);
  qzSaveHistory(history.slice(0, 20));

  qzRenderResult(result, true);
  setQuizScreen(8);
  playSound('celebration');
  triggerConfetti(window.innerWidth / 2 - 100, window.innerHeight / 2);
  triggerConfetti(window.innerWidth / 2 + 100, window.innerHeight / 2);
}

function qzRenderResult(result, canReview) {
  qzEl('qzResultTitle').textContent = result.title || result.name;
  qzEl('qzScoreText').textContent = `${result.score} / ${result.total}`;
  qzEl('qzStatCorrect').textContent = result.correct;
  qzEl('qzStatWrong').textContent = result.wrong;
  qzEl('qzStatTime').textContent = qzFormatTime(result.time);
  const pct = result.score / result.total;
  const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct >= 0.3 ? 1 : 0;
  qzEl('qzScoreStars').innerHTML = [0, 1, 2].map(i => `<span class="qz-star ${i < stars ? 'on' : ''}">★</span>`).join('');
  qzEl('qzScoreMsg').textContent = stars === 3 ? 'Superstar! 🌟' : stars === 2 ? 'Great work! 👏' : stars === 1 ? 'Good try! Keep practising 💪' : 'Let\'s practise and try again 💪';
  qzEl('qzReviewBtn').hidden = !canReview;
}

function qzStartReview() {
  const result = qzState.lastResult;
  if (!result) return;
  qzState.questions = result.questions;
  qzState.answers = result.answers.slice();
  qzState.reviewing = true;
  qzState.index = 0;
  qzRenderQuestion();
  setQuizScreen(5);
}

function qzLoadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(QZ_HISTORY_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) { /* ignore */ }
  return QZ_SEED_HISTORY.slice();
}

function qzSaveHistory(list) {
  try { localStorage.setItem(QZ_HISTORY_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
}

function qzRenderHistory() {
  const body = qzEl('qzHistoryBody');
  if (!body) return;
  const history = qzLoadHistory();
  body.innerHTML = history.map((h, i) => {
    const pct = h.score / h.total;
    const cls = pct >= 0.8 ? 'score-green' : pct >= 0.5 ? 'score-orange' : 'score-red';
    return `<tr>
      <td class="qz-td-name">${h.name}</td>
      <td><span class="qz-score-pill ${cls}">${h.score} / ${h.total}</span></td>
      <td class="qz-td-date">${h.date}</td>
      <td><button class="qz-view-btn" data-qz-action="history-view" data-index="${i}">View ›</button></td>
    </tr>`;
  }).join('');
}

function qzShowHistoryEntry(i) {
  const entry = qzLoadHistory()[i];
  if (!entry) return;
  const canReview = Array.isArray(entry.questions) && Array.isArray(entry.answers);
  if (canReview) qzState.lastResult = entry;
  qzRenderResult(entry, canReview);
  setQuizScreen(8);
}

// ==========================================================================
// UNIFIED FLOW CONTROLLERS: ASSIGNMENTS, LIVE CLASSES, PROGRESS, ACHIEVEMENTS, AI BUDDY
// ==========================================================================

// 1. ASSIGNMENTS FLOW
const ASG_QUESTIONS = [
  { title: '1. Add the following numbers:', eq: '124 + 215 = ?', answer: '339' },
  { title: '2. Add the following numbers:', eq: '245 + 132 = ?', answer: '377' },
  { title: '3. Add the following numbers:', eq: '364 + 128 = ?', answer: '492' },
  { title: '4. Find the sum:', eq: '418 + 256 = ?', answer: '674' },
  { title: '5. Aarav has 155 marbles and gets 125 more. Total marbles?', eq: '155 + 125 = ?', answer: '280' }
];
let currentAsgScreen = 1;
let asgCurrentQuestion = 0;
let asgUserAnswers = new Array(ASG_QUESTIONS.length).fill('');
let asgReviewMode = false;

function saveCurrentAsgInput() {
  const input = document.getElementById('asgTextInput');
  if (input && asgCurrentQuestion >= 0 && asgCurrentQuestion < ASG_QUESTIONS.length) {
    asgUserAnswers[asgCurrentQuestion] = input.value.trim();
  }
}

function getAsgStats() {
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  ASG_QUESTIONS.forEach((q, idx) => {
    const val = (asgUserAnswers[idx] || '').trim();
    if (val !== '') {
      answered++;
      if (val === q.answer) correct++;
      else wrong++;
    }
  });
  return {
    total: ASG_QUESTIONS.length,
    answered,
    unanswered: ASG_QUESTIONS.length - answered,
    correct,
    wrong,
    score: correct * 2,
    maxScore: ASG_QUESTIONS.length * 2
  };
}

function renderAsgQuestion() {
  const q = ASG_QUESTIONS[asgCurrentQuestion];
  const hudCounter = document.getElementById('asgHudCounter');
  const titleEl = document.getElementById('asgQuestionTitle');
  const eqEl = document.getElementById('asgEquationLarge');
  const inputEl = document.getElementById('asgTextInput');
  const dotsEl = document.getElementById('asgDots');
  const prevBtn = document.getElementById('asgPrevBtn');
  const nextBtn = document.getElementById('asgNextBtn');
  const feedbackEl = document.getElementById('asgReviewFeedback');

  if (!q) return;
  if (hudCounter) hudCounter.textContent = `Q ${asgCurrentQuestion + 1} of ${ASG_QUESTIONS.length}`;
  if (titleEl) titleEl.textContent = q.title;
  if (eqEl) eqEl.textContent = q.eq;

  if (inputEl) {
    inputEl.value = asgUserAnswers[asgCurrentQuestion] || '';
    inputEl.readOnly = asgReviewMode;
    if (currentAsgScreen === 5 && !asgReviewMode) inputEl.focus();
  }

  if (dotsEl) {
    dotsEl.innerHTML = ASG_QUESTIONS.map((_, idx) => {
      const answered = (asgUserAnswers[idx] || '').trim() !== '';
      const cls = ['asg-dot'];
      if (answered) cls.push('dot-answered');
      if (idx === asgCurrentQuestion) cls.push('dot-current');
      return `<button type="button" class="${cls.join(' ')}" data-asg-q="${idx}" title="Question ${idx + 1}">${idx + 1}</button>`;
    }).join('');
  }

  if (prevBtn) {
    prevBtn.textContent = asgCurrentQuestion === 0
      ? (asgReviewMode ? '< Result' : '< Instructions')
      : '< Previous';
  }
  if (nextBtn) {
    if (asgCurrentQuestion === ASG_QUESTIONS.length - 1) {
      nextBtn.textContent = asgReviewMode ? 'Back to Result ▶' : 'Finish & Submit ▶';
    } else {
      nextBtn.textContent = 'Next >';
    }
  }

  if (feedbackEl) {
    if (asgReviewMode) {
      const userVal = (asgUserAnswers[asgCurrentQuestion] || '').trim();
      const isRight = userVal === q.answer;
      feedbackEl.hidden = false;
      feedbackEl.className = `asg-review-feedback ${isRight ? 'is-correct' : 'is-wrong'}`;
      feedbackEl.textContent = isRight
        ? `✓ Correct! Your answer: ${userVal}`
        : `✕ ${userVal ? `Your answer: ${userVal}` : 'Not answered'} • Correct answer: ${q.answer}`;
    } else {
      feedbackEl.hidden = true;
    }
  }
}

function updateAsgSubmitSummary() {
  const summary = document.getElementById('asgAnsweredSummary');
  if (!summary) return;
  const stats = getAsgStats();
  summary.innerHTML = `You have answered <strong>${stats.answered} out of ${stats.total}</strong> questions.`;
}

function updateAsgResultSummary() {
  const stats = getAsgStats();
  const scoreEl = document.getElementById('asgScoreBig');
  const correctEl = document.getElementById('asgStatCorrect');
  const wrongEl = document.getElementById('asgStatWrong');
  const unansweredEl = document.getElementById('asgStatUnanswered');
  if (scoreEl) scoreEl.textContent = `${stats.score} / ${stats.maxScore}`;
  if (correctEl) correctEl.textContent = `${stats.correct}`;
  if (wrongEl) wrongEl.textContent = `${stats.wrong}`;
  if (unansweredEl) unansweredEl.textContent = `${stats.unanswered}`;
}

function setAssignmentsScreen(screenNum) {
  if (currentAsgScreen === 5) saveCurrentAsgInput();
  currentAsgScreen = screenNum;
  document.querySelectorAll('[data-asg-step]').forEach(pill => {
    const s = parseInt(pill.getAttribute('data-asg-step'), 10);
    pill.classList.toggle('active-pill', s === screenNum);
  });
  document.querySelectorAll('[data-asg-screen]').forEach(panel => {
    const s = parseInt(panel.getAttribute('data-asg-screen'), 10);
    panel.classList.toggle('active-screen', s === screenNum);
  });
  if (screenNum === 5) renderAsgQuestion();
  if (screenNum === 6) updateAsgSubmitSummary();
  if (screenNum === 8) {
    updateAsgResultSummary();
    if (typeof playSound === 'function') playSound('celebration');
    if (typeof triggerConfetti === 'function') triggerConfetti(window.innerWidth / 2, window.innerHeight / 2 - 50);
  }
}

function initAssignmentsFlow() {
  document.querySelectorAll('[data-asg-step]').forEach(pill => {
    pill.addEventListener('click', () => {
      const step = parseInt(pill.getAttribute('data-asg-step'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setAssignmentsScreen(step);
    });
  });

  const btnReset = document.getElementById('btnResetAsgFlow');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (typeof playSound === 'function') playSound('pop');
      asgCurrentQuestion = 0;
      asgUserAnswers = new Array(ASG_QUESTIONS.length).fill('');
      asgReviewMode = false;
      setAssignmentsScreen(1);
    });
  }

  const inputEl = document.getElementById('asgTextInput');
  if (inputEl) {
    inputEl.addEventListener('input', () => {
      asgUserAnswers[asgCurrentQuestion] = inputEl.value.trim();
      const dot = document.querySelector(`#asgDots .asg-dot[data-asg-q="${asgCurrentQuestion}"]`);
      if (dot) dot.classList.toggle('dot-answered', asgUserAnswers[asgCurrentQuestion] !== '');
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('asgNextBtn')?.click();
      }
    });
  }

  document.getElementById('asgDots')?.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-asg-q]');
    if (!dot) return;
    saveCurrentAsgInput();
    asgCurrentQuestion = parseInt(dot.getAttribute('data-asg-q'), 10);
    if (typeof playSound === 'function') playSound('pop');
    renderAsgQuestion();
  });

  document.getElementById('asgPrevBtn')?.addEventListener('click', () => {
    saveCurrentAsgInput();
    if (typeof playSound === 'function') playSound('pop');
    if (asgCurrentQuestion > 0) {
      asgCurrentQuestion--;
      renderAsgQuestion();
    } else {
      setAssignmentsScreen(asgReviewMode ? 8 : 4);
    }
  });

  document.getElementById('asgNextBtn')?.addEventListener('click', () => {
    saveCurrentAsgInput();
    if (typeof playSound === 'function') playSound('pop');
    if (asgCurrentQuestion < ASG_QUESTIONS.length - 1) {
      asgCurrentQuestion++;
      renderAsgQuestion();
    } else {
      setAssignmentsScreen(asgReviewMode ? 8 : 6);
    }
  });

  document.getElementById('asgStartBtn')?.addEventListener('click', () => {
    asgCurrentQuestion = 0;
    asgReviewMode = false;
  });

  document.getElementById('asgReviewAnswersBtn')?.addEventListener('click', () => {
    asgCurrentQuestion = 0;
    asgReviewMode = false;
  });

  document.getElementById('asgViewAnswersBtn')?.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('pop');
    asgCurrentQuestion = 0;
    asgReviewMode = true;
    setAssignmentsScreen(5);
  });

  document.getElementById('asgTryAgainBtn')?.addEventListener('click', () => {
    if (typeof playSound === 'function') playSound('pop');
    asgCurrentQuestion = 0;
    asgUserAnswers = new Array(ASG_QUESTIONS.length).fill('');
    asgReviewMode = false;
    setAssignmentsScreen(4);
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-asg-nav]');
    if (trigger) {
      e.preventDefault();
      const targetScreen = parseInt(trigger.getAttribute('data-asg-nav'), 10);
      if (targetScreen === 5 && !trigger.id) {
        asgReviewMode = false;
      }
      if (typeof playSound === 'function') playSound('pop');
      setAssignmentsScreen(targetScreen);
    }
  });

  renderAsgQuestion();
}

// 2. LIVE CLASSES FLOW
let currentLiveScreen = 1;
function setLiveClassesScreen(screenNum) {
  currentLiveScreen = screenNum;
  document.querySelectorAll('[data-live-step]').forEach(pill => {
    const s = parseInt(pill.getAttribute('data-live-step'), 10);
    pill.classList.toggle('active-pill', s === screenNum);
  });
  document.querySelectorAll('[data-live-screen]').forEach(panel => {
    const s = parseInt(panel.getAttribute('data-live-screen'), 10);
    panel.classList.toggle('active-screen', s === screenNum);
  });
  if (screenNum === 7) {
    if (typeof playSound === 'function') playSound('celebration');
    if (typeof triggerConfetti === 'function') triggerConfetti(window.innerWidth / 2, window.innerHeight / 2 - 50);
  }
}

function initLiveClassesFlow() {
  document.querySelectorAll('[data-live-step]').forEach(pill => {
    pill.addEventListener('click', () => {
      const step = parseInt(pill.getAttribute('data-live-step'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setLiveClassesScreen(step);
    });
  });
  const btnReset = document.getElementById('btnResetLiveFlow');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (typeof playSound === 'function') playSound('pop');
      setLiveClassesScreen(1);
    });
  }
  document.getElementById('liveToggleMic')?.addEventListener('click', function () {
    if (typeof playSound === 'function') playSound('pop');
    this.classList.toggle('is-active-ctrl');
  });
  document.getElementById('liveToggleCam')?.addEventListener('click', function () {
    if (typeof playSound === 'function') playSound('pop');
    this.classList.toggle('is-active-ctrl');
  });
  document.getElementById('liveToggleHand')?.addEventListener('click', function () {
    if (typeof playSound === 'function') playSound('chime');
    this.classList.toggle('is-hand-raised');
  });
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-live-nav]');
    if (trigger) {
      e.preventDefault();
      const targetScreen = parseInt(trigger.getAttribute('data-live-nav'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setLiveClassesScreen(targetScreen);
    }
  });
}

// 3. PROGRESS FLOW
let currentProgScreen = 1;
function setProgressScreen(screenNum) {
  currentProgScreen = screenNum;
  document.querySelectorAll('[data-prog-step]').forEach(pill => {
    const s = parseInt(pill.getAttribute('data-prog-step'), 10);
    pill.classList.toggle('active-pill', s === screenNum);
  });
  document.querySelectorAll('[data-prog-screen]').forEach(panel => {
    const s = parseInt(panel.getAttribute('data-prog-screen'), 10);
    panel.classList.toggle('active-screen', s === screenNum);
  });
  if (screenNum === 9) {
    if (typeof playSound === 'function') playSound('celebration');
    if (typeof triggerConfetti === 'function') triggerConfetti(window.innerWidth / 2, window.innerHeight / 2 - 50);
  }
}

function initProgressFlow() {
  document.querySelectorAll('[data-prog-step]').forEach(pill => {
    pill.addEventListener('click', () => {
      const step = parseInt(pill.getAttribute('data-prog-step'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setProgressScreen(step);
    });
  });
  const btnReset = document.getElementById('btnResetProgFlow');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (typeof playSound === 'function') playSound('pop');
      setProgressScreen(1);
    });
  }
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-prog-nav]');
    if (trigger) {
      e.preventDefault();
      const targetScreen = parseInt(trigger.getAttribute('data-prog-nav'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setProgressScreen(targetScreen);
    }
  });
}

// 4. ACHIEVEMENTS FLOW (9 screens, data-driven)
const AV_STUDENT = 'Aarav S.';
const AV_BADGES = [
  { id: 'quick-learner', name: 'Quick Learner', cat: 'learning', earned: true, icon: 'assets/achievements/icons/badge_quick_learner.png', hero: 'assets/achievements/icons/hero_quick_learner.png', heroText: true, desc: 'Awarded for completing your first chapter!', date: '19 Nov 2026', points: 50 },
  { id: 'quiz-master', name: 'Quiz Master', cat: 'quiz', earned: true, icon: 'assets/achievements/icons/badge_quiz_master.png', hero: 'assets/icons/achievements/badge_quiz_master_3d.png', desc: 'Awarded for scoring 10/10 in a chapter quiz!', date: '16 Nov 2026', points: 40 },
  { id: 'task-completer', name: 'Task Completer', cat: 'assignment', earned: true, icon: 'assets/achievements/icons/badge_task_completer.png', desc: 'Awarded for submitting 5 assignments on time!', date: '14 Nov 2026', points: 30 },
  { id: 'class-star', name: 'Class Star', cat: 'live', earned: true, icon: 'assets/achievements/icons/badge_class_star.png', desc: 'Awarded for joining 5 live classes!', date: '12 Nov 2026', points: 30 },
  { id: 'streak-7', name: '7 Day Streak', cat: 'streak', earned: false, icon: 'assets/achievements/icons/badge_streak_locked.png', desc: 'Learn every day for 7 days in a row.', progress: [5, 7, 'days'], points: 40 },
  { id: 'subject-expert', name: 'Subject Expert', cat: 'learning', earned: false, icon: 'assets/achievements/icons/badge_expert_locked.png', desc: 'Finish every chapter in one subject.', progress: [2, 5, 'chapters'], points: 100 },
  { id: 'top-performer', name: 'Top Performer', cat: 'quiz', earned: false, icon: 'assets/achievements/icons/badge_performer_locked.png', desc: 'Reach Rank #1 on the class leaderboard.', progress: [3, 1, 'rank'], points: 80 },
  { id: 'learning-legend', name: 'Learning Legend', cat: 'special', earned: false, icon: 'assets/achievements/icons/badge_legend_locked.png', hero: 'assets/icons/achievements/badge_crown_special_3d.png', desc: 'Reach Level 10 and earn every badge.', progress: [5, 10, 'level'], points: 200 }
];
const AV_CAT_NAMES = { all: 'My Badges', learning: 'Learning Badges', quiz: 'Quiz Badges', assignment: 'Assignment Badges', live: 'Live Class Badges', streak: 'Streak Badges', special: 'Special Badges' };
const AV_CERTS = [
  { title: 'Maths – Chapter Completion', detail: 'for completing Chapter 1: Numbers and Place Value', date: '19 Nov 2026' },
  { title: 'Quiz Excellence', detail: 'for scoring 10 / 10 in the Numbers Chapter Quiz', date: '16 Nov 2026' },
  { title: 'Assignment Star', detail: 'for submitting every assignment on time this month', date: '12 Nov 2026' }
];
const AV_LEADERBOARD = {
  class: [
    ['Arjun K.', 'assets/icons/achievements/avatar_arjun.png', 1450],
    ['Hasmitha R.', 'assets/icons/achievements/avatar_hasmitha.png', 1320],
    [AV_STUDENT, 'assets/characters/aarav_avatar.png', 1250, true],
    ['Divya M.', 'assets/icons/achievements/avatar_divya.png', 1180],
    ['Rohit P.', 'assets/icons/achievements/avatar_rohit.png', 1100]
  ],
  school: [
    ['Meera S.', 'assets/icons/achievements/avatar_divya.png', 2140],
    ['Arjun K.', 'assets/icons/achievements/avatar_arjun.png', 1450],
    ['Kavin S.', 'assets/icons/achievements/avatar_kavin.png', 1390],
    ['Hasmitha R.', 'assets/icons/achievements/avatar_hasmitha.png', 1320],
    [AV_STUDENT, 'assets/characters/aarav_avatar.png', 1250, true]
  ],
  all: [
    ['Ananya V.', 'assets/icons/achievements/avatar_hasmitha.png', 3020],
    ['Rahul D.', 'assets/icons/achievements/avatar_rohit.png', 2875],
    ['Meera S.', 'assets/icons/achievements/avatar_divya.png', 2140],
    ['Vikram T.', 'assets/icons/achievements/avatar_kavin.png', 1980],
    ['Arjun K.', 'assets/icons/achievements/avatar_arjun.png', 1450]
  ]
};
const AV_MY_RANK = { class: 3, school: 5, all: 48 };

let currentAchScreen = 1;
const avState = { filter: 'all', cat: 'all', scope: 'class' };

function setAchievementsScreen(screenNum) {
  currentAchScreen = screenNum;
  document.querySelectorAll('[data-ach-screen]').forEach(panel => {
    panel.classList.toggle('active-screen', parseInt(panel.getAttribute('data-ach-screen'), 10) === screenNum);
  });
  if (screenNum === 3) avRenderBadges();
  if (screenNum === 9) {
    if (typeof playSound === 'function') playSound('celebration');
    if (typeof triggerConfetti === 'function') triggerConfetti(window.innerWidth / 2, window.innerHeight / 2 - 50);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function avFmt(n) { return n.toLocaleString('en-IN'); }

function avRenderBadges() {
  const grid = document.getElementById('avBadgeGrid');
  if (!grid) return;
  const list = AV_BADGES.filter(b =>
    (avState.cat === 'all' || b.cat === avState.cat) &&
    (avState.filter === 'all' || (avState.filter === 'earned' ? b.earned : !b.earned)));
  grid.innerHTML = list.map(b => `
    <button class="av-badge ${b.earned ? 'is-earned' : 'is-locked'}" data-av-action="badge" data-badge="${b.id}">
      <span class="av-badge-corner">${b.earned
        ? '<img src="assets/achievements/ach_circle_check.png" alt="Earned">'
        : '<img src="assets/achievements/ach_padlock_silver.png" alt="Locked">'}</span>
      <img src="${b.icon}" alt="" class="av-badge-img">
      <span class="av-badge-name">${b.name}</span>
    </button>`).join('');
  document.getElementById('avBadgeEmpty').hidden = list.length > 0;
  document.getElementById('avBadgesCrumb').textContent = AV_CAT_NAMES[avState.cat];
  document.querySelectorAll('#achScreen3 .av-filter').forEach(f =>
    f.classList.toggle('is-active', f.getAttribute('data-filter') === avState.filter));
}

function avShowBadge(id) {
  const b = AV_BADGES.find(x => x.id === id);
  if (!b) return;
  const hero = document.getElementById('avDetailHero');
  hero.classList.toggle('is-locked', !b.earned);
  hero.classList.toggle('has-wreath', !!b.hero);
  hero.classList.toggle('hero-has-text', !!b.heroText);
  document.getElementById('avDetailImg').src = b.hero || b.icon;
  document.getElementById('avDetailRibbon').textContent = b.name;
  document.getElementById('avDetailTitle').textContent = b.name;
  const status = document.getElementById('avDetailStatus');
  if (b.earned) {
    status.innerHTML = '<img src="assets/achievements/icons/pill_earned.png" alt="Earned" class="av-earned-img">';
    status.className = 'av-status-pill pill-img';
  } else {
    status.textContent = '🔒 Locked';
    status.className = 'av-status-pill pill-locked';
  }
  document.getElementById('avDetailDesc').textContent = b.desc;
  const box = document.getElementById('avDetailBox');
  if (b.earned) {
    box.innerHTML = `
      <div class="av-detail-row"><img src="assets/achievements/icons/icon_calendar.png" alt=""><span>Earned On :</span><strong>${b.date}</strong></div>
      <div class="av-detail-row"><img src="assets/achievements/icons/icon_star.png" alt=""><span>Points :</span><strong>+${b.points}</strong></div>`;
  } else {
    const [have, need, unit] = b.progress;
    const pct = unit === 'rank' ? 50 : Math.round(have / need * 100);
    const label = unit === 'rank' ? `You are Rank #${have} — reach #1!` : `${have} of ${need} ${unit}`;
    box.innerHTML = `
      <div class="av-detail-row"><img src="assets/achievements/icons/cat_quiz.png" alt=""><span>Progress :</span><strong>${label}</strong></div>
      <div class="av-bar"><div class="av-bar-fill" style="width:${pct}%"></div></div>
      <div class="av-detail-row"><img src="assets/achievements/icons/icon_star.png" alt=""><span>Reward :</span><strong>+${b.points} points</strong></div>`;
  }
  setAchievementsScreen(4);
  if (b.earned && typeof playSound === 'function') playSound('chime');
}

function avRenderCerts() {
  const list = document.getElementById('avCertList');
  if (!list) return;
  list.innerHTML = AV_CERTS.map((c, i) => `
    <div class="av-cert-row">
      <img src="assets/achievements/icons/cert_list_icon.png" alt="" class="av-cert-icon">
      <div class="av-cert-text"><strong>${c.title}</strong><span>Issued on : ${c.date}</span></div>
      <button class="av-cert-btn view" data-av-action="cert-view" data-cert="${i}"><img src="assets/achievements/icons/icon_view.png" alt="" class="av-btn-ico">View</button>
      <button class="av-cert-btn download" data-av-action="cert-download" data-cert="${i}" aria-label="Download ${c.title}"><img src="assets/achievements/icons/icon_download.png" alt="" class="av-btn-ico-lg"></button>
    </div>`).join('');
}

function avRenderLeaderboard() {
  const rows = AV_LEADERBOARD[avState.scope];
  const medals = ['medal_rank_1', 'medal_rank_2', 'medal_rank_3'];
  document.getElementById('avLbRows').innerHTML = rows.map((r, i) => {
    const rank = i < 3
      ? `<img src="assets/icons/achievements/${medals[i]}.png" alt="${i + 1}" class="av-medal">`
      : `<span class="av-rank-num">${i + 1}</span>`;
    return `<div class="av-lb-row ${r[3] ? 'is-me' : ''}">
      <span class="av-lb-rank">${rank}</span>
      <span class="av-lb-student"><span class="av-avatar"><img src="${r[1]}" alt=""></span>${r[0]}${r[3] ? ' <em>(You)</em>' : ''}</span>
      <span class="av-lb-points">${avFmt(r[2])}</span>
    </div>`;
  }).join('');
  document.getElementById('avMyRank').innerHTML = `
    <span class="av-avatar"><img src="assets/characters/aarav_avatar.png" alt=""></span>
    <strong>My Rank : ${AV_MY_RANK[avState.scope]}</strong>
    <span class="av-my-points">1,250 Points</span>`;
  document.querySelectorAll('#achScreen7 .av-tab').forEach(t =>
    t.classList.toggle('is-active', t.getAttribute('data-scope') === avState.scope));
}

function avCertCanvas(cert) {
  const c = document.createElement('canvas');
  c.width = 1400; c.height = 990;
  const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, c.width, c.height);
  g.lineWidth = 28; g.strokeStyle = '#7c3aed'; g.strokeRect(30, 30, c.width - 60, c.height - 60);
  g.lineWidth = 6; g.strokeStyle = '#f5b301'; g.strokeRect(70, 70, c.width - 140, c.height - 140);
  g.textAlign = 'center';
  g.fillStyle = '#2b1055'; g.font = 'bold 84px Fredoka, Nunito, Arial, sans-serif';
  g.fillText('Certificate of Achievement', c.width / 2, 230);
  g.fillStyle = '#7c3aed'; g.font = 'bold 54px Fredoka, Nunito, Arial, sans-serif';
  g.fillText(cert.title, c.width / 2, 330);
  g.fillStyle = '#475569'; g.font = '36px Nunito, Arial, sans-serif';
  g.fillText('This certificate is proudly presented to', c.width / 2, 440);
  g.fillStyle = '#1e144a'; g.font = 'bold 92px Fredoka, Nunito, Arial, sans-serif';
  g.fillText(AV_STUDENT, c.width / 2, 560);
  g.fillStyle = '#475569'; g.font = '36px Nunito, Arial, sans-serif';
  g.fillText(cert.detail, c.width / 2, 640);
  g.fillText('Issued on ' + cert.date + '  •  Learning Universe LMS', c.width / 2, 820);
  g.font = '90px serif'; g.fillText('🏅', c.width / 2, 760);
  return c;
}

function avViewCert(i) {
  const cert = AV_CERTS[i];
  const modal = document.getElementById('lms-modal');
  const title = document.getElementById('modal-header-title');
  const body = document.getElementById('modal-body-desc');
  if (!modal || !title || !body) return;
  title.textContent = '🏆 ' + cert.title;
  body.innerHTML = `<img src="${avCertCanvas(cert).toDataURL('image/png')}" alt="${cert.title} certificate" style="width:100%;border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.15);margin-top:6px;">`;
  modal.classList.add('active');
  if (typeof playSound === 'function') playSound('celebration');
}

function avDownloadCert(i) {
  const cert = AV_CERTS[i];
  const link = document.createElement('a');
  link.download = 'Certificate - ' + cert.title.replace(/\s*–\s*/g, ' - ').replace(/[^\w\s-]/g, '') + '.png';
  link.href = avCertCanvas(cert).toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (typeof playSound === 'function') playSound('chime');
}

function initAchievementsFlow() {
  avRenderBadges();
  avRenderCerts();
  avRenderLeaderboard();
  const earned = AV_BADGES.filter(b => b.earned).length;
  const dash = document.getElementById('avDashBadges');
  if (dash) dash.textContent = `${earned} of ${AV_BADGES.length} badges earned`;
  const sum = document.getElementById('avSumBadges');
  if (sum) sum.textContent = earned;

  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-ach-nav]');
    if (nav) {
      e.preventDefault();
      if (typeof playSound === 'function') playSound('pop');
      setAchievementsScreen(parseInt(nav.getAttribute('data-ach-nav'), 10));
      return;
    }
    const btn = e.target.closest('#view-achievements [data-av-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-av-action');
    if (typeof playSound === 'function' && action !== 'badge') playSound('pop');
    if (action === 'category') {
      avState.cat = btn.getAttribute('data-cat');
      avState.filter = 'all';
      setAchievementsScreen(3);
    } else if (action === 'filter') {
      avState.filter = btn.getAttribute('data-filter');
      avRenderBadges();
    } else if (action === 'badge') {
      avShowBadge(btn.getAttribute('data-badge'));
    } else if (action === 'lb-tab') {
      avState.scope = btn.getAttribute('data-scope');
      avRenderLeaderboard();
    } else if (action === 'cert-view') {
      avViewCert(parseInt(btn.getAttribute('data-cert'), 10));
    } else if (action === 'cert-download') {
      avDownloadCert(parseInt(btn.getAttribute('data-cert'), 10));
    }
  });
}

// 5. AI STUDY BUDDY FLOW
let currentAiScreen = 1;
function setAiBuddyScreen(screenNum) {
  currentAiScreen = screenNum;
  document.querySelectorAll('[data-ai-step]').forEach(pill => {
    const s = parseInt(pill.getAttribute('data-ai-step'), 10);
    pill.classList.toggle('active-pill', s === screenNum);
  });
  document.querySelectorAll('[data-ai-screen]').forEach(panel => {
    const s = parseInt(panel.getAttribute('data-ai-screen'), 10);
    panel.classList.toggle('active-screen', s === screenNum);
  });
}

function initAiBuddyFlow() {
  document.querySelectorAll('[data-ai-step]').forEach(pill => {
    pill.addEventListener('click', () => {
      const step = parseInt(pill.getAttribute('data-ai-step'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setAiBuddyScreen(step);
    });
  });
  const btnReset = document.getElementById('btnResetAiFlow');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (typeof playSound === 'function') playSound('pop');
      setAiBuddyScreen(1);
    });
  }
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-ai-nav]');
    if (trigger) {
      e.preventDefault();
      const targetScreen = parseInt(trigger.getAttribute('data-ai-nav'), 10);
      if (typeof playSound === 'function') playSound('pop');
      setAiBuddyScreen(targetScreen);
    }
  });

  // Chat message sending
  const chatInput = document.querySelector('.ai-chat-input');
  const sendBtn = document.querySelector('.ai-send-btn');
  const chatContainer = document.getElementById('aiChatMsgContainer');

  function sendAiMessage() {
    if (!chatInput || !chatContainer) return;
    const text = chatInput.value.trim();
    if (!text) return;
    if (typeof playSound === 'function') playSound('pop');

    // Append user message
    const userRow = document.createElement('div');
    userRow.className = 'chat-bubble-row user-row';
    userRow.innerHTML = `
      <div class="chat-speech-bubble user-bubble">${text}</div>
      <div class="chat-avatar-circ user-avatar">👦</div>
    `;
    chatContainer.appendChild(userRow);
    chatInput.value = '';
    chatContainer.scrollTop = chatContainer.scrollHeight;

    // Simulate smart AI response
    setTimeout(() => {
      if (typeof playSound === 'function') playSound('pop');
      const botRow = document.createElement('div');
      botRow.className = 'chat-bubble-row bot-row';
      botRow.innerHTML = `
        <div class="chat-avatar-circ">🤖</div>
        <div class="chat-speech-bubble bot-bubble">
          Super question! 🌟 Let's solve it step-by-step together! You can click "Show Visual Steps" or "Practice a Problem" above to master it!
        </div>
      `;
      chatContainer.appendChild(botRow);
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }, 700);
  }

  if (sendBtn) {
    sendBtn.addEventListener('click', sendAiMessage);
  }
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendAiMessage();
      }
    });
  }
}

// Reset Game Practice so no answer is pre-selected when the screen opens
function resetGamePractice() {
  document.querySelectorAll('.game-opt-card').forEach(c => {
    c.classList.remove('opt-correct-glow', 'opt-wrong', 'opt-shake');
    c.setAttribute('aria-pressed', 'false');
  });
  const scoreEl = document.getElementById('gamePracticeScore');
  if (scoreEl) scoreEl.innerText = 'Score: 2 / 5';
  const feedbackEl = document.getElementById('gameFeedbackMsg');
  if (feedbackEl) {
    feedbackEl.textContent = 'Tap the right answer!';
    feedbackEl.className = 'game-feedback-msg';
  }
  const btnContinueGame = document.getElementById('btnContinueGame');
  if (btnContinueGame) btnContinueGame.style.display = 'none';
}

// ==========================================================================
// FIT-TO-FRAME: on laptops/desktops every flow screen (My Learning, Quizzes,
// Assignments, Live Classes, Progress, Achievements, AI Buddy) fits inside
// the window with no page scrollbar. Screens taller than the frame are
// scaled down evenly. Home and phones/tablets keep normal scrolling.
// ==========================================================================
(function initFitFrame() {
  const MIN_SCALE = 0.6;
  let queued = false;

  function fitActiveView() {
    queued = false;
    const html = document.documentElement;
    const viewport = document.querySelector('.dashboard-viewport');
    const panel = document.querySelector('.main-dashboard-panel');
    if (!viewport || !panel) return;
    const view = panel.querySelector('.app-view.active');

    document.querySelectorAll('.app-view').forEach(v => {
      if (v !== view && v.style.zoom) v.style.zoom = '';
    });

    const enabled = window.innerWidth > 992 && viewport.classList.contains('subview-active');
    html.classList.toggle('fit-frame', enabled);
    if (!view) return;
    if (!enabled) {
      if (view.style.zoom) view.style.zoom = '';
      return;
    }

    view.style.zoom = '';
    const availH = panel.clientHeight;
    const availW = panel.clientWidth;
    const needH = Math.max(view.scrollHeight, view.getBoundingClientRect().height);
    const needW = Math.max(view.scrollWidth, availW);
    let scale = Math.min(1, availH / needH, availW / needW);

    if (scale < 0.999) {
      scale = Math.max(MIN_SCALE, Math.floor(scale * 1000) / 1000);
      view.style.zoom = String(scale);
      // second pass in case rounding or wrapped text still overflows
      if (panel.scrollHeight > panel.clientHeight + 1 && scale > MIN_SCALE) {
        const extra = panel.clientHeight / panel.scrollHeight;
        view.style.zoom = String(Math.max(MIN_SCALE, Math.floor(scale * extra * 1000) / 1000));
      }
    }
    panel.scrollTop = 0;
  }

  function queueFit() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(fitActiveView);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const panel = document.querySelector('.main-dashboard-panel');
    const viewport = document.querySelector('.dashboard-viewport');
    if (!panel || !viewport) return;

    const isElement = n => n.nodeType === 1;
    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'attributes') {
          // ignore the zoom we set ourselves
          if (m.attributeName === 'style' && m.target.classList && m.target.classList.contains('app-view')) continue;
          queueFit();
          return;
        }
        if (m.type === 'childList' && ([...m.addedNodes].some(isElement) || [...m.removedNodes].some(isElement))) {
          queueFit();
          return;
        }
      }
    });
    observer.observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    observer.observe(viewport, { attributes: true, attributeFilter: ['class'] });

    // images and web fonts change heights after they load
    panel.addEventListener('load', queueFit, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
    window.addEventListener('resize', queueFit);
    queueFit();
  });

  window.fitActiveView = fitActiveView;
})();

// My Learning landing: subject cards open the chapter list
document.addEventListener('click', (e) => {
  const card = e.target.closest('[data-learn-subject]');
  if (!card) return;
  playSound('chime');
  switchView('chapter-list');
});
