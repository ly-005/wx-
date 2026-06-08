const app = getApp()

Page({
  data: {
    stars: 0,
    decorations: []
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: function () {
    this.setData({
      stars: app.getStars(),
      decorations: this.getDecorations()
    })
  },

  getDecorations: function () {
    return [
      {
        id: 'theme1',
        name: '樱花主题',
        description: '粉色樱花背景装饰',
        icon: '🌸',
        price: 50,
        type: 'theme'
      },
      {
        id: 'theme2',
        name: '星空主题',
        description: '璀璨星空背景装饰',
        icon: '🌌',
        price: 80,
        type: 'theme'
      },
      {
        id: 'theme3',
        name: '海洋主题',
        description: '蓝色海洋背景装饰',
        icon: '🌊',
        price: 60,
        type: 'theme'
      },
      {
        id: 'badge1',
        name: '打卡达人徽章',
        description: '显示在个人主页',
        icon: '🏆',
        price: 100,
        type: 'badge'
      },
      {
        id: 'badge2',
        name: '勤奋之星徽章',
        description: '显示在个人主页',
        icon: '⭐',
        price: 120,
        type: 'badge'
      }
    ]
  },

  buyDecoration: function (e) {
    const id = e.currentTarget.dataset.id
    const decoration = this.data.decorations.find(d => d.id === id)
    
    if (!decoration) return
    
    if (this.data.stars < decoration.price) {
      wx.showToast({
        title: '星星不足',
        icon: 'none'
      })
      return
    }

    wx.showModal({
      title: '确认兑换',
      content: `确定要用${decoration.price}颗星星兑换${decoration.name}吗？`,
      success: (res) => {
        if (res.confirm) {
          const success = app.spendStars(decoration.price)
          if (success) {
            const ownedDecorations = app.globalData.decorations
            ownedDecorations.push({
              ...decoration,
              ownedAt: new Date().toISOString()
            })
            app.saveDecorations()
            
            this.loadData()
            
            wx.showToast({
              title: '兑换成功！',
              icon: 'success'
            })
          } else {
            wx.showToast({
              title: '兑换失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }
})