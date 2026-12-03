import allRiddles from "../src/data/books.json";

//FIND BOOKS
// riddle ids from the link -> the full books, unknown ids are skipped
export const findBooks = (ids) =>
  ids.map((id) => allRiddles.find((riddle) => riddle.id === id)).filter(Boolean);
