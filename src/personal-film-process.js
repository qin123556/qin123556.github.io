const image = name => `/images/personal-process/${name}.webp`;

// Text and raster layers extracted from the original F1 artboards in the user's PSB.
export const racingProcess = {
  topic: '以 2024 F1 大奖赛上海站为题创作宣传短片，通过上海特色景观呈现赛事。',
  productionTime: '约两个月',
  steps: [
    { title: 'MOOD 制作', label: 'MOOD & EDIT', image: image('f1-7-10'), width: 494, height: 421,
      description: '构思大致剧本后搜集视频素材，在 PR 中剪辑配乐，以素材拼接的方式呈现整支短片，直观审视动画剧本。' },
    { title: '白模动画', label: 'LAYOUT & ANIMATION', image: image('f1-7-03'), width: 487, height: 417,
      description: '根据 MOOD 搭建简易场景，用白模动画替换素材片段，确定镜头与动画。确认整体无误后，再进入场景细化。' },
    { title: '完整场景制作', label: 'SCENE & MATERIAL', image: image('f1-7-08'), width: 487, height: 415,
      description: '在白模动画的基础上完善场景细节，完成材质制作。' },
  ],
  comparison: [
    { title: '直出图', image: image('f1-8-03'), width: 539, height: 223 },
    { title: '信息通道', image: image('f1-8-08'), width: 540, height: 223 },
    { title: '后期最终效果', image: image('f1-8-04'), width: 539, height: 224 },
  ],
  cityFrame: { image: image('f1-8-23'), width: 1922, height: 801, title: '集装箱港口中的赛车镜头' },
  craft: [
    { title: '布料模拟与纹理绘制', label: 'FABRIC & TEXTURE', images: [
      { title: '赛车服布料制作', image: image('f1-8-13'), width: 962, height: 524 },
      { title: '赛车服纹理绘制', image: image('f1-8-12'), width: 962, height: 516 },
    ] },
    { title: '烟雾模拟', label: 'SMOKE SIMULATION', className: 'smoke', images: [
      { title: '赛车烟雾最终画面', image: image('f1-8-19'), width: 1233, height: 508 },
      { title: '烟雾模拟过程', image: image('f1-8-18'), width: 683, height: 385 },
    ] },
    { title: '行人制作', tool: 'Anima', label: 'PEDESTRIAN ANIMATION', className: 'pedestrians', images: [
      { title: 'Anima 行人动画场景', image: image('f1-8-21'), width: 1562, height: 1052, crop: { x: 24, y: 439, width: 1380, height: 511 }, caption: false },
      { title: '上海街景中的赛车与行人', image: image('f1-8-20'), width: 1920, height: 801, className: 'personal-process-street', caption: '上海街景' },
    ] },
  ],
  frames: [
    { title: '港口赛车场景', image: image('f1-7-12'), width: 963, height: 401 },
    { title: '车库灯光场景', image: image('f1-7-01'), width: 964, height: 402 },
  ],
};
