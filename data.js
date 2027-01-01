/**
 * 鮮煮 FridgeChef — 食材與食譜核心資料庫
 * 66 項精選實拍食材 ＋ 87 道多菜系食譜（含氣炸鍋／電鍋／微波爐免顧火料理，一菜一專屬實拍圖）
 */

window.FRIDGE_DATA = (function () {
  const INGREDIENT_CATEGORIES = [
    { id: 'all', label: '全部' },
    { id: 'lowfat', label: '減脂常備' },
    { id: 'veg', label: '蔬菜' },
    { id: 'meat', label: '肉類與蛋' },
    { id: 'seafood', label: '海鮮' },
    { id: 'staple', label: '主食與豆製品' },
    { id: 'seasoning', label: '辛香料與乳製品' }
  ];

  const DEFAULT_INGREDIENTS = [
    // 蔬菜 (12)
    { id: 'tomato', name: '番茄', category: 'veg', isLowFat: true, img: './assets/ingredients/tomato.jpg' },
    { id: 'broccoli', name: '青花菜', category: 'veg', isLowFat: true, img: './assets/ingredients/broccoli.jpg' },
    { id: 'cabbage', name: '高麗菜', category: 'veg', isLowFat: true, img: './assets/ingredients/cabbage.jpg' },
    { id: 'water-spinach', name: '空心菜', category: 'veg', isLowFat: true, img: './assets/ingredients/water-spinach.jpg' },
    { id: 'spinach', name: '菠菜', category: 'veg', isLowFat: true, img: './assets/ingredients/spinach.jpg' },
    { id: 'bok-choy', name: '青江菜', category: 'veg', isLowFat: true, img: './assets/ingredients/bok-choy.jpg' },
    { id: 'carrot', name: '紅蘿蔔', category: 'veg', isLowFat: true, img: './assets/ingredients/carrot.jpg' },
    { id: 'onion', name: '洋蔥', category: 'veg', isLowFat: true, img: './assets/ingredients/onion.jpg' },
    { id: 'baby-corn', name: '玉米筍', category: 'veg', isLowFat: true, img: './assets/ingredients/baby-corn.jpg' },
    { id: 'shimeji', name: '鴻喜菇', category: 'veg', isLowFat: true, img: './assets/ingredients/shimeji.jpg' },
    { id: 'king-oyster', name: '杏鮑菇', category: 'veg', isLowFat: true, img: './assets/ingredients/king-oyster.jpg' },
    { id: 'bell-pepper', name: '甜椒', category: 'veg', isLowFat: true, img: './assets/ingredients/bell-pepper.jpg' },

    // 肉類與蛋 (8)
    { id: 'egg', name: '雞蛋', category: 'meat', isLowFat: true, img: './assets/ingredients/egg.jpg' },
    { id: 'chicken-breast', name: '雞胸肉', category: 'meat', isLowFat: true, img: './assets/ingredients/chicken-breast.jpg' },
    { id: 'chicken-thigh', name: '去骨雞腿肉', category: 'meat', isLowFat: false, img: './assets/ingredients/chicken-thigh.jpg' },
    { id: 'pork-belly', name: '豬五花肉片', category: 'meat', isLowFat: false, img: './assets/ingredients/pork-belly.jpg' },
    { id: 'ground-pork', name: '豬絞肉', category: 'meat', isLowFat: false, img: './assets/ingredients/ground-pork.jpg' },
    { id: 'pork-loin', name: '豬里肌肉', category: 'meat', isLowFat: true, img: './assets/ingredients/pork-loin.jpg' },
    { id: 'beef-slices', name: '牛肉片', category: 'meat', isLowFat: false, img: './assets/ingredients/beef-slices.jpg' },
    { id: 'bacon', name: '培根', category: 'meat', isLowFat: false, img: './assets/ingredients/bacon.jpg' },

    // 海鮮 (5)
    { id: 'salmon', name: '鮭魚', category: 'seafood', isLowFat: true, img: './assets/ingredients/salmon.jpg' },
    { id: 'tilapia', name: '鯛魚片', category: 'seafood', isLowFat: true, img: './assets/ingredients/tilapia.jpg' },
    { id: 'shrimp', name: '鮮蝦', category: 'seafood', isLowFat: true, img: './assets/ingredients/shrimp.jpg' },
    { id: 'clams', name: '蛤蠣', category: 'seafood', isLowFat: true, img: './assets/ingredients/clams.jpg' },
    { id: 'squid', name: '透抽花枝', category: 'seafood', isLowFat: true, img: './assets/ingredients/squid.jpg' },

    // 主食與豆製品 (11)
    { id: 'white-rice', name: '白飯', category: 'staple', isLowFat: false, img: './assets/ingredients/white-rice.jpg' },
    { id: 'brown-rice', name: '糙米飯', category: 'staple', isLowFat: true, img: './assets/ingredients/brown-rice.jpg' },
    { id: 'sweet-potato', name: '地瓜', category: 'staple', isLowFat: true, img: './assets/ingredients/sweet-potato.jpg' },
    { id: 'pasta', name: '義大利麵', category: 'staple', isLowFat: false, img: './assets/ingredients/pasta.jpg' },
    { id: 'udon', name: '烏龍麵', category: 'staple', isLowFat: false, img: './assets/ingredients/udon.jpg' },
    { id: 'oats', name: '燕麥', category: 'staple', isLowFat: true, img: './assets/ingredients/oats.jpg' },
    { id: 'firm-tofu', name: '板豆腐', category: 'staple', isLowFat: true, img: './assets/ingredients/firm-tofu.jpg' },
    { id: 'silken-tofu', name: '嫩豆腐', category: 'staple', isLowFat: true, img: './assets/ingredients/silken-tofu.jpg' },
    { id: 'edamame', name: '毛豆仁', category: 'staple', isLowFat: true, img: './assets/ingredients/edamame.jpg' },
    { id: 'potato', name: '馬鈴薯', category: 'staple', isLowFat: false, img: './assets/ingredients/potato.jpg' },
    { id: 'avocado', name: '酪梨', category: 'staple', isLowFat: true, img: './assets/ingredients/avocado.jpg' },

    // 辛香料與乳製品 (12)
    { id: 'garlic', name: '大蒜', category: 'seasoning', isLowFat: true, img: './assets/ingredients/garlic.jpg' },
    { id: 'scallion', name: '青蔥', category: 'seasoning', isLowFat: true, img: './assets/ingredients/scallion.jpg' },
    { id: 'ginger', name: '薑', category: 'seasoning', isLowFat: true, img: './assets/ingredients/ginger.jpg' },
    { id: 'chili', name: '辣椒', category: 'seasoning', isLowFat: true, img: './assets/ingredients/chili.jpg' },
    { id: 'basil', name: '九層塔／羅勒', category: 'seasoning', isLowFat: true, img: './assets/ingredients/basil.jpg' },
    { id: 'lemon', name: '檸檬', category: 'seasoning', isLowFat: true, img: './assets/ingredients/lemon.jpg' },
    { id: 'soy-sauce', name: '醬油', category: 'seasoning', isLowFat: false, img: './assets/ingredients/soy-sauce.jpg' },
    { id: 'miso', name: '味噌', category: 'seasoning', isLowFat: true, img: './assets/ingredients/miso.jpg' },
    { id: 'olive-oil', name: '橄欖油', category: 'seasoning', isLowFat: true, img: './assets/ingredients/olive-oil.jpg' },
    { id: 'butter', name: '奶油', category: 'seasoning', isLowFat: false, img: './assets/ingredients/butter.jpg' },
    { id: 'milk', name: '鮮奶', category: 'seasoning', isLowFat: true, img: './assets/ingredients/milk.jpg' },
    { id: 'parmesan', name: '帕瑪森起司', category: 'seasoning', isLowFat: false, img: './assets/ingredients/parmesan.jpg' },

    // 新增精選食材 (18) — 支援更多義式青醬、台日家常、韓式與泰式料理
    { id: 'zucchini', name: '櫛瓜', category: 'veg', isLowFat: true, img: './assets/ingredients/zucchini.jpg' },
    { id: 'eggplant', name: '茄子', category: 'veg', isLowFat: true, img: './assets/ingredients/eggplant.jpg' },
    { id: 'asparagus', name: '蘆筍', category: 'veg', isLowFat: true, img: './assets/ingredients/asparagus.jpg' },
    { id: 'enoki', name: '金針菇', category: 'veg', isLowFat: true, img: './assets/ingredients/enoki.jpg' },
    { id: 'beansprouts', name: '豆芽菜', category: 'veg', isLowFat: true, img: './assets/ingredients/beansprouts.jpg' },
    { id: 'corn', name: '玉米粒', category: 'veg', isLowFat: true, img: './assets/ingredients/corn.jpg' },
    { id: 'kimchi', name: '韓式泡菜', category: 'veg', isLowFat: true, img: './assets/ingredients/kimchi.jpg' },
    { id: 'beef-steak', name: '牛排', category: 'meat', isLowFat: false, img: './assets/ingredients/beef-steak.jpg' },
    { id: 'mackerel', name: '鯖魚', category: 'seafood', isLowFat: true, img: './assets/ingredients/mackerel.jpg' },
    { id: 'scallops', name: '干貝', category: 'seafood', isLowFat: true, img: './assets/ingredients/scallops.jpg' },
    { id: 'rice-cake', name: '韓式年糕', category: 'staple', isLowFat: false, img: './assets/ingredients/rice-cake.jpg' },
    { id: 'ramen', name: '拉麵', category: 'staple', isLowFat: false, img: './assets/ingredients/ramen.jpg' },
    { id: 'egg-tofu', name: '雞蛋豆腐', category: 'staple', isLowFat: true, img: './assets/ingredients/egg-tofu.jpg' },
    { id: 'pesto', name: '義式青醬', category: 'seasoning', isLowFat: false, img: './assets/ingredients/pesto.jpg' },
    { id: 'curry-block', name: '咖哩塊', category: 'seasoning', isLowFat: false, img: './assets/ingredients/curry-block.jpg' },
    { id: 'coconut-milk', name: '椰奶', category: 'seasoning', isLowFat: false, img: './assets/ingredients/coconut-milk.jpg' },
    { id: 'fish-sauce', name: '魚露', category: 'seasoning', isLowFat: true, img: './assets/ingredients/fish-sauce.jpg' },
    { id: 'cheese-slice', name: '起司片／起司絲', category: 'seasoning', isLowFat: false, img: './assets/ingredients/cheese-slice.jpg' }
  ];

  const CUISINE_FILTERS = [
    { id: 'all', label: '全部菜系' },
    { id: 'lowfat', label: '減脂餐' },
    { id: 'taiwanese', label: '台式料理' },
    { id: 'japanese', label: '日式料理' },
    { id: 'italian', label: '義式料理' },
    { id: 'korean', label: '韓式料理' },
    { id: 'thai', label: '泰式料理' }
  ];

  const APPLIANCE_FILTERS = [
    { id: 'all', label: '全部廚具' },
    { id: 'stove', label: '平底鍋／炒鍋' },
    { id: 'airfryer', label: '氣炸鍋／烤箱' },
    { id: 'ricecooker', label: '電鍋／電子鍋' },
    { id: 'microwave', label: '微波爐' }
  ];

  const APPLIANCE_LABELS = {
    stove: '平底鍋／炒鍋',
    airfryer: '氣炸鍋／烤箱',
    ricecooker: '電鍋／電子鍋',
    microwave: '微波爐'
  };

  const QUICK_FILTERS = [
    { id: 'time15', label: '15 分鐘內極速' },
    { id: 'time20', label: '20 分鐘內' },
    { id: 'onepot', label: '一鍋到底' },
    { id: 'handsfree', label: '免顧火' }
  ];

  const QUICK_SEARCH_TAGS = [
    '青醬義大利麵',
    '氣炸雞腿',
    '電鍋炊飯',
    '茶碗蒸',
    '蛋炒飯',
    '打拋豬',
    '泡菜炒飯',
    '咖哩飯',
    '親子丼',
    '減脂雞胸'
  ];

  const RECIPES = [
    // ==================== 減脂餐 (10) ====================
    {
      id: 'lowfat-garlic-chicken-broccoli',
      name: '蒜香嫩煎雞胸佐青花菜',
      subtitle: '低脂高蛋白首選，蓋鍋燜煎鎖住多汁口感',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-garlic-chicken-broccoli.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 340, protein: 42, carbs: 12, fat: 12 },
      ingredients: [
        { id: 'chicken-breast', amount: 180, unit: 'g' },
        { id: 'broccoli', amount: 120, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['鹽 1/4 小匙', '現磨黑胡椒 適量', '開水 2 大匙'],
      steps: [
        { text: '雞胸肉順紋斜切厚片或剖半拍平，兩面均勻抹上鹽與黑胡椒靜置 5 分鐘。', timerSeconds: 300 },
        { text: '青花菜切小朵洗淨，大蒜切片備用。', timerSeconds: 0 },
        { text: '平底鍋下橄欖油中小火熱鍋，先煸香蒜片至微金黃取出，再放入雞胸肉單面煎 3 分鐘。', timerSeconds: 180 },
        { text: '雞胸翻面，旁側擺入青花菜並淋入 2 大匙熱水，蓋上鍋蓋中小火燜煮 3 分鐘。', timerSeconds: 180 },
        { text: '開蓋收乾水氣，擺盤後撒上香蒜片與少許黑胡椒即可享用。', timerSeconds: 0 }
      ],
      tip: '雞胸肉煎前確實擦乾表面水分，翻面後加水蓋鍋燜熟，肉質完全不乾柴。'
    },
    {
      id: 'lowfat-lemon-salmon-bowl',
      name: '檸檬香煎鮭魚糙米碗',
      subtitle: '富含 Omega-3 優質油脂與低 GI 膳食纖維',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-lemon-salmon-bowl.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 510, protein: 34, carbs: 42, fat: 22 },
      ingredients: [
        { id: 'salmon', amount: 150, unit: 'g' },
        { id: 'brown-rice', amount: 150, unit: 'g' },
        { id: 'broccoli', amount: 80, unit: 'g' },
        { id: 'edamame', amount: 40, unit: 'g' },
        { id: 'lemon', amount: 0.5, unit: '顆' }
      ],
      pantry: ['海鹽 少許', '黑胡椒 適量'],
      steps: [
        { text: '鮭魚用餐巾紙壓乾水分，撒少許海鹽與黑胡椒調味。', timerSeconds: 0 },
        { text: '不沾鍋免加油中火預熱，鮭魚皮朝下乾煎 4 分鐘逼出魚油至表皮金黃酥脆。', timerSeconds: 240 },
        { text: '翻面續煎 3 分鐘至熟透取出，原鍋利用餘油快速拌炒燙熟的青花菜與毛豆仁。', timerSeconds: 180 },
        { text: '碗中鋪上溫熱糙米飯，放上香煎鮭魚、青花菜與毛豆仁，擠上新鮮檸檬汁即完成。', timerSeconds: 0 }
      ],
      tip: '鮭魚本身油脂豐富，乾煎免額外用油，搭配檸檬汁解膩又能提升鮮味。'
    },
    {
      id: 'lowfat-tofu-egg-scramble',
      name: '嫩豆腐鮮蔬滑蛋',
      subtitle: '雙重植物與動物蛋白，綿密滑順無負擔',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-tofu-egg-scramble.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 275, protein: 22, carbs: 8, fat: 16 },
      ingredients: [
        { id: 'silken-tofu', amount: 150, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' },
        { id: 'baby-corn', amount: 50, unit: 'g' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['鹽 1/4 小匙', '白胡椒粉 少許'],
      steps: [
        { text: '嫩豆腐切小丁瀝去多餘水分，玉米筍切斜片，青蔥切蔥花；雞蛋打散加鹽拌勻。', timerSeconds: 0 },
        { text: '鍋中下橄欖油中小火炒香蔥白與玉米筍約 2 分鐘。', timerSeconds: 120 },
        { text: '輕柔放入嫩豆腐丁煎定型約 1 分鐘，避免過度翻動弄碎。', timerSeconds: 60 },
        { text: '轉小火倒入蛋液，待底部微凝固由外向內輕推至八分熟滑嫩狀，撒蔥綠與白胡椒起鍋。', timerSeconds: 0 }
      ],
      tip: '利用餘溫讓蛋液呈現半凝固滑蛋感，吃起來像餐廳級嫩蛋料理。'
    },
    {
      id: 'lowfat-shrimp-avocado-salad',
      name: '酪梨鮮蝦毛豆溫沙拉',
      subtitle: '清新柑橘油醋拌鮮甜蝦仁，減脂期清爽必備',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-shrimp-avocado-salad.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 365, protein: 26, carbs: 16, fat: 22 },
      ingredients: [
        { id: 'shrimp', amount: 120, unit: 'g' },
        { id: 'avocado', amount: 0.5, unit: '顆' },
        { id: 'edamame', amount: 50, unit: 'g' },
        { id: 'tomato', amount: 1, unit: '顆' },
        { id: 'lemon', amount: 0.5, unit: '顆' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['海鹽 少許', '黑胡椒 適量'],
      steps: [
        { text: '鮮蝦去殼去腸泥；番茄切塊、酪梨去核切丁並淋少許檸檬汁防氧化。', timerSeconds: 0 },
        { text: '平底鍋下少許橄欖油中火將鮮蝦兩面煎至轉紅捲曲約 2 分鐘，加鹽與黑胡椒調味。', timerSeconds: 120 },
        { text: '將溫熱的鮮蝦與毛豆仁、番茄、酪梨放入沙拉碗。', timerSeconds: 0 },
        { text: '淋上剩餘檸檬汁與橄欖油輕輕拌勻即可上桌。', timerSeconds: 0 }
      ],
      tip: '酪梨最後再放入輕拌，可保留完整果肉形狀與奶油般口感。'
    },
    {
      id: 'lowfat-steamed-tilapia-ginger',
      name: '清蒸薑絲鯛魚片',
      subtitle: '幾乎零額外油脂，10 分鐘完成鮮嫩無刺魚料理',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-steamed-tilapia-ginger.jpg',
      time: 14,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 215, protein: 35, carbs: 4, fat: 6 },
      ingredients: [
        { id: 'tilapia', amount: 180, unit: 'g' },
        { id: 'ginger', amount: 15, unit: 'g' },
        { id: 'scallion', amount: 1, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' }
      ],
      pantry: ['米酒 1 大匙', '香油 數滴（可略）'],
      steps: [
        { text: '鯛魚片洗淨擦乾斜切厚片；薑切細絲，青蔥切絲備用。', timerSeconds: 0 },
        { text: '盤底鋪一半薑絲，擺上鯛魚片後再鋪剩餘薑絲，淋上米酒與醬油。', timerSeconds: 0 },
        { text: '水滾後入鍋大火清蒸 7 分鐘至魚肉呈現雪白不透明。', timerSeconds: 420 },
        { text: '關火擺上青蔥絲蓋鍋燜 30 秒增香即可享用。', timerSeconds: 30 }
      ],
      tip: '盤底墊薑絲可幫助蒸氣對流，讓鯛魚片均勻受熱且完全去腥。'
    },
    {
      id: 'lowfat-oats-mushroom-porridge',
      name: '鴻喜菇雞蛋燕麥鹹粥',
      subtitle: '暖胃高纖低熱量，免熬高湯 10 分鐘快速上桌',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-oats-mushroom-porridge.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 310, protein: 16, carbs: 40, fat: 9 },
      ingredients: [
        { id: 'oats', amount: 50, unit: 'g' },
        { id: 'shimeji', amount: 80, unit: 'g' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'spinach', amount: 60, unit: 'g' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 350 ml', '鹽 1/3 小匙', '白胡椒粉 適量'],
      steps: [
        { text: '鴻喜菇切除底部剝散，菠菜切段，青蔥切末，雞蛋打散。', timerSeconds: 0 },
        { text: '鍋中煮滾 350 ml 清水，放入鴻喜菇與燕麥片中小火煮 4 分鐘至濃稠。', timerSeconds: 240 },
        { text: '加入菠菜煮軟，加鹽與白胡椒調味。', timerSeconds: 60 },
        { text: '轉小火繞圈淋入蛋液，靜置 15 秒後輕攪成蛋花，撒蔥花即可起鍋。', timerSeconds: 0 }
      ],
      tip: '選用傳統大燕麥片（Rolled Oats）比即食麥片更有米粥咀嚼感與飽足感。'
    },
    {
      id: 'lowfat-pork-loin-bokchoy',
      name: '蒜炒豬里肌青江菜',
      subtitle: '低脂瘦肉搭翠綠時蔬，清脆多汁家常減脂菜',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-pork-loin-bokchoy.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 245, protein: 28, carbs: 7, fat: 11 },
      ingredients: [
        { id: 'pork-loin', amount: 200, unit: 'g' },
        { id: 'bok-choy', amount: 200, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['米酒 1 小匙', '白胡椒粉 少許', '鹽 適量'],
      steps: [
        { text: '豬里肌逆紋切薄片，以醬油與米酒抓醃 5 分鐘；青江菜菜梗與菜葉分開切段。', timerSeconds: 300 },
        { text: '熱鍋下橄欖油爆香蒜片，下豬里肌肉片中大火快炒至八分熟先盛出。', timerSeconds: 90 },
        { text: '原鍋先炒青江菜梗 1 分鐘，再下菜葉與少許水快炒至翠綠。', timerSeconds: 60 },
        { text: '倒回豬里肌肉片大火翻炒 30 秒均勻收汁即可上桌。', timerSeconds: 30 }
      ],
      tip: '肉片八分熟先起鍋，待青菜炒好再回鍋合炒，能維持里肌肉軟嫩不老。'
    },
    {
      id: 'lowfat-sweet-potato-chicken-plate',
      name: '烤地瓜香草雞胸減脂餐盤',
      subtitle: '黃金比例碳水、蛋白質與彩蔬一次滿足',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-sweet-potato-chicken-plate.jpg',
      time: 25,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 445, protein: 38, carbs: 46, fat: 11 },
      ingredients: [
        { id: 'chicken-breast', amount: 160, unit: 'g' },
        { id: 'sweet-potato', amount: 150, unit: 'g' },
        { id: 'bell-pepper', amount: 80, unit: 'g' },
        { id: 'broccoli', amount: 80, unit: 'g' },
        { id: 'olive-oil', amount: 1.5, unit: '小匙' }
      ],
      pantry: ['義式綜合香料 1 小匙', '鹽與黑胡椒 適量'],
      steps: [
        { text: '地瓜洗淨帶皮切滾刀塊，甜椒切條、青花菜切小朵，淋半匙橄欖油與鹽拌勻。', timerSeconds: 0 },
        { text: '地瓜放入烤箱或氣炸鍋 190°C 烘烤 15 分鐘（亦可用電鍋蒸熟再略煎上色）。', timerSeconds: 900 },
        { text: '雞胸肉抹上義式香料、鹽與黑胡椒，平底鍋中小火兩面煎熟約 6 分鐘後靜置切片。', timerSeconds: 360 },
        { text: '蔬菜以原鍋餘油快炒 2 分鐘，與烤地瓜、雞胸片整齊組裝餐盤即可享用。', timerSeconds: 120 }
      ],
      tip: '地瓜帶皮烤更能保留膳食纖維與自然蜜甜香氣，搭配雞胸超有飽足感。'
    },
    {
      id: 'lowfat-king-oyster-edamame',
      name: '黑胡椒煎杏鮑菇毛豆',
      subtitle: '乾煸逼出菇類鮮甜與彈牙口感，蔬食減脂良伴',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-king-oyster-edamame.jpg',
      time: 14,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 165, protein: 11, carbs: 16, fat: 7 },
      ingredients: [
        { id: 'king-oyster', amount: 200, unit: 'g' },
        { id: 'edamame', amount: 80, unit: 'g' },
        { id: 'garlic', amount: 2, unit: '瓣' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['粗粒黑胡椒 1/2 小匙', '鹽 1/4 小匙', '醬油 1/2 小匙'],
      steps: [
        { text: '杏鮑菇切成厚圓片並在表面輕劃格紋，大蒜切末。', timerSeconds: 0 },
        { text: '乾鍋中小火先放入杏鮑菇乾煸 3 分鐘，逼出水分至表面呈焦糖金黃色。', timerSeconds: 180 },
        { text: '淋入橄欖油，下蒜末與毛豆仁翻炒 2 分鐘。', timerSeconds: 120 },
        { text: '撒入粗粒黑胡椒、鹽與少許醬油嗆鍋拌勻即可起鍋。', timerSeconds: 0 }
      ],
      tip: '杏鮑菇一定要「先乾煸再下油」，才不會吸滿油脂，口感也更脆彈多汁。'
    },
    {
      id: 'lowfat-spinach-egg-miso-soup',
      name: '菠菜嫩豆腐滑蛋味噌湯',
      subtitle: '低卡暖心湯品，晚餐輕食的溫柔收尾',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-spinach-egg-miso-soup.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 145, protein: 11, carbs: 9, fat: 7 },
      ingredients: [
        { id: 'spinach', amount: 100, unit: 'g' },
        { id: 'silken-tofu', amount: 150, unit: 'g' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'miso', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 550 ml'],
      steps: [
        { text: '嫩豆腐切小塊，菠菜切段，青蔥切末，雞蛋打散。', timerSeconds: 0 },
        { text: '煮滾 550 ml 清水，放入豆腐與菠菜煮約 1 分鐘。', timerSeconds: 60 },
        { text: '轉極小火，將味噌於濾網中慢慢化開融入湯中（勿大火久煮）。', timerSeconds: 0 },
        { text: '繞圈倒入蛋液待成型後關火，撒上蔥花即可上桌。', timerSeconds: 0 }
      ],
      tip: '味噌遇到大火滾沸會流失香氣與發酵風味，務必轉小火或關火前再調入。'
    },

    // ==================== 台式料理 (10) ====================
    {
      id: 'tw-egg-fried-rice',
      name: '黃金青蔥蛋炒飯',
      subtitle: '粒粒分明、鑊氣十足的經典國民蛋炒飯',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-egg-fried-rice.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 460, protein: 15, carbs: 64, fat: 15 },
      ingredients: [
        { id: 'white-rice', amount: 300, unit: 'g' },
        { id: 'egg', amount: 3, unit: '顆' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' }
      ],
      pantry: ['食用油 1.5 大匙', '鹽 1/3 小匙', '白胡椒粉 適量'],
      steps: [
        { text: '隔夜白飯先用手或飯匙撥鬆；青蔥分蔥白與蔥綠切末；雞蛋打散。', timerSeconds: 0 },
        { text: '熱鍋下油，中大火倒入蛋液快速翻炒出蛋香與鬆散金黃蛋塊。', timerSeconds: 45 },
        { text: '加入蔥白炒香後倒入白飯，轉中大火以壓切拌炒方式將米飯炒至粒粒跳動約 3 分鐘。', timerSeconds: 180 },
        { text: '沿鍋邊淋入醬油嗆出焦香，加鹽、白胡椒與蔥綠大火翻炒 20 秒即可起鍋。', timerSeconds: 20 }
      ],
      tip: '醬油沿著高溫鍋邊淋下再拌炒，是台式蛋炒飯充滿靈魂鑊氣的關鍵秘訣。'
    },
    {
      id: 'tw-tomato-egg',
      name: '經典番茄炒蛋',
      subtitle: '酸甜濃郁茄汁裹滿蓬鬆滑蛋，白飯殺手第一名',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-tomato-egg.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 240, protein: 14, carbs: 13, fat: 15 },
      ingredients: [
        { id: 'tomato', amount: 2, unit: '顆' },
        { id: 'egg', amount: 3, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' },
        { id: 'garlic', amount: 2, unit: '瓣' }
      ],
      pantry: ['食用油 1.5 大匙', '番茄醬 1 大匙（可略）', '糖 1/2 小匙', '鹽 1/3 小匙'],
      steps: [
        { text: '牛番茄切滾刀塊；雞蛋加少許鹽與 1 大匙水打勻，蔥切花、蒜切末。', timerSeconds: 0 },
        { text: '熱鍋下油炒嫩蛋至七分熟蓬鬆狀，先盛盤備用。', timerSeconds: 45 },
        { text: '原鍋補少許油炒香蒜末與蔥白，下番茄塊中火翻炒 3 分鐘至軟化出紅油茄汁。', timerSeconds: 180 },
        { text: '加入少許糖、鹽與 2 大匙水煮滾，倒回滑蛋快速拌勻吸汁，撒蔥綠起鍋。', timerSeconds: 45 }
      ],
      tip: '番茄要炒到稍微軟化釋出茄紅素與酸甜湯汁，再讓嫩蛋回鍋包裹最入味。'
    },
    {
      id: 'tw-three-cup-chicken',
      name: '九層塔三杯雞',
      subtitle: '老薑麻香、醬汁焦糖收乾，撲鼻九層塔台味經典',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-three-cup-chicken.jpg',
      time: 25,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 420, protein: 32, carbs: 10, fat: 27 },
      ingredients: [
        { id: 'chicken-thigh', amount: 320, unit: 'g' },
        { id: 'basil', amount: 30, unit: 'g' },
        { id: 'ginger', amount: 25, unit: 'g' },
        { id: 'garlic', amount: 6, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' }
      ],
      pantry: ['黑麻油 1.5 大匙', '米酒 2 大匙', '冰糖或二砂糖 1 小匙'],
      steps: [
        { text: '去骨雞腿肉切適口大塊；老薑切薄片，蒜頭去皮整顆保留，辣椒斜切。', timerSeconds: 0 },
        { text: '冷鍋下麻油與薑片小火慢煸 3 分鐘至薑片邊緣捲曲飄香，再下蒜仁煎香。', timerSeconds: 180 },
        { text: '放入雞腿塊皮面朝下中火煎至兩面金黃焦香約 4 分鐘。', timerSeconds: 240 },
        { text: '嗆入米酒、醬油與糖拌勻，中火燒煮 6 分鐘至醬汁收濃裹附雞肉。', timerSeconds: 360 },
        { text: '放入辣椒與滿滿九層塔快速翻炒 10 秒，關火利用餘溫逼出塔香即可上桌。', timerSeconds: 0 }
      ],
      tip: '黑麻油不可大火高溫久炸以免發苦，先小火煸薑再下雞肉最香醇。'
    },
    {
      id: 'tw-braised-pork-rice',
      name: '家常香菇肉燥飯',
      subtitle: '鹹香微甜手切感絞肉滷汁，淋在熱白飯上最療癒',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-braised-pork-rice.jpg',
      time: 30,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 560, protein: 24, carbs: 68, fat: 21 },
      ingredients: [
        { id: 'ground-pork', amount: 240, unit: 'g' },
        { id: 'white-rice', amount: 300, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'soy-sauce', amount: 3, unit: '大匙' }
      ],
      pantry: ['冰糖 1 小匙', '米酒 1 大匙', '五香粉 1/4 小匙', '白胡椒粉 少許', '清水 250 ml'],
      steps: [
        { text: '洋蔥切細丁，大蒜切末備用。', timerSeconds: 0 },
        { text: '中火熱鍋直接下豬絞肉煸炒至變色並逼出豬油，再下洋蔥丁與蒜末炒至焦糖金黃。', timerSeconds: 240 },
        { text: '加入五香粉、白胡椒、糖與醬油炒出醬香，嗆入米酒與 250 ml 清水煮滾。', timerSeconds: 60 },
        { text: '轉小火蓋鍋慢燉 15 分鐘至滷汁微稠油亮，淋在熱騰騰白飯上即可享用。', timerSeconds: 900 }
      ],
      tip: '洋蔥細丁炒至焦黃可替代油蔥酥，為肉燥帶來濃郁甘甜的台式古早味。'
    },
    {
      id: 'tw-garlic-water-spinach',
      name: '蒜香快炒空心菜',
      subtitle: '大火快炒鎖住脆口與翠綠，熱炒店必點青菜',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-garlic-water-spinach.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 105, protein: 4, carbs: 7, fat: 7 },
      ingredients: [
        { id: 'water-spinach', amount: 250, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 0.5, unit: '根' }
      ],
      pantry: ['食用油 1 大匙', '鹽 1/2 小匙', '米酒 1 小匙'],
      steps: [
        { text: '空心菜洗淨去老梗切段，菜梗與菜葉略微區分；大蒜拍碎切粗末，辣椒切斜片。', timerSeconds: 0 },
        { text: '炒鍋開大火熱油，爆香蒜末與辣椒 15 秒。', timerSeconds: 15 },
        { text: '先下空心菜梗快炒 20 秒，再下菜葉、鹽與少許米酒大火急炒 40 秒至軟脆即可起鍋。', timerSeconds: 60 }
      ],
      tip: '空心菜最怕小火悶煮變黑，全程大火快炒並在 1 分鐘內起鍋最翠綠爽脆。'
    },
    {
      id: 'tw-mapo-tofu',
      name: '台式下飯麻婆豆腐',
      subtitle: '滑嫩豆腐裹滿鹹香微辣肉末醬汁，配飯絕配',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-mapo-tofu.jpg',
      time: 18,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 310, protein: 21, carbs: 11, fat: 20 },
      ingredients: [
        { id: 'silken-tofu', amount: 300, unit: 'g' },
        { id: 'ground-pork', amount: 120, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'ginger', amount: 10, unit: 'g' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['辣豆瓣醬 1 大匙（可用味噌+辣椒替代）', '糖 1/2 小匙', '太白粉水 適量', '清水 150 ml'],
      steps: [
        { text: '嫩豆腐切 2 公分方塊，入滾鹽水輕燙 1 分鐘撈起瀝乾（可定型防碎）。', timerSeconds: 60 },
        { text: '熱鍋炒散豬絞肉至逼油，下蒜末、薑末、辣椒末與辣豆瓣醬炒出紅油香氣。', timerSeconds: 120 },
        { text: '加入醬油、糖與 150 ml 清水煮滾，輕輕滑入豆腐塊中小火燒煮 4 分鐘入味。', timerSeconds: 240 },
        { text: '分次淋入太白粉水以鍋鏟背輕推勾芡，撒大量蔥花即可盛盤。', timerSeconds: 0 }
      ],
      tip: '豆腐先過鹽水汆燙能去除豆腥味，翻炒時用鍋鏟背面輕推就不會碎掉。'
    },
    {
      id: 'tw-stir-fry-clams',
      name: '九層塔塔香炒蛤蠣',
      subtitle: '飽滿鮮甜蛤蠣吸滿蒜薑塔香，10 分鐘上桌熱炒名菜',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-stir-fry-clams.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 155, protein: 18, carbs: 6, fat: 6 },
      ingredients: [
        { id: 'clams', amount: 400, unit: 'g' },
        { id: 'basil', amount: 25, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'ginger', amount: 12, unit: 'g' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '小匙' }
      ],
      pantry: ['米酒 2 大匙', '食用油 1 大匙', '烏醋 1 小匙（可略）'],
      steps: [
        { text: '蛤蠣事先吐沙刷洗瀝乾；薑切絲、蒜拍碎、辣椒斜切、九層塔摘葉。', timerSeconds: 0 },
        { text: '熱鍋下油爆香薑絲、蒜頭與辣椒約 30 秒。', timerSeconds: 30 },
        { text: '倒入蛤蠣大火快炒並嗆入米酒，立即蓋上鍋蓋燜煮 1 分半至蛤蠣開口。', timerSeconds: 90 },
        { text: '開蓋淋入少許醬油與九層塔迅速拌勻，待蛤蠣全開立即起鍋避免肉質縮老。', timerSeconds: 20 }
      ],
      tip: '蛤蠣本身帶有海水鹹味，醬油只需提香點綴，切勿加過多鹽巴。'
    },
    {
      id: 'tw-scallion-beef',
      name: '蔥爆牛肉',
      subtitle: '滑嫩牛肉遇上焦香脆甜青蔥段，下飯度滿分',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-scallion-beef.jpg',
      time: 14,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 335, protein: 27, carbs: 8, fat: 21 },
      ingredients: [
        { id: 'beef-slices', amount: 220, unit: 'g' },
        { id: 'scallion', amount: 4, unit: '根' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'chili', amount: 0.5, unit: '根' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['米酒 1 大匙', '太白粉 1 小匙', '食用油 1.5 大匙', '白胡椒 少許'],
      steps: [
        { text: '牛肉片以醬油 1 小匙、米酒、太白粉與少許油抓醃 5 分鐘；青蔥切長段分開蔥白蔥綠。', timerSeconds: 300 },
        { text: '大火熱鍋下油，放入牛肉片快速滑炒至七分熟立刻盛出。', timerSeconds: 45 },
        { text: '原鍋爆香蒜片、辣椒與蔥白段約 30 秒至邊緣微焦香。', timerSeconds: 30 },
        { text: '倒回牛肉片、蔥綠與剩餘醬油，大火翻炒 20 秒均勻裹汁起鍋。', timerSeconds: 20 }
      ],
      tip: '牛肉醃料裡加一小匙油封住水分，快炒不超過 1 分鐘就能像熱炒店一樣嫩。'
    },
    {
      id: 'tw-garlic-cabbage',
      name: '蒜炒脆甜高麗菜',
      subtitle: '手撕菜葉清甜爽脆，每餐不可或缺的家常時蔬',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-garlic-cabbage.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 115, protein: 3, carbs: 11, fat: 7 },
      ingredients: [
        { id: 'cabbage', amount: 300, unit: 'g' },
        { id: 'carrot', amount: 40, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' }
      ],
      pantry: ['食用油 1 大匙', '鹽 1/2 小匙', '開水 2 大匙'],
      steps: [
        { text: '高麗菜用手撕成適口片狀洗淨瀝乾，紅蘿蔔切薄絲，大蒜拍扁切片。', timerSeconds: 0 },
        { text: '中大火熱油先炒香蒜片與紅蘿蔔絲 30 秒。', timerSeconds: 30 },
        { text: '放入高麗菜大火翻炒，嗆入 2 大匙熱水後蓋鍋燜 1 分鐘。', timerSeconds: 60 },
        { text: '開蓋加鹽拌勻炒至亮綠脆口即可起鍋。', timerSeconds: 30 }
      ],
      tip: '高麗菜用手撕比刀切更能保持葉脈口感，且較容易吸附蒜香湯汁。'
    },
    {
      id: 'tw-three-cup-squid',
      name: '塔香醬炒透抽',
      subtitle: '彈牙爽脆透抽裹上鹹香塔味醬汁，下酒下飯兩相宜',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-three-cup-squid.jpg',
      time: 15,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 235, protein: 26, carbs: 9, fat: 10 },
      ingredients: [
        { id: 'squid', amount: 260, unit: 'g' },
        { id: 'basil', amount: 25, unit: 'g' },
        { id: 'ginger', amount: 15, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['米酒 1.5 大匙', '黑麻油 1 大匙', '糖 1/2 小匙'],
      steps: [
        { text: '透抽洗淨去軟骨內臟切圈或刻花切塊，滾水汆燙 20 秒立刻撈起瀝乾。', timerSeconds: 20 },
        { text: '小火以麻油煸香薑片、蒜片與辣椒約 1 分半。', timerSeconds: 90 },
        { text: '轉中大火加入醬油、米酒與糖煮滾微收汁。', timerSeconds: 45 },
        { text: '倒入透抽與九層塔大火快炒 30 秒裹上醬汁即可起鍋。', timerSeconds: 30 }
      ],
      tip: '透抽先快燙再快炒可避免下鍋大量出水，保持Ｑ彈不韌的完美口感。'
    },

    // ==================== 日式料理 (8) ====================
    {
      id: 'jp-oyakodon',
      name: '滑嫩日式親子丼',
      subtitle: '兩段式下蛋技法，打造半熟雲朵般滑順丼飯',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-oyakodon.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 545, protein: 34, carbs: 64, fat: 16 },
      ingredients: [
        { id: 'chicken-thigh', amount: 150, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'white-rice', amount: 180, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1.5 大匙（或米酒+糖）', '清水或柴魚高湯 100 ml'],
      steps: [
        { text: '雞腿肉切小口塊，洋蔥順紋切絲；雞蛋輕輕打散保留些許蛋白紋路（不要打太勻）。', timerSeconds: 0 },
        { text: '平底小鍋倒入醬油、味醂與高湯煮滾，放入洋蔥絲中火煮 3 分鐘至透明微軟。', timerSeconds: 180 },
        { text: '排入雞腿塊煮 4 分鐘至全熟入味。', timerSeconds: 240 },
        { text: '轉中小火先淋入 2/3 蛋液蓋鍋 30 秒定型，再淋入剩餘 1/3 蛋液與蔥花關火燜 20 秒。', timerSeconds: 50 },
        { text: '將滑蛋雞肉輕輕滑鋪在熱白飯上即完成。', timerSeconds: 0 }
      ],
      tip: '分兩次淋入蛋液能同時擁有底部嫩蛋與表層半熟滑潤口感，正宗日式做法！'
    },
    {
      id: 'jp-gyudon',
      name: '經典和風牛丼',
      subtitle: '甘甜洋蔥醬汁燉煮軟嫩牛五花，15 分鐘神還原',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-gyudon.jpg',
      time: 16,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 590, protein: 26, carbs: 66, fat: 24 },
      ingredients: [
        { id: 'beef-slices', amount: 220, unit: 'g' },
        { id: 'onion', amount: 1, unit: '顆' },
        { id: 'white-rice', amount: 320, unit: 'g' },
        { id: 'ginger', amount: 8, unit: 'g' },
        { id: 'soy-sauce', amount: 2.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 2 大匙', '米酒 1.5 大匙', '糖 1 小匙', '清水 150 ml'],
      steps: [
        { text: '洋蔥切約 0.5 公分寬絲，薑磨泥或切細絲，牛肉片略切適口長度。', timerSeconds: 0 },
        { text: '鍋中混合醬油、味醂、米酒、糖、薑泥與 150 ml 清水煮滾。', timerSeconds: 60 },
        { text: '下洋蔥絲中火燉煮 6 分鐘至柔軟甘甜。', timerSeconds: 360 },
        { text: '轉中小火一片片鋪入牛肉片輕撥散開，撇去浮沫續煮 2 分鐘即可鋪在熱飯上撒蔥花。', timerSeconds: 120 }
      ],
      tip: '牛肉片最後才下鍋短煮 2 分鐘，就能保持鮮嫩多汁不柴硬。'
    },
    {
      id: 'jp-teriyaki-chicken',
      name: '照燒去骨雞腿排',
      subtitle: '琥珀焦亮照燒醬汁緊鎖金黃脆皮雞腿肉',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-teriyaki-chicken.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 410, protein: 30, carbs: 14, fat: 25 },
      ingredients: [
        { id: 'chicken-thigh', amount: 300, unit: 'g' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' },
        { id: 'ginger', amount: 5, unit: 'g' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 2 大匙', '米酒 1 大匙', '糖 1 小匙', '白芝麻 少許（可略）'],
      steps: [
        { text: '去骨雞腿排厚處輕劃幾刀使受熱均勻，擦乾水分；先將醬油、味醂、米酒、糖與少許薑汁調成照燒醬。', timerSeconds: 0 },
        { text: '平底鍋免加油，雞皮朝下中小火煎 6 分鐘逼出雞油至外皮金黃酥脆。', timerSeconds: 360 },
        { text: '以餐巾紙吸去鍋中多餘油脂，翻面續煎 4 分鐘至全熟。', timerSeconds: 240 },
        { text: '轉中小火倒入調好的照燒醬，不斷將醬汁澆淋雞肉煮約 2 分鐘至濃稠發亮，切塊擺盤。', timerSeconds: 120 }
      ],
      tip: '下醬汁前先擦掉鍋內過多雞油，照燒醬才能緊密均勻地巴附在雞皮上發亮！'
    },
    {
      id: 'jp-stir-fry-udon',
      name: '日式醬炒豬肉烏龍麵',
      subtitle: 'Ｑ彈讚岐烏龍吸附鹹甜柴魚醬香與脆口時蔬',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-stir-fry-udon.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 495, protein: 21, carbs: 68, fat: 15 },
      ingredients: [
        { id: 'udon', amount: 360, unit: 'g' },
        { id: 'pork-belly', amount: 150, unit: 'g' },
        { id: 'cabbage', amount: 120, unit: 'g' },
        { id: 'carrot', amount: 40, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1 大匙', '烏醋 1 小匙', '黑胡椒 少許', '清水 3 大匙'],
      steps: [
        { text: '冷凍烏龍麵先以滾水燙散 40 秒撈起瀝乾；高麗菜切粗片、洋蔥與紅蘿蔔切絲。', timerSeconds: 40 },
        { text: '熱鍋直接下豬五花肉片炒至微焦出油，放入洋蔥與紅蘿蔔炒軟。', timerSeconds: 150 },
        { text: '放入高麗菜與烏龍麵，淋入醬油、味醂、烏醋與 3 大匙水大火拌炒 2 分鐘收汁。', timerSeconds: 120 },
        { text: '撒上黑胡椒與蔥花翻勻即可熱騰騰上桌。', timerSeconds: 0 }
      ],
      tip: '加入少許烏醋能帶出日式炒麵醬般的圓潤酸香層次，非常提味。'
    },
    {
      id: 'jp-shogayaki',
      name: '薑汁燒肉',
      subtitle: '清爽薑香與甘醇醬油平衡油脂，日式定食經典主菜',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-shogayaki.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 360, protein: 24, carbs: 11, fat: 24 },
      ingredients: [
        { id: 'pork-belly', amount: 240, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'ginger', amount: 20, unit: 'g' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' },
        { id: 'cabbage', amount: 100, unit: 'g' }
      ],
      pantry: ['味醂 1.5 大匙', '米酒 1 大匙', '糖 1/2 小匙'],
      steps: [
        { text: '高麗菜切極細絲泡冰水瀝乾作配菜；洋蔥切絲；老薑磨泥與醬油、味醂、米酒、糖拌勻。', timerSeconds: 0 },
        { text: '中火熱鍋炒豬肉片至表面變色微焦，加入洋蔥絲拌炒 2 分鐘至洋蔥呈半透明。', timerSeconds: 120 },
        { text: '倒入薑汁醬料轉中大火快炒 1 分半至收濃掛汁。', timerSeconds: 90 },
        { text: '將燒肉與醬汁盛在爽脆高麗菜絲旁即可開動。', timerSeconds: 0 }
      ],
      tip: '現磨薑泥香氣遠勝薑粉，起鍋前留一點薑汁醬淋在高麗菜絲上超美味。'
    },
    {
      id: 'jp-nikujaga',
      name: '家常馬鈴薯燉肉',
      subtitle: '鬆軟綿密馬鈴薯吸飽甘甜肉汁，日本國民家庭味',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-nikujaga.jpg',
      time: 30,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 385, protein: 20, carbs: 42, fat: 15 },
      ingredients: [
        { id: 'beef-slices', amount: 180, unit: 'g' },
        { id: 'potato', amount: 2, unit: '顆' },
        { id: 'carrot', amount: 0.5, unit: '根' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'soy-sauce', amount: 2.5, unit: '大匙' }
      ],
      pantry: ['味醂 2 大匙', '米酒 1.5 大匙', '糖 1 小匙', '清水 300 ml'],
      steps: [
        { text: '馬鈴薯與紅蘿蔔去皮切滾刀塊（馬鈴薯略沖水防煮散），洋蔥切大瓣。', timerSeconds: 0 },
        { text: '鍋中下少許油炒香洋蔥與牛肉片至半熟，再加入馬鈴薯與紅蘿蔔略拌炒 2 分鐘。', timerSeconds: 120 },
        { text: '倒入清水、米酒、糖與味醂煮滾，撈除浮沫後加入醬油。', timerSeconds: 90 },
        { text: '蓋上落蓋或鍋蓋轉小火慢燉 16 分鐘至馬鈴薯筷子可輕易穿透，靜置 5 分鐘更入味。', timerSeconds: 960 }
      ],
      tip: '關火後蓋鍋靜置 5～10 分鐘降溫過程，馬鈴薯會把醬汁吸進中心！'
    },
    {
      id: 'jp-tamagoyaki',
      name: '日式高湯玉子燒',
      subtitle: '層層捲疊出的軟嫩甘甜蛋捲，便當與早餐首選',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-tamagoyaki.jpg',
      time: 12,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 175, protein: 12, carbs: 5, fat: 12 },
      ingredients: [
        { id: 'egg', amount: 3, unit: '顆' },
        { id: 'soy-sauce', amount: 0.5, unit: '小匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1 小匙', '糖 1 小匙', '清水或柴魚高湯 2 大匙', '食用油 少許'],
      steps: [
        { text: '雞蛋加醬油、味醂、糖、高湯與細蔥花拌勻（過篩口感更細緻）。', timerSeconds: 0 },
        { text: '平底鍋或玉子燒鍋開中小火均勻刷上一層薄油。', timerSeconds: 0 },
        { text: '分 3 次倒入蛋液：每次鋪平至半凝固即由上往下捲起，再補薄油續倒下一次蛋液捲包。', timerSeconds: 240 },
        { text: '全部捲完後輕壓定型，稍微放涼 1 分鐘再切厚片較不易散開。', timerSeconds: 60 }
      ],
      tip: '沒有專用玉子燒方鍋也沒關係，用一般不沾小圓鍋折疊修邊同樣漂亮好吃。'
    },
    {
      id: 'jp-salmon-miso-soup',
      name: '鮭魚鮮蔬石狩味噌湯',
      subtitle: '北海道風味濃郁鮭魚味噌湯，暖身又富含蛋白質',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-salmon-miso-soup.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 290, protein: 23, carbs: 19, fat: 14 },
      ingredients: [
        { id: 'salmon', amount: 160, unit: 'g' },
        { id: 'miso', amount: 2, unit: '大匙' },
        { id: 'firm-tofu', amount: 120, unit: 'g' },
        { id: 'potato', amount: 1, unit: '顆' },
        { id: 'carrot', amount: 0.5, unit: '根' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 600 ml', '米酒 1 大匙', '奶油 5g（北海道秘方，可略）'],
      steps: [
        { text: '鮭魚切塊撒少許鹽靜置 5 分鐘沖淨擦乾；馬鈴薯、紅蘿蔔切塊，洋蔥切條，板豆腐切丁。', timerSeconds: 300 },
        { text: '煮滾 600 ml 清水，放入馬鈴薯、紅蘿蔔與洋蔥中小火煮 10 分鐘至軟熟。', timerSeconds: 600 },
        { text: '放入鮭魚塊、豆腐與米酒小火煮 4 分鐘至魚肉熟透並撇除浮沫。', timerSeconds: 240 },
        { text: '轉極小火化開味噌，盛碗後撒上蔥花（可放一小角奶油增香）。', timerSeconds: 0 }
      ],
      tip: '石狩鍋的靈魂是在關火前加進一小塊奶油，讓味噌湯瞬間濃郁滑順！'
    },

    // ==================== 義式料理 (8) ====================
    {
      id: 'it-vongole-pasta',
      name: '蒜香白酒蛤蠣義大利麵',
      subtitle: '清炒橄欖油蒜片與鮮甜蛤蠣原汁，義式經典之冠',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-vongole-pasta.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 470, protein: 22, carbs: 64, fat: 13 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'clams', amount: 350, unit: 'g' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'chili', amount: 0.5, unit: '根' },
        { id: 'olive-oil', amount: 2, unit: '大匙' },
        { id: 'basil', amount: 15, unit: 'g' }
      ],
      pantry: ['白酒或米酒 3 大匙', '煮麵鹽水 適量', '黑胡椒 適量'],
      steps: [
        { text: '深鍋煮滾鹽水（1 公升水配 10g 鹽），下義大利麵依包裝少 2 分鐘煮至彈牙（約 7 分鐘），留半杯煮麵水。', timerSeconds: 420 },
        { text: '另一鍋冷油下橄欖油與蒜片、辣椒小火煸香至蒜片微金黃。', timerSeconds: 90 },
        { text: '放入吐沙蛤蠣與白酒，蓋鍋中火燜 1 分半至蛤蠣開殼釋放鮮汁。', timerSeconds: 90 },
        { text: '夾入義大利麵與少許煮麵水大火乳化拌炒 1 分鐘，讓每根麵條裹上濃郁鮮汁，拌入九層塔與黑胡椒起鍋。', timerSeconds: 60 }
      ],
      tip: '利用含澱粉的煮麵水與橄欖油大火乳化，醬汁就會均勻巴附麵條不會油水分離。'
    },
    {
      id: 'it-carbonara',
      name: '經典培根蛋奶義大利麵',
      subtitle: '濃郁帕瑪森起司與絲滑蛋黃醬，香酥培根點綴',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-carbonara.jpg',
      time: 18,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 585, protein: 25, carbs: 63, fat: 26 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'bacon', amount: 100, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'parmesan', amount: 40, unit: 'g' },
        { id: 'milk', amount: 60, unit: 'ml' },
        { id: 'garlic', amount: 2, unit: '瓣' }
      ],
      pantry: ['現磨黑胡椒 1 小匙', '鹽 適量'],
      steps: [
        { text: '取一碗將雞蛋、帕瑪森起司粉、鮮奶與大量黑胡椒攪拌均勻備用；培根切條。', timerSeconds: 0 },
        { text: '滾鹽水煮義大利麵約 8 分鐘並預留半杯煮麵水。', timerSeconds: 480 },
        { text: '平底鍋小火乾煎培根逼出油脂至香酥，下蒜末略炒 20 秒。', timerSeconds: 180 },
        { text: '加入煮好的麵條與 3 大匙煮麵水拌勻後**立刻關火**，待鍋溫略降再倒入起司蛋液快速拌勻成絲滑濃醬即完成。', timerSeconds: 45 }
      ],
      tip: '一定要「離火或關火」後再拌入蛋奶起司液，才不會結塊變成炒蛋！'
    },
    {
      id: 'it-tomato-shrimp-pasta',
      name: '番茄鮮蝦義大利麵',
      subtitle: '新鮮熬煮微酸紅醬遇上彈牙鮮蝦，色澤香氣滿點',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-tomato-shrimp-pasta.jpg',
      time: 22,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 490, protein: 26, carbs: 66, fat: 13 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'shrimp', amount: 180, unit: 'g' },
        { id: 'tomato', amount: 2, unit: '顆' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1.5, unit: '大匙' },
        { id: 'basil', amount: 10, unit: 'g' }
      ],
      pantry: ['鹽 適量', '黑胡椒 適量', '糖 1/2 小匙（平衡酸度）'],
      steps: [
        { text: '煮滾鹽水煮義大利麵約 8 分鐘；番茄切小丁、洋蔥切末、鮮蝦去殼擦乾。', timerSeconds: 480 },
        { text: '橄欖油熱鍋先將鮮蝦煎至八分熟轉紅先取出備用。', timerSeconds: 90 },
        { text: '原鍋炒軟洋蔥與蒜末，倒入番茄丁中火熬煮 5 分鐘至濃稠紅醬狀，加鹽、少許糖與黑胡椒。', timerSeconds: 300 },
        { text: '放入麵條、鮮蝦與少許煮麵水拌勻收汁，撒上羅勒葉即可盛盤。', timerSeconds: 60 }
      ],
      tip: '用原鍋煎完蝦子留下的蝦油來炒番茄紅醬，鮮味會直接升級一倍！'
    },
    {
      id: 'it-aglio-olio-mushroom',
      name: '蒜香辣椒綜合菇義大利麵',
      subtitle: '焦香雙菇融合初榨橄欖油與蒜辣香氣，清爽迷人',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-aglio-olio-mushroom.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 445, protein: 14, carbs: 65, fat: 14 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'shimeji', amount: 100, unit: 'g' },
        { id: 'king-oyster', amount: 100, unit: 'g' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'olive-oil', amount: 2, unit: '大匙' },
        { id: 'parmesan', amount: 15, unit: 'g' }
      ],
      pantry: ['鹽與黑胡椒 適量'],
      steps: [
        { text: '煮滾鹽水煮義大利麵約 8 分鐘並留煮麵水；杏鮑菇切片、鴻喜菇撥散。', timerSeconds: 480 },
        { text: '平底鍋中火先乾煸綜合菇 3 分鐘至金黃出香，再淋入橄欖油下蒜片與辣椒小火煸香。', timerSeconds: 180 },
        { text: '加入煮好的麵條與 4 大匙煮麵水大火翻拌乳化 1 分鐘。', timerSeconds: 60 },
        { text: '以鹽與黑胡椒調味，盛盤後刨上帕瑪森起司即完成。', timerSeconds: 0 }
      ],
      tip: '蒜片切厚薄一致並以小火慢煸，呈現淡金色時最香且不焦苦。'
    },
    {
      id: 'it-creamy-chicken-mushroom',
      name: '奶油起司嫩雞燉菇',
      subtitle: '法義餐酒館等級奶香白醬，配麵包或白飯都絕妙',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-creamy-chicken-mushroom.jpg',
      time: 22,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 410, protein: 31, carbs: 10, fat: 27 },
      ingredients: [
        { id: 'chicken-thigh', amount: 260, unit: 'g' },
        { id: 'shimeji', amount: 100, unit: 'g' },
        { id: 'spinach', amount: 60, unit: 'g' },
        { id: 'milk', amount: 180, unit: 'ml' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'parmesan', amount: 25, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' }
      ],
      pantry: ['鹽 1/3 小匙', '黑胡椒 適量', '義式香料 少許'],
      steps: [
        { text: '雞腿肉切塊撒鹽與黑胡椒，熱鍋乾煎至兩面金黃約 5 分鐘先盛出。', timerSeconds: 300 },
        { text: '原鍋融化奶油，炒香蒜末與鴻喜菇 2 分鐘。', timerSeconds: 120 },
        { text: '倒入鮮奶與帕瑪森起司小火煮至微滾濃稠，倒回雞肉燉煮 4 分鐘。', timerSeconds: 240 },
        { text: '最後拌入菠菜煮軟，撒黑胡椒與義式香料即可熱熱享用。', timerSeconds: 45 }
      ],
      tip: '用鮮奶搭配帕瑪森起司收汁取代厚重鮮奶油，一樣濃郁但熱量輕盈許多。'
    },
    {
      id: 'it-garlic-butter-shrimp',
      name: '義式檸檬奶油蒜香蝦',
      subtitle: '濃郁蒜香奶油點亮清新黃檸檬，10 分鐘上桌饗宴',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-garlic-butter-shrimp.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 255, protein: 24, carbs: 4, fat: 16 },
      ingredients: [
        { id: 'shrimp', amount: 240, unit: 'g' },
        { id: 'butter', amount: 20, unit: 'g' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'lemon', amount: 0.5, unit: '顆' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['海鹽 1/4 小匙', '現磨黑胡椒 適量', '辣椒粉 少許（可略）'],
      steps: [
        { text: '鮮蝦去殼開背去腸泥並徹底擦乾；大蒜切細末，檸檬榨汁並刨少許檸檬皮屑。', timerSeconds: 0 },
        { text: '平底鍋下橄欖油與一半奶油中火融化，平鋪鮮蝦單面煎 1 分鐘。', timerSeconds: 60 },
        { text: '翻面後加入蒜末與剩餘奶油快速拌炒 1 分鐘至蝦身轉紅捲起。', timerSeconds: 60 },
        { text: '關火擠入新鮮檸檬汁、鹽、黑胡椒與檸檬皮屑拌勻即可上桌。', timerSeconds: 0 }
      ],
      tip: '起鍋前加入一點點檸檬黃皮屑（避開白色苦層），香氣瞬間提升至餐廳水準！'
    },
    {
      id: 'it-tomato-basil-risotto',
      name: '番茄羅勒起司燉飯',
      subtitle: '剩飯變身香濃牽絲義式紅醬燉飯，一鍋到底超省事',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-tomato-basil-risotto.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 475, protein: 16, carbs: 64, fat: 17 },
      ingredients: [
        { id: 'white-rice', amount: 280, unit: 'g' },
        { id: 'tomato', amount: 2, unit: '顆' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'parmesan', amount: 30, unit: 'g' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'basil', amount: 15, unit: 'g' }
      ],
      pantry: ['清水或高湯 200 ml', '鹽與黑胡椒 適量'],
      steps: [
        { text: '番茄切小丁，洋蔥與大蒜切細末。', timerSeconds: 0 },
        { text: '平底鍋融化一半奶油，中小火炒軟洋蔥與蒜末約 2 分鐘。', timerSeconds: 120 },
        { text: '下番茄丁翻炒出汁，加入白飯與 200 ml 清水中小火燉煮 5 分鐘至米飯吸汁變濃稠。', timerSeconds: 300 },
        { text: '關火拌入剩餘奶油、帕瑪森起司、羅勒葉與黑胡椒攪拌至滑順乳化即完成。', timerSeconds: 0 }
      ],
      tip: '起鍋前關火拌入冷奶油與起司（Mantecatura 乳化法），能讓家常白飯秒變絲滑燉飯。'
    },
    {
      id: 'it-baked-broccoli-cheese',
      name: '帕瑪森奶油焗烤青花菜',
      subtitle: '金黃微焦起司奶香包覆脆甜青花菜，大人小孩都愛',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-baked-broccoli-cheese.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 270, protein: 14, carbs: 13, fat: 18 },
      ingredients: [
        { id: 'broccoli', amount: 240, unit: 'g' },
        { id: 'milk', amount: 140, unit: 'ml' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'parmesan', amount: 45, unit: 'g' },
        { id: 'garlic', amount: 2, unit: '瓣' }
      ],
      pantry: ['低筋麵粉 1 小匙（可略）', '鹽與黑胡椒 適量'],
      steps: [
        { text: '青花菜切小朵入滾鹽水汆燙 90 秒撈起瀝乾，鋪入烤盤。', timerSeconds: 90 },
        { text: '小鍋融化奶油炒香蒜末，倒入鮮奶與一半帕瑪森起司小火煮至微稠，以鹽與黑胡椒調味。', timerSeconds: 150 },
        { text: '將奶油起司醬均勻淋在青花菜上，表層再撒滿剩餘帕瑪森起司。', timerSeconds: 0 },
        { text: '放入 200°C 烤箱或氣炸鍋烘烤 8 分鐘至表面呈金黃焦香即可上桌。', timerSeconds: 480 }
      ],
      tip: '沒有烤箱也可用平底鍋直接與奶醬拌煮收濃，撒上起司蓋鍋悶 1 分鐘融化。'
    },

    // ==================== 新增義式料理 (+6) ====================
    {
      id: 'it-pesto-chicken-pasta',
      name: '羅勒青醬嫩雞義大利麵',
      subtitle: '翠綠濃郁羅勒青醬裹滿彈牙麵條，佐金黃嫩煎雞胸',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-pesto-chicken-pasta.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 560, protein: 34, carbs: 62, fat: 20 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'pesto', amount: 3, unit: '大匙' },
        { id: 'chicken-breast', amount: 180, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'parmesan', amount: 20, unit: 'g' },
        { id: 'basil', amount: 10, unit: 'g' }
      ],
      pantry: ['橄欖油 1 大匙', '鹽與黑胡椒 適量'],
      steps: [
        { text: '深鍋煮滾鹽水下義大利麵煮約 8 分鐘至彈牙，起鍋前保留半杯煮麵水。', timerSeconds: 480 },
        { text: '雞胸肉抹鹽與黑胡椒，平底鍋中火兩面煎至金黃熟透約 5 分鐘後取出斜切厚片。', timerSeconds: 300 },
        { text: '原鍋轉極小火炒香蒜末 20 秒，夾入義大利麵與 3 大匙煮麵水拌勻後關火。', timerSeconds: 30 },
        { text: '離火拌入義式青醬與一半帕瑪森起司乳化包裹麵條，盛盤放上雞胸片、剩餘起司與新鮮羅勒葉。', timerSeconds: 0 }
      ],
      tip: '青醬最怕大火久煮變黑發苦，務必關火後利用麵條餘溫與少許煮麵水拌勻，色澤最翠綠迷人！'
    },
    {
      id: 'it-pesto-seafood-pasta',
      name: '義式青醬鮮蝦干貝義大利麵',
      subtitle: '焦香生食級干貝與彈牙鮮蝦，遇上清爽羅勒青醬',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-pesto-seafood-pasta.jpg',
      time: 20,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 545, protein: 31, carbs: 61, fat: 19 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'pesto', amount: 3, unit: '大匙' },
        { id: 'shrimp', amount: 140, unit: 'g' },
        { id: 'scallops', amount: 120, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['海鹽 適量', '黑胡椒 適量', '白酒 1 大匙（可略）'],
      steps: [
        { text: '滾鹽水煮義大利麵約 8 分鐘並留煮麵水；干貝與鮮蝦徹底用餐巾紙壓乾水分。', timerSeconds: 480 },
        { text: '熱鍋下橄欖油大火將干貝單面煎 90 秒上色、翻面再煎 45 秒先盛出；原鍋炒熟鮮蝦約 90 秒取出。', timerSeconds: 150 },
        { text: '原鍋炒香蒜片，加入煮好麵條與 4 大匙煮麵水搖勻後關火。', timerSeconds: 30 },
        { text: '拌入義式青醬裹勻麵條，盛盤擺上金黃干貝與鮮蝦，撒黑胡椒即完成。', timerSeconds: 0 }
      ],
      tip: '干貝下鍋前一定要擦到全乾且鍋子夠熱，才能煎出餐廳級琥珀色梅納焦香！'
    },
    {
      id: 'it-bolognese-pasta',
      name: '經典番茄肉醬義大利麵',
      subtitle: '慢炒洋蔥紅蘿蔔與番茄肉末，大人小孩最愛濃郁紅醬',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-bolognese-pasta.jpg',
      time: 28,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 595, protein: 27, carbs: 69, fat: 23 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'ground-pork', amount: 200, unit: 'g' },
        { id: 'tomato', amount: 3, unit: '顆' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'carrot', amount: 40, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'parmesan', amount: 20, unit: 'g' },
        { id: 'basil', amount: 10, unit: 'g' }
      ],
      pantry: ['橄欖油 1 大匙', '番茄醬 2 大匙（增濃）', '鹽與黑胡椒 適量', '清水 100 ml'],
      steps: [
        { text: '洋蔥、紅蘿蔔與大蒜切極細末，番茄切小丁。', timerSeconds: 0 },
        { text: '中火熱鍋炒香洋蔥、紅蘿蔔與蒜末 3 分鐘，下豬絞肉煸至焦香粒粒分明。', timerSeconds: 240 },
        { text: '倒入番茄丁、番茄醬與 100 ml 清水煮滾，轉小火熬煮 12 分鐘至濃稠紅醬。', timerSeconds: 720 },
        { text: '另鍋煮好義大利麵拌入肉醬，撒上帕瑪森起司與羅勒葉即可上桌。', timerSeconds: 480 }
      ],
      tip: '一次可多煮雙倍肉醬分裝冷凍，忙碌平日只要煮麵 8 分鐘就能開飯。'
    },
    {
      id: 'it-pesto-mushroom-risotto',
      name: '松子風味青醬綜合菇燉飯',
      subtitle: '濃醇羅勒奶香滲入米心，搭配雙菇焦香口感層次豐富',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-pesto-mushroom-risotto.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 515, protein: 16, carbs: 63, fat: 22 },
      ingredients: [
        { id: 'white-rice', amount: 280, unit: 'g' },
        { id: 'pesto', amount: 3, unit: '大匙' },
        { id: 'shimeji', amount: 90, unit: 'g' },
        { id: 'king-oyster', amount: 90, unit: 'g' },
        { id: 'milk', amount: 100, unit: 'ml' },
        { id: 'parmesan', amount: 25, unit: 'g' },
        { id: 'garlic', amount: 2, unit: '瓣' }
      ],
      pantry: ['清水或高湯 120 ml', '鹽與黑胡椒 適量'],
      steps: [
        { text: '鴻喜菇剝散、杏鮑菇切厚片，乾鍋中火乾煸 3 分鐘至焦香盛起一半做擺盤。', timerSeconds: 180 },
        { text: '原鍋加蒜末、白飯、鮮奶與清水中小火燉煮 5 分鐘至米粒吸汁微稠。', timerSeconds: 300 },
        { text: '關火拌入義式青醬與帕瑪森起司快速攪拌至滑順翠綠，以鹽與黑胡椒微調。', timerSeconds: 0 },
        { text: '盛盤放上預留的焦香雙菇與起司薄片即可享用。', timerSeconds: 0 }
      ],
      tip: '鮮奶與帕瑪森起司能柔和青醬的草本辛香，讓家常燉飯像義式餐酒館般滑順。'
    },
    {
      id: 'it-garlic-zucchini-shrimp-pasta',
      name: '蒜香櫛瓜鮮蝦清炒義大利麵',
      subtitle: '地中海輕盈橄欖油清炒，鮮甜脆口櫛瓜與飽滿大蝦',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-garlic-zucchini-shrimp-pasta.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 465, protein: 25, carbs: 62, fat: 13 },
      ingredients: [
        { id: 'pasta', amount: 180, unit: 'g' },
        { id: 'zucchini', amount: 150, unit: 'g' },
        { id: 'shrimp', amount: 180, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 0.5, unit: '根' },
        { id: 'olive-oil', amount: 2, unit: '大匙' }
      ],
      pantry: ['鹽 適量', '現磨黑胡椒 適量'],
      steps: [
        { text: '滾鹽水煮義大利麵約 8 分鐘並留煮麵水；櫛瓜切 0.6 公分厚圓片。', timerSeconds: 480 },
        { text: '平底鍋下橄欖油將櫛瓜兩面煎至微焦金黃約 3 分鐘，下鮮蝦煎紅先撥至鍋邊。', timerSeconds: 180 },
        { text: '轉小火下蒜片與辣椒煸香，夾入麵條與 4 大匙煮麵水大火翻拌乳化 1 分鐘。', timerSeconds: 60 },
        { text: '以鹽與黑胡椒調味即可盛盤上桌。', timerSeconds: 0 }
      ],
      tip: '櫛瓜切稍厚並煎出微焦烙痕，能鎖住內部多汁清甜又不軟爛。'
    },
    {
      id: 'it-pan-seared-steak-asparagus',
      name: '迷迭香蒜煎牛排佐蘆筍',
      subtitle: '外酥內嫩五分熟原肉牛排，奶油蒜香淋汁與翠綠蘆筍',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      img: './assets/dishes/it-pan-seared-steak-asparagus.jpg',
      time: 18,
      difficulty: '中等',
      baseServings: 2,
      nutrition: { kcal: 480, protein: 38, carbs: 6, fat: 33 },
      ingredients: [
        { id: 'beef-steak', amount: 300, unit: 'g' },
        { id: 'asparagus', amount: 140, unit: 'g' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'butter', amount: 20, unit: 'g' },
        { id: 'olive-oil', amount: 1, unit: '大匙' }
      ],
      pantry: ['海鹽 1/2 小匙', '粗粒黑胡椒 適量'],
      steps: [
        { text: '牛排提前回溫 15 分鐘徹底擦乾，兩面均勻撒海鹽與黑胡椒；蘆筍削去底部老皮。', timerSeconds: 900 },
        { text: '厚底鍋大火下橄欖油燒至微冒煙，放入牛排單面煎 2 分鐘翻面再煎 2 分鐘（依厚度微調）。', timerSeconds: 240 },
        { text: '轉中小火下奶油與整顆拍扁蒜頭，不斷用湯匙將融化蒜香奶油澆淋牛排 45 秒後取出靜置 5 分鐘。', timerSeconds: 300 },
        { text: '原鍋利用蒜香奶油快炒蘆筍 2 分鐘至翠綠脆口，牛排切片擺盤即可享用。', timerSeconds: 120 }
      ],
      tip: '牛排起鍋務必「靜置 5 分鐘」再切，肉汁才會完美鎖在切面裡不外流！'
    },

    // ==================== 新增減脂餐 (+3) ====================
    {
      id: 'lowfat-zucchini-chicken-bowl',
      name: '香煎櫛瓜雞胸高蛋白碗',
      subtitle: '清爽低碳高蛋白能量碗，健身與飲控期零負擔主餐',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-zucchini-chicken-bowl.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 430, protein: 41, carbs: 42, fat: 10 },
      ingredients: [
        { id: 'chicken-breast', amount: 160, unit: 'g' },
        { id: 'zucchini', amount: 100, unit: 'g' },
        { id: 'brown-rice', amount: 140, unit: 'g' },
        { id: 'edamame', amount: 40, unit: 'g' },
        { id: 'corn', amount: 40, unit: 'g' },
        { id: 'olive-oil', amount: 1, unit: '小匙' }
      ],
      pantry: ['海鹽 1/4 小匙', '黑胡椒 適量', '義式香料 少許'],
      steps: [
        { text: '雞胸肉抹鹽、黑胡椒與香料；櫛瓜切圓片。', timerSeconds: 0 },
        { text: '平底鍋下橄欖油中小火將雞胸兩面煎熟約 6 分鐘後靜置切片。', timerSeconds: 360 },
        { text: '原鍋乾煎櫛瓜圓片兩面微焦約 3 分鐘，撒少許海鹽提甜。', timerSeconds: 180 },
        { text: '碗中鋪溫熱糙米飯，依序擺上雞胸片、香煎櫛瓜、毛豆仁與甜玉米粒即完成。', timerSeconds: 0 }
      ],
      tip: '顏色越繽紛代表植化素越完整，這碗一餐就能補足優質蛋白與雙重膳食纖維。'
    },
    {
      id: 'lowfat-grilled-mackerel-plate',
      name: '鹽烤鯖魚佐清燙蘆筍減脂餐',
      subtitle: '富含 EPA/DHA 好油脂的酥脆鯖魚，配烤地瓜與嫩蘆筍',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-grilled-mackerel-plate.jpg',
      time: 22,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 465, protein: 31, carbs: 36, fat: 22 },
      ingredients: [
        { id: 'mackerel', amount: 150, unit: 'g' },
        { id: 'asparagus', amount: 100, unit: 'g' },
        { id: 'sweet-potato', amount: 130, unit: 'g' },
        { id: 'lemon', amount: 0.5, unit: '顆' }
      ],
      pantry: ['海鹽 少許', '黑胡椒 適量'],
      steps: [
        { text: '地瓜帶皮切塊入烤箱或氣炸鍋 190°C 烘烤 15 分鐘（或電鍋蒸熟）。', timerSeconds: 900 },
        { text: '鯖魚片魚皮輕劃斜紋擦乾水分，乾鍋免加油魚皮朝下中小火煎 4 分鐘至金黃酥脆，翻面再煎 3 分鐘。', timerSeconds: 420 },
        { text: '滾水加少許鹽汆燙蘆筍 90 秒撈起瀝乾。', timerSeconds: 90 },
        { text: '將香煎鯖魚、烤地瓜與脆綠蘆筍擺盤，擠上新鮮檸檬汁清爽開吃。', timerSeconds: 0 }
      ],
      tip: '鯖魚油脂天然豐沛，完全不需要額外加油就能煎出像居酒屋一樣香酥的魚皮。'
    },
    {
      id: 'lowfat-enoki-tofu-egg-soup',
      name: '金針菇雞蛋豆腐鮮蔬湯',
      subtitle: '極低熱量超高飽足感，10 分鐘完成的溫潤輕食湯品',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      img: './assets/dishes/lowfat-enoki-tofu-egg-soup.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 175, protein: 14, carbs: 10, fat: 9 },
      ingredients: [
        { id: 'egg-tofu', amount: 200, unit: 'g' },
        { id: 'enoki', amount: 100, unit: 'g' },
        { id: 'spinach', amount: 80, unit: 'g' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 600 ml', '鹽 1/2 小匙', '白胡椒粉 適量', '香油 數滴'],
      steps: [
        { text: '雞蛋豆腐切厚圓片（可用不沾鍋微煎兩面上色更不易散）；金針菇去根剝散，菠菜切段。', timerSeconds: 120 },
        { text: '煮滾 600 ml 清水，放入金針菇與雞蛋豆腐中火煮 3 分鐘。', timerSeconds: 180 },
        { text: '加入菠菜煮軟並以鹽與白胡椒調味。', timerSeconds: 45 },
        { text: '轉小火繞圈淋入蛋液成細滑蛋花，關火撒蔥花與數滴香油即完成。', timerSeconds: 0 }
      ],
      tip: '雞蛋豆腐先微煎上色再入湯，不只香氣加倍、外彈內嫩，也不會在湯裡碎掉。'
    },

    // ==================== 新增台式料理 (+4) ====================
    {
      id: 'tw-braised-egg-tofu',
      name: '家常紅燒雞蛋豆腐',
      subtitle: '焦香外皮吸飽甘醇醬汁，入口即化的古早味下飯菜',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-braised-egg-tofu.jpg',
      time: 16,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 230, protein: 14, carbs: 14, fat: 13 },
      ingredients: [
        { id: 'egg-tofu', amount: 280, unit: 'g' },
        { id: 'shimeji', amount: 80, unit: 'g' },
        { id: 'carrot', amount: 40, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['食用油 1.5 大匙', '糖 1/2 小匙', '米酒 1 大匙', '清水 120 ml', '太白粉水 少許'],
      steps: [
        { text: '雞蛋豆腐切 1.5 公分厚圓片擦乾表面水分；紅蘿蔔切薄片，青蔥分蔥白蔥綠切段。', timerSeconds: 0 },
        { text: '平底鍋下油中小火將雞蛋豆腐兩面煎至金黃定型約 4 分鐘後先盛出。', timerSeconds: 240 },
        { text: '原鍋爆香蒜片、蔥白、紅蘿蔔與鴻喜菇 1 分半。', timerSeconds: 90 },
        { text: '加入醬油、糖、米酒與清水煮滾，放回豆腐小火煨煮 3 分鐘入味，勾薄芡撒蔥綠起鍋。', timerSeconds: 180 }
      ],
      tip: '煎雞蛋豆腐切忌急著翻面，待單面形成金黃酥皮再輕輕翻動就能完整無缺！'
    },
    {
      id: 'tw-basil-eggplant',
      name: '塔香蒜燒茄子',
      subtitle: '免過油炸也能保有亮麗紫皮，軟嫩入味九層塔飄香',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-basil-eggplant.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 165, protein: 4, carbs: 16, fat: 10 },
      ingredients: [
        { id: 'eggplant', amount: 280, unit: 'g' },
        { id: 'basil', amount: 25, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['食用油 1.5 大匙', '烏醋 1 小匙', '糖 1/2 小匙', '清水 80 ml'],
      steps: [
        { text: '茄子切長段對剖，滾水中加 1 小匙鹽與 1 小匙油，將茄子壓入水中汆燙 2 分鐘撈起瀝乾（保持亮紫秘訣）。', timerSeconds: 120 },
        { text: '熱鍋下油爆香蒜末與辣椒 20 秒。', timerSeconds: 20 },
        { text: '加入醬油、烏醋、糖與 80 ml 清水煮滾，放入茄子中火收汁燒煮 2 分鐘。', timerSeconds: 120 },
        { text: '關火前撒入滿滿九層塔快炒 10 秒增香即可起鍋。', timerSeconds: 0 }
      ],
      tip: '汆燙時用盤子或漏勺把茄子完全壓在水面下不接觸空氣，出鍋就能紫得發亮！'
    },
    {
      id: 'tw-butter-enoki-beef',
      name: '金針菇牛肉捲',
      subtitle: '焦香奶油醬油收汁，脆彈金針菇吸飽牛油鮮香',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-butter-enoki-beef.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 345, protein: 24, carbs: 9, fat: 24 },
      ingredients: [
        { id: 'beef-slices', amount: 200, unit: 'g' },
        { id: 'enoki', amount: 150, unit: 'g' },
        { id: 'butter', amount: 10, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['米酒 1 大匙', '糖 1/2 小匙', '黑胡椒 適量'],
      steps: [
        { text: '金針菇切去根部分成小束；牛肉片攤平放上一束金針菇緊緊捲起。', timerSeconds: 0 },
        { text: '平底鍋中火熱鍋，牛肉捲「收口朝下」排入鍋中煎 2 分鐘定型不散開。', timerSeconds: 120 },
        { text: '翻面續煎 2 分鐘至金針菇軟熟，放入奶油、醬油、米酒與糖搖鍋收汁 1 分鐘。', timerSeconds: 180 },
        { text: '撒上黑胡椒與蔥花即可熱騰騰上桌。', timerSeconds: 0 }
      ],
      tip: '收口處先朝下煎 1～2 分鐘自然封口，完全不需要插牙籤也不會散！'
    },
    {
      id: 'tw-corn-egg-fried-rice',
      name: '培根玉米黃金炒飯',
      subtitle: '煙燻培根脂香搭爆汁甜玉米，小朋友最愛的黃金炒飯',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      img: './assets/dishes/tw-corn-egg-fried-rice.jpg',
      time: 14,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 515, protein: 19, carbs: 67, fat: 19 },
      ingredients: [
        { id: 'white-rice', amount: 300, unit: 'g' },
        { id: 'bacon', amount: 80, unit: 'g' },
        { id: 'corn', amount: 80, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '小匙' }
      ],
      pantry: ['鹽 1/4 小匙', '黑胡椒 適量'],
      steps: [
        { text: '培根切小丁，白飯撥鬆，青蔥切花，雞蛋打散。', timerSeconds: 0 },
        { text: '乾鍋中小火先煸炒培根丁至微焦酥香逼出油脂。', timerSeconds: 120 },
        { text: '利用培根油倒入蛋液炒散成金黃蛋花，接著下白飯與玉米粒轉中大火翻炒 3 分鐘至米粒鬆爽。', timerSeconds: 180 },
        { text: '沿鍋邊熗少許醬油，加鹽、黑胡椒與蔥花翻勻起鍋。', timerSeconds: 20 }
      ],
      tip: '直接用培根逼出來的煙燻油脂炒飯，完全不必額外加油，香氣還更迷人！'
    },

    // ==================== 新增日式料理 (+5) ====================
    {
      id: 'jp-chicken-curry-rice',
      name: '濃郁日式雞肉咖哩飯',
      subtitle: '焦糖炒洋蔥與鬆綿馬鈴薯紅蘿蔔，經典濃醇國民咖哩',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-chicken-curry-rice.jpg',
      time: 32,
      difficulty: '簡單',
      baseServings: 3,
      nutrition: { kcal: 610, protein: 26, carbs: 82, fat: 19 },
      ingredients: [
        { id: 'chicken-thigh', amount: 300, unit: 'g' },
        { id: 'curry-block', amount: 60, unit: 'g' },
        { id: 'potato', amount: 2, unit: '顆' },
        { id: 'carrot', amount: 1, unit: '根' },
        { id: 'onion', amount: 1, unit: '顆' },
        { id: 'white-rice', amount: 450, unit: 'g' }
      ],
      pantry: ['清水 550 ml', '食用油 1 大匙'],
      steps: [
        { text: '去骨雞腿切大塊；洋蔥切條，馬鈴薯與紅蘿蔔去皮切滾刀塊。', timerSeconds: 0 },
        { text: '熱鍋下油先將洋蔥炒軟至微金黃約 4 分鐘，再下雞腿塊煎至表面變色。', timerSeconds: 240 },
        { text: '放入紅蘿蔔與馬鈴薯略炒，倒入 550 ml 清水煮滾後轉小火燉煮 15 分鐘至蔬菜軟透。', timerSeconds: 900 },
        { text: '暫時關火放入咖哩塊攪拌至完全融化，再開微火慢煮 5 分鐘至濃稠發亮，盛盤搭配熱白飯。', timerSeconds: 300 }
      ],
      tip: '放入咖哩塊前先「關火」讓它完全化開再重新開小火，絕不結塊也不容易燒焦黏鍋底。'
    },
    {
      id: 'jp-curry-udon',
      name: '和風豬肉咖哩烏龍麵',
      subtitle: '滑溜讚岐烏龍吸附濃郁和風柴魚咖哩湯頭，暖胃首選',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-curry-udon.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 545, protein: 22, carbs: 74, fat: 17 },
      ingredients: [
        { id: 'udon', amount: 360, unit: 'g' },
        { id: 'pork-belly', amount: 160, unit: 'g' },
        { id: 'curry-block', amount: 45, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' },
        { id: 'scallion', amount: 2, unit: '根' }
      ],
      pantry: ['清水或高湯 500 ml', '味醂 1 大匙'],
      steps: [
        { text: '洋蔥切絲，青蔥切斜段，豬五花肉片切適口大小。', timerSeconds: 0 },
        { text: '鍋中炒香洋蔥與豬五花肉片至變色，加入清水 500 ml、醬油與味醂煮滾 3 分鐘。', timerSeconds: 180 },
        { text: '關火溶化咖哩塊後轉小火煮勻成濃郁和風咖哩湯頭。', timerSeconds: 60 },
        { text: '放入烏龍麵小火煮 2 分鐘吸飽湯汁，盛碗撒大量青蔥即可開動。', timerSeconds: 120 }
      ],
      tip: '日式咖哩湯加上一匙醬油與味醂，立刻變成正宗蕎麥麵店風味的和風咖哩高湯！'
    },
    {
      id: 'jp-butter-scallops-asparagus',
      name: '奶油醬油煎干貝蘆筍',
      subtitle: '居酒屋人氣下酒菜，焦香干貝遇上和風蒜香奶油醬油',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-butter-scallops-asparagus.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 235, protein: 23, carbs: 7, fat: 13 },
      ingredients: [
        { id: 'scallops', amount: 200, unit: 'g' },
        { id: 'asparagus', amount: 140, unit: 'g' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' },
        { id: 'garlic', amount: 3, unit: '瓣' }
      ],
      pantry: ['米酒 1 大匙', '黑胡椒 適量'],
      steps: [
        { text: '干貝徹底擦乾水分；蘆筍去老皮切段，大蒜切片。', timerSeconds: 0 },
        { text: '中大火熱鍋下少許油與一半奶油，干貝下鍋單面煎 90 秒至金黃焦香，翻面續煎 45 秒先盛出。', timerSeconds: 135 },
        { text: '原鍋下剩餘奶油炒香蒜片與蘆筍 2 分鐘至翠綠爽脆。', timerSeconds: 120 },
        { text: '倒回干貝，沿鍋邊熗入醬油與米酒大火晃鍋 15 秒裹汁即可盛盤。', timerSeconds: 15 }
      ],
      tip: '干貝七八分熟最鮮甜多汁，最後熗入醬油後務必快速起鍋避免煎老。'
    },
    {
      id: 'jp-miso-ramen',
      name: '濃湯玉米奶油味噌拉麵',
      subtitle: '北海道札幌風味，濃郁味噌湯底配融化奶油與甜玉米',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-miso-ramen.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 585, protein: 25, carbs: 72, fat: 22 },
      ingredients: [
        { id: 'ramen', amount: 2, unit: '份' },
        { id: 'miso', amount: 2.5, unit: '大匙' },
        { id: 'pork-belly', amount: 120, unit: 'g' },
        { id: 'beansprouts', amount: 120, unit: 'g' },
        { id: 'corn', amount: 60, unit: 'g' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'garlic', amount: 2, unit: '瓣' },
        { id: 'scallion', amount: 2, unit: '根' }
      ],
      pantry: ['清水 750 ml', '鮮奶或豆漿 50 ml（增濃，可略）', '白胡椒 適量'],
      steps: [
        { text: '先煮半熟水煮蛋（滾水入蛋煮 7 分鐘後泡冰水剝殼對切）。', timerSeconds: 420 },
        { text: '湯鍋炒香蒜末、豬五花肉片與豆芽菜 2 分鐘，倒入 750 ml 清水煮滾。', timerSeconds: 120 },
        { text: '另鍋煮熟拉麵撈起入碗；湯鍋轉小火化開味噌與少許鮮奶後倒入麵碗。', timerSeconds: 180 },
        { text: '鋪上甜玉米粒、對切半熟蛋、蔥花與一小塊奶油融化提香即完成。', timerSeconds: 0 }
      ],
      tip: '湯頭裡多加 50 ml 鮮奶能瞬間營造出拉麵名店白湯般的濃郁順口層次！'
    },
    {
      id: 'jp-saba-shioyaki',
      name: '日式鹽烤鯖魚定食',
      subtitle: '魚皮香酥脆響、魚肉多汁細嫩的經典日式家常烤魚',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      img: './assets/dishes/jp-saba-shioyaki.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 525, protein: 29, carbs: 56, fat: 20 },
      ingredients: [
        { id: 'mackerel', amount: 160, unit: 'g' },
        { id: 'white-rice', amount: 180, unit: 'g' },
        { id: 'cabbage', amount: 80, unit: 'g' },
        { id: 'lemon', amount: 0.5, unit: '顆' }
      ],
      pantry: ['海鹽 1/4 小匙', '米酒 1 小匙'],
      steps: [
        { text: '鯖魚片均勻淋少許米酒去腥後擦乾，魚皮劃兩刀斜紋並抹薄鹽；高麗菜切極細絲冰鎮瀝乾。', timerSeconds: 0 },
        { text: '烤箱或氣炸鍋 200°C 烘烤 12 分鐘至魚皮金黃起泡（亦可用平底鍋乾煎 7 分鐘）。', timerSeconds: 720 },
        { text: '盛裝長盤配爽脆高麗菜絲、黃檸檬角與熱騰騰白飯即可享用。', timerSeconds: 0 }
      ],
      tip: '氣炸鍋烤鯖魚時將「魚皮朝上」烤最後 3 分鐘，魚皮酥脆度直接滿分！'
    },

    // ==================== 全新韓式料理 (5) ====================
    {
      id: 'kr-kimchi-pork-fried-rice',
      name: '韓式泡菜豬五花炒飯',
      subtitle: '微酸微辣焦香泡菜與豬五花脂香，配半熟荷包蛋太銷魂',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      img: './assets/dishes/kr-kimchi-pork-fried-rice.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 565, protein: 22, carbs: 66, fat: 23 },
      ingredients: [
        { id: 'kimchi', amount: 160, unit: 'g' },
        { id: 'pork-belly', amount: 140, unit: 'g' },
        { id: 'white-rice', amount: 300, unit: 'g' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '小匙' }
      ],
      pantry: ['麻油或香油 1 小匙', '泡菜汁 2 大匙', '白芝麻 少許'],
      steps: [
        { text: '韓式泡菜用剪刀剪成小片並留泡菜汁；豬五花切小段，青蔥切花。', timerSeconds: 0 },
        { text: '中火直接下豬五花肉煸出豬油至微金黃，加入泡菜拌炒 2 分鐘炒出焦香酸辣味。', timerSeconds: 180 },
        { text: '倒入白飯、泡菜汁與少許醬油中大火翻炒 3 分鐘至米飯均勻染上紅亮色澤，起鍋前滴麻油與蔥花。', timerSeconds: 180 },
        { text: '另煎太陽半熟荷包蛋蓋在炒飯上，戳破蛋黃拌飯吃最道地！', timerSeconds: 90 }
      ],
      tip: '泡菜一定要先用豬油炒過，酸味會轉為醇厚鮮甜，味道瞬間升級！'
    },
    {
      id: 'kr-kimchi-tofu-stew',
      name: '韓式泡菜豬肉豆腐鍋',
      subtitle: '滾燙開胃紅亮泡菜湯頭，滑嫩豆腐與金針菇超下飯',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      img: './assets/dishes/kr-kimchi-tofu-stew.jpg',
      time: 20,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 365, protein: 24, carbs: 16, fat: 23 },
      ingredients: [
        { id: 'kimchi', amount: 180, unit: 'g' },
        { id: 'pork-belly', amount: 160, unit: 'g' },
        { id: 'silken-tofu', amount: 280, unit: 'g' },
        { id: 'enoki', amount: 100, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'scallion', amount: 2, unit: '根' }
      ],
      pantry: ['清水 450 ml', '泡菜汁 3 大匙', '醬油 1 小匙', '糖 1/2 小匙'],
      steps: [
        { text: '泡菜剪小片，洋蔥切條，金針菇剝散，嫩豆腐切大塊。', timerSeconds: 0 },
        { text: '砂鍋或湯鍋先炒香豬五花肉、蒜末與洋蔥 2 分鐘，再下泡菜炒香 2 分鐘。', timerSeconds: 240 },
        { text: '倒入清水 450 ml、泡菜汁、少許醬油與糖煮滾，轉中火續煮 6 分鐘讓湯頭濃郁。', timerSeconds: 360 },
        { text: '輕放入嫩豆腐與金針菇煮 3 分鐘，撒大量蔥花即可滾燙上桌。', timerSeconds: 180 }
      ],
      tip: '選用發酵程度較夠的老泡菜來煮鍋，不需要額外買韓式辣醬也能煮出濃郁湯頭。'
    },
    {
      id: 'kr-cheese-tteokbokki',
      name: '牽絲起司韓式辣炒年糕',
      subtitle: 'Ｑ彈軟糯年糕裹滿香辣甜醬，鋪滿融化起司超邪惡',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      img: './assets/dishes/kr-cheese-tteokbokki.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 540, protein: 18, carbs: 84, fat: 15 },
      ingredients: [
        { id: 'rice-cake', amount: 260, unit: 'g' },
        { id: 'cheese-slice', amount: 60, unit: 'g' },
        { id: 'cabbage', amount: 100, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'scallion', amount: 2, unit: '根' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' }
      ],
      pantry: ['韓式辣醬 2 大匙（可用味噌+辣椒+糖調配）', '糖 1.5 大匙', '清水 320 ml'],
      steps: [
        { text: '韓式年糕冷水浸泡 10 分鐘（較快煮軟）；水煮蛋事先煮熟剝殼；高麗菜與洋蔥切粗片。', timerSeconds: 600 },
        { text: '平底深鍋倒入清水、韓式辣醬、醬油與糖拌勻煮滾。', timerSeconds: 60 },
        { text: '放入年糕、洋蔥與高麗菜中火煮 8 分鐘並偶爾翻攪避免黏底，直到醬汁收稠光亮。', timerSeconds: 480 },
        { text: '擺入對切水煮蛋，表層鋪滿起司片／起司絲蓋鍋小火燜 1 分鐘至牽絲融化，撒蔥花享用。', timerSeconds: 60 }
      ],
      tip: '家裡剛好沒有韓式辣醬時，用「味噌＋辣椒末＋番茄醬＋糖」也能調出相似度極高的甜辣醬汁！'
    },
    {
      id: 'kr-kimchi-cheese-ramen',
      name: '韓式泡菜起司部隊拉麵',
      subtitle: '一鍋到底 10 分鐘宵夜霸主，香濃起司融進微辣泡菜湯',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      img: './assets/dishes/kr-kimchi-cheese-ramen.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 590, protein: 24, carbs: 64, fat: 26 },
      ingredients: [
        { id: 'ramen', amount: 1, unit: '份' },
        { id: 'kimchi', amount: 90, unit: 'g' },
        { id: 'cheese-slice', amount: 1, unit: '片' },
        { id: 'bacon', amount: 50, unit: 'g' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 450 ml', '泡菜汁 2 大匙', '醬油 1/2 小匙'],
      steps: [
        { text: '鍋中先將培根煎香，下韓式泡菜略炒 1 分鐘。', timerSeconds: 60 },
        { text: '倒入 450 ml 清水、泡菜汁與少許醬油煮滾。', timerSeconds: 90 },
        { text: '放入拉麵塊煮 2 分半，打入一顆雞蛋不攪散再續煮 1 分鐘。', timerSeconds: 210 },
        { text: '關火放上起司片覆蓋在麵條上微融，撒蔥花即可直接就鍋享用。', timerSeconds: 0 }
      ],
      tip: '起司片最後放進熱湯中半融化，會讓泡菜湯頭立刻變得柔滑濃郁不嗆辣。'
    },
    {
      id: 'kr-soy-garlic-beef-beansprouts',
      name: '韓式蒜香豆芽炒牛肉',
      subtitle: '甜鹹烤肉醬風牛肉配爽脆豆芽，10 分鐘低脂高蛋白韓味',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      img: './assets/dishes/kr-soy-garlic-beef-beansprouts.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 320, protein: 26, carbs: 11, fat: 19 },
      ingredients: [
        { id: 'beef-slices', amount: 220, unit: 'g' },
        { id: 'beansprouts', amount: 180, unit: 'g' },
        { id: 'carrot', amount: 40, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' },
        { id: 'scallion', amount: 2, unit: '根' }
      ],
      pantry: ['糖 1 小匙', '麻油 1 小匙', '黑胡椒 適量', '白芝麻 少許'],
      steps: [
        { text: '牛肉片以醬油、蒜末、糖、黑胡椒與半匙麻油抓醃 5 分鐘；紅蘿蔔切細絲，豆芽菜洗淨瀝乾。', timerSeconds: 300 },
        { text: '大火熱鍋炒醃好的牛肉片至七分熟先撥至一旁。', timerSeconds: 60 },
        { text: '下紅蘿蔔絲與豆芽菜大火急炒 1 分鐘至斷生仍保持清脆。', timerSeconds: 60 },
        { text: '牛肉與豆芽合炒均勻，起鍋滴剩餘麻油、撒蔥花與白芝麻即完成。', timerSeconds: 15 }
      ],
      tip: '豆芽菜下鍋後只需大火快炒 1 分鐘，就能保留喀滋爽脆口感不出一大堆水。'
    },

    // ==================== 全新泰式料理 (4) ====================
    {
      id: 'th-pad-krapow',
      name: '泰式九層塔打拋豬',
      subtitle: '魚露鹹鮮、蒜辣開胃與濃郁塔香，搭半熟炸蛋配白飯絕配',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      img: './assets/dishes/th-pad-krapow.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 545, protein: 27, carbs: 61, fat: 21 },
      ingredients: [
        { id: 'ground-pork', amount: 240, unit: 'g' },
        { id: 'basil', amount: 35, unit: 'g' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'chili', amount: 2, unit: '根' },
        { id: 'fish-sauce', amount: 1.5, unit: '大匙' },
        { id: 'soy-sauce', amount: 1, unit: '大匙' },
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'white-rice', amount: 300, unit: 'g' }
      ],
      pantry: ['糖 1 小匙', '米酒 1 大匙', '食用油 1.5 大匙'],
      steps: [
        { text: '先以較多熱油煎出蛋白酥脆、蛋黃半熟的泰式荷包蛋盛盤；大蒜與辣椒切粗末。', timerSeconds: 120 },
        { text: '原鍋留少許油爆香蒜末與辣椒，下豬絞肉中大火煸炒至乾香粒粒分明約 3 分鐘。', timerSeconds: 180 },
        { text: '沿鍋邊熗入魚露、醬油、米酒與糖大火快炒收乾醬汁約 1 分鐘。', timerSeconds: 60 },
        { text: '關火前放入大量九層塔快速拌炒 10 秒出香，鋪在熱白飯與酥邊半熟蛋旁即完成。', timerSeconds: 0 }
      ],
      tip: '絞肉一定要煸到水氣收乾微微出焦香再下魚露，才會有泰國路邊攤的靈魂鍋氣！'
    },
    {
      id: 'th-green-curry-chicken',
      name: '泰式椰香綠咖哩雞',
      subtitle: '香醇椰奶柔化辛香微辣，嫩雞腿與茄子甜椒超下飯',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      img: './assets/dishes/th-green-curry-chicken.jpg',
      time: 22,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 595, protein: 29, carbs: 64, fat: 25 },
      ingredients: [
        { id: 'chicken-thigh', amount: 260, unit: 'g' },
        { id: 'coconut-milk', amount: 220, unit: 'ml' },
        { id: 'eggplant', amount: 120, unit: 'g' },
        { id: 'bell-pepper', amount: 80, unit: 'g' },
        { id: 'basil', amount: 20, unit: 'g' },
        { id: 'fish-sauce', amount: 1.5, unit: '大匙' },
        { id: 'white-rice', amount: 300, unit: 'g' }
      ],
      pantry: ['綠咖哩醬 1.5 大匙（可用青醬+辣椒+咖哩粉替代）', '糖 1 小匙', '清水 100 ml'],
      steps: [
        { text: '雞腿肉切適口塊，茄子與甜椒切滾刀塊。', timerSeconds: 0 },
        { text: '鍋中先倒入 3 大匙椰奶與綠咖哩醬中小火炒香 2 分鐘至微微浮出油香。', timerSeconds: 120 },
        { text: '放入雞腿塊拌炒至半熟，倒入剩餘椰奶與 100 ml 清水煮滾，再下茄子小火燉煮 8 分鐘。', timerSeconds: 480 },
        { text: '加入甜椒、魚露與糖續煮 2 分鐘，起鍋前拌入九層塔葉，配熱白飯享用。', timerSeconds: 120 }
      ],
      tip: '先用少量椰奶炒香咖哩醬再下全部椰奶，香氣層次會比直接水煮濃郁好幾倍！'
    },
    {
      id: 'th-steamed-lemon-fish',
      name: '泰式酸辣清蒸檸檬魚',
      subtitle: '清爽無負擔鮮嫩鯛魚，滿滿蒜末辣椒與現榨檸檬酸香',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      img: './assets/dishes/th-steamed-lemon-fish.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 210, protein: 32, carbs: 8, fat: 5 },
      ingredients: [
        { id: 'tilapia', amount: 300, unit: 'g' },
        { id: 'lemon', amount: 1.5, unit: '顆' },
        { id: 'garlic', amount: 5, unit: '瓣' },
        { id: 'chili', amount: 1.5, unit: '根' },
        { id: 'fish-sauce', amount: 2, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['糖 1 小匙', '米酒 1 大匙', '冷開水 2 大匙'],
      steps: [
        { text: '鯛魚片洗淨擦乾淋少許米酒，水滾後入鍋大火清蒸 7 分鐘至雪白熟透，倒掉盤內多餘腥水。', timerSeconds: 420 },
        { text: '同時調醬：1 顆檸檬榨汁（另半顆切片裝飾），與魚露、糖、蒜末、辣椒末、2 大匙開水拌勻。', timerSeconds: 0 },
        { text: '將泰式檸檬酸辣醬均勻淋在剛出鍋的熱鯛魚片上，擺上檸檬片與蔥花即可上桌。', timerSeconds: 0 }
      ],
      tip: '檸檬汁切勿一起大火久蒸以免產生苦味，起鍋後再淋上現調醬汁最清香開胃！'
    },
    {
      id: 'th-tom-yum-shrimp-soup',
      name: '泰式椰奶酸辣鮮蝦湯',
      subtitle: '濃醇椰奶版冬蔭功海鮮湯，鮮蝦蛤蠣與微酸微辣湯頭',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      img: './assets/dishes/th-tom-yum-shrimp-soup.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 285, protein: 24, carbs: 14, fat: 15 },
      ingredients: [
        { id: 'shrimp', amount: 180, unit: 'g' },
        { id: 'clams', amount: 200, unit: 'g' },
        { id: 'shimeji', amount: 80, unit: 'g' },
        { id: 'tomato', amount: 1, unit: '顆' },
        { id: 'coconut-milk', amount: 120, unit: 'ml' },
        { id: 'lemon', amount: 1, unit: '顆' },
        { id: 'fish-sauce', amount: 2, unit: '大匙' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'ginger', amount: 10, unit: 'g' }
      ],
      pantry: ['清水 500 ml', '糖 1 小匙', '冬蔭功醬 1 大匙（可略）'],
      steps: [
        { text: '鮮蝦去腸泥保留蝦頭備用；番茄切瓣、薑切片、辣椒拍扁、鴻喜菇剝散。', timerSeconds: 0 },
        { text: '鍋中炒香蝦頭、薑片與辣椒 1 分鐘，倒入 500 ml 清水煮滾熬出蝦鮮湯底約 5 分鐘後撈去蝦頭。', timerSeconds: 300 },
        { text: '放入番茄與鴻喜菇煮 3 分鐘，加入鮮蝦、蛤蠣、魚露與糖煮至蛤蠣開殼、蝦身轉紅。', timerSeconds: 180 },
        { text: '轉小火倒入椰奶煮至微滾即關火，最後擠入新鮮檸檬汁拌勻上桌。', timerSeconds: 45 }
      ],
      tip: '蝦頭先煸炒再熬湯，免高湯塊也能做出濃郁橘紅蝦膏香氣的正宗冬蔭功！'
    },

    // ==================== 全新免顧火懶人料理：氣炸鍋／烤箱 (8) ====================
    {
      id: 'af-garlic-chicken',
      name: '氣炸椒鹽蒜香雞腿塊',
      subtitle: '免顧火 12 分鐘逼出酥脆雞皮，蒜香椒鹽像鹹酥雞卻更清爽',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-garlic-chicken.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 410, protein: 31, carbs: 6, fat: 28 },
      ingredients: [
        { id: 'chicken-thigh', amount: 300, unit: 'g' },
        { id: 'garlic', amount: 6, unit: '瓣' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['米酒 1 大匙', '白胡椒鹽 1/2 小匙', '五香粉 少許'],
      steps: [
        { text: '去骨雞腿肉切適口大塊，與拍扁帶皮蒜瓣、醬油、米酒與胡椒鹽抓勻靜置 5 分鐘。', timerSeconds: 300 },
        { text: '雞皮朝上平鋪進氣炸籃，設定 185°C 氣炸 12 分鐘（第 8 分鐘順手翻面更均勻）。', timerSeconds: 720 },
        { text: '出爐撒上少許椒鹽或九層塔葉即可香酥上桌。', timerSeconds: 0 }
      ],
      tip: '氣炸鍋不用預熱，底層墊烘焙紙連鍋子都不用洗！'
    },
    {
      id: 'af-paper-salmon',
      name: '氣炸紙包檸檬香草鮭魚',
      subtitle: '烘焙紙一包到底鎖住鮮甜魚汁與鮮蔬，零油煙免洗鍋',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-paper-salmon.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 385, protein: 33, carbs: 9, fat: 24 },
      ingredients: [
        { id: 'salmon', amount: 160, unit: 'g' },
        { id: 'zucchini', amount: 80, unit: 'g' },
        { id: 'shimeji', amount: 60, unit: 'g' },
        { id: 'lemon', amount: 0.5, unit: '顆' },
        { id: 'butter', amount: 8, unit: 'g' }
      ],
      pantry: ['海鹽 1/4 小匙', '黑胡椒 適量', '義式香料 少許'],
      steps: [
        { text: '鋪一張大烘焙紙，底層放櫛瓜片與鴻喜菇，擺上鮭魚片、檸檬片與一小角奶油。', timerSeconds: 0 },
        { text: '撒海鹽、黑胡椒與香料後將烘焙紙兩端像糖果般捲緊封口。', timerSeconds: 0 },
        { text: '氣炸鍋或烤箱 180°C 烘烤 12 分鐘，直接連紙端上桌打開即享。', timerSeconds: 720 }
      ],
      tip: '紙包蒸烤能讓鮭魚保持水嫩不乾柴，打開紙包瞬間檸檬奶油香氣四溢。'
    },
    {
      id: 'af-parmesan-broccoli',
      name: '氣炸帕瑪森蒜香青花菜',
      subtitle: '焦香微脆花蕾裹滿起司蒜香，12 分鐘完成配菜神器',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-parmesan-broccoli.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 195, protein: 11, carbs: 12, fat: 12 },
      ingredients: [
        { id: 'broccoli', amount: 240, unit: 'g' },
        { id: 'parmesan', amount: 30, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1, unit: '大匙' }
      ],
      pantry: ['鹽 1/4 小匙', '黑胡椒 適量'],
      steps: [
        { text: '青花菜切小朵洗淨徹底甩乾水分，拌入橄欖油、蒜末、鹽與黑胡椒。', timerSeconds: 0 },
        { text: '氣炸鍋 180°C 氣炸 8 分鐘至邊緣微焦翠綠。', timerSeconds: 480 },
        { text: '撒上滿滿帕瑪森起司再氣炸 2 分鐘至金黃融化即可盛盤。', timerSeconds: 120 }
      ],
      tip: '青花菜表面務必擦乾再拌油，氣炸出來才會外脆內甜不水爛。'
    },
    {
      id: 'af-teriyaki-enoki-pork',
      name: '氣炸照燒豬五花金針菇捲',
      subtitle: '逼出多餘豬油酥香不膩口，免開火 14 分鐘上桌居酒屋名菜',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-teriyaki-enoki-pork.jpg',
      time: 14,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 330, protein: 19, carbs: 10, fat: 23 },
      ingredients: [
        { id: 'pork-belly', amount: 200, unit: 'g' },
        { id: 'enoki', amount: 150, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1.5 大匙', '米酒 1 小匙', '白芝麻 少許'],
      steps: [
        { text: '金針菇去根分小束，以豬五花肉片緊緊捲起，收口朝下排入氣炸籃。', timerSeconds: 0 },
        { text: '190°C 氣炸 8 分鐘逼出油脂，表面刷上醬油、味醂與米酒調勻的照燒醬。', timerSeconds: 480 },
        { text: '再氣炸 3 分鐘焦糖上色，撒上白芝麻與蔥花完成。', timerSeconds: 180 }
      ],
      tip: '氣炸鍋能自動濾掉豬五花多餘油脂，吃起來香酥焦亮又少油煙！'
    },
    {
      id: 'af-zucchini-king-oyster',
      name: '氣炸焦香黑胡椒櫛瓜杏鮑菇',
      subtitle: '免顧火逼出飽滿菇汁與清甜櫛瓜，12 分鐘零負擔減脂配菜',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-zucchini-king-oyster.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 135, protein: 5, carbs: 13, fat: 7 },
      ingredients: [
        { id: 'zucchini', amount: 150, unit: 'g' },
        { id: 'king-oyster', amount: 180, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1, unit: '大匙' }
      ],
      pantry: ['粗粒黑胡椒 1/2 小匙', '海鹽 1/4 小匙'],
      steps: [
        { text: '櫛瓜切 1 公分厚圓片、杏鮑菇切厚片表面輕劃格紋，拌入橄欖油、蒜末、海鹽與黑胡椒。', timerSeconds: 0 },
        { text: '氣炸鍋 190°C 氣炸 10 分鐘至邊緣呈焦糖金黃色即可享用。', timerSeconds: 600 }
      ],
      tip: '切厚片氣炸能牢牢鎖住蔬果水分，咬下去還會微微噴汁！'
    },
    {
      id: 'af-herb-chicken-breast',
      name: '氣炸蒜香奶油迷迭香雞胸排',
      subtitle: '高溫快烤封鎖肉汁完全不乾柴，健身減脂高蛋白零失敗首選',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-herb-chicken-breast.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 295, protein: 42, carbs: 2, fat: 13 },
      ingredients: [
        { id: 'chicken-breast', amount: 200, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'butter', amount: 10, unit: 'g' }
      ],
      pantry: ['義式綜合香料 1 小匙', '海鹽 1/3 小匙', '黑胡椒 適量'],
      steps: [
        { text: '雞胸肉厚處剖半拉平，抹上軟化奶油、蒜末、鹽、黑胡椒與香料靜置 3 分鐘。', timerSeconds: 180 },
        { text: '氣炸鍋 185°C 氣炸 10 分鐘（第 6 分鐘翻面一次）。', timerSeconds: 600 },
        { text: '出爐靜置 2 分鐘鎖住肉汁再斜切厚片擺盤。', timerSeconds: 120 }
      ],
      tip: '出爐一定要靜置 2 分鐘再下刀，肉汁完全不會流光，切面超水嫩！'
    },
    {
      id: 'af-korean-cheese-chicken',
      name: '氣炸韓式辣味起司雞腿塊',
      subtitle: '香辣微甜嫩雞裹滿牽絲金黃起司，在家 15 分鐘吃出韓式酒館味',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-korean-cheese-chicken.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 475, protein: 34, carbs: 14, fat: 31 },
      ingredients: [
        { id: 'chicken-thigh', amount: 300, unit: 'g' },
        { id: 'cheese-slice', amount: 50, unit: 'g' },
        { id: 'kimchi', amount: 60, unit: 'g' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['韓式辣醬 1.5 大匙', '糖 1 小匙', '米酒 1 大匙'],
      steps: [
        { text: '雞腿塊與韓式辣醬、泡菜汁、糖、米酒抓勻，鋪入墊有折邊烘焙紙的氣炸籃。', timerSeconds: 0 },
        { text: '180°C 氣炸 11 分鐘至雞肉熟透微焦。', timerSeconds: 660 },
        { text: '鋪上切小片泡菜與起司絲，再氣炸 2 分鐘至融化牽絲，撒蔥花趁熱開吃。', timerSeconds: 120 }
      ],
      tip: '烘焙紙四邊略折高承接醬汁與起司，出爐直接整張拎上盤完全免刷鍋！'
    },
    {
      id: 'af-thai-chili-shrimp',
      name: '氣炸泰式酸辣香酥鮮蝦',
      subtitle: '鮮蝦高溫氣炸至彈牙脆甜，淋上泰式蒜辣檸檬魚露超開胃',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      appliances: ['airfryer'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/af-thai-chili-shrimp.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 210, protein: 26, carbs: 6, fat: 9 },
      ingredients: [
        { id: 'shrimp', amount: 240, unit: 'g' },
        { id: 'lemon', amount: 1, unit: '顆' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'fish-sauce', amount: 1.5, unit: '大匙' }
      ],
      pantry: ['橄欖油 1 小匙', '糖 1/2 小匙', '海鹽 少許'],
      steps: [
        { text: '鮮蝦去殼開背去腸泥拌少許橄欖油與海鹽，平鋪進氣炸鍋 190°C 氣炸 6 分鐘至轉紅捲曲。', timerSeconds: 360 },
        { text: '趁氣炸時將檸檬汁、魚露、蒜末、辣椒末與糖調成泰式酸辣醬。', timerSeconds: 0 },
        { text: '鮮蝦出爐裝盤淋上醬汁拌勻即可開胃上桌。', timerSeconds: 0 }
      ],
      tip: '開背後氣炸不只能讓蝦身捲成漂亮弧度，也更容易吸附泰式檸檬魚露！'
    },

    // ==================== 全新免顧火懶人料理：電鍋／電子鍋 (8) ====================
    {
      id: 'rc-mushroom-chicken-rice',
      name: '電鍋一鍋到底香菇雞炊飯',
      subtitle: '白米吸飽雞汁與菇香，按下開關就能去休息的終極懶人飯',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-mushroom-chicken-rice.jpg',
      time: 25,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 530, protein: 30, carbs: 66, fat: 15 },
      ingredients: [
        { id: 'white-rice', amount: 220, unit: 'g（生米）' },
        { id: 'chicken-thigh', amount: 220, unit: 'g' },
        { id: 'shimeji', amount: 100, unit: 'g' },
        { id: 'soy-sauce', amount: 2, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1.5 大匙', '米酒 1 大匙', '清水 1.2 杯'],
      steps: [
        { text: '生米洗淨放入內鍋，加入醬油、味醂、米酒與清水拌勻。', timerSeconds: 0 },
        { text: '表層均勻平鋪雞腿塊與鴻喜菇（不要攪拌下去以免米心受熱不均）。', timerSeconds: 0 },
        { text: '按下煮飯鍵煮熟，跳起後不開蓋燜 5 分鐘，開蓋拌鬆撒蔥花即可開動。', timerSeconds: 300 }
      ],
      tip: '配料鋪在生米最上方蒸煮，每一粒米飯都能吸滿甘甜雞汁與菇香！'
    },
    {
      id: 'rc-pork-steamed-egg',
      name: '電鍋瓜仔肉燥滑蒸蛋',
      subtitle: '布丁般零氣孔嫩滑蒸蛋＋鹹香肉燥，電鍋外鍋 1 杯水搞定',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-pork-steamed-egg.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 295, protein: 22, carbs: 6, fat: 20 },
      ingredients: [
        { id: 'egg', amount: 3, unit: '顆' },
        { id: 'ground-pork', amount: 130, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['溫開水 240 ml', '米酒 1 小匙', '白胡椒 少許'],
      steps: [
        { text: '豬絞肉與醬油、米酒、白胡椒拌勻鋪在耐熱深碗底部。', timerSeconds: 0 },
        { text: '雞蛋加 1.5 倍溫水輕輕打勻後過篩倒入碗中，撈除表面氣泡。', timerSeconds: 0 },
        { text: '電鍋外鍋加 1 杯水，鍋蓋插一根筷子留小縫蒸 12 分鐘，跳起撒蔥花即完成。', timerSeconds: 720 }
      ],
      tip: '鍋蓋插一根筷子避免蒸氣過熱沸騰，蒸出來的蛋就能像布丁一樣零蜂窩！'
    },
    {
      id: 'rc-whole-tomato-risotto',
      name: '電鍋整顆番茄起司雞肉燉飯',
      subtitle: '整顆牛番茄入鍋自然化開成鮮甜紅醬，拌入起司牽絲療癒',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-whole-tomato-risotto.jpg',
      time: 25,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 495, protein: 28, carbs: 64, fat: 13 },
      ingredients: [
        { id: 'white-rice', amount: 220, unit: 'g（生米）' },
        { id: 'tomato', amount: 2, unit: '顆' },
        { id: 'chicken-breast', amount: 160, unit: 'g' },
        { id: 'cheese-slice', amount: 40, unit: 'g' },
        { id: 'garlic', amount: 3, unit: '瓣' },
        { id: 'olive-oil', amount: 1, unit: '大匙' }
      ],
      pantry: ['鹽 1/2 小匙', '黑胡椒 適量', '清水 0.9 杯'],
      steps: [
        { text: '米洗淨加 0.9 倍清水、橄欖油、鹽、黑胡椒與蒜末拌勻。', timerSeconds: 0 },
        { text: '中央擺入去蒂劃十字的整顆番茄，周圍鋪上雞胸小丁按下煮飯。', timerSeconds: 0 },
        { text: '跳起後把軟爛番茄搗碎拌勻，撒入起司絲蓋鍋燜 3 分鐘融化即完成。', timerSeconds: 180 }
      ],
      tip: '因為番茄蒸煮會釋出大量茄汁，水量比平常煮飯少放約 15% 口感最濃稠剛好。'
    },
    {
      id: 'rc-clam-ginger-soup',
      name: '電鍋薑絲蛤蠣鮮湯',
      subtitle: '免看火不怕煮過頭縮水，12 分鐘喝到鮮甜清澈海味熱湯',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-clam-ginger-soup.jpg',
      time: 12,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 110, protein: 16, carbs: 4, fat: 2 },
      ingredients: [
        { id: 'clams', amount: 350, unit: 'g' },
        { id: 'ginger', amount: 15, unit: 'g' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['清水 550 ml', '米酒 1.5 大匙', '香油 數滴'],
      steps: [
        { text: '內鍋放入吐沙洗淨的蛤蠣、細薑絲、米酒與清水。', timerSeconds: 0 },
        { text: '電鍋外鍋放半杯水按下開關煮約 8 分鐘至跳起，開蓋撒蔥花與香油即可。', timerSeconds: 480 }
      ],
      tip: '蛤蠣本身帶有天然海水鹹味，跳起試喝後若覺得不夠鹹再補一丁點鹽即可。'
    },
    {
      id: 'rc-tofu-tilapia',
      name: '電鍋清蒸破布子嫩豆腐鯛魚',
      subtitle: '古早味甘甜醬汁滲透雪白嫩豆腐與無刺鯛魚，15 分鐘零失誤',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-tofu-tilapia.jpg',
      time: 15,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 255, protein: 30, carbs: 7, fat: 11 },
      ingredients: [
        { id: 'tilapia', amount: 240, unit: 'g' },
        { id: 'silken-tofu', amount: 200, unit: 'g' },
        { id: 'ginger', amount: 12, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['米酒 1.5 大匙', '破布子 1 大匙（可略）', '香油 少許'],
      steps: [
        { text: '深盤底鋪上厚切嫩豆腐，上層疊放鯛魚片與薑絲，淋上醬油、米酒與破布子汁。', timerSeconds: 0 },
        { text: '電鍋外鍋放 0.8 杯水按下開關蒸 10 分鐘，跳起擺上蔥絲燜 1 分鐘完成。', timerSeconds: 600 }
      ],
      tip: '嫩豆腐墊底會把魚肉蒸出來的鮮美湯汁全部吸飽，配白飯超下飯！'
    },
    {
      id: 'rc-salmon-butter-rice',
      name: '電鍋洋蔥鮭魚奶油炊飯',
      subtitle: '北海道居酒屋人氣炊飯，跳起拌碎鮭魚與一塊奶油香氣炸裂',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-salmon-butter-rice.jpg',
      time: 25,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 565, protein: 28, carbs: 65, fat: 21 },
      ingredients: [
        { id: 'white-rice', amount: 220, unit: 'g（生米）' },
        { id: 'salmon', amount: 180, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1 大匙', '米酒 1 大匙', '黑胡椒 適量'],
      steps: [
        { text: '生米洗淨加 1.1 倍清水、醬油、味醂與米酒拌勻，鋪上洋蔥絲與整塊抹微鹽的鮭魚。', timerSeconds: 0 },
        { text: '按下煮飯鍵免顧火煮熟，跳起燜 5 分鐘。', timerSeconds: 300 },
        { text: '開蓋挑去魚刺，趁熱放入奶油、黑胡椒與蔥花將鮭魚壓碎拌勻即完成。', timerSeconds: 0 }
      ],
      tip: '奶油等煮好跳起再趁熱融化拌入，奶香最濃郁又不會覺得油膩！'
    },
    {
      id: 'rc-nikujaga-pork',
      name: '電鍋鬆軟馬鈴薯燉豬肉',
      subtitle: '免顧爐火也能燉出筷子一夾即化的甘甜馬鈴薯與軟嫩豬五花',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-nikujaga-pork.jpg',
      time: 25,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 410, protein: 20, carbs: 43, fat: 18 },
      ingredients: [
        { id: 'pork-belly', amount: 200, unit: 'g' },
        { id: 'potato', amount: 2, unit: '顆' },
        { id: 'carrot', amount: 0.5, unit: '根' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'soy-sauce', amount: 2.5, unit: '大匙' }
      ],
      pantry: ['味醂 2 大匙', '米酒 1.5 大匙', '糖 1 小匙', '清水 250 ml'],
      steps: [
        { text: '內鍋底層放馬鈴薯與紅蘿蔔滾刀塊，再鋪洋蔥瓣與豬五花肉片，淋入醬汁與清水。', timerSeconds: 0 },
        { text: '外鍋放 1.5 杯水按下開關燉至跳起，續燜 5 分鐘讓馬鈴薯吸飽甘甜滷汁即可上桌。', timerSeconds: 300 }
      ],
      tip: '馬鈴薯放最底層、肉片放最上方，燉好時馬鈴薯最入味且保持完整不碎散。'
    },
    {
      id: 'rc-kimchi-pork-stew',
      name: '電鍋韓式泡菜豬五花燉豆腐',
      subtitle: '全部食材放進內鍋按一鍵，18 分鐘端出滾燙濃郁韓式鍋物',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      appliances: ['ricecooker'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/rc-kimchi-pork-stew.jpg',
      time: 18,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 360, protein: 23, carbs: 15, fat: 23 },
      ingredients: [
        { id: 'kimchi', amount: 180, unit: 'g' },
        { id: 'pork-belly', amount: 160, unit: 'g' },
        { id: 'silken-tofu', amount: 280, unit: 'g' },
        { id: 'enoki', amount: 100, unit: 'g' },
        { id: 'scallion', amount: 2, unit: '根' }
      ],
      pantry: ['清水 400 ml', '泡菜汁 3 大匙', '醬油 1 小匙'],
      steps: [
        { text: '內鍋依序放入泡菜、豬五花肉片、嫩豆腐大塊、金針菇、泡菜汁、醬油與清水。', timerSeconds: 0 },
        { text: '電鍋外鍋加 1 杯水按下開關燉約 15 分鐘至跳起，撒蔥花即可趁熱開吃。', timerSeconds: 900 }
      ],
      tip: '電鍋蒸燉完全不怕湯汁撲鍋或燒乾，是懶人煮韓式泡菜鍋最安心的做法！'
    },

    // ==================== 全新免顧火懶人料理：微波爐 (8) ====================
    {
      id: 'mw-chawanmushi',
      name: '微波 5 分鐘日式鮮蝦茶碗蒸',
      subtitle: '免開火免洗蒸鍋，一個耐熱湯碗 5 分鐘完成細滑鮮甜茶碗蒸',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-chawanmushi.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 185, protein: 21, carbs: 5, fat: 9 },
      ingredients: [
        { id: 'egg', amount: 2, unit: '顆' },
        { id: 'shrimp', amount: 70, unit: 'g' },
        { id: 'shimeji', amount: 40, unit: 'g' },
        { id: 'soy-sauce', amount: 0.5, unit: '小匙' }
      ],
      pantry: ['溫水或高湯 180 ml', '味醂 1 小匙', '鹽 1/4 小匙'],
      steps: [
        { text: '耐熱碗中先放去殼鮮蝦與鴻喜菇；蛋液加溫水、醬油、味醂與鹽打勻過篩倒入。', timerSeconds: 0 },
        { text: '封上耐熱保鮮膜戳 2 個小氣孔，以 500W 中弱火微波 4 分鐘至中心微晃成型即完成。', timerSeconds: 240 }
      ],
      tip: '微波蒸蛋的秘訣是「降瓦數 500W」，滑嫩程度完全不輸日式料理店！'
    },
    {
      id: 'mw-garlic-butter-shrimp',
      name: '微波蒜香奶油金針菇鮮蝦',
      subtitle: '下班 8 分鐘極速熱菜，奶油蒜香浸透金針菇與彈牙鮮蝦',
      cuisine: 'taiwanese',
      cuisineLabel: '台式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-garlic-butter-shrimp.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 2,
      nutrition: { kcal: 220, protein: 22, carbs: 7, fat: 11 },
      ingredients: [
        { id: 'shrimp', amount: 180, unit: 'g' },
        { id: 'enoki', amount: 120, unit: 'g' },
        { id: 'butter', amount: 15, unit: 'g' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['米酒 1 大匙', '鹽與黑胡椒 適量'],
      steps: [
        { text: '耐熱深盤底鋪洗淨剝散的金針菇，疊放去殼鮮蝦、蒜末、奶油、米酒與鹽。', timerSeconds: 0 },
        { text: '加微波蓋以 700W 微波 4 分鐘至鮮蝦全紅捲曲，撒蔥花與黑胡椒拌勻開動。', timerSeconds: 240 }
      ],
      tip: '金針菇鋪在最底層會把鮮蝦與奶油釋出的精華鮮汁吸得滿滿的，超下飯！'
    },
    {
      id: 'mw-kimchi-tofu-pot',
      name: '微波 6 分鐘韓式泡菜嫩豆腐煲',
      subtitle: '一人獨享暖胃韓式熱鍋，全部放進耐熱大碗 6 分鐘滾燙出爐',
      cuisine: 'korean',
      cuisineLabel: '韓式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-kimchi-tofu-pot.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 315, protein: 22, carbs: 14, fat: 19 },
      ingredients: [
        { id: 'kimchi', amount: 100, unit: 'g' },
        { id: 'silken-tofu', amount: 150, unit: 'g' },
        { id: 'pork-belly', amount: 90, unit: 'g' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['熱開水 200 ml', '泡菜汁 2 大匙', '醬油 1/2 小匙'],
      steps: [
        { text: '耐熱深湯碗放泡菜、豬肉片、嫩豆腐塊與 200ml 熱水、泡菜汁拌開。', timerSeconds: 0 },
        { text: '打入一顆雞蛋並用牙籤輕刺蛋黃 2 下防爆，加蓋留縫 700W 微波 5 分半至肉全熟，撒蔥花享用。', timerSeconds: 330 }
      ],
      tip: '直接用熱開水入碗能縮短加熱時間，讓泡菜湯頭立刻滾燙入味！'
    },
    {
      id: 'mw-thai-lemon-fish',
      name: '微波 5 分鐘泰式酸辣清蒸鯛魚',
      subtitle: '超低脂高蛋白免顧火，比電鍋更快 8 分鐘端出泰式餐廳菜',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-thai-lemon-fish.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 195, protein: 32, carbs: 6, fat: 4 },
      ingredients: [
        { id: 'tilapia', amount: 180, unit: 'g' },
        { id: 'lemon', amount: 1, unit: '顆' },
        { id: 'garlic', amount: 4, unit: '瓣' },
        { id: 'chili', amount: 1, unit: '根' },
        { id: 'fish-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['糖 1/2 小匙', '米酒 1 大匙'],
      steps: [
        { text: '鯛魚片斜劃兩刀放耐熱深盤，淋米酒加蓋以 700W 微波 4 分鐘至魚肉雪白熟透，倒掉盤底腥水。', timerSeconds: 240 },
        { text: '淋上檸檬汁、魚露、蒜末、辣椒與糖調勻的泰式酸辣醬，擺上檸檬片與蔥花即完成。', timerSeconds: 0 }
      ],
      tip: '微波後先倒掉魚肉滲出的湯水再淋泰式檸檬醬，鮮嫩完全無土味！'
    },
    {
      id: 'mw-tomato-oat-porridge',
      name: '微波 5 分鐘番茄滑蛋燕麥鹹粥',
      subtitle: '減脂夜宵與快手早餐救星，一個大碗微波 5 分鐘暖胃高纖',
      cuisine: 'lowfat',
      cuisineLabel: '減脂餐',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-tomato-oat-porridge.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 295, protein: 15, carbs: 41, fat: 8 },
      ingredients: [
        { id: 'oats', amount: 50, unit: 'g' },
        { id: 'tomato', amount: 1, unit: '顆' },
        { id: 'egg', amount: 1, unit: '顆' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['熱開水 300 ml', '鹽 1/3 小匙', '白胡椒粉 適量'],
      steps: [
        { text: '深湯碗放燕麥片、切小丁番茄、鹽與 300ml 熱水，700W 微波 3 分鐘至濃稠。', timerSeconds: 180 },
        { text: '取出繞圈淋入打散蛋液輕拌，再微波 1 分半至滑嫩蛋花成型，撒黑胡椒與蔥花享用。', timerSeconds: 90 }
      ],
      tip: '使用容量較大的深湯碗能避免燕麥加熱時滾沸溢出。'
    },
    {
      id: 'mw-pesto-chicken-pasta',
      name: '微波蒜香起司青醬嫩雞拌麵',
      subtitle: '免顧湯鍋，細直麵搭青醬嫩雞 10 分鐘完成濃郁義式餐點',
      cuisine: 'italian',
      cuisineLabel: '義式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-pesto-chicken-pasta.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 540, protein: 32, carbs: 58, fat: 20 },
      ingredients: [
        { id: 'pasta', amount: 100, unit: 'g' },
        { id: 'pesto', amount: 2, unit: '大匙' },
        { id: 'chicken-breast', amount: 120, unit: 'g' },
        { id: 'cheese-slice', amount: 20, unit: 'g' },
        { id: 'garlic', amount: 2, unit: '瓣' }
      ],
      pantry: ['熱開水 300 ml', '鹽 1/3 小匙', '黑胡椒 適量'],
      steps: [
        { text: '耐熱大碗放折半的細義大利麵、雞胸小丁、蒜末、鹽與 300ml 熱水，加蓋留縫 700W 微波 7 分鐘（中途拌一次）。', timerSeconds: 420 },
        { text: '保留約 2 大匙麵湯，趁熱拌入義式青醬與起司乳化裹勻即可開動。', timerSeconds: 0 }
      ],
      tip: '選用細直麵（No.3 或天使麵）搭熱水入碗，微波一次就能同時煮熟麵與雞丁！'
    },
    {
      id: 'mw-gyudon-bowl',
      name: '微波和風洋蔥壽喜燒牛肉碗',
      subtitle: '下班 8 分鐘神還原吉野家風牛丼，免開火直接淋在熱白飯上',
      cuisine: 'japanese',
      cuisineLabel: '日式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-gyudon-bowl.jpg',
      time: 8,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 575, protein: 25, carbs: 64, fat: 23 },
      ingredients: [
        { id: 'beef-slices', amount: 130, unit: 'g' },
        { id: 'onion', amount: 0.5, unit: '顆' },
        { id: 'white-rice', amount: 180, unit: 'g' },
        { id: 'soy-sauce', amount: 1.5, unit: '大匙' },
        { id: 'scallion', amount: 1, unit: '根' }
      ],
      pantry: ['味醂 1.5 大匙', '米酒 1 大匙', '糖 1/2 小匙', '開水 60 ml'],
      steps: [
        { text: '耐熱碗鋪洋蔥薄絲、淋上醬油、味醂、米酒、糖與水，上層攤平牛肉片。', timerSeconds: 0 },
        { text: '加蓋留縫 700W 微波 3 分鐘，取出撥散牛肉片再微波 2 分鐘，鋪在熱飯上撒蔥花完成。', timerSeconds: 300 }
      ],
      tip: '洋蔥切越薄越容易在 5 分鐘內微波到透明甘甜入味！'
    },
    {
      id: 'mw-thai-coconut-curry',
      name: '微波 6 分鐘泰式椰香咖哩雞胸',
      subtitle: '濃郁椰奶與辛香醬汁嫩煮雞胸丁，完全不柴 10 分鐘異國饗宴',
      cuisine: 'thai',
      cuisineLabel: '泰式料理',
      appliances: ['microwave'],
      onePot: true,
      handsFree: true,
      img: './assets/dishes/mw-thai-coconut-curry.jpg',
      time: 10,
      difficulty: '簡單',
      baseServings: 1,
      nutrition: { kcal: 465, protein: 32, carbs: 46, fat: 17 },
      ingredients: [
        { id: 'chicken-breast', amount: 150, unit: 'g' },
        { id: 'coconut-milk', amount: 120, unit: 'ml' },
        { id: 'shimeji', amount: 60, unit: 'g' },
        { id: 'fish-sauce', amount: 1, unit: '大匙' },
        { id: 'white-rice', amount: 160, unit: 'g' }
      ],
      pantry: ['綠咖哩醬或咖哩粉 1 大匙', '糖 1/2 小匙'],
      steps: [
        { text: '耐熱深碗拌勻椰奶、咖哩醬、魚露與糖，放入雞胸小丁與鴻喜菇浸泡拌勻。', timerSeconds: 0 },
        { text: '加蓋留縫 700W 微波 3 分鐘取出翻拌，再微波 2 分半至雞肉熟透微稠，淋熱白飯享用。', timerSeconds: 330 }
      ],
      tip: '椰奶油脂能在微波時溫柔包覆雞胸丁，出爐依然嫩口多汁不乾澀。'
    }
  ];

  // Enrich existing recipes with accurate appliance, onePot, and handsFree metadata
  const EXISTING_META = {
    'lowfat-steamed-tilapia-ginger': { appliances: ['ricecooker', 'stove'], onePot: true, handsFree: true },
    'lowfat-sweet-potato-chicken-plate': { appliances: ['airfryer', 'stove'], onePot: false, handsFree: false },
    'lowfat-grilled-mackerel-plate': { appliances: ['airfryer', 'stove'], onePot: false, handsFree: false },
    'it-baked-broccoli-cheese': { appliances: ['airfryer', 'stove'], onePot: false, handsFree: false },
    'jp-saba-shioyaki': { appliances: ['airfryer', 'stove'], onePot: true, handsFree: true },
    'th-steamed-lemon-fish': { appliances: ['ricecooker', 'stove'], onePot: true, handsFree: true },
    'tw-mapo-tofu': { appliances: ['stove'], onePot: false, handsFree: false },
    'tw-three-cup-squid': { appliances: ['stove'], onePot: false, handsFree: false },
    'tw-basil-eggplant': { appliances: ['stove'], onePot: false, handsFree: false },
    'jp-miso-ramen': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-vongole-pasta': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-carbonara': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-tomato-shrimp-pasta': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-aglio-olio-mushroom': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-pesto-chicken-pasta': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-pesto-seafood-pasta': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-bolognese-pasta': { appliances: ['stove'], onePot: false, handsFree: false },
    'it-garlic-zucchini-shrimp-pasta': { appliances: ['stove'], onePot: false, handsFree: false }
  };

  RECIPES.forEach((r) => {
    const meta = EXISTING_META[r.id];
    if (!Array.isArray(r.appliances)) {
      r.appliances = meta ? meta.appliances : ['stove'];
    }
    if (typeof r.onePot !== 'boolean') {
      r.onePot = meta ? meta.onePot : true;
    }
    if (typeof r.handsFree !== 'boolean') {
      r.handsFree = meta ? meta.handsFree : false;
    }
  });

  return {
    INGREDIENT_CATEGORIES,
    DEFAULT_INGREDIENTS,
    CUISINE_FILTERS,
    APPLIANCE_FILTERS,
    APPLIANCE_LABELS,
    QUICK_FILTERS,
    QUICK_SEARCH_TAGS,
    RECIPES
  };
})();
