const app = getApp()

Page({
  data: {
    groupedTasks: [],
    totalTasks: 0,
    completedTasks: 0,
    completionRate: 0
  },

  onLoad: function () {
    this.loadHistory()
  },

  onShow: function () {
    this.loadHistory()
  },

  loadHistory: function () {
    const tasks = app.globalData.tasks

    const groupedTasks = this.groupTasksByDate(tasks)
    const totalTasks = app.globalData.tasks.length
    const completedTasks = app.globalData.tasks.filter(t => t.completed).length
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    this.setData({
      groupedTasks,
      totalTasks,
      completedTasks,
      completionRate
    })
  },

  groupTasksByDate: function (tasks) {
    const groups = {}
    
    tasks.forEach(task => {
      if (!groups[task.date]) {
        groups[task.date] = []
      }
      groups[task.date].push(task)
    })

    const sortedDates = Object.keys(groups).sort((a, b) => new Date(b) - new Date(a))

    return sortedDates.map(date => {
      const dateTasks = groups[date].sort((a, b) => {
        if (a.time && b.time) {
          return a.time.localeCompare(b.time)
        }
        return 0
      })
      
      const completedTasks = dateTasks.filter(t => t.completed)
      const uncompletedTasks = dateTasks.filter(t => !t.completed)
      const completionRate = dateTasks.length > 0 
        ? Math.round((completedTasks.length / dateTasks.length) * 100) 
        : 0

      return {
        date,
        dateLabel: this.formatDate(date),
        tasks: dateTasks,
        completedTasks,
        uncompletedTasks,
        completedCount: completedTasks.length,
        uncompletedCount: uncompletedTasks.length,
        completionRate
      }
    })
  },

  formatDate: function (dateStr) {
    const date = new Date(dateStr)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const todayStr = today.toISOString().split('T')[0]
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    if (dateStr === todayStr) {
      return '今天'
    } else if (dateStr === yesterdayStr) {
      return '昨天'
    } else {
      const month = date.getMonth() + 1
      const day = date.getDate()
      const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return `${month}月${day}日 ${days[date.getDay()]}`
    }
  }
})