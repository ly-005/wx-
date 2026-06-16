App({
  globalData: {
    userInfo: null,
    tasks: [],
    stars: 0,
    dailyRewardRecord: {},
    decorations: []
  },
  onLaunch: function () {
    this.loadTasks()
    this.loadStars()
    this.loadDecorations()
  },
  loadTasks: function () {
    try {
      const tasks = wx.getStorageSync('tasks')
      if (tasks) {
        this.globalData.tasks = JSON.parse(tasks)
      }
    } catch (e) {
      console.error('加载任务失败', e)
    }
  },
  saveTasks: function (tasks) {
    try {
      this.globalData.tasks = tasks
      wx.setStorageSync('tasks', JSON.stringify(tasks))
    } catch (e) {
      console.error('保存任务失败', e)
    }
  },
  loadStars: function () {
    try {
      const stars = wx.getStorageSync('stars')
      const dailyRewardRecord = wx.getStorageSync('dailyRewardRecord')
      if (stars) {
        this.globalData.stars = parseInt(stars)
      }
      if (dailyRewardRecord) {
        this.globalData.dailyRewardRecord = JSON.parse(dailyRewardRecord)
      }
    } catch (e) {
      console.error('加载星星失败', e)
    }
  },
  saveStars: function () {
    try {
      wx.setStorageSync('stars', this.globalData.stars.toString())
      wx.setStorageSync('dailyRewardRecord', JSON.stringify(this.globalData.dailyRewardRecord))
    } catch (e) {
      console.error('保存星星失败', e)
    }
  },
  loadDecorations: function () {
    try {
      const decorations = wx.getStorageSync('decorations')
      if (decorations) {
        this.globalData.decorations = JSON.parse(decorations)
      }
    } catch (e) {
      console.error('加载装饰失败', e)
    }
  },
  saveDecorations: function () {
    try {
      wx.setStorageSync('decorations', JSON.stringify(this.globalData.decorations))
    } catch (e) {
      console.error('保存装饰失败', e)
    }
  },
  getStars: function () {
    return this.globalData.stars
  },
  addStars: function (amount) {
    this.globalData.stars += amount
    this.saveStars()
    return this.globalData.stars
  },
  spendStars: function (amount) {
    if (this.globalData.stars >= amount) {
      this.globalData.stars -= amount
      this.saveStars()
      return true
    }
    return false
  },
  getCurrentOutfit: function () {
    const outfit = wx.getStorageSync('currentOutfit')
    if (outfit) {
      return JSON.parse(outfit)
    }
    return { id: 0, icon: '✨', name: '默认主题' }
  },
  setCurrentOutfit: function (outfit) {
    wx.setStorageSync('currentOutfit', JSON.stringify(outfit))
  },
  getUserCollections: function () {
    const collections = wx.getStorageSync('userCollections')
    if (collections) {
      return JSON.parse(collections)
    }
    return []
  },
  addToCollection: function (item) {
    const collections = this.getUserCollections()
    if (!collections.find(c => c.id === item.id)) {
      collections.push(item)
      wx.setStorageSync('userCollections', JSON.stringify(collections))
    }
  },
  isInCollection: function (itemId) {
    const collections = this.getUserCollections()
    return collections.some(c => c.id === itemId)
  },
  getNewUserBonusStatus: function () {
    const status = wx.getStorageSync('newUserBonusClaimed')
    return status === 'true'
  },
  setNewUserBonusClaimed: function () {
    wx.setStorageSync('newUserBonusClaimed', 'true')
  },
  getTimeSlot: function (timeStr) {
    if (!timeStr) return 'morning'
    const hour = parseInt(timeStr.split(':')[0])
    if (hour >= 0 && hour < 8) return 'morning'
    if (hour >= 8 && hour < 16) return 'afternoon'
    return 'evening'
  },
  
  getTimeSlotName: function (slot) {
    const names = {
      morning: '早晨 (0-8点)',
      afternoon: '正午 (8-16点)',
      evening: '晚上 (16-24点)'
    }
    return names[slot] || '早晨'
  },
  
  getTaskReward: function (task) {
    return task.completedStars || 5
  },
  
  checkTimeSlotReward: function (slot) {
    const today = new Date().toISOString().split('T')[0]
    if (!this.globalData.dailyRewardRecord[today]) {
      this.globalData.dailyRewardRecord[today] = {}
    }
    return !this.globalData.dailyRewardRecord[today][slot]
  },
  
  claimTimeSlotReward: function (slot) {
    const today = new Date().toISOString().split('T')[0]
    if (!this.globalData.dailyRewardRecord[today]) {
      this.globalData.dailyRewardRecord[today] = {}
    }
    
    if (this.globalData.dailyRewardRecord[today][slot]) {
      return { success: false, reason: '该时间段奖励已领取' }
    }
    
    this.globalData.dailyRewardRecord[today][slot] = {
      claimed: true,
      time: new Date().toISOString()
    }
    
    const reward = 5
    this.addStars(reward)
    
    return { success: true, reward: reward, totalStars: this.globalData.stars, slot: slot }
  },
  checkDailyReward: function () {
    return { canReward: false, reason: '完成任务即可获得星星奖励' }
  },
  claimDailyReward: function () {
    return { success: false, reason: '完成任务即可获得星星奖励' }
  },
  getAllTasks: function () {
    return this.globalData.tasks
  },
  getTodayTasks: function () {
    const today = new Date().toISOString().split('T')[0]
    return this.globalData.tasks.filter(task => task.date === today)
  },
  getTaskById: function (id) {
    return this.globalData.tasks.find(task => task.id === id)
  },
  addTask: function (task) {
    const newTask = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      completed: false,
      ...task
    }
    const tasks = [...this.globalData.tasks, newTask]
    this.saveTasks(tasks)
    return newTask
  },
  updateTask: function (id, updates) {
    const tasks = this.globalData.tasks.map(task =>
      task.id === id ? { ...task, ...updates } : task
    )
    this.saveTasks(tasks)
    return tasks.find(task => task.id === id)
  },
  deleteTask: function (id) {
    const tasks = this.globalData.tasks.filter(task => task.id !== id)
    this.saveTasks(tasks)
  },
  toggleTask: function (id) {
    const task = this.getTaskById(id)
    if (task) {
      const newCompleted = !task.completed
      const updatedTask = this.updateTask(id, { completed: newCompleted })
      
      if (newCompleted && !task.completedStars) {
        const reward = this.getTaskReward(task)
        this.addStars(reward)
        updatedTask.completedStars = reward
        this.saveTasks([...this.globalData.tasks])
        return { task: updatedTask, reward: reward, totalStars: this.globalData.stars }
      } else if (!newCompleted && task.completedStars) {
        this.spendStars(task.completedStars)
        updatedTask.completedStars = 0
        this.saveTasks([...this.globalData.tasks])
        return { task: updatedTask, reward: -task.completedStars, totalStars: this.globalData.stars }
      }
      
      return { task: updatedTask, reward: 0, totalStars: this.globalData.stars }
    }
    return null
  }
})