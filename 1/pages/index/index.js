const app = getApp()

Page({
  data: {
    tasks: [],
    groupedTasks: {
      morning: [],
      afternoon: [],
      evening: []
    },
    slotRewards: {
      morning: false,
      afternoon: false,
      evening: false
    },
    showModal: false,
    isEditing: false,
    editingId: null,
    formData: {
      title: '',
      description: '',
      time: '',
      tags: ''
    },
    currentDate: {
      day: '',
      month: '',
      week: ''
    },
    stars: 0
  },

  onLoad: function () {
    this.loadTasks()
    this.setCurrentDate()
    this.loadStars()
    this.loadSlotRewards()
  },

  onShow: function () {
    this.loadTasks()
    this.loadStars()
    this.loadSlotRewards()
  },

  setCurrentDate: function () {
    const now = new Date()
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    this.setData({
      currentDate: {
        day: now.getDate(),
        month: `${now.getMonth() + 1}月`,
        week: days[now.getDay()]
      }
    })
  },

  loadTasks: function () {
    const tasks = app.getTodayTasks()
    this.setData({ tasks })
    this.groupTasksByTimeSlot(tasks)
  },

  groupTasksByTimeSlot: function (tasks) {
    const grouped = {
      morning: [],
      afternoon: [],
      evening: []
    }
    
    tasks.forEach(task => {
      const slot = app.getTimeSlot(task.time)
      grouped[slot].push(task)
    })
    
    this.setData({ groupedTasks: grouped })
  },

  loadStars: function () {
    const stars = app.getStars()
    this.setData({ stars })
  },

  loadSlotRewards: function () {
    const today = new Date().toISOString().split('T')[0]
    const dailyRewardRecord = wx.getStorageSync('dailyRewardRecord')
    const record = dailyRewardRecord ? JSON.parse(dailyRewardRecord) : {}
    
    const rewards = {
      morning: record[today] && record[today].morning,
      afternoon: record[today] && record[today].afternoon,
      evening: record[today] && record[today].evening
    }
    
    this.setData({ slotRewards: rewards })
  },

  get completedCount() {
    return this.data.tasks.filter(t => t.completed).length
  },

  get totalCount() {
    return this.data.tasks.length
  },

  claimSlotReward: function (e) {
    const slot = e.currentTarget.dataset.slot
    const slotTasks = this.data.groupedTasks[slot]
    
    if (!slotTasks || slotTasks.length === 0) {
      wx.showToast({
        title: '该时间段没有任务',
        icon: 'none'
      })
      return
    }
    
    const allCompleted = slotTasks.every(task => task.completed)
    
    if (!allCompleted) {
      wx.showToast({
        title: '请先完成该时间段所有任务',
        icon: 'none'
      })
      return
    }
    
    const result = app.claimTimeSlotReward(slot)
    
    if (result.success) {
      const slotName = app.getTimeSlotName(slot)
      this.setData({
        stars: result.totalStars,
        [`slotRewards.${slot}`]: true
      })
      
      wx.showModal({
        title: '🎉 恭喜获得奖励！',
        content: `${slotName}\n获得 ${result.reward} 颗星星\n当前共有 ${result.totalStars} 颗星星`,
        showCancel: false,
        confirmText: '太棒了'
      })
    } else {
      wx.showToast({
        title: result.reason,
        icon: 'none'
      })
    }
  },

  showAddModal: function () {
    this.setData({
      showModal: true,
      isEditing: false,
      editingId: null,
      formData: {
        title: '',
        description: '',
        time: '',
        tags: ''
      }
    })
  },

  editTask: function (e) {
    const id = e.currentTarget.dataset.id
    const task = app.getTaskById(id)
    if (task) {
      this.setData({
        showModal: true,
        isEditing: true,
        editingId: id,
        formData: {
          title: task.title,
          description: task.description || '',
          time: task.time || '',
          tags: task.tags ? task.tags.join(',') : ''
        }
      })
    }
  },

  hideModal: function () {
    this.setData({ showModal: false })
  },

  stopPropagation: function () {},

  handleTimeChange: function (e) {
    this.setData({
      'formData.time': e.detail.value
    })
  },

  handleInput: function (e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`formData.${field}`]: value
    })
  },

  saveTask: function () {
    const { formData, isEditing, editingId } = this.data
    
    if (!formData.title.trim()) {
      wx.showToast({
        title: '请输入任务标题',
        icon: 'none'
      })
      return
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      time: formData.time.trim(),
      tags: formData.tags.trim() ? formData.tags.split(',').map(t => t.trim()) : []
    }

    if (isEditing) {
      app.updateTask(editingId, taskData)
      wx.showToast({
        title: '修改成功',
        icon: 'success'
      })
    } else {
      app.addTask(taskData)
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      })
    }

    this.hideModal()
    this.loadTasks()
  },

  toggleTask: function (e) {
    const id = e.currentTarget.dataset.id
    const result = app.toggleTask(id)
    if (result && result.reward > 0) {
      wx.showToast({
        title: `获得 ${result.reward} 颗星星！`,
        icon: 'success',
        duration: 1500
      })
    }
    this.loadTasks()
    this.loadStars()
    this.loadSlotRewards()
  },

  deleteTask: function (e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      success: (res) => {
        if (res.confirm) {
          app.deleteTask(id)
          this.loadTasks()
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          })
        }
      }
    })
  },

})
