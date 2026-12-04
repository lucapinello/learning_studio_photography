// The fallback stays available even if the module graph fails to load.
const retryStart=document.getElementById('retry-start');
retryStart.addEventListener('click',()=>location.reload());
function showStartupError(){
  if(retryStart.isConnected){
    retryStart.closest('section').querySelector('h1').textContent='The workshop could not start';
  }
}
window.addEventListener('error',event=>{
  if(event.target?.type==='module'||event.error)showStartupError();
},true);
setTimeout(showStartupError,15000);
