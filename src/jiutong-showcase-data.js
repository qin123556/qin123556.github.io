import { jiutongDetails } from './jiutong-details-data.js';

const sets = [
  ['宽肩衣架', ['board-13-image-12', 'board-13-image-08', 'board-13-image-10', 'detail-01-scene-01']],
  ['镂空收纳篮', ['board-14-image-12', 'board-14-image-10', 'board-14-image-08', 'board-16-image-18']],
  ['抽屉收纳盒', ['board-15-image-12', 'board-15-image-08', 'board-15-image-10', 'board-16-image-20']],
  ['透明保鲜盒', ['board-16-image-12', 'board-16-image-22', 'detail-04-scene-01', 'detail-04-scene-02']],
  ['密封保鲜盒', ['board-16-image-22', 'board-16-image-12', 'detail-05-scene-01', 'detail-05-scene-02']],
  ['多彩收纳箱', ['board-16-image-02', 'board-16-image-04', 'board-16-image-14', 'board-16-image-16']],
  ['叠加收纳鞋盒', ['detail-07-scene-01', 'detail-07-scene-02', 'detail-07-scene-03', 'detail-07-scene-04']],
];

export const jiutongShowcases = jiutongDetails.map((detail, index) => ({
  ...detail,
  name: sets[index][0],
  photos: sets[index][1].map((name, photo) => ({
    id: `${detail.id}-photo-${photo + 1}`,
    img: `/images/jiutong-showcase/${name}.webp`,
    alt: `${sets[index][0]}产品场景${photo + 1}`,
    position: '50% 55%',
  })),
}));
