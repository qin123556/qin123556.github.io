export const navigationItems = [
  { label: '首页', english: 'HOME', link: '#home' },
  { label: '关于我', english: 'ABOUT', link: '#about' },
  { label: '作品档案', english: 'WORK ARCHIVE', link: '#work', children: [
    { label: '杰士邦', english: 'JISSBON', link: '#jissbon', items: [
      { label: '动态设计', link: '#jissbon-films' }, { label: '静帧设计', link: '#jissbon-stills' },
      { label: 'AI 应用', link: '#ai-applications' },
    ] },
    { label: '北京玖通', english: 'JIUTONG', link: '#jiutong', items: [
      { label: '手机详情展示', link: '#jiutong-showcase' }, { label: '产品图片', link: '#jiutong-details' },
    ] },
    { label: '个人作品', english: 'PERSONAL', link: '#personal-work', items: [
      { label: '动态设计', link: '#personal-video' }, { label: '赛车视觉设计', link: '#racing-visuals' }, { label: '《CONTROL》视觉设计', link: '#personal-image' },
    ] },
  ] },
  { label: '联系我', english: 'CONTACT', link: '#contact' },
];
