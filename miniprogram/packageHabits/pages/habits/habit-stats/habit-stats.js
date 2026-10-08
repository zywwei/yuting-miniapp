const util = getApp().globalData.util
const childStorage = getApp().globalData.childStorage
const habitUtils = require('../../../utils/habit-utils.js')
const { getNavBarInfo, previewImage } = getApp().globalData.pageHelpers

Page({
  data: {
    statusBarHeight: 20,
    capsuleRight: 80,
    type: '',
    habitName: '',
    habitIcon: '',
    // 统计数据
    stats: {
      total: 0,
      streak: 0,
      weekRate: 0,
      avgScore: '0.0'
    },
    // 日历
    currentYear: 2026,
    currentMonth: 1,
    calendarDays: [],
    selectedDate: '',
    // 记录
    allRecords: [],
    records: [],
    daySummary: null,
    // 上学第一专属统计
    isFirstArrival: false,
    firstStats: {
      firstCount: 0,
      firstStreak: 0,
      monthFirst: 0,
      earliest: '',
      avgArrival: ''
    },
    // 详情弹窗
    showDetail: false,
    detailRecord: null
  },

  onLoad: function(options) {
    var navInfo = getNavBarInfo()
    var now = new Date()
    var type = options.type || 'custom'
    // P1-7：自定义习惯的精确隔离 id
    this._habitId = options.habitId || ''

    // 获取习惯信息
    var defaultHabits = {
      early_up: { name: '早起', icon: '🌅' },
      early_sleep: { name: '早睡', icon: '🌙' },
      nap: { name: '午睡', icon: '😴' },
      wash_hands: { name: '洗手', icon: '🧼' },
      drink: { name: '喝水', icon: '💧' },
      eat_breakfast: { name: '吃早餐', icon: '🥣' },
      eat_lunch: { name: '吃午餐', icon: '🍱' },
      eat_dinner: { name: '吃晚餐', icon: '🍛' },
      tidy: { name: '整理玩具', icon: '🧸' },
      housework: { name: '做家务', icon: '🧹' },
      reading: { name: '阅读', icon: '📖' },
      exercise: { name: '运动', icon: '🏃' },
      polite: { name: '礼貌用语', icon: '🙏' },
      first_arrival: { name: '上学第一', icon: '🏫' }
    }

    var habit = defaultHabits[type] || { name: '自定义', icon: '⭐' }

    this.setData({
      statusBarHeight: navInfo.statusBarHeight,
      capsuleRight: navInfo.capsuleRight,
      type: type,
      habitName: habit.name,
      habitIcon: habit.icon,
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1
    })

    this.loadData()
  },

  onPullDownRefresh: function() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData: function() {
    var records = childStorage.get('habitRecords') || []
    // 自定义习惯按 habitId 精确隔离（P1-7）
    var habitId = this._habitId || ''
    var pageType = this.data.type
    var typeRecords = records.filter(function(r) { return r.type === pageType && (!habitId || !r.habitId || r.habitId === habitId) })

    // 格式化时间
    var formattedRecords = typeRecords.map(function(r) {
      return Object.assign({}, r, {
        createTimeFormatted: r.createTime ? util.formatDate(r.createTime) : r.date
      })
    })

    // 按选中日期过滤
    var filteredRecords = this.data.selectedDate
      ? formattedRecords.filter(function(r) { return r.date === this.data.selectedDate }.bind(this))
      : formattedRecords

    // 构建当日摘要
    var daySummary = this.data.selectedDate
      ? this.buildDaySummary(filteredRecords, this.data.selectedDate)
      : null

    // 计算统计
    var total = typeRecords.length
    var streak = habitUtils.calcStreak(typeRecords)
    var weekRate = habitUtils.calcWeekRate(typeRecords)
    var avgScore = habitUtils.calcAvgScore(typeRecords)

    // 上学第一专属统计
    var isFirstArrival = pageType === 'first_arrival'
    var firstStats = this.data.firstStats
    if (isFirstArrival) {
      firstStats = this.calcFirstStats(typeRecords)
    }

    this.setData({
      stats: {
        total: total,
        streak: streak,
        weekRate: weekRate,
        avgScore: avgScore
      },
      allRecords: formattedRecords,
      records: filteredRecords,
      calendarDays: this.buildCalendar(typeRecords),
      isFirstArrival: isFirstArrival,
      firstStats: firstStats
    })
  },

  // 是否第一的判定
  isFirstRecord: function(r) {
    return r && r.formData && r.formData.isFirst === 'yes'
  },

  // 上学第一专属统计：累计第一、连续第一、本月第一、最早到校、平均到校
  calcFirstStats: function(records) {
    var self = this
    var firstRecords = records.filter(function(r) { return self.isFirstRecord(r) })
    var firstCount = firstRecords.length

    // 连续第一：按日期倒序，逐天检查当天是否有第一记录
    var firstStreak = 0
    var dateSet = {}
    firstRecords.forEach(function(r) { dateSet[r.date] = true })
    for (var i = 0; i < 365; i++) {
      var d = new Date()
      d.setDate(d.getDate() - i)
      var ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
      if (dateSet[ds]) {
        firstStreak++
      } else {
        break
      }
    }

    // 本月第一
    var now = new Date()
    var monthPrefix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
    var monthFirst = firstRecords.filter(function(r) { return r.date.indexOf(monthPrefix) === 0 }).length

    // 到校时间统计（读 formData.arrivalTime，回落 time）
    var toMinutes = function(t) {
      if (!t || t.indexOf(':') < 0) return null
      var p = t.split(':')
      return parseInt(p[0], 10) * 60 + parseInt(p[1], 10)
    }
    var fmt = function(m) {
      return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
    }
    var minutes = []
    records.forEach(function(r) {
      var t = (r.formData && r.formData.arrivalTime) || r.time
      var m = toMinutes(t)
      if (m !== null) minutes.push(m)
    })
    var earliest = ''
    var avgArrival = ''
    if (minutes.length > 0) {
      earliest = fmt(Math.min.apply(null, minutes))
      // 平均取近 30 天
      var recent = records.slice(0, 30)
      var recentMinutes = []
      recent.forEach(function(r) {
        var t = (r.formData && r.formData.arrivalTime) || r.time
        var m = toMinutes(t)
        if (m !== null) recentMinutes.push(m)
      })
      if (recentMinutes.length > 0) {
        var sum = recentMinutes.reduce(function(a, b) { return a + b }, 0)
        avgArrival = fmt(Math.round(sum / recentMinutes.length))
      }
    }

    return {
      firstCount: firstCount,
      firstStreak: firstStreak,
      monthFirst: monthFirst,
      earliest: earliest,
      avgArrival: avgArrival
    }
  },

  // 构建当日摘要
  buildDaySummary: function(records, date) {
    var weekday = habitUtils.getWeekday(date)

    var totalScore = records.reduce(function(sum, r) { return sum + (r.score || 0) }, 0)
    var avgScore = records.length > 0 ? Math.round(totalScore / records.length) : 0

    return {
      date: date,
      weekday: weekday,
      count: records.length,
      avgScore: avgScore
    }
  },

  // 构建日历
  buildCalendar: function(records) {
    var currentYear = this.data.currentYear
    var currentMonth = this.data.currentMonth
    var firstDay = new Date(currentYear, currentMonth - 1, 1)
    var lastDay = new Date(currentYear, currentMonth, 0)
    var daysInMonth = lastDay.getDate()
    var startWeekday = firstDay.getDay()

    var today = util.getTodayStr()
    var days = []

    // 上月补齐
    var prevMonthLastDay = new Date(currentYear, currentMonth - 1, 0).getDate()
    for (var i = startWeekday - 1; i >= 0; i--) {
      var day = prevMonthLastDay - i
      days.push({ day: day, date: '', isCurrentMonth: false })
    }

    // 当月
    for (var day = 1; day <= daysInMonth; day++) {
      var dateStr = currentYear + '-' + String(currentMonth).padStart(2, '0') + '-' + String(day).padStart(2, '0')
      var dayRecords = records.filter(function(r) { return r.date === dateStr })
      var dayIsFirst = dayRecords.some(function(r) { return r.formData && r.formData.isFirst === 'yes' })
      days.push({
        day: day,
        date: dateStr,
        isCurrentMonth: true,
        isToday: dateStr === today,
        hasRecord: dayRecords.length > 0,
        count: dayRecords.length,
        isFirst: dayIsFirst
      })
    }

    // 下月补齐
    var remaining = 42 - days.length
    for (var day = 1; day <= remaining; day++) {
      days.push({ day: day, date: '', isCurrentMonth: false })
    }

    return days
  },

  // 点击日历日期
  selectDate: function(e) {
    var date = e.currentTarget.dataset.date
    if (!date) return

    var newSelected = this.data.selectedDate === date ? '' : date
    var filteredRecords = newSelected
      ? this.data.allRecords.filter(function(r) { return r.date === newSelected })
      : this.data.allRecords

    var daySummary = newSelected ? this.buildDaySummary(filteredRecords, newSelected) : null

    this.setData({
      selectedDate: newSelected,
      records: filteredRecords,
      daySummary: daySummary
    })
  },

  // 上个月
  prevMonth: function() {
    var currentYear = this.data.currentYear
    var currentMonth = this.data.currentMonth
    currentMonth--
    if (currentMonth < 1) {
      currentMonth = 12
      currentYear--
    }
    this.setData({ currentYear: currentYear, currentMonth: currentMonth })
    this.loadData()
  },

  // 下个月
  nextMonth: function() {
    var currentYear = this.data.currentYear
    var currentMonth = this.data.currentMonth
    var now = new Date()
    if (currentYear >= now.getFullYear() && currentMonth >= now.getMonth() + 1) return

    currentMonth++
    if (currentMonth > 12) {
      currentMonth = 1
      currentYear++
    }
    this.setData({ currentYear: currentYear, currentMonth: currentMonth })
    this.loadData()
  },

  // 查看记录详情
  viewDetail: function(e) {
    var id = e.currentTarget.dataset.id
    var record = this.data.allRecords.find(function(r) { return r.id === id })
    if (!record) return

    this.setData({
      showDetail: true,
      detailRecord: record
    })
  },

  // 关闭详情弹窗
  closeDetail: function() {
    this.setData({ showDetail: false, detailRecord: null })
  },

  // 阻止冒泡
  noop: function() {},

  // 预览图片
  previewImage: function(e) {
    var path = e.currentTarget.dataset.path
    var record = this.data.detailRecord
    var images = record && record.images ? record.images : [path]
    previewImage(path, images)
  },

  // 删除记录
  deleteRecord: function(e) {
    var that = this
    var id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条记录吗？',
      confirmText: '删除',
      confirmColor: '#FF4444',
      success: function(res) {
        if (res.confirm) {
          // P1-6：走云端删除（内部含墓碑+离线入队），防止下次拉取"复活"
          getApp().globalData.cloud.removeHabitRecord(id)
          that.loadData()
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  // 返回
  goBack: function() {
    wx.navigateBack()
  }
})
