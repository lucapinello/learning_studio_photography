// Keep bibliographic links independent of page numbers and the optional reading maps.
export const editions = {
  grey: {
    id: 'grey-studio', author: 'Christopher Grey',
    title: "Christopher Grey's Studio Lighting Techniques for Photography",
    imprint: 'Amherst Media, 2010',
    url: 'https://seattle.bibliocommons.com/v2/record/S246C455640'
  },
  hough: {
    id: 'hough-studio-art', author: 'Christian Hough',
    title: 'Studio Photography and Lighting: Art and Techniques',
    imprint: 'The Crowood Press, 2013',
    url: 'https://www.crowood.com/book/studio-photography-and-lighting/'
  },
  tuck: {
    id: 'tuck-studio', author: 'Kirk Tuck',
    title: 'Minimalist Lighting: Professional Techniques for Studio Photography',
    imprint: 'Amherst Media, 2009',
    url: 'https://play.google.com/store/books/details/Kirk_Tuck_Minimalist_Lighting?id=cbG9BQAAQBAJ'
  },
  jade: {
    id: 'jade-light-guide', author: 'Lara Jade', title: 'The Light Guide',
    imprint: 'Lara Jade Education',
    url: 'https://www.larajadeeducation.com/pdf-guides/light-guide'
  },
  fick: {
    id: 'fick-decoded', author: 'John Fick',
    title: 'Lighting for Studio Photography DECODED', imprint: 'Juicekitchen, 2012',
    url: 'https://www.johnfickphotography.com/studio-lighting-decoded'
  }
};

export function citeBook(key, locator) {
  const {author, title, imprint, url} = editions[key];
  const name = title.startsWith(author) ? title : author + ' · ' + title;
  return {label: [name, imprint, locator].filter(Boolean).join(' · '), url};
}
