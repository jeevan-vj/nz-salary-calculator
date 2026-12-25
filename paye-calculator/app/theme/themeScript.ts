/** Runs before first paint so the saved theme never flashes. */
export const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;
