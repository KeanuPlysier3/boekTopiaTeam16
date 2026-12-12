// Copies the book info from the game's riddles into the website's own data file.
// The website is hosted on its own later, without the rest of the repo, so it can't read shared/.
// Only what the website shows is copied. The wrong answer options are left out.
// The clues and the correct answer ARE copied, because the detail page shows them after the game.
// Run after changing shared/riddles.json:  npm run books
import fs from 'fs';

const riddles = JSON.parse(fs.readFileSync('../shared/riddles.json', 'utf8'));

const books = Object.values(riddles) // the age groups
  .flat()                             // one list of all riddles
  .map(({ id, label, question, character, book, author, publisher, isbn, location, price, characterImage, image, clues, correct }) => ({
    id,
    label,
    question,
    character,
    book,
    author,
    publisher: publisher ?? null,
    isbn,
    location: location ?? [], // every place at the fair where the book lies
    price: price ?? null, // in euros
    characterImage,
    image, // the book cover
    clues,
    answer: correct,
  }));

fs.writeFileSync('src/data/books.json', JSON.stringify(books, null, 2));
console.log(`${books.length} books written to src/data/books.json`);
