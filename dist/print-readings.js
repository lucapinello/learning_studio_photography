// The focused handout follows the same edition and page labels as the Reading room.
import {studioBooks} from './studio-book-map.js?v=0.9.2';
import {bookStudies, bookCoverage} from './book-reading.js?v=0.9.1';

export function handoutReferences(lesson) {
  const links = new Map((lesson.references || []).map(ref => [ref.url, {...ref, pages:[]}]));
  function add(url, label, pages) {
    if (!links.has(url)) links.set(url, {url, label, pages:[]});
    const ref = links.get(url);
    if (!ref.pages.includes(pages) && !ref.label.toLowerCase().includes(pages.toLowerCase())) ref.pages.push(pages);
  }
  for (const book of studioBooks) {
    for (const reading of book.readings) {
      if ((reading.lessonIds || [reading.lessonId]).includes(lesson.id)) {
        add(book.url, `${book.author} · ${book.title} · ${book.imprint}`, reading.pages);
      }
    }
  }
  for (const reading of bookStudies) {
    if ((reading.lessonIds || [reading.lessonId]).includes(lesson.id)) {
      add(bookCoverage.url, `${bookCoverage.title} · ${bookCoverage.imprint}`, `Printed pp. ${reading.pageRange}`);
    }
  }
  return [...links.values()];
}
