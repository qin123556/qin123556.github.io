import { racingProcess } from './personal-film-process.js';

const tools = ['Cinema 4D', 'Octane Render', 'After Effects'];
const commerceTools = ['Cinema 4D', 'Octane Render', 'Photoshop'];
const personalNote = '个人创作。画面摘自原作品集。';

const jissbon = (id, title, english, image, gallery, description, imagePosition = 'center') => ({
  id, title, english, image, gallery, imagePosition,
  category: '杰士邦', subtitle: '品牌视觉 / 产品渲染',
  description, role: '品牌视觉 / 产品呈现', tools: [],
  note: '杰士邦产品视觉系列。',
});

const jiutong = (id, title, english, image, gallery, description) => ({
  id, title, english, image, category: '北京玖通', subtitle: '产品渲染 / 电商视觉',
  description, role: '电商设计 / 产品渲染 / 详情页设计', tools: commerceTools,
  gallery, note: '任职北京玖通期间的工作作品。',
});

const still = (id, title, english, image, series, description, gallery = [image]) => ({
  id, title, english, image, category: '个人图片', subtitle: series,
  description, role: '个人创作 / 场景灯光 / 三维渲染', tools, gallery, note: personalNote,
});

export const jissbonFilms = [
  { id: 'jissbon-golden-film', title: '黄金持久四合一', english: 'GOLDEN LOVE', durationLabel: '00:26', width: 1580, height: 2600,
    video: '/media/jissbon-golden-love.mp4', poster: '/images/jissbon-gold-first-frame.webp', process: [] },
  { id: 'jissbon-zero-film', title: '零感情趣四合一', english: 'ZERO SENSATION', durationLabel: '00:31', width: 1560, height: 2772,
    video: '/media/jissbon-zero-sensation.mp4', poster: '/images/jissbon-zero-first-frame.webp', process: [] },
];

export const personalFilms = [
  { id: 'personal-racing-film', title: 'F1 上海站', subtitle: '2024 / 毕业创作', durationLabel: '00:58', width: 480, height: 200,
    video: '/media/personal-racing-film.mp4', poster: '/images/personal-process/f1-7-11.webp', process: racingProcess },
  { id: 'personal-second-film', title: '第二支影片', width: 480, height: 200,
    video: null, poster: '/images/control.webp', subtitle: '场景概念创作', pending: true, process: null },
];

