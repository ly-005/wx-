const app = getApp()

Page({
  data: {
    stars: 0,
    decorations: [],
    showNewUserBonus: false,
    currentOutfit: null,
    collections: []
  },

  onLoad: function () {
    this.loadData()
  },

  onShow: function () {
    this.loadData()
  },

  loadData: function () {
    const hasClaimedBonus = app.getNewUserBonusStatus()
    const collections = app.getUserCollections() || []
    const currentOutfit = app.getCurrentOutfit() || { id: 0, icon: '✨', name: '默认主题' }
    const decorations = this.getDecorations()
    
    const decoratedItems = decorations.map(item => ({
      ...item,
      isOwned: collections.some(c => c.id === item.id),
      isUsing: currentOutfit && currentOutfit.id === item.id
    }))
    
    this.setData({
      stars: app.getStars() || 0,
      decorations: decoratedItems,
      showNewUserBonus: !hasClaimedBonus,
      currentOutfit: currentOutfit,
      collections: collections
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
        id: 'theme4',
        name: '彩虹背景',
        description: '七彩缤纷彩虹装饰',
        icon: '🌈',
        price: 50,
        type: 'theme'
      },
      {
        id: 'theme5',
        name: '月光主题',
        description: '皎洁月光背景装饰',
        icon: '🌙',
        price: 70,
        type: 'theme'
      },
      {
        id: 'badge1',
        name: '打卡达人徽章',
        description: '显示在个人主页',
        icon: '🏆',
        price: 100,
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
            app.addToCollection({
              ...decoration,
              ownedAt: new Date().toISOString()
            })
            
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
  },

  useDecoration: function (e) {
    const id = e.currentTarget ? e.currentTarget.dataset.id : e.target.dataset.id
    
    if (!id) {
      wx.showToast({
        title: '获取装扮ID失败',
        icon: 'none'
      })
      return
    }
    
    const decoration = this.data.decorations.find(d => d.id === id)
    
    if (!decoration) {
      wx.showToast({
        title: '装扮不存在',
        icon: 'none'
      })
      return
    }
    
    if (this.data.currentOutfit && this.data.currentOutfit.id === id) {
      wx.showToast({
        title: '已在使用中',
        icon: 'none'
      })
      return
    }

    app.setCurrentOutfit({
      id: decoration.id,
      name: decoration.name,
      icon: decoration.icon
    })
    
    this.loadData()
    
    wx.showToast({
      title: `已切换为${decoration.name}`,
      icon: 'success'
    })
  },

  claimNewUserBonus: function () {
    const fiftyStarItems = this.data.decorations.filter(d => d.price === 50)
    
    if (fiftyStarItems.length === 0) {
      wx.showToast({
        title: '暂无可用福利',
        icon: 'none'
      })
      return
    }

    const itemList = fiftyStarItems.map((item, index) => `${index + 1}. ${item.icon} ${item.name}`).join('\n')
    
    wx.showModal({
      title: '新用户福利',
      content: `恭喜你！作为新用户，你可以免费领取一件价值50星星的装扮！\n\n可选装扮：\n${itemList}\n\n点击确定后随机获得一件`,
      success: (res) => {
        if (res.confirm) {
          const randomItem = fiftyStarItems[Math.floor(Math.random() * fiftyStarItems.length)]
          
          app.addToCollection({
            ...randomItem,
            ownedAt: new Date().toISOString()
          })
          
          app.setNewUserBonusClaimed()
          
          this.loadData()
          
          wx.showModal({
            title: '🎉 领取成功！',
            content: `恭喜获得${randomItem.icon} ${randomItem.name}！已加入你的收藏，快去使用吧！`,
            showCancel: false
          })
        }
      }
    })
  }
})