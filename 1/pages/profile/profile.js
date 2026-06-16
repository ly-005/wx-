const app = getApp()

Page({
  data: {
    userName: '小太阳',
    userLevel: 5,
    streakDays: 15,
    totalStars: 128,
    completedTasks: 86,
    perfectDays: 10,
    currentOutfit: { id: 0, icon: '✨', name: '默认主题' },
    achievements: [
      { id: 1, icon: '🌟', name: '初来乍到', desc: '完成第一个任务', unlocked: true },
      { id: 2, icon: '🔥', name: '连续打卡', desc: '连续打卡7天', unlocked: true },
      { id: 3, icon: '⭐', name: '星星收集者', desc: '累计获得100颗星星', unlocked: true },
      { id: 4, icon: '🏆', name: '完美一周', desc: '一周内每天完成所有任务', unlocked: false },
      { id: 5, icon: '💎', name: '月度冠军', desc: '一个月内完成所有任务', unlocked: false },
      { id: 6, icon: '👑', name: '任务大师', desc: '完成100个任务', unlocked: false }
    ],
    collections: [],
    showAchievementModal: false,
    selectedAchievement: null
  },

  onLoad: function () {
    this.loadUserData()
  },

  onShow: function () {
    this.loadUserData()
  },

  loadUserData: function () {
    const stars = app.getStars()
    const tasks = app.getAllTasks()
    const completedTasks = tasks.filter(t => t.completed).length
    
    const perfectDays = this.calculatePerfectDays(tasks)
    const streakDays = this.calculateStreakDays(tasks)
    const userLevel = this.calculateLevel(stars, completedTasks)
    
    const currentOutfit = app.getCurrentOutfit()
    const collections = app.getUserCollections()
    
    console.log('=== Profile Load ===')
    console.log('Current Outfit:', currentOutfit)
    console.log('Outfit ID:', currentOutfit ? currentOutfit.id : 'null')
    
    const isSakuraTheme = currentOutfit && currentOutfit.id === 'theme1'
    
    console.log('Is Sakura Theme:', isSakuraTheme)
    
    const achievements = [
      { id: 1, icon: '🌟', name: '初来乍到', desc: '完成第一个任务', unlocked: true },
      { id: 2, icon: '🔥', name: '连续打卡', desc: '连续打卡7天', unlocked: true },
      { id: 3, icon: '⭐', name: '星星收集者', desc: '累计获得100颗星星', unlocked: true },
      { id: 4, icon: '🏆', name: '完美一周', desc: '一周内每天完成所有任务', unlocked: false },
      { id: 5, icon: '💎', name: '月度冠军', desc: '一个月内完成所有任务', unlocked: false },
      { id: 6, icon: '👑', name: '任务大师', desc: '完成100个任务', unlocked: false }
    ]
    
    const unlockedCount = achievements.filter(a => a.unlocked).length
    
    this.setData({
      totalStars: stars,
      completedTasks: completedTasks,
      perfectDays: perfectDays,
      streakDays: streakDays,
      userLevel: userLevel,
      currentOutfit: currentOutfit,
      collections: collections,
      isSakuraTheme: isSakuraTheme,
      achievements: achievements,
      unlockedCount: unlockedCount
    }, () => {
      console.log('Data set complete. isSakuraTheme:', this.data.isSakuraTheme)
    })
    
    if (isSakuraTheme) {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#FFB6C1'
      })
    } else {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#FF69B4'
      })
    }
    
    this.checkNewUserBonus()
  },
  
  checkNewUserBonus: function () {
    const hasClaimedBonus = app.getNewUserBonusStatus()
    if (!hasClaimedBonus) {
      wx.showModal({
        title: '🎁 新用户福利',
        content: '恭喜你成为新用户！可免费领取价值50星星的装扮一件！',
        confirmText: '去领取',
        cancelText: '稍后',
        success: (res) => {
          if (res.confirm) {
            this.goToShop()
          }
        }
      })
    }
  },
  
  goToShop: function () {
    wx.switchTab({
      url: '/pages/shop/shop'
    })
  },
  
  calculatePerfectDays: function (tasks) {
    const tasksByDate = {}
    
    tasks.forEach(task => {
      const date = task.date
      if (!tasksByDate[date]) {
        tasksByDate[date] = { total: 0, completed: 0 }
      }
      tasksByDate[date].total++
      if (task.completed) {
        tasksByDate[date].completed++
      }
    })
    
    let perfectDays = 0
    Object.values(tasksByDate).forEach(day => {
      if (day.total > 0 && day.completed === day.total) {
        perfectDays++
      }
    })
    
    return perfectDays
  },
  
  calculateStreakDays: function (tasks) {
    const completedDates = new Set()
    tasks.forEach(task => {
      if (task.completed) {
        completedDates.add(task.date)
      }
    })
    
    if (completedDates.size === 0) return 0
    
    const sortedDates = Array.from(completedDates).sort()
    let streak = 1
    let maxStreak = 1
    
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1])
      const currDate = new Date(sortedDates[i])
      const diffDays = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        streak++
        maxStreak = Math.max(maxStreak, streak)
      } else {
        streak = 1
      }
    }
    
    return maxStreak
  },
  
  calculateLevel: function (stars, completedTasks) {
    const experience = stars * 10 + completedTasks * 5
    const level = Math.floor(experience / 100) + 1
    return Math.min(level, 99)
  },

  showAchievementDetail: function (e) {
    const achievement = e.currentTarget.dataset.achievement
    this.setData({
      showAchievementModal: true,
      selectedAchievement: achievement
    })
  },

  hideAchievementModal: function () {
    this.setData({
      showAchievementModal: false,
      selectedAchievement: null
    })
  },

  stopPropagation: function () {},
  
  testSakuraTheme: function () {
    const sakuraOutfit = { id: 'theme1', icon: '🌸', name: '樱花主题' }
    app.setCurrentOutfit(sakuraOutfit)
    wx.showToast({
      title: '已切换为樱花主题',
      icon: 'success'
    })
    this.loadUserData()
  },
  
  testDefaultTheme: function () {
    const defaultOutfit = { id: 0, icon: '✨', name: '默认主题' }
    app.setCurrentOutfit(defaultOutfit)
    wx.showToast({
      title: '已切换为默认主题',
      icon: 'success'
    })
    this.loadUserData()
  }
})
