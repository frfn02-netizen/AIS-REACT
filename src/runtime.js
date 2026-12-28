/* Things the React components and the animation modules share at run time.
   Filled in once the page has mounted (see App.jsx). */
export const runtime = {
  lenis: null, // smooth-scroll instance (or the mobile shim)
  openLightbox: () => {}, // set by <Lightbox>
};