export const workCollections = [
  {
    id: 'jissbon', title: '杰士邦', english: 'JISSBON', kind: 'brand',
    description: '产品动画、品牌主视觉与系列化表达', imageCount: 16, films: jissbonFilms,
    projects: [
      jissbon('jissbon-golden-series', '黄金之境', 'GOLDEN EXPRESSION', 'jissbon-gold-detail', ['jissbon-gold-detail', 'jissbon-gold-ring'], '以金属光泽、环形结构与明暗对比，建立金色产品系列的视觉表达。'),
      jissbon('jissbon-three-in-one', '热烈的色彩', 'COLOR IN FULL BLOOM', 'jissbon-three-in-one', ['jissbon-three-in-one'], '红金色彩与漂浮元素构建品牌产品主视觉，突出包装层次和画面的动势。'),
      jissbon('jissbon-zero-series', '轻盈零感', 'LIGHTNESS IN COLOR', 'jissbon-zero-pink', ['jissbon-zero-pink', 'jissbon-zero-blue'], '以轻盈材质、柔和色彩和细节元素，探索零感系列的产品视觉。'),
      jissbon('jissbon-blue-series', '冰蓝触感', 'SHAPED IN BLUE', 'jissbon-blue-set', ['jissbon-blue-set', 'jissbon-blue-close'], '围绕蓝色产品展开场景与形态表达，在柔和光线中呈现产品表面和结构细节。'),
      jissbon('jissbon-blush-series', '柔粉之间', 'SOFTLY SCULPTED', 'jissbon-blush-set', ['jissbon-blush-set', 'jissbon-blush-close'], '通过粉色产品、涟漪结构与柔和背景，建立统一的产品质感和系列画面。'),
      jissbon('jissbon-pi-series', '通透的想象', 'CLEAR BY DESIGN', 'jissbon-pi', ['jissbon-pi'], '以通透球体、水面反射和冷色空间，构建产品包装的视觉层次。', '50% 62%'),
      jissbon('jissbon-lube-series', '水润光泽', 'FLUID LIGHT', 'jissbon-zero-lube', ['jissbon-zero-lube', 'jissbon-medical'], '围绕润滑产品的包装与瓶身，以流动感、透明材质和柔和光泽展开产品呈现。'),
      jissbon('jissbon-lilac-series', '紫色的弧线', 'A CURVE IN LILAC', 'jissbon-lilac', ['jissbon-lilac'], '以简洁背景和连续曲线展示产品形态，通过色彩与反射表达柔和质感。'),
      jissbon('jissbon-space-series', '未来触点', 'A FUTURE IN DETAIL', 'jissbon-space', ['jissbon-space'], '工业结构、暗色空间与硬质光线的组合，构建具有科技感的产品视觉。', '50% 40%'),
      jissbon('jissbon-fruit-series', '果味色谱', 'A SPECTRUM OF FLAVOR', 'jissbon-fruit', ['jissbon-fruit'], '以鲜明橙色和多彩包装建立产品主视觉，在场景中组织色彩、材质与层次。', '50% 72%'),
      jissbon('jissbon-range-series', '系列共鸣', 'THE COLLECTION', 'jissbon-range', ['jissbon-range'], '系列包装与时间元素的视觉组合，探索多产品同时呈现时的构图与层次。'),
    ],
  },
  {
    id: 'jiutong', title: '北京玖通', english: 'BEIJING JIUTONG', kind: 'commercial',
    description: '产品渲染、生活场景与电商详情页',
    projects: [
      jiutong('jiutong-drawers', '井然之间', 'DRAWER STORAGE', 'jiutong-drawers', ['jiutong-drawers', 'jiutong-drawers-detail', 'case-06'], '围绕抽屉式收纳盒展开产品渲染与详情页设计，在卧室和家居空间中呈现不同规格的收纳方式。'),
      jiutong('jiutong-baskets', '日常有序', 'EVERYDAY ORGANIZED', 'jiutong-baskets', ['jiutong-baskets', 'case-07'], '镂空收纳篮系列。以厨房、果蔬和日常物件构建生活化场景，结合产品细节与信息排版完成电商视觉。'),
      jiutong('jiutong-hangers', '轻盈的支撑', 'A LIGHTER EVERYDAY', 'jiutong-hangers', ['jiutong-hangers', 'case-05'], '衣架产品的材质与细节展示。通过服装和家居场景呈现产品形态，并完成主图与详情页设计。'),
      jiutong('jiutong-boxes', '把生活收好', 'COLOR IN ORDER', 'jiutong-boxes', ['jiutong-boxes', 'case-08'], '多规格收纳产品的电商视觉，以色彩、摆放和生活场景展示产品组合。'),
      jiutong('jiutong-crisper', '留住新鲜', 'KEEP IT FRESH', 'jiutong-crisper', ['jiutong-crisper', 'case-08'], '保鲜收纳产品的生活场景视觉，以果蔬、通透材质与自然光线表达产品特征。'),
      jiutong('jiutong-storage', '通透的秩序', 'THE ART OF STORAGE', 'storage', ['storage', 'case-06', 'case-08'], '透明收纳箱系列的产品视觉，关注材质通透性、组合关系与家居空间中的展示效果。'),
    ],
  },
];

export const personalCollections = [
  {
    id: 'personal-video', title: '动态设计', english: 'MOTION PICTURES', kind: 'motion', films: personalFilms,
    description: '让光影与叙事，在时间里发生',
    projects: [
      {
        id: 'racing-motion', title: '引擎之后', english: 'BEYOND THE FINISH LINE', image: 'racing',
        category: '个人视频', subtitle: 'F1 上海站 / 毕业创作',
        description: '以 2024 年 F1 上海大奖赛为题材的个人毕业创作。围绕赛车、车库和城市空间，探索写实材质、镜头节奏与速度感。',
        role: '个人创作 / 场景搭建 / 动画渲染', tools,
        video: '/media/personal-racing-film.mp4', videoIsPreview: false, videoLabel: 'F1 上海站完整影片',
        gallery: ['racing-rear', 'racing', 'case-14', 'case-15'],
        note: '毕业创作，制作时间约两个月。已接入用户提供的完整原片。',
      },
      {
        id: 'control-motion', title: '秩序之外', english: 'A WORLD UNDER CONTROL', image: 'control',
        category: '个人视频', subtitle: '《控制》 / 场景概念创作',
        description: '对游戏《控制》概念场景的个人二次创作。以暗冷氛围、建筑秩序与超现实空间建立视觉情绪，探索镜头之间的叙事关系。',
        role: '个人场景创作 / 氛围灯光 / 后期合成', tools,
        video: null, videoIsPreview: false, videoLabel: '第二支影片待补充',
        gallery: ['control', 'control-elevator', 'control-office', 'case-16'],
        note: '个人场景练习，非游戏官方项目。视频待补充。',
      },
    ],
  },
  {
    id: 'racing-visuals', title: '赛车视觉设计', english: 'RACING VISUAL DESIGN', kind: 'stills',
    description: '赛车与车手的视觉设计', projects: [],
  },
  {
    id: 'personal-image', title: '《CONTROL》视觉设计', english: 'CONTROL', kind: 'stills',
    description: '《CONTROL》概念场景视觉系列', projects: [],
  },
];
