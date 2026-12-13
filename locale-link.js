const languageLink=document.querySelector('.locale');
function updateLanguageLink(){
 languageLink.href=languageLink.getAttribute('href').split('#')[0]+location.hash;
}
updateLanguageLink();
window.addEventListener('hashchange',updateLanguageLink);
