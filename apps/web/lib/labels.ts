/** 口味/品类的中文展示名（纯数据，服务端与客户端组件共用，避免引入请求上下文依赖） */
export const flavorZh: Record<string, string> = {
  salty: '咸',
  sweet: '甜',
  sour: '酸',
  spicy: '辣',
  numbing: '麻',
  bitter: '苦',
  umami: '鲜',
  light: '清淡',
  rich: '浓香',
  fragrant: '香',
  smoky: '烟熏',
  herbal: '香草'
};

export const categoryZh: Record<string, string> = {
  appetizer: '前菜',
  salad: '沙拉',
  soup: '汤羹',
  'main-meat': '主菜·肉',
  'main-poultry': '主菜·禽',
  'main-seafood': '主菜·海鲜',
  'main-egg': '主菜·蛋',
  'main-tofu': '主菜·豆制品',
  'main-vegetable': '主菜·蔬菜',
  'staple-rice': '主食·饭',
  'staple-noodle': '主食·面',
  'staple-bread': '主食·饼',
  congee: '粥',
  'street-food': '小吃',
  bakery: '烘焙',
  dessert: '甜点',
  drink: '饮品',
  sauce: '酱汁',
  fermented: '腌制发酵',
  breakfast: '早餐',
  kids: '儿童餐',
  banquet: '宴客菜',
  healthy: '低卡健身',
  'special-diet': '特殊饮食',
  hotpot: '火锅烧烤',
  'cold-dish': '凉菜'
};
