// Copies the book info from the game's riddles into the website's own data file.
// The website is hosted on its own later, without the rest of the repo, so it can't read shared/.
// Only what the website shows is copied: no clues or answer options, so nobody can find the answers here.
// Run after changing shared/riddles.json:  npm run books
import fs from 'fs';

const riddles = JSON.parse(fs.readFileSync('../shared/riddles.json', 'utf8'));

const books = Object.values(riddles) // the age groups
  .flat()                             // one list of all riddles
  .map(({ id, character, book, author, isbn, silhouette }) => ({ id, character, book, author, isbn, silhouette }));

fs.writeFileSync('src/data/books.json', JSON.stringify(books, null, 2));
console.log(`${books.length} books written to src/data/books.json`);
