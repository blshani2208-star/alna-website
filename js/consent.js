/* Basic consent: no Google library before opt-in; revoke tears it down. */
const GA_MEASUREMENT_ID = 'G-66DT0H32RV';
const CONSENT_KEY = 'alna-analytics-consent';
const GA_DISABLE_KEY = 'ga-disable-' + GA_MEASUREMENT_ID;
const DENIED = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
let consentReturnFocus = null;
function readConsent(){try{return localStorage.getItem(CONSENT_KEY)}catch(_){return null}}
window[GA_DISABLE_KEY] = readConsent() !== 'granted';
function ensureGoogleQueue(){
  window.dataLayer=window.dataLayer||[];
  if(typeof window.gtag!=='function')window.gtag=function(){window.dataLayer.push(arguments)};
}
function loadGoogleAnalytics(){
  if(readConsent()!=='granted')return;
  window[GA_DISABLE_KEY]=false;
  if(window.__alnaGaLoaded){window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});return}
  ensureGoogleQueue();
  window.gtag('consent','default',DENIED);
  window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});
  window.gtag('js',new Date());
  window.gtag('config',GA_MEASUREMENT_ID,{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});
  window.__alnaGaLoaded=true;
  const script=document.createElement('script');script.async=true;script.id='alna-google-analytics';
  script.src='https://www.googletagmanager.com/gtag/js?id='+GA_MEASUREMENT_ID;
  document.head.appendChild(script);
}
function clearAnalyticsCookies(){
  const names=document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>/^_ga(?:_|$)/.test(n));
  const host=location.hostname,parts=host.split('.'),domains=[''];
  for(let i=0;i<parts.length-1;i++)domains.push(parts.slice(i).join('.'),'.'+parts.slice(i).join('.'));
  for(const name of names)for(const domain of domains)document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')+'; SameSite=Lax';
}
function showConsentBanner(invoker){
  const banner=document.getElementById('cookie-consent-banner');if(!banner)return;
  banner.style.display='flex';
  if(invoker){consentReturnFocus=invoker;document.getElementById('cookie-accept')?.focus()}
}
function hideConsentBanner(){
  const banner=document.getElementById('cookie-consent-banner');if(banner)banner.style.display='none';
  if(consentReturnFocus?.isConnected){consentReturnFocus.focus({preventScroll:true});consentReturnFocus=null}
}
function applyConsent(value){
  try{localStorage.setItem(CONSENT_KEY,value)}catch(_){value='denied'}
  if(value==='granted'){loadGoogleAnalytics();hideConsentBanner();return}
  // Disable immediately, including library callbacks already scheduled in this page.
  window[GA_DISABLE_KEY]=true;
  const loaded=window.__alnaGaLoaded===true;
  if(loaded&&typeof window.gtag==='function')window.gtag('consent','update',DENIED);
  clearAnalyticsCookies();hideConsentBanner();
  if(loaded){
    // A fresh document removes the loaded library and its automatic listeners.
    // Stored denied prevents it loading again; this is not an unloading shortcut.
    try{sessionStorage.setItem('alna-consent-return-focus','preferences')}catch(_){}
    window.location.reload();
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  const stored=readConsent();
  if(stored==='granted')loadGoogleAnalytics();else if(stored!=='denied')showConsentBanner();
  document.getElementById('cookie-accept')?.addEventListener('click',()=>applyConsent('granted'));
  document.getElementById('cookie-decline')?.addEventListener('click',()=>applyConsent('denied'));
  document.getElementById('cookie-prefs-link')?.addEventListener('click',e=>{e.preventDefault();showConsentBanner(e.currentTarget)});
  try{if(sessionStorage.getItem('alna-consent-return-focus')==='preferences'){sessionStorage.removeItem('alna-consent-return-focus');document.getElementById('cookie-prefs-link')?.focus({preventScroll:true})}}catch(_){}
});
window.addEventListener('storage',e=>{if(e.key===CONSENT_KEY&&e.newValue!=='granted')applyConsent('denied')});
