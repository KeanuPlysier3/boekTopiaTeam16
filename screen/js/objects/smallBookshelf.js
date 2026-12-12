//IMPORTS
import { SMALL_BOOKSHELF } from '../constants/smallBookshelf';
import { buildCase } from './bookcase';

//GROUP: BOOKSHELF

//CREATE
export const createSmallBookshelf = () => {
  const group = buildCase(SMALL_BOOKSHELF);

  group.position.set(SMALL_BOOKSHELF.position.x, SMALL_BOOKSHELF.position.y, SMALL_BOOKSHELF.position.z);

  return group;
};
