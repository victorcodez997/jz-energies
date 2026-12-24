const one = (selector, node=document) => node.querySelector(selector)
const all = (selector, node=document) => Array.from(node.querySelectorAll(selector))

const toggle = one('#toggle')
function menu(open) {
  document.body.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Close menu':'Open menu')
  one('main').inert=one('footer').inert=open
  if(open) one('header nav a').focus()
}
toggle.onclick=()=>menu(!document.body.classList.contains('open'))
one('header nav').onclick=()=>menu(false)
one('header .social-links').onclick=()=>menu(false)
matchMedia('(max-width:920px)').onchange=()=>menu(false)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.body.classList.contains('open')){
    menu(false)
    toggle.focus()
  }
})

const motion=matchMedia('(prefers-reduced-motion:reduce)')
const hero=one('.hero')
if(hero){
  const slides=all('.slide',hero)
  let current=0
  let timer
  function schedule(){
    clearTimeout(timer)
    if(motion.matches || document.hidden || hero.contains(document.activeElement)) return
    timer=setTimeout(()=>{
      current=(current+1)%slides.length
      slides.forEach((slide,index)=>{
        slide.inert=index!==current
        slide.classList.toggle('active',index===current)
      })
      schedule()
    },6500)
  }
  hero.addEventListener('focusin',schedule)
  hero.addEventListener('focusout',()=>requestAnimationFrame(schedule))
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',schedule)
  schedule()
}

const reels=all('[data-reel]')
const reelState=new Map()
const reelObserver=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    const state=reelState.get(target)
    state.visible=isIntersecting
  })
},{threshold:.15})
reels.forEach((reel,index)=>{
  const strip=one('.photo-strip',reel)
  const photos=all('img',strip)
  const state={visible:false,index:0,direction:1}
  reelState.set(reel,state)
  reelObserver.observe(reel)
  setInterval(()=>{
    if(!state.visible || document.hidden || motion.matches) return
    if(state.index===photos.length-1) state.direction=-1
    if(state.index===0) state.direction=1
    state.index+=state.direction
    strip.style.transform='translateX('+(-100*state.index)+'%)'
    photos.forEach((photo,i)=>photo.setAttribute('aria-hidden',String(i!==state.index)))
  },4800+(index%4)*650)
})

const film=one('.training-film video')
if(film){
  const play=one('.play-film')
  film.controls=false
  play.hidden=false
  play.onclick=()=>{
    play.hidden=true
    film.controls=true
    film.focus()
    film.play().catch(()=>{play.hidden=false})
  }
  film.addEventListener('playing',()=>{play.hidden=true})
}

const hours=one('#hours')
if(hours) hours.oninput=()=>{
  const duration=hours.value+(hours.value==='1'?' hour':' hours')
  hours.setAttribute('aria-valuetext',duration+' per day')
  one('#energy').value=duration+' × 60 W = '+(hours.valueAsNumber*60)+' Wh per day'
}

const filters=all('[data-filter]')
filters.forEach(btn=>btn.onclick=()=>{
  filters.forEach(f=>f.setAttribute('aria-pressed',String(f===btn)))
  all('.card').forEach(card=>card.hidden=btn.dataset.filter!=='All' && btn.dataset.filter!==card.dataset.type)
})
