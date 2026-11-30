// The focused handout follows the same edition and page labels as the Reading room.
import {studioBooks} from './studio-book-map.js?v=0.7.27';
import {bookStudies, bookCoverage} from './book-reading.js';

export function handoutReferences(lesson) {
  const links = new Map((lesson.references || []).map(ref => [ref.url, {...ref, pages:[]}]));
  function add(url, label, pages) {
    if (!links.has(url)) links.set(url, {url, label, pages:[]});
    const ref = links.get(url);
    if (!ref.pages.includes(pages) && !(ref.label || '').includes(pages)) ref.pages.push(pages);
  }
  for (const book of studioBooks) {
    for (const reading of book.readings) {
      if ((reading.lessonIds || [reading.lessonId]).includes(lesson.id)) {
        add(book.url, `${book.author} · ${book.title}`, reading.pages);
      }
    }
  }
  for (const reading of bookStudies) {
    if (reading.lessonId === lesson.id) {
      const pdfPage = reading.pageStart + 2;
      add(`${bookCoverage.sourceUrl}#page=${pdfPage}`, bookCoverage.title,
        `Printed pp. ${reading.pageRange} · PDF pages ${pdfPage}–${reading.pageEnd + 2}`);
    }
  }
  return [...links.values()];
}
