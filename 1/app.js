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
  checkDailyReward: function () {
    const today = new Date().toISOString().split('T')[0]
    const todayTasks = this.getTodayTasks()
    const completedTasks = todayTasks.filter(t => t.completed)
    
    if (completedTasks.length === 0) {
      return { canReward: false, reason: '还没有完成任务哦' }
    }
    
    if (this.globalData.dailyRewardRecord[today]) {
      return { canReward: false, reason: '今天已经领取过奖励了' }
    }
    
    return { canReward: true, completedCount: completedTasks.length }
  },
  claimDailyReward: function () {
    const check = this.checkDailyReward()
    if (!check.canReward) {
      return { success: false, reason: check.reason }
    }
    
    const today = new Date().toISOString().split('T')[0]
    const reward = 10
    
    this.globalData.dailyRewardRecord[today] = {
      claimed: true,
      reward: reward,
      time: new Date().toISOString()
    }
    
    this.addStars(reward)
    
    return { success: true, reward: reward, totalStars: this.globalData.stars }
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
      return this.updateTask(id, { completed: !task.completed })
    }
    return null
  }
})