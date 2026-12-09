import { SmallBookshelf } from '../constants/smallBookshelf';
import { buildCase } from './bookcase';

export const createSmallBookshelf = () => {
  const group = buildCase(SmallBookshelf); // same wood, back and books as the big bookcases

  group.position.set(SmallBookshelf.position.x, SmallBookshelf.position.y, SmallBookshelf.position.z);

  return group;
};
