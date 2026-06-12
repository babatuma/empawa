import confetti from 'canvas-confetti';
import { analytics } from './analytics';

// Celebration effect for first-time actions
export function triggerConfetti(type: 'success' | 'achievement' | 'milestone' = 'success') {
  switch (type) {
    case 'success':
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#6ee7b7']
      });
      break;
      
    case 'achievement':
      confetti({
        particleCount: 150,
        spread: 90,
        startVelocity: 30,
        origin: { y: 0.5 },
        colors: ['#f59e0b', '#fbbf24', '#fcd34d']
      });
      break;
      
    case 'milestone':
      // Fireworks effect
      const duration = 2000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
      
      function randomInRange(min: number, max: number) {
        return Math.random() * (max - min) + min;
      }
      
      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        
        if (timeLeft <= 0) {
          return clearInterval(interval);
        }
        
        const particleCount = 50 * (timeLeft / duration);
        
        confetti(Object.assign({}, defaults, {
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
          colors: ['#8b5cf6', '#a78bfa', '#c4b5fd']
        }));
        
        confetti(Object.assign({}, defaults, {
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
          colors: ['#ec4899', '#f472b6', '#f9a8d4']
        }));
      }, 250);
      break;
  }
}

// Check if this is a first-time action for the user
export function checkFirstTimeAction(action: string, userId?: number): boolean {
  if (!userId) return false;
  
  const storageKey = `first_time_${action}_${userId}`;
  const hasPerformed = localStorage.getItem(storageKey);
  
  if (!hasPerformed) {
    localStorage.setItem(storageKey, 'true');
    return true;
  }
  
  return false;
}

// Mark action as performed
export function markActionPerformed(action: string, userId?: number) {
  if (!userId) return;
  const storageKey = `first_time_${action}_${userId}`;
  localStorage.setItem(storageKey, 'true');
}

// Handle achievement unlock with confetti and analytics
export async function unlockAchievement(
  achievementType: string,
  achievementName: string,
  coinsEarned: number = 0,
  userId?: number
) {
  // Trigger celebration confetti
  triggerConfetti('achievement');
  
  // Track achievement unlock analytics
  await analytics.logAchievementUnlocked(achievementType, achievementName);
  
  // Track coins earned analytics if applicable
  if (coinsEarned > 0) {
    await analytics.logCoinsEarned(achievementName, coinsEarned);
  }
  
  // Mark action as performed if userId provided
  if (userId) {
    markActionPerformed(`achievement_${achievementType}`, userId);
  }
}

// Handle coin earning with analytics tracking
export async function earnCoins(action: string, amount: number) {
  // Track coins earned analytics
  await analytics.logCoinsEarned(action, amount);
}

// Check and reward streak achievements
export function checkStreakRewards(streakDays: number, userId?: number): boolean {
  if (!userId) return false;

  let rewardTriggered = false;

  // 3-day streak reward
  if (streakDays === 3 && checkFirstTimeAction('streak_3_day', userId)) {
    unlockAchievement('streak_3_day', '3-Day Streak', 15, userId);
    console.log('🔥 3-Day Streak! +15 Empawa Coins earned!');
    rewardTriggered = true;
  }

  // 7-day streak reward
  if (streakDays === 7 && checkFirstTimeAction('streak_7_day', userId)) {
    unlockAchievement('streak_7_day', '7-Day Streak', 50, userId);
    console.log('🔥🔥 7-Day Streak! +50 Empawa Coins earned!');
    rewardTriggered = true;
  }

  // Weekly streak milestones (14, 21, 30 days)
  if (streakDays === 14 && checkFirstTimeAction('streak_14_day', userId)) {
    unlockAchievement('streak_14_day', '2-Week Streak', 100, userId);
    console.log('🔥🔥🔥 2-Week Streak! +100 Empawa Coins earned!');
    rewardTriggered = true;
  }

  return rewardTriggered;
}