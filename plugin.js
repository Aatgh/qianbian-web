(function () {
  "use strict";

  const profileOrder = ["lin", "zhou", "chen"];
  const initialRecommendationOrder = ["wu", "zhou", "chen"];
  const weekDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const weekLevels = ["较少", "偶尔", "经常", "高频"];

  const profiles = {
    lin: {
      id: "lin",
      name: "林知夏",
      handle: "@zhixia",
      avatar: "assets/plugin/avatar-blank.svg",
      age: 28,
      gender: "女",
      city: "杭州",
      district: "西湖区",
      job: "独立出版编辑",
      company: "纸间工作室",
      match: 87,
      cardAccent: "#a62466",
      cardTint: "#f4dce7",
      cardPale: "#fff8fb",
      cardInterests: ["独立书店", "手冲"],
      common: 4,
      totalInfo: 25,
      complete: 92,
      updated: "14:28",
      status: "2 小时前活跃",
      tags: ["独立书店", "浅烘手冲", "城市散步"],
      bio: "把周末过成一间慢慢营业的小书店。喜欢浅烘手冲、独立杂志，也爱沿着运河没有目的地走。",
      height: "165 cm",
      weight: "48 kg",
      education: "本科",
      hometown: "浙江宁波",
      relationshipGoal: "先做朋友，期待稳定关系",
      personalityTags: ["慢热", "有边界感", "阅读型", "周末早起", "安静社交"],
      professionalSummary: "6 年内容与出版经验，擅长把品牌和城市故事做成可读、可传播的内容。",
      capabilities: ["内容策划", "图书编辑", "品牌叙事", "线下活动"],
      professionalStats: ["从业 6 年", "约 1 天响应", "可远程协作"],
      mode: "social",
      relationshipSummary: "想从共同兴趣开始，慢慢认识一个认真、稳定的人。",
      relationshipTraits: ["慢热但真诚", "重视边界感", "喜欢线下见面", "期待稳定关系"],
      relationshipStats: ["周末有空", "杭州同城", "认真恋爱"],
      reason: "你们都收藏了单向空间，也都喜欢在周末上午逛书店。",
      matchPoints: [
        {
          icon: "book-open",
          title: "阅读口味",
          text: "都收藏了 4 家独立书店，重合地点包括单向空间和晓风书屋。",
        },
        {
          icon: "coffee",
          title: "咖啡习惯",
          text: "偏爱浅烘水洗和手冲，通常会在周末上午到店坐一会儿。",
        },
        {
          icon: "footprints",
          title: "生活节奏",
          text: "周六上午更活跃，喜欢 5-8 公里、不赶时间的城市散步。",
        },
      ],
      habitBars: [
        { label: "阅读与书店", value: 92, note: "每周 3 次" },
        { label: "手冲咖啡", value: 86, note: "浅烘 / 水洗" },
        { label: "城市散步", value: 78, note: "5-8 km" },
        { label: "安静社交", value: 74, note: "2-4 人" },
      ],
      week: [
        { label: "上午", cells: [0, 0, 1, 0, 0, 3, 2] },
        { label: "下午", cells: [1, 2, 1, 2, 2, 2, 1] },
        { label: "晚上", cells: [1, 0, 2, 1, 1, 1, 0] },
      ],
      peaks: ["0-5", "0-6"],
      lifestyle: [
        { icon: "coffee", title: "咖啡", text: "浅烘手冲、少糖，偶尔会配一只刚出炉的可颂。" },
        { icon: "book-open", title: "阅读", text: "独立杂志、城市观察和非虚构，习惯在书页里夹票根。" },
        { icon: "bike", title: "运动", text: "滨江骑行和周末徒步，不追求配速，更在意沿途。" },
        { icon: "utensils", title: "饮食", text: "口味清淡，喜欢日式定食、手作面包和小馆子。" },
        { icon: "plane", title: "旅行", text: "2-4 天慢旅行，优先坐火车，行程通常只排一半。" },
        { icon: "house", title: "居住", text: "杭州西湖区，偏好安静街区，步行范围内有书店。" },
      ],
      timeline: [
        {
          date: "2023 - 至今",
          role: "独立出版编辑",
          place: "纸间工作室",
          note: "负责城市观察与生活方式方向的选题、编辑和线下小展。",
        },
        {
          date: "2020 - 2023",
          role: "内容策划",
          place: "小岛文化",
          note: "策划书店联合活动与独立刊物，平均每月做一场小型分享。",
        },
        {
          date: "2016 - 2020",
          role: "编辑出版学",
          place: "浙江传媒学院",
          note: "在校期间参与校园独立杂志，做过一年书店志愿者。",
        },
      ],
      interests: [
        { icon: "book-open", title: "最近在读", text: "《看不见的城市》《重走》《东京八平米》" },
        { icon: "headphones", title: "常听音乐", text: "城市民谣、氛围音乐、轻爵士" },
        { icon: "podcast", title: "订阅播客", text: "随机波动、跳岛FM、忽左忽右" },
        { icon: "film", title: "偏爱的电影", text: "小津安二郎、是枝裕和、慢节奏公路片" },
      ],
      dateIdeas: [
        { icon: "book-open", title: "逛独立书店", detail: "单向空间或晓风书屋，周末上午" },
        { icon: "coffee", title: "找一家手冲店", detail: "浅烘水洗，安静坐一会儿" },
        { icon: "footprints", title: "沿运河散步", detail: "5 公里左右，不赶时间" },
      ],
      moments: [
        {
          date: "昨天 21:40",
          text: "在晓风书屋听完一场关于城市散步的分享，记下了三条运河支线。",
          tag: "散步",
        },
        {
          date: "12 月 10 日",
          text: "新到一支埃塞俄比亚水洗，浅烘后像柑橘皮，适合周末上午慢慢喝。",
          tag: "手冲",
        },
        {
          date: "12 月 6 日",
          text: "本周读完《看不见的城市》，重读依然会在同一页停下来。",
          tag: "阅读",
        },
      ],
      boundaries: [
        ["认识方式", "先聊共同兴趣，不接受直接语音"],
        ["社交能量", "小范围、安静场合，2-4 人更自在"],
        ["回复节奏", "通常 1-2 天内回复，晚间更活跃"],
        ["不想聊", "临时改计划、连续追问定位"],
      ],
      sources: [
        { label: "本人填写", count: "16 项", note: "基础资料、生活方式与边界" },
        { label: "习惯摘要", count: "6 项", note: "近 30 天公开行为" },
        { label: "近期动态", count: "3 项", note: "主动公开内容" },
      ],
    },
    zhou: {
      id: "zhou",
      name: "周予安",
      handle: "@yuan_zhou",
      avatar: "assets/plugin/avatar-blank.svg",
      age: 30,
      gender: "男",
      city: "杭州",
      district: "滨江区",
      job: "产品设计师",
      company: "栖木设计",
      match: 82,
      cardAccent: "#247567",
      cardTint: "#dceee8",
      cardPale: "#f6fbf9",
      cardInterests: ["骑行", "胶片"],
      common: 3,
      totalInfo: 25,
      complete: 90,
      updated: "13:52",
      status: "1 小时前活跃",
      tags: ["独立杂志", "滨江骑行", "胶片摄影"],
      bio: "白天做产品，周末把相机挂在车把上。喜欢沿江骑到没去过的地方，再找一家小馆把胶卷看完。",
      height: "178 cm",
      weight: "68 kg",
      education: "本科",
      hometown: "浙江绍兴",
      relationshipGoal: "从共同兴趣开始，慢慢了解",
      personalityTags: ["行动派", "摄影控", "节奏稳定", "轻度社恐", "周末户外"],
      professionalSummary: "7 年产品与体验设计经验，擅长把复杂服务整理成清晰、好用的流程。",
      capabilities: ["产品设计", "交互设计", "用户研究", "服务设计"],
      professionalStats: ["从业 7 年", "约 1 天响应", "可远程协作"],
      mode: "social",
      relationshipSummary: "比起热闹的社交，更期待能一起出门、也能安静待着的关系。",
      relationshipTraits: ["行动派", "尊重独处", "兴趣驱动", "慢慢了解"],
      relationshipStats: ["周末有空", "杭州同城", "认真恋爱"],
      reason: "你们都习惯在周末上午出门，用步行或骑行认识一座城市。",
      matchPoints: [
        {
          icon: "bike",
          title: "城市探索",
          text: "都喜欢把周末上午留给没有明确终点的骑行和步行路线。",
        },
        {
          icon: "camera",
          title: "记录习惯",
          text: "会用胶片或文字留下沿途细节，而不是只去热门打卡点。",
        },
        {
          icon: "book-open",
          title: "内容口味",
          text: "都关注独立杂志、城市文化和慢节奏的非虚构内容。",
        },
      ],
      habitBars: [
        { label: "滨江骑行", value: 90, note: "每周 2-3 次" },
        { label: "胶片摄影", value: 84, note: "每月 2 卷" },
        { label: "独立杂志", value: 79, note: "固定订阅" },
        { label: "探索新店", value: 71, note: "优先步行可达" },
      ],
      week: [
        { label: "上午", cells: [0, 0, 0, 1, 0, 3, 3] },
        { label: "下午", cells: [1, 1, 2, 1, 2, 2, 2] },
        { label: "晚上", cells: [1, 2, 1, 2, 1, 1, 0] },
      ],
      peaks: ["0-5", "0-6", "1-6"],
      lifestyle: [
        { icon: "coffee", title: "咖啡", text: "手冲和冷萃都喝，偏爱中浅烘，不太加糖。" },
        { icon: "book-open", title: "阅读", text: "独立杂志、设计方法和城市文化，常做边读边记。" },
        { icon: "bike", title: "运动", text: "每周骑行 40-60 公里，偶尔夜跑，不追配速。" },
        { icon: "utensils", title: "饮食", text: "简餐、面包店和小面馆，愿意为一家店多走两站。" },
        { icon: "plane", title: "旅行", text: "轻装 2-3 天，优先带相机和一双好走的鞋。" },
        { icon: "house", title: "居住", text: "杭州滨江区，生活半径基本沿着钱塘江展开。" },
      ],
      timeline: [
        {
          date: "2022 - 至今",
          role: "产品设计师",
          place: "栖木设计",
          note: "负责城市生活类产品体验与线下服务设计，关注真实使用场景。",
        },
        {
          date: "2019 - 2022",
          role: "交互设计师",
          place: "云帆科技",
          note: "参与工具类产品从 0 到 1 的体验设计，也做过骑行社区项目。",
        },
        {
          date: "2015 - 2019",
          role: "工业设计",
          place: "中国美术学院",
          note: "做过城市公共设施课题，毕业设计是一套沿江骑行导视。",
        },
      ],
      interests: [
        { icon: "camera", title: "摄影", text: "街头、江岸、日常静物，常用 35mm 和 50mm" },
        { icon: "book-open", title: "常翻杂志", text: "设计、建筑、城市漫游与独立出版" },
        { icon: "podcast", title: "通勤播客", text: "设计考古、商业访谈、城市观察" },
        { icon: "music", title: "骑行歌单", text: "合成器流行、后摇、轻电子" },
      ],
      dateIdeas: [
        { icon: "bike", title: "清晨沿江骑行", detail: "闻涛路到复兴大桥，轻松一点" },
        { icon: "camera", title: "带胶片机逛老街", detail: "边走边拍，一小时左右" },
        { icon: "utensils", title: "找一家小面馆", detail: "不排队，吃完继续走" },
      ],
      moments: [
        {
          date: "昨天 18:20",
          text: "从复兴大桥一路骑到闻涛路，太阳落下去之前刚好用完最后一格胶卷。",
          tag: "骑行",
        },
        {
          date: "12 月 11 日",
          text: "把今年拍到的江边椅子整理成一组小样，想做成一本很薄的册子。",
          tag: "胶片",
        },
        {
          date: "12 月 7 日",
          text: "新一期独立杂志到了，里面有一篇关于社区小店的采访很有意思。",
          tag: "杂志",
        },
      ],
      boundaries: [
        ["认识方式", "先聊共同路线或相机，再约线下"],
        ["社交能量", "一对一或 3 人以内，不偏好大型聚会"],
        ["回复节奏", "工作日晚上更常回复"],
        ["不想聊", "临时改计划、不断追问工作收入"],
      ],
      sources: [
        { label: "本人填写", count: "15 项", note: "基础资料、生活方式与边界" },
        { label: "习惯摘要", count: "7 项", note: "近 30 天公开行为" },
        { label: "近期动态", count: "3 项", note: "主动公开内容" },
      ],
    },
    chen: {
      id: "chen",
      name: "陈澄",
      handle: "@chencheng",
      avatar: "assets/plugin/avatar-blank.svg",
      age: 27,
      gender: "女",
      city: "杭州",
      district: "拱墅区",
      job: "策展助理",
      company: "大运河美术馆",
      match: 76,
      cardAccent: "#aa6726",
      cardTint: "#f3e1c6",
      cardPale: "#fffaf2",
      cardInterests: ["黑胶", "旧书"],
      common: 3,
      totalInfo: 24,
      complete: 88,
      updated: "12:36",
      status: "今天活跃",
      tags: ["黑胶唱片", "旧书市集", "手作面包"],
      bio: "在美术馆和旧货市场之间来回穿梭，喜欢把别人不要的旧物重新讲成一个故事。",
      height: "162 cm",
      weight: "46 kg",
      education: "本科",
      hometown: "江苏苏州",
      relationshipGoal: "慢热，期待认真认识",
      personalityTags: ["慢社交", "旧物收藏", "黑胶唱片", "面包控", "小范围活动"],
      professionalSummary: "5 年展览与公共文化项目经验，擅长主题策划、内容组织和社区活动落地。",
      capabilities: ["展览策划", "公共教育", "内容运营", "社区活动"],
      professionalStats: ["从业 5 年", "周末可约", "可线下协作"],
      mode: "social",
      relationshipSummary: "喜欢从一起逛展、淘旧物开始，让关系自然发生。",
      relationshipTraits: ["慢热", "真诚直接", "重视仪式感", "小范围相处"],
      relationshipStats: ["周末可约", "杭州同城", "认真恋爱"],
      reason: "你们都偏爱小型线下活动，也会为一家旧书店专程绕路。",
      matchPoints: [
        {
          icon: "disc-3",
          title: "周末去处",
          text: "都更容易被旧书市集、小型展览和独立唱片店吸引。",
        },
        {
          icon: "croissant",
          title: "收集习惯",
          text: "会为有故事的旧物留位置，也喜欢把日常过得有一点仪式感。",
        },
        {
          icon: "footprints",
          title: "相处方式",
          text: "偏好边逛边聊的慢社交，不需要一直寻找话题。",
        },
      ],
      habitBars: [
        { label: "旧物与黑胶", value: 88, note: "每周逛 1-2 次" },
        { label: "手作面包", value: 82, note: "周末常去" },
        { label: "慢社交", value: 81, note: "1-3 人" },
        { label: "小型展览", value: 77, note: "每月 3 场" },
      ],
      week: [
        { label: "上午", cells: [0, 0, 0, 0, 1, 2, 3] },
        { label: "下午", cells: [1, 1, 2, 1, 2, 3, 2] },
        { label: "晚上", cells: [2, 1, 1, 2, 1, 1, 1] },
      ],
      peaks: ["0-6", "1-5", "1-6"],
      lifestyle: [
        { icon: "coffee", title: "咖啡", text: "黑咖配手作面包，偶尔会为季节限定再去一次。" },
        { icon: "book-open", title: "阅读", text: "旧书、艺术史和策展笔记，喜欢在页边写小字。" },
        { icon: "footprints", title: "运动", text: "以散步为主，偶尔攀岩，更享受不赶时间的移动。" },
        { icon: "utensils", title: "饮食", text: "面包、日式定食和当季蔬果，不追求重口味。" },
        { icon: "plane", title: "旅行", text: "常为一个展览或旧货市场出发，行程围绕目的地展开。" },
        { icon: "house", title: "居住", text: "杭州拱墅区，喜欢运河边有旧建筑和早市的街区。" },
      ],
      timeline: [
        {
          date: "2024 - 至今",
          role: "策展助理",
          place: "大运河美术馆",
          note: "协助公共教育项目与小型主题展，关注艺术如何进入日常。",
        },
        {
          date: "2021 - 2024",
          role: "内容运营",
          place: "微光文化",
          note: "运营城市文化账号，采访独立店主和社区行动者。",
        },
        {
          date: "2017 - 2021",
          role: "艺术管理",
          place: "中国美术学院",
          note: "参与校园旧物交换和社区展览，做过旧书市集志愿者。",
        },
      ],
      interests: [
        { icon: "disc-3", title: "黑胶收藏", text: "爵士、巴西音乐、八九十年代华语" },
        { icon: "book-open", title: "常逛旧书", text: "艺术史、展览图录、旧旅行手册" },
        { icon: "croissant", title: "面包地图", text: "酸种、恰巴塔和季节果酱" },
        { icon: "film", title: "偏爱的电影", text: "瓦尔达、动画长片、展览纪录片" },
      ],
      dateIdeas: [
        { icon: "disc-3", title: "逛黑胶唱片店", detail: "各自挑一张，再交换理由" },
        { icon: "book-open", title: "旧书市集淘书", detail: "周末下午，慢慢逛" },
        { icon: "croissant", title: "试一家手作面包", detail: "酸种或恰巴塔，配黑咖" },
      ],
      moments: [
        {
          date: "今天 10:10",
          text: "在运河边淘到一本 1987 年的展览图录，扉页有上一任读者留下的日期。",
          tag: "旧书",
        },
        {
          date: "12 月 9 日",
          text: "试了一家新的酸种面包店，外壳很脆，适合配浅烘黑咖。",
          tag: "面包",
        },
        {
          date: "12 月 5 日",
          text: "把最近收的三张爵士唱片整理成歌单，周末准备循环播放。",
          tag: "黑胶",
        },
      ],
      boundaries: [
        ["认识方式", "先聊最近看的展或淘到的旧物"],
        ["社交能量", "一对一或 3 人以内，边逛边聊更自在"],
        ["回复节奏", "白天工作间隙偶尔回复"],
        ["不想聊", "临时取消、过度打听私人生活"],
      ],
      sources: [
        { label: "本人填写", count: "15 项", note: "基础资料、生活方式与边界" },
        { label: "习惯摘要", count: "6 项", note: "近 30 天公开行为" },
        { label: "近期动态", count: "3 项", note: "主动公开内容" },
      ],
    },
    wu: {
      id: "wu",
      name: "吴师傅",
      handle: "@wu_service",
      avatar: "assets/plugin/avatar-blank.svg",
      age: 42,
      gender: "男",
      city: "杭州",
      district: "拱墅区",
      job: "水电维修师",
      company: "个人上门服务",
      bio: "做水电维修 8 年，习惯先把问题查清楚再报价，上门会自带常用配件。",
      height: "176 cm",
      weight: "72 kg",
      relationshipGoal: "先了解需求，合适再约上门",
      personalityTags: ["守时", "报价透明", "做事利落", "有耐心", "自带工具"],
      dateIdeas: [
        { icon: "message-circle", title: "先沟通问题", detail: "描述漏水或电路情况，减少误判" },
        { icon: "map-pin", title: "预约上门排查", detail: "杭州主城可约，按约定时间到达" },
        { icon: "badge-check", title: "现场报价再施工", detail: "确认问题和费用后再开始" },
      ],
      planCardTitle: "服务方式",
      match: 96,
      mode: "service",
      cardAccent: "#236c88",
      cardTint: "#dbeaf1",
      cardPale: "#f5fafc",
      cardInterests: ["水电", "维修"],
      tags: ["水电维修", "漏水排查", "灯具安装"],
      professionalSummary: "8 年住宅水电维修经验，擅长漏水排查、电路检修和灯具安装，可上门服务。",
      capabilities: ["水电维修", "漏水排查", "电路检修", "灯具安装", "管道疏通"],
      professionalStats: ["从业 8 年", "杭州主城可上门", "一般 1-2 小时响应"],
    },
  };

  const state = {
    currentProfileId: "wu",
    saved: new Set(),
    currentRecommendations: initialRecommendationOrder.slice(),
    recommendationIndex: 0,
    isPushing: false,
    pushTimer: 0,
    toastTimer: 0,
    sheetReturnFocus: null,
    interestProfileId: "lin",
    interestMode: "contact",
    interestSubmitted: false,
    currentNeedLabel: "水电工",
    needKeywords: ["水电", "漏水", "电路", "灯具", "疏通"],
  };

  const chatView = document.getElementById("chat-view");
  const profileView = document.getElementById("profile-view");
  const chatThread = document.getElementById("chat-thread");
  const chatScroll = document.getElementById("chat-scroll");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const profileContent = document.getElementById("profile-content");
  const profileScroll = document.getElementById("profile-scroll");
  const profileCrumbName = document.getElementById("profile-crumb-name");
  const profileSaveTop = document.getElementById("profile-save-top");
  const sheetBackdrop = document.getElementById("sheet-backdrop");
  const bottomSheet = document.getElementById("bottom-sheet");
  const sheetContent = document.getElementById("sheet-content");
  const toast = document.getElementById("toast");

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function refreshIcons() {
    if (!window.lucide || typeof window.lucide.createIcons !== "function") {
      return;
    }

    window.lucide.createIcons({
      attrs: {
        "aria-hidden": "true",
        focusable: "false",
      },
    });
  }

  function icon(name) {
    return `<i data-lucide="${name}" aria-hidden="true"></i>`;
  }

  function showToast(message) {
    window.clearTimeout(state.toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2300);
  }

  function setView(view) {
    const showProfile = view === "profile";
    chatView.hidden = showProfile;
    profileView.hidden = !showProfile;
    chatView.classList.toggle("is-active", !showProfile);
    profileView.classList.toggle("is-active", showProfile);
  }

  function scrollThreadToBottom() {
    window.requestAnimationFrame(() => {
      chatScroll.scrollTo({
        top: chatScroll.scrollHeight,
        behavior: "smooth",
      });
    });
  }

  function updateSavedCount() {
    const count = state.saved.size;
    document.querySelectorAll("[data-saved-count]").forEach((element) => {
      element.textContent = String(count);
    });
  }

  function profileCardMarkup(profile) {
    const isSaved = state.saved.has(profile.id);
    return `
      <button
        class="profile-card${isSaved ? " is-saved" : ""}"
        type="button"
        data-profile-card="${profile.id}"
        style="--card-accent:${profile.cardAccent};--card-tint:${profile.cardTint};--card-pale:${profile.cardPale}"
        aria-label="查看${profile.name}的个人资料"
      >
        <span class="card-avatar">
          <img src="${profile.avatar}" alt="" />
        </span>
        <span class="card-person">
          <strong>${profile.name}${icon("badge-check")}</strong>
          <span class="card-meta">
            <span>${profile.age} 岁 · ${profile.gender}</span>
            <span>${profile.cardInterests[0]} · ${profile.cardInterests[1]}</span>
          </span>
        </span>
      </button>
    `;
  }

  function pushedCardMarkup(profile, allowNext) {
    const showNext = allowNext !== false;
    return `
      <div class="wechat-card-message">
        <div class="wechat-card-content">
          ${profileCardMarkup(profile)}
          ${
            showNext
              ? `<button class="next-card-action" type="button" data-next-recommendation>
                  ${icon("refresh-cw")}
                  不满意，换一个
                </button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function recommendationPushMarkup(options) {
    const chips = options.insightChips || [];
    const firstProfile = profiles[options.ids[0]];
    const explanationBody = `
      ${options.copy ? `<div class="assistant-copy"><p>${escapeHtml(options.copy)}</p></div>` : ""}
      ${
        chips.length
          ? `<div class="signal-chips" aria-label="${escapeHtml(options.insightTitle || "匹配依据")}">
              ${chips
                .map(
                  (chip) =>
                    `<span class="signal-chip">${icon(chip.icon)}${escapeHtml(chip.label)}</span>`,
                )
                .join("")}
            </div>`
          : ""
      }
    `;

    const explanationMessage =
      options.copy || chips.length
        ? assistantMessageMarkup(explanationBody, {
            time: options.time || "刚刚",
          })
        : "";
    const cardMessage = firstProfile
      ? assistantMessageMarkup(
          pushedCardMarkup(firstProfile, options.allowNext !== false),
          {
          time: options.time || "刚刚",
          },
        )
      : "";

    if (explanationMessage && cardMessage) {
      return `<div class="assistant-sequence">${explanationMessage}${cardMessage}</div>`;
    }

    return `${explanationMessage}${cardMessage}`;
  }

  function assistantMessageMarkup(body, options) {
    const settings = options || {};
    return `
      <article class="assistant-message">
        <span class="assistant-logo">
          <img src="assets/brand/qianbian-tile.png" alt="" />
        </span>
        <div class="assistant-content">
          <div class="assistant-meta">
            <strong>千变</strong>
            <time>${escapeHtml(settings.time || "刚刚")}</time>
          </div>
          ${body}
        </div>
      </article>
    `;
  }

  function userMessageMarkup(text, time) {
    return `
      <article class="user-message">
        <div class="user-bubble">${escapeHtml(text)}</div>
        <time class="message-time">${escapeHtml(time || "刚刚")}</time>
      </article>
    `;
  }

  function typingMarkup() {
    return `
      <article class="assistant-message" data-typing-row>
        <span class="assistant-logo">
          <img src="assets/brand/qianbian-tile.png" alt="" />
        </span>
        <div class="assistant-content">
          <div class="assistant-meta">
            <strong>千变</strong>
            <time>正在整理</time>
          </div>
          <span class="typing-row" aria-label="正在整理匹配">
            <i></i><i></i><i></i>
          </span>
        </div>
      </article>
    `;
  }

  function renderInitialChat() {
    const intro =
      "下午好。我留意到你正在找可靠的上门维修服务，所以从可预约的专业人士里挑了一位。资料都经过本人授权，可以先看看他的能力和服务方式。";
    const ask = "我想找一位水电工，家里水管漏水，最好杭州同城、报价透明。";

    chatThread.innerHTML = `
      <div class="day-divider">今天 14:26</div>
      ${assistantMessageMarkup(
        `<div class="assistant-copy"><p>${escapeHtml(intro)}</p></div>`,
        { time: "14:26" },
      )}
      ${userMessageMarkup(ask, "14:28")}
      ${recommendationPushMarkup({
        copy: "我按“水电维修、漏水排查、杭州可上门”筛选了一遍，先从一位从业 8 年、可预约上门的师傅开始。",
        insightTitle: "这次重点参考",
        insightChips: [
          { icon: "wrench", label: "水电维修" },
          { icon: "map-pin", label: "杭州可上门" },
          { icon: "badge-check", label: "从业 8 年" },
          { icon: "clock", label: "1-2 小时响应" },
        ],
        ids: initialRecommendationOrder,
        time: "14:31",
      })}
      ${userMessageMarkup("再帮我看看，有没有适合认识的女生？", "14:33")}
      ${recommendationPushMarkup({
        copy: "可以。我按“杭州同城、喜欢阅读、节奏安静、周末有空”筛了一遍，先推一位生活方式更接近的女生。",
        insightTitle: "女生推荐依据",
        insightChips: [
          { icon: "map-pin", label: "杭州同城" },
          { icon: "book-open", label: "喜欢阅读" },
          { icon: "users-round", label: "安静社交" },
          { icon: "calendar-days", label: "周末有空" },
        ],
        ids: ["lin"],
        allowNext: false,
        time: "14:35",
      })}
    `;

    refreshIcons();
    syncNextActions();
  }

  function classifyQuery(query) {
    if (/水电|水管|漏水|电路|灯具|维修|疏通|电工/.test(query)) {
      return {
        ids: ["wu"],
        reply:
          "我按“水电维修”理解你的需求，先为你找到一位可上门的水电师傅。他的能力会按你的需求优先展示。",
        insightChips: [
          { icon: "wrench", label: "水电维修" },
          { icon: "map-pin", label: "杭州可上门" },
          { icon: "clock", label: "1-2 小时响应" },
        ],
        needLabel: "水电工",
        needKeywords: ["水电", "漏水", "电路", "灯具", "疏通"],
      };
    }

    if (/骑行|运动|户外|摄影|相机|胶片/.test(query)) {
      return {
        ids: ["zhou", "lin"],
        reply:
          "我把“户外行动和记录习惯”放进了优先条件。周予安和林知夏都习惯在周末上午出门，只是一个更偏骑行，一个更偏步行。",
        insightChips: [
          { icon: "bike", label: "周末骑行" },
          { icon: "camera", label: "胶片记录" },
          { icon: "map-pin", label: "杭州同城" },
        ],
        title: "更贴近这次表达的人",
        subtitle: "共同兴趣已加权，点开卡片可查看完整资料。",
      };
    }

    if (/旧书|书店|唱片|黑胶|面包|市集|展览/.test(query)) {
      return {
        ids: ["chen", "lin"],
        reply:
          "明白，你更在意有故事的小店和旧物。陈澄和林知夏都会为一家书店或市集专程绕路，相处节奏也偏慢。",
        insightChips: [
          { icon: "disc-3", label: "旧物与黑胶" },
          { icon: "book-open", label: "旧书市集" },
          { icon: "croissant", label: "手作面包" },
        ],
        title: "更贴近这次表达的人",
        subtitle: "两位都更偏好小型线下活动，第一次见面压力会更低。",
      };
    }

    if (/手冲|咖啡|拿铁|饮品/.test(query)) {
      return {
        ids: ["lin", "chen"],
        reply:
          "我把“手冲咖啡”放进了优先条件。林知夏和陈澄都把它当成日常习惯，不过一个偏爱浅烘水洗，一个更喜欢配手作面包。",
        insightChips: [
          { icon: "coffee", label: "手冲咖啡" },
          { icon: "book-open", label: "独立书店" },
          { icon: "footprints", label: "周末上午" },
        ],
        title: "更贴近这次表达的人",
        subtitle: "已保留同城条件，并降低了热闹型社交偏好的权重。",
      };
    }

    if (/安静|慢|独处|阅读|压力/.test(query)) {
      return {
        ids: ["lin", "chen"],
        reply:
          "我把“安静一点”理解为更偏好小范围、低打扰的相处方式。先从这两位开始，她们都更习惯边逛边聊，不需要一直找话题。",
        insightChips: [
          { icon: "book-open", label: "安静阅读" },
          { icon: "users-round", label: "1-3 人社交" },
          { icon: "footprints", label: "慢节奏相处" },
        ],
        title: "更贴近这次表达的人",
        subtitle: "根据你这次补充的社交能量，重新调整了推荐顺序。",
      };
    }

    return {
      ids: profileOrder.slice(),
      reply:
        "收到。我会把这句话作为临时偏好，和已有的阅读、咖啡、周末节奏一起加权。当前这 3 位仍然是最接近的结果。",
      insightChips: [
        { icon: "sparkles", label: "临时偏好已加入" },
        { icon: "map-pin", label: "杭州同城" },
        { icon: "waypoints", label: "习惯重合" },
      ],
      title: "更新后的候选",
      subtitle: "如果还想收窄范围，可以继续告诉千变你更在意什么。",
    };
  }

  function resizeComposer() {
    chatInput.style.height = "auto";
    chatInput.style.height = `${Math.min(chatInput.scrollHeight, 88)}px`;
  }

  function lockNextActions() {
    chatThread.querySelectorAll("[data-next-recommendation]").forEach((button) => {
      button.hidden = true;
      button.disabled = true;
    });
  }

  function syncNextActions() {
    const buttons = Array.from(
      chatThread.querySelectorAll("[data-next-recommendation]"),
    );
    buttons.forEach((button, index) => {
      const isLatest = index === buttons.length - 1;
      button.hidden = !isLatest;
      button.disabled = !isLatest || state.isPushing;
    });
  }

  function sendMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text) {
      chatInput.focus();
      return;
    }

    window.clearTimeout(state.pushTimer);
    state.isPushing = false;
    chatThread.querySelectorAll("[data-typing-row]").forEach((row) => row.remove());
    lockNextActions();
    chatThread.insertAdjacentHTML("beforeend", userMessageMarkup(text));
    chatInput.value = "";
    resizeComposer();
    chatThread.insertAdjacentHTML("beforeend", typingMarkup());
    refreshIcons();
    scrollThreadToBottom();

    window.setTimeout(() => {
      chatThread
        .querySelectorAll("[data-typing-row]")
        .forEach((row) => row.remove());

      const result = classifyQuery(text);
      state.currentRecommendations = result.ids.slice();
      state.recommendationIndex = 0;
      state.currentNeedLabel = result.needLabel || "";
      state.needKeywords = result.needKeywords || [];
      chatThread.insertAdjacentHTML(
        "beforeend",
        recommendationPushMarkup({
          copy: result.reply,
          insightTitle: "这次重点参考",
          insightChips: result.insightChips,
          ids: result.ids,
        }),
      );
      state.isPushing = false;
      syncNextActions();
      refreshIcons();
      scrollThreadToBottom();
    }, 680);
  }

  function pushNextRecommendation(triggerText) {
    if (state.isPushing) return;

    const queue = state.currentRecommendations.length
      ? state.currentRecommendations
      : profileOrder;

    if (queue.length <= 1) {
      showToast("当前条件下只有这一位最贴近，继续补充偏好可以扩大范围");
      return;
    }

    state.isPushing = true;
    lockNextActions();
    chatThread.insertAdjacentHTML(
      "beforeend",
      userMessageMarkup(triggerText || "不太合适，换一个"),
    );
    chatThread.insertAdjacentHTML("beforeend", typingMarkup());
    refreshIcons();
    scrollThreadToBottom();

    state.pushTimer = window.setTimeout(() => {
      const typingRow = chatThread.querySelector("[data-typing-row]");
      if (typingRow) typingRow.remove();

      let nextIndex = state.recommendationIndex + 1;
      let wrapped = false;
      if (nextIndex >= queue.length) {
        nextIndex = 0;
        wrapped = true;
      }

      state.recommendationIndex = nextIndex;
      const profile = profiles[queue[nextIndex]];
      if (profile) {
        chatThread.insertAdjacentHTML(
          "beforeend",
          assistantMessageMarkup(pushedCardMarkup(profile)),
        );
      }

      state.isPushing = false;
      syncNextActions();
      refreshIcons();
      scrollThreadToBottom();

      if (wrapped) {
        showToast("这一轮已经看完，重新推荐最贴近的一位");
      }
    }, 560);
  }

  function rotateRecommendations() {
    pushNextRecommendation("换个顺序看看");
  }

  function showSavedRecommendations() {
    closeSheet();
    showChat({ updateHash: true });

    if (state.saved.size === 0) {
      showToast("还没有收藏的人物卡片");
      return;
    }

    const ids = Object.keys(profiles).filter((id) => state.saved.has(id));
    state.currentRecommendations = ids.slice();
    state.recommendationIndex = 0;
    lockNextActions();
    chatThread.insertAdjacentHTML(
      "beforeend",
      recommendationPushMarkup({
        copy: "这是你之前收藏的人物。我保留了完整资料入口，也把最近更新的内容排在前面。",
        insightTitle: "收藏视图",
        insightChips: [
          { icon: "bookmark", label: `${ids.length} 位已收藏` },
          { icon: "lock-keyhole", label: "仅你可见" },
        ],
        ids,
      }),
    );
    state.isPushing = false;
    syncNextActions();
    refreshIcons();
    scrollThreadToBottom();
  }

  function updateSavedUi() {
    updateSavedCount();

    chatThread.querySelectorAll("[data-profile-card]").forEach((card) => {
      const id = card.dataset.profileCard;
      card.classList.toggle("is-saved", state.saved.has(id));
    });

    syncProfileSaveButtons();
  }

  function toggleSaved(profileId) {
    const profile = profiles[profileId];
    if (!profile) return;

    if (state.saved.has(profileId)) {
      state.saved.delete(profileId);
      showToast(`已取消收藏 ${profile.name}`);
    } else {
      state.saved.add(profileId);
      showToast(`已收藏 ${profile.name}`);
    }

    updateSavedUi();
  }

  function syncProfileSaveButtons() {
    const isSaved = state.saved.has(state.currentProfileId);
    profileSaveTop.classList.toggle("is-active", isSaved);
    profileSaveTop.setAttribute("aria-pressed", String(isSaved));
    profileSaveTop.setAttribute(
      "aria-label",
      isSaved ? "取消收藏这份资料" : "收藏这份资料",
    );

    profileContent.querySelectorAll('[data-profile-action="save"]').forEach((button) => {
      button.classList.toggle("is-active", isSaved);
      button.setAttribute("aria-pressed", String(isSaved));
      const label = button.querySelector("span");
      if (label) label.textContent = isSaved ? "已收藏" : "收藏资料";
    });
  }

  function matchPointsMarkup(profile) {
    return profile.matchPoints
      .map(
        (point, index) => `
          <div class="match-point">
            <span class="match-point-icon">${icon(point.icon)}</span>
            <strong>${escapeHtml(point.title)}</strong>
            <p>${escapeHtml(point.text)}</p>
            <span class="match-point-number">0${index + 1}</span>
          </div>
        `,
      )
      .join("");
  }

  function habitBoardMarkup(profile) {
    const bars = profile.habitBars
      .map(
        (bar) => `
          <div class="habit-bar">
            <div class="habit-bar-head">
              <strong>${escapeHtml(bar.label)}</strong>
              <span>${escapeHtml(bar.note)}</span>
            </div>
            <div class="habit-track" aria-label="${escapeHtml(bar.label)} ${bar.value}%">
              <i style="--habit-value:${bar.value}%"></i>
            </div>
          </div>
        `,
      )
      .join("");

    const cells = [`<span></span>`];
    weekDays.forEach((day) => cells.push(`<span class="week-day">${day}</span>`));

    profile.week.forEach((row, rowIndex) => {
      cells.push(`<span class="week-label">${escapeHtml(row.label)}</span>`);
      row.cells.forEach((level, columnIndex) => {
        const isPeak = profile.peaks.includes(`${rowIndex}-${columnIndex}`);
        const label = `${weekDays[columnIndex]}${row.label}，${weekLevels[level]}`;
        cells.push(
          `<span class="week-cell${isPeak ? " is-peak" : ""}" data-level="${level}" title="${label}" aria-label="${label}"></span>`,
        );
      });
    });

    return `
      <div class="habit-board">
        <div>
          <div class="board-title">
            <strong>习惯强度</strong>
            <span>近 30 天</span>
          </div>
          <div class="habit-bars">${bars}</div>
        </div>
        <div>
          <div class="board-title">
            <strong>一周节奏</strong>
            <span>颜色越深越活跃</span>
          </div>
          <div class="week-scroller">
            <div class="week-grid">${cells.join("")}</div>
          </div>
          <div class="week-legend">
            <span>较少</span>
            <span class="week-legend-scale"><i></i><i></i><i></i><i></i></span>
            <span>高频</span>
          </div>
        </div>
      </div>
    `;
  }

  function lifestyleMarkup(profile, limit) {
    return profile.lifestyle
      .slice(0, limit || profile.lifestyle.length)
      .map(
        (item) => `
          <div class="lifestyle-item">
            <span class="lifestyle-icon">${icon(item.icon)}</span>
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.text)}</p>
            </div>
          </div>
        `,
      )
      .join("");
  }

  function plansMarkup(profile) {
    return profile.dateIdeas
      .map(
        (item) => `
          <div class="plan-item">
            <span class="plan-icon">${icon(item.icon)}</span>
            <span>
              <strong>${escapeHtml(item.title)}</strong>
              <small>${escapeHtml(item.detail)}</small>
            </span>
          </div>
        `,
      )
      .join("");
  }

  function personalityTagsMarkup(profile) {
    return profile.personalityTags
      .map((tag) => `<span>${escapeHtml(tag)}</span>`)
      .join("");
  }

  function timelineMarkup(profile) {
    return profile.timeline
      .map(
        (item) => `
          <div class="timeline-item">
            <span class="timeline-date">${escapeHtml(item.date)}</span>
            <div class="timeline-copy">
              <strong>${escapeHtml(item.role)}</strong>
              <span>${escapeHtml(item.place)}</span>
            </div>
          </div>
        `,
      )
      .join("");
  }

  function interestsMarkup(profile) {
    return profile.interests
      .map(
        (item) => `
          <div class="interest-item">
            <span>${icon(item.icon)}</span>
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.text)}</p>
          </div>
        `,
      )
      .join("");
  }

  function momentsMarkup(profile, limit) {
    return profile.moments
      .slice(0, limit || profile.moments.length)
      .map(
        (moment) => `
          <div class="moment-row">
            <span class="moment-date">${escapeHtml(moment.date)}</span>
            <div class="moment-copy"><p>${escapeHtml(moment.text)}</p></div>
          </div>
        `,
      )
      .join("");
  }

  function boundariesMarkup(profile) {
    return profile.boundaries
      .map(
        ([label, value]) => `
          <div class="side-row">
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(value)}</strong>
          </div>
        `,
      )
      .join("");
  }

  function sourcesMarkup(profile) {
    return profile.sources
      .map(
        (source) => `
          <div class="source-item">
            <span>
              <strong>${escapeHtml(source.label)}</strong>
              <small>${escapeHtml(source.note)}</small>
            </span>
            <b>${escapeHtml(source.count)}</b>
          </div>
        `,
      )
      .join("");
  }

  function renderProfile(profile) {
    const needKeywords = state.needKeywords || [];
    const capabilities = profile.capabilities || [];
    const matchedCapabilities = capabilities.filter((capability) =>
      needKeywords.some((keyword) => capability.includes(keyword)),
    );
    const orderedCapabilities = [
      ...matchedCapabilities,
      ...capabilities.filter((capability) => !matchedCapabilities.includes(capability)),
    ];
    const matchesCurrentNeed = Boolean(
      state.currentNeedLabel && matchedCapabilities.length > 0,
    );
    const professionalStats = (profile.professionalStats || []).filter(
      (stat) =>
        stat !== `${profile.city}${profile.district}` &&
        stat !== `${profile.city} · ${profile.district}`,
    );
    const highlightCardMarkup =
      profile.mode === "service"
        ? `
          <article class="detail-card capability-card">
            <h2 class="detail-card-title">${icon("briefcase-business")}能做什么</h2>
            ${
              matchesCurrentNeed
                ? `<div class="need-match-pill">${icon("sparkles")}匹配你的需求 · ${escapeHtml(state.currentNeedLabel)}</div>`
                : ""
            }
            <p class="professional-summary">${escapeHtml(profile.professionalSummary || profile.bio)}</p>
            <div class="capability-list">
              ${orderedCapabilities
                .map(
                  (capability) => `
                    <span class="capability-chip${matchedCapabilities.includes(capability) ? " is-matched" : ""}">
                      ${icon("check")}
                      ${escapeHtml(capability)}
                    </span>
                  `,
                )
                .join("")}
            </div>
            <div class="professional-stats">
              ${professionalStats
                .map(
                  (stat) =>
                    `<span>${icon("badge-check")}${escapeHtml(stat)}</span>`,
                )
                .join("")}
            </div>
          </article>
        `
        : `
          <article class="detail-card relationship-card">
            <h2 class="detail-card-title">${icon("heart")}恋爱期待</h2>
            <div class="need-match-pill is-dating">${icon("heart")}认真了解 · 期待稳定关系</div>
            <p class="professional-summary">${escapeHtml(profile.relationshipSummary)}</p>
            <div class="capability-list">
              ${(profile.relationshipTraits || [])
                .map(
                  (trait) => `
                    <span class="capability-chip is-matched">
                      ${icon("check")}
                      ${escapeHtml(trait)}
                    </span>
                  `,
                )
                .join("")}
            </div>
            <div class="professional-stats">
              ${(profile.relationshipStats || [])
                .map(
                  (stat) =>
                    `<span>${icon("heart")}${escapeHtml(stat)}</span>`,
                )
                .join("")}
            </div>
          </article>
        `;

    profileCrumbName.textContent = profile.name;
    profileContent.innerHTML = `
      <article class="profile-page" data-profile-id="${profile.id}">
        <section
          class="profile-gallery-wrap"
          style="--profile-accent:${profile.cardAccent};--profile-tint:${profile.cardTint};--profile-pale:${profile.cardPale}"
          aria-label="${profile.name}的照片"
        >
          <div class="profile-gallery" tabindex="0">
            ${[0, 1, 2]
              .map(
                (_, index) => `
                  <div class="profile-photo-slide">
                    <figure class="profile-photo-card photo-${index + 1}">
                      <img
                        class="photo-placeholder-portrait"
                        src="${profile.avatar}"
                        alt=""
                      />
                    </figure>
                  </div>
                `,
              )
              .join("")}
          </div>
          <div class="profile-gallery-dots" aria-hidden="true">
            <i class="is-active"></i><i></i><i></i>
          </div>
        </section>

        <section class="profile-intro">
          <article class="detail-card identity-card">
            <div class="identity-name-line">
              <div class="hero-identity">
                <h1>${profile.name}${icon("badge-check")}</h1>
              </div>
              <strong class="identity-age">${profile.age}</strong>
              <span class="profile-gender">${escapeHtml(profile.gender)}</span>
            </div>
            <div class="identity-location">
              ${icon("map-pin")}
              <span>${profile.city} · ${profile.district}</span>
            </div>
            ${
              profile.mode === "social"
                ? `<div class="social-vitals">
                    <span>${icon("ruler")}<strong>${profile.height}</strong></span>
                    <span>${icon("weight")}<strong>${profile.weight}</strong></span>
                  </div>`
                : ""
            }
          </article>

          ${highlightCardMarkup}

          <article class="detail-card intro-card">
            <h2 class="detail-card-title">${icon("user-round")}关于我</h2>
            <p class="profile-bio">${escapeHtml(profile.bio)}</p>
            <div class="about-chip-list">
              ${
                profile.mode === "service"
                  ? `<span class="about-chip" aria-label="身高 ${profile.height}">
                      ${icon("ruler")}
                      <strong>${profile.height}</strong>
                    </span>
                    <span class="about-chip" aria-label="体重 ${profile.weight}">
                      ${icon("weight")}
                      <strong>${profile.weight}</strong>
                    </span>`
                  : ""
              }
              <span class="about-chip is-wide" aria-label="做什么 ${escapeHtml(profile.job)}">
                ${icon("briefcase-business")}
                <strong>${escapeHtml(profile.job)} · ${escapeHtml(profile.company)}</strong>
              </span>
              <span class="about-chip is-wide" aria-label="交友期待 ${escapeHtml(profile.relationshipGoal)}">
                ${icon("heart")}
                <strong>${escapeHtml(profile.relationshipGoal)}</strong>
              </span>
            </div>
          </article>

          <article class="detail-card tags-card">
            <h2 class="detail-card-title">${icon("tag")}个人标签</h2>
            <div class="profile-tag-list">${personalityTagsMarkup(profile)}</div>
          </article>

          <article class="detail-card plans-card">
            <h2 class="detail-card-title">${icon("compass")}${escapeHtml(profile.planCardTitle || "见面灵感")}</h2>
            <div class="plan-list">${plansMarkup(profile)}</div>
          </article>
        </section>
      </article>
    `;

    refreshIcons();
    syncProfileSaveButtons();
    bindGalleryScroll();
  }

  function bindGalleryScroll() {
    const gallery = profileContent.querySelector(".profile-gallery");
    const dots = Array.from(
      profileContent.querySelectorAll(".profile-gallery-dots i"),
    );
    if (!gallery || dots.length === 0) return;

    gallery.addEventListener(
      "scroll",
      () => {
        const slide = gallery.querySelector(".profile-photo-slide");
        if (!slide) return;
        const step = slide.getBoundingClientRect().width;
        const index = Math.max(
          0,
          Math.min(dots.length - 1, Math.round(gallery.scrollLeft / step)),
        );
        dots.forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === index);
        });
      },
      { passive: true },
    );
  }

  function openProfile(profileId, options) {
    const profile = profiles[profileId] || profiles.lin;
    const settings = options || {};
    state.currentProfileId = profile.id;
    renderProfile(profile);
    setView("profile");
    profileView.classList.remove("is-scrolled");
    profileScroll.scrollTop = 0;
    document.title = `${profile.name} · 同频 · 千变`;

    if (!settings.fromHistory) {
      const hash = `#profile/${profile.id}`;
      if (window.location.hash !== hash) {
        window.history.pushState({}, "", hash);
      }
    }
  }

  function showChat(options) {
    const settings = options || {};
    setView("chat");
    document.title = "千变 · 同频";

    if (settings.updateHash !== false && window.location.hash !== "#chat") {
      window.history.pushState({}, "", "#chat");
    }

    if (settings.focusComposer) {
      window.setTimeout(() => chatInput.focus(), 80);
    }
  }

  function updateTocActive(sectionId) {
    profileContent.querySelectorAll("[data-toc-section]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.tocSection === sectionId);
    });
  }

  function scrollToProfileSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;

    const top =
      target.getBoundingClientRect().top -
      profileScroll.getBoundingClientRect().top +
      profileScroll.scrollTop -
      106;

    profileScroll.scrollTo({
      top: Math.max(0, top),
      behavior: "smooth",
    });
    updateTocActive(sectionId);
  }

  let profileScrollFrame = 0;

  function syncTocFromScroll() {
    profileScrollFrame = 0;
    profileView.classList.toggle("is-scrolled", profileScroll.scrollTop > 86);

    const sections = Array.from(
      profileContent.querySelectorAll("[data-profile-section]"),
    );
    if (sections.length === 0) return;

    const marker = profileScroll.getBoundingClientRect().top + 150;
    let active = sections[0].id;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) active = section.id;
    });
    updateTocActive(active);
  }

  function syncRouteFromLocation() {
    const hash = window.location.hash;
    if (hash.startsWith("#profile/")) {
      const profileId = hash.replace("#profile/", "");
      openProfile(profiles[profileId] ? profileId : "lin", { fromHistory: true });
      return;
    }
    showChat({ updateHash: false });
  }

  function sheetHead(kicker, title) {
    return `
      <div class="sheet-head">
        <div>
          <span class="eyebrow">${escapeHtml(kicker)}</span>
          <h2 id="sheet-title">${escapeHtml(title)}</h2>
        </div>
        <button class="sheet-close" type="button" data-sheet-close aria-label="关闭">
          ${icon("x")}
        </button>
      </div>
    `;
  }

  function renderSheet(name) {
    let html = "";

    if (name === "menu") {
      html = `
        ${sheetHead("功能插件", "同频")}
        <div class="menu-list">
          <button class="menu-item" type="button" data-sheet-action="chat">
            <span class="menu-icon">${icon("message-circle")}</span>
            <span>
              <strong>当前对话</strong>
              <small>根据习惯认识更聊得来的人</small>
            </span>
            ${icon("chevron-right")}
          </button>
          <button class="menu-item" type="button" data-sheet-action="saved">
            <span class="menu-icon">${icon("bookmark")}</span>
            <span>
              <strong>我收藏的人</strong>
              <small>查看已经收藏的人物资料</small>
            </span>
            <span class="menu-badge" data-saved-count>${state.saved.size}</span>
          </button>
          <button class="menu-item" type="button" data-sheet-action="info">
            <span class="menu-icon">${icon("shield-check")}</span>
            <span>
              <strong>插件说明</strong>
              <small>了解资料授权与匹配方式</small>
            </span>
            ${icon("chevron-right")}
          </button>
        </div>
      `;
    } else if (name === "signals") {
      html = `
        ${sheetHead("当前会话", "匹配依据")}
        <ul class="sheet-signal-list">
          <li>
            <span>${icon("map-pin")}</span>
            <span><strong>杭州可上门</strong><small>优先拱墅及周边区域</small></span>
            ${icon("check")}
          </li>
          <li>
            <span>${icon("wrench")}</span>
            <span><strong>水电维修</strong><small>漏水、电路与灯具安装</small></span>
            ${icon("check")}
          </li>
          <li>
            <span>${icon("badge-check")}</span>
            <span><strong>报价透明</strong><small>先确认问题与费用再施工</small></span>
            ${icon("check")}
          </li>
          <li>
            <span>${icon("clock")}</span>
            <span><strong>1-2 小时响应</strong><small>杭州主城一般可约</small></span>
            ${icon("check")}
          </li>
        </ul>
        <div class="sheet-note">
          ${icon("lock-keyhole")}
          <p>只使用主动公开或授权的偏好摘要。精确位置、联系方式和私密对话不会参与匹配，查看资料也不会通知对方。</p>
        </div>
        <button class="menu-item" type="button" data-sheet-action="refresh">
          <span class="menu-icon">${icon("refresh-cw")}</span>
          <span>
            <strong>换一批推荐</strong>
            <small>按最近活跃与资料更新时间重新排序</small>
          </span>
          ${icon("chevron-right")}
        </button>
      `;
    } else if (name === "interest") {
      const profile = profiles[state.interestProfileId] || profiles.lin;
      const modeCopy =
        state.interestMode === "meetup"
          ? `千变会先问${profile.name}是否愿意周末在独立书店见面，对方同意后再协调时间。`
          : `千变会先向${profile.name}说明你的兴趣，对方同意后再交换联系方式。`;

      html = state.interestSubmitted
        ? `
          ${sheetHead("已交给千变", "等对方回应")}
          <div class="interest-success">
            <span class="interest-success-icon">${icon("check")}</span>
            <strong>已向${profile.name}发出兴趣意向</strong>
            <p>${escapeHtml(modeCopy)}</p>
          </div>
          <div class="sheet-note">
            ${icon("shield-check")}
            <p>在对方确认前，你不会直接获得联系方式，也不会自动占用双方时间。</p>
          </div>
          <button class="interest-confirm" type="button" data-sheet-action="chat">
            回到对话查看进展
          </button>
        `
        : `
          ${sheetHead("感兴趣", `让千变去问 ${profile.name}`)}
          <p class="interest-lead">选择你希望的开始方式。千变会先说明你的兴趣，只有对方同意后才继续。</p>
          <div class="interest-options">
            <button
              class="interest-option${state.interestMode === "contact" ? " is-selected" : ""}"
              type="button"
              data-interest-choice="contact"
              aria-pressed="${String(state.interestMode === "contact")}"
            >
              <span class="interest-option-icon">${icon("message-circle")}</span>
              <span>
                <strong>交换联系方式</strong>
                <small>先由千变说明你的兴趣，对方同意后再交换</small>
              </span>
            </button>
            <button
              class="interest-option${state.interestMode === "meetup" ? " is-selected" : ""}"
              type="button"
              data-interest-choice="meetup"
              aria-pressed="${String(state.interestMode === "meetup")}"
            >
              <span class="interest-option-icon">${icon("map-pin")}</span>
              <span>
                <strong>约地方见面</strong>
                <small>按共同习惯推荐地点，再协调双方时间</small>
              </span>
            </button>
          </div>
          <div class="sheet-note">
            ${icon("lock-keyhole")}
            <p>不会直接读取联系方式，也不会自动发送消息。只有对方确认后，千变才会继续。</p>
          </div>
          <button class="interest-confirm" type="button" data-interest-confirm>
            让千变去问一问
          </button>
        `;
    } else if (name === "saved") {
      const savedProfiles = Object.keys(profiles)
        .filter((id) => state.saved.has(id))
        .map((id) => profiles[id]);

      html = `
        ${sheetHead("仅你可见", "我收藏的人")}
        ${
          savedProfiles.length
            ? `<div class="saved-sheet-list">
                ${savedProfiles
                  .map(
                    (profile) => `
                      <button class="saved-sheet-item" type="button" data-open-saved="${profile.id}">
                        <img src="${profile.avatar}" alt="" />
                        <span>
                          <strong>${profile.name}</strong>
                          <small>${profile.city} · ${profile.job}</small>
                        </span>
                        <b>${profile.match}%</b>
                      </button>
                    `,
                  )
                  .join("")}
              </div>`
            : `<div class="sheet-empty">
                ${icon("bookmark")}
                <strong>还没有收藏</strong>
                <span>回到对话，点击人物卡片右下角的书签即可收藏。</span>
              </div>`
        }
      `;
    } else {
      html = `
        ${sheetHead("界面演示", "同频如何工作")}
        <ol class="info-steps">
          <li>
            <span>01</span>
            <div>
              <strong>从公开习惯中提取信号</strong>
              <p>只使用用户主动公开或授权的偏好摘要，不读取私密对话。</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>在对话里推送人物卡片</strong>
              <p>对话里一次只推一张名片，不满意可以继续换下一位。</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>点开即可查看综合资料</strong>
              <p>照片、生活习惯、经历、近期动态和相处边界集中在一页。</p>
            </div>
          </li>
        </ol>
        <div class="sheet-note">
          ${icon("shield-check")}
          <p>本页是手机端纯前端演示，人物和数据均为示例，不会发送任何真实信息。</p>
        </div>
      `;
    }

    sheetContent.innerHTML = html;
    refreshIcons();
    updateSavedCount();
  }

  function openInterestSheet(trigger) {
    state.interestProfileId = state.currentProfileId;
    state.interestMode = "contact";
    state.interestSubmitted = false;
    openSheet("interest", trigger);
  }

  function openSheet(name, trigger) {
    state.sheetReturnFocus = trigger || document.activeElement;
    renderSheet(name);
    sheetBackdrop.hidden = false;
    bottomSheet.dataset.sheet = name;
    window.setTimeout(() => {
      const focusTarget =
        bottomSheet.querySelector("[data-sheet-close]") || bottomSheet;
      focusTarget.focus();
    }, 30);
  }

  function closeSheet() {
    if (sheetBackdrop.hidden) return;
    sheetBackdrop.hidden = true;
    if (state.sheetReturnFocus && typeof state.sheetReturnFocus.focus === "function") {
      state.sheetReturnFocus.focus();
    }
  }

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(chatInput.value);
  });

  chatInput.addEventListener("input", resizeComposer);

  chatInput.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });

  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => sendMessage(button.dataset.prompt));
  });

  document.getElementById("attach-button").addEventListener("click", () => {
    chatInput.focus();
    showToast("直接补充偏好即可，例如“希望对方也喜欢手冲”");
  });

  document.getElementById("open-menu").addEventListener("click", (event) => {
    openSheet("menu", event.currentTarget);
  });

  document.getElementById("open-signals").addEventListener("click", (event) => {
    openSheet("signals", event.currentTarget);
  });

  document.getElementById("logo-home").addEventListener("click", () => {
    closeSheet();
    showChat({ updateHash: true });
    chatScroll.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("sheet-dismiss").addEventListener("click", closeSheet);

  sheetContent.addEventListener("click", (event) => {
    if (event.target.closest("[data-sheet-close]")) {
      closeSheet();
      return;
    }

    const savedItem = event.target.closest("[data-open-saved]");
    if (savedItem) {
      closeSheet();
      openProfile(savedItem.dataset.openSaved);
      return;
    }

    const interestChoice = event.target.closest("[data-interest-choice]");
    if (interestChoice) {
      state.interestMode = interestChoice.dataset.interestChoice;
      renderSheet("interest");
      bottomSheet
        .querySelector(`[data-interest-choice="${state.interestMode}"]`)
        ?.focus();
      return;
    }

    if (event.target.closest("[data-interest-confirm]")) {
      state.interestSubmitted = true;
      renderSheet("interest");
      bottomSheet.querySelector('[data-sheet-action="chat"]')?.focus();
      return;
    }

    const actionButton = event.target.closest("[data-sheet-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.sheetAction;

    if (action === "chat") {
      closeSheet();
      showChat({ updateHash: true });
    } else if (action === "saved") {
      renderSheet("saved");
    } else if (action === "info") {
      renderSheet("info");
    } else if (action === "refresh") {
      closeSheet();
      rotateRecommendations();
    }
  });

  chatThread.addEventListener("click", (event) => {
    const nextButton = event.target.closest("[data-next-recommendation]");
    if (nextButton) {
      pushNextRecommendation("不太合适，换一个");
      return;
    }

    const card = event.target.closest("[data-profile-card]");
    if (card) openProfile(card.dataset.profileCard);
  });

  chatThread.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    const card = event.target.closest("[data-profile-card]");
    if (!card || event.target.closest("button")) return;
    event.preventDefault();
    openProfile(card.dataset.profileCard);
  });

  document.getElementById("back-to-chat").addEventListener("click", () => {
    showChat({ updateHash: true });
  });

  profileSaveTop.addEventListener("click", () => {
    toggleSaved(state.currentProfileId);
  });

  profileContent.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-profile-action]");
    if (actionButton) {
      const action = actionButton.dataset.profileAction;
      if (action === "interest") openInterestSheet(actionButton);
      if (action === "save") toggleSaved(state.currentProfileId);
      return;
    }

    const tocButton = event.target.closest("[data-toc-section]");
    if (tocButton) scrollToProfileSection(tocButton.dataset.tocSection);
  });

  profileScroll.addEventListener(
    "scroll",
    () => {
      if (profileScrollFrame) return;
      profileScrollFrame = window.requestAnimationFrame(syncTocFromScroll);
    },
    { passive: true },
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sheetBackdrop.hidden) {
      closeSheet();
    }
  });

  window.addEventListener("popstate", syncRouteFromLocation);

  renderInitialChat();
  updateSavedCount();
  resizeComposer();
  refreshIcons();

  if (!window.location.hash) {
    window.history.replaceState({}, "", "#chat");
  }
  syncRouteFromLocation();
})();
