(function(){
  var $=function(id){return document.getElementById(id);};
  var mapa=$('mapa'),stage=$('stage'),painel=$('painel'),pagina=$('pagina-sobre'),filtro=$('filtro');
  if(!mapa||!stage||!painel||!pagina||!filtro){return;}
  var reduz=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var itens=[].slice.call(stage.querySelectorAll('.item'));
  var html=document.documentElement;
  html.classList.add('js');

  // Transição de pixels (suave): a tela escurece em quadradinhos, a troca acontece por baixo e eles se desfazem
  var cv=$('transicao');
  var ctx=cv&&cv.getContext?cv.getContext('2d'):null;
  var ocupado=false;
  var PAL_ESC=['#1b1b20','#16161b','#121212'];
  var PAL_FUN=['#36067c','#085187'];
  var PAL_ACE=['#c91090','#73deb8'];
  function sorteia(a){return a[Math.floor(Math.random()*a.length)];}
  function celulas(w,h,cel){
    var cols=Math.ceil(w/cel),rows=Math.ceil(h/cel),cs=[];
    for(var r=0;r<rows;r++){
      for(var c=0;c<cols;c++){
        var d=(c+r)/(cols+rows),x=Math.random(),cor,alfa=1;
        if(x<0.6){cor=sorteia(PAL_ESC);}
        else if(x<0.9){cor=sorteia(PAL_FUN);alfa=0.9;}
        else{cor=sorteia(PAL_ACE);alfa=0.85;}
        cs.push({x:c*cel,y:r*cel,cor:cor,a:alfa,t:0.6*d+0.4*Math.random()});
      }
    }
    return cs;
  }
  var suave=function(t){return t*t*(3-2*t);};

  // Pistas antes de clicar: pixels esmaecidos mexem embaixo na tela quando o mouse passa em Sobre ou Voltar
  var prev=null;
  function previa(ligar){
    if(reduz||!ctx||ocupado){return;}
    if(!ligar){if(prev){prev.alvo=0;}return;}
    if(prev){prev.alvo=1;return;}
    var w=cv.width=window.innerWidth,h=cv.height=window.innerHeight,cel=w<=720?44:64;
    var cols=Math.ceil(w/cel),rows=Math.ceil(h/cel),ini=Math.floor(rows*0.6),pts=[];
    for(var r=ini;r<rows;r++){
      for(var c=0;c<cols;c++){
        if(Math.random()<0.13){
          var x=Math.random();
          pts.push({c:c,r:r,cor:x<0.5?sorteia(PAL_FUN):(x<0.8?sorteia(PAL_ACE):'#2a2a33'),s:0.5+Math.random()*0.5});
        }
      }
    }
    var p={a:0,alvo:1,ult:0};
    prev=p;
    cv.style.display='block';cv.style.pointerEvents='none';
    function mexe(){
      pts.forEach(function(q){
        if(Math.random()<0.4){
          var d=Math.floor(Math.random()*4),nc=q.c+(d===0?1:(d===1?-1:0)),nr=q.r+(d===2?-1:(d===3?1:0));
          if(nc>=0&&nc<cols&&nr>=ini&&nr<rows){q.c=nc;q.r=nr;}
        }
        if(Math.random()<0.08){q.s=0.5+Math.random()*0.5;}
      });
    }
    (function laco(ts){
      if(prev!==p){return;}
      if(ts-p.ult>300){p.ult=ts;mexe();}
      p.a+=(p.alvo*0.4-p.a)*0.12;
      ctx.clearRect(0,0,cv.width,cv.height);
      if(p.a>0.004){
        for(var i=0;i<pts.length;i++){var q=pts[i];ctx.globalAlpha=p.a*q.s;ctx.fillStyle=q.cor;ctx.fillRect(q.c*cel,q.r*cel,cel+1,cel+1);}
        ctx.globalAlpha=1;
        requestAnimationFrame(laco);
      }else if(p.alvo===0){
        cv.style.display='none';prev=null;
      }else{requestAnimationFrame(laco);}
    })(0);
  }

  function pixel(meio){
    if(reduz||!ctx||ocupado){meio();return;}
    prev=null;
    ocupado=true;
    var w=cv.width=window.innerWidth,h=cv.height=window.innerHeight;
    var cel=w<=720?44:64,cels=celulas(w,h,cel);
    cv.style.display='block';cv.style.pointerEvents='auto';
    var DUR=720,fase=0,t0=null;
    function quadro(ts){
      if(t0===null){t0=ts;}
      var fim=(ts-t0)>=DUR,p=suave(Math.min(1,(ts-t0)/DUR));
      ctx.clearRect(0,0,w,h);
      for(var i=0;i<cels.length;i++){
        var q=cels[i];
        if(fase===0?p>=q.t:p<q.t){ctx.fillStyle=q.cor;ctx.fillRect(q.x,q.y,cel+1,cel+1);}
      }
      if(!fim){requestAnimationFrame(quadro);return;}
      if(fase===0){
        ctx.fillStyle='#121212';ctx.fillRect(0,0,w,h);   // cobertura total: nada do que está atrás aparece na troca
        fase=1;t0=null;try{meio();}catch(e){}requestAnimationFrame(quadro);
      }
      else{cv.style.display='none';ocupado=false;}
    }
    requestAnimationFrame(quadro);
  }

  // Abertura: frases no canto esquerdo, uma vez por sessão
  var abertura=$('abertura');
  function fimAbertura(){
    if(!html.classList.contains('intro-on')||ocupado){return;}
    try{sessionStorage.setItem('visto','1');}catch(e){}
    pixel(function(){html.classList.remove('intro-on');});
  }
  if(html.classList.contains('intro-on')){
    setTimeout(fimAbertura,4300);
    $('pular').addEventListener('click',fimAbertura);
    abertura.addEventListener('click',fimAbertura);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){fimAbertura();}});
  }

  // Um pixel a mais: na abertura, um quadradinho escondido faz a tela piscar em pixels e voltar
  var ovo=$('px-ovo');
  if(ovo){
    ovo.addEventListener('click',function(e){
      e.stopPropagation();
      if(!ocupado){pixel(function(){});}
    });
  }

  // Filtro: Destaques / Todos (os fora do destaque ficam apagados, sem mudar de lugar)
  var modo='destaques';
  filtro.innerHTML='<button type="button" data-m="destaques" aria-pressed="true">Destaques</button>'+
    '<button type="button" data-m="todos" aria-pressed="false">Todos</button>';
  function aplicar(){
    itens.forEach(function(li){
      var ativo=modo==='todos'||li.getAttribute('data-d')==='1';
      li.classList.toggle('fora',!ativo);
      li.querySelector('.tile').tabIndex=ativo?0:-1;
    });
    [].forEach.call(filtro.querySelectorAll('button'),function(b){
      b.setAttribute('aria-pressed',b.getAttribute('data-m')===modo?'true':'false');
    });
  }
  filtro.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){return;}
    modo=b.getAttribute('data-m');
    aplicar();
  });
  aplicar();

  // Computador: roda do mouse e arrastar movem o mapa na horizontal
  var desktop=function(){return window.innerWidth>720;};
  mapa.addEventListener('wheel',function(e){
    if(!desktop()){return;}
    if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){mapa.scrollLeft+=e.deltaY;e.preventDefault();}
  },{passive:false});
  var arr=null,moveu=false;
  mapa.addEventListener('pointerdown',function(e){
    if(e.pointerType!=='mouse'||e.button!==0||!desktop()){return;}
    arr={x:e.clientX,s:mapa.scrollLeft};moveu=false;
  });
  window.addEventListener('pointermove',function(e){
    if(!arr){return;}
    var dx=e.clientX-arr.x;
    if(Math.abs(dx)>5){moveu=true;mapa.classList.add('arrasta');}
    if(moveu){mapa.scrollLeft=arr.s-dx;}
  });
  window.addEventListener('pointerup',function(){
    if(arr){arr=null;setTimeout(function(){mapa.classList.remove('arrasta');},0);}
  });
  mapa.addEventListener('click',function(e){
    if(moveu){e.stopPropagation();e.preventDefault();moveu=false;}
  },true);

  // Pop-ups
  function mostrar(d){
    document.body.classList.add('modal');
    if(typeof d.showModal==='function'){d.showModal();}else{d.setAttribute('open','');}
  }
  [painel].forEach(function(d){
    d.addEventListener('click',function(e){if(e.target===d){d.close();}});
    d.addEventListener('close',function(){document.body.classList.remove('modal');});
    [].forEach.call(d.querySelectorAll('[data-fecha]'),function(b){b.addEventListener('click',function(){d.close();});});
  });
  var atual=null,ultimoFoco=null;
  function montaGaleria(li){
    var g=$('p-galeria');g.innerHTML='';g.hidden=true;painel.classList.add('sem-galeria');
    if(li.getAttribute('data-galeria')!=='primeiros-socorros'){return;}
    function desenha(){
      if(!window.__galeriaPS){return;}
      g.innerHTML=window.__galeriaPS.map(function(f,i){
        return '<figure><button type="button" data-gi="'+i+'" aria-label="Ver em tela cheia: '+f.cap+'"><img src="'+f.src+'" alt="'+f.alt+'" width="960" height="540" loading="lazy" decoding="async"></button><figcaption>'+f.cap+'</figcaption></figure>';
      }).join('');
      g.hidden=false;painel.classList.remove('sem-galeria');
    }
    if(window.__galeriaPS){desenha();}
    else{var s=document.createElement('script');s.src='galeria-primeiros-socorros.js';s.onload=desenha;document.head.appendChild(s);}
  }
  function abreProjeto(li,empurrar){
    atual=li;
    $('p-meta').textContent=li.getAttribute('data-per');
    $('p-titulo').textContent=li.getAttribute('data-t');
    $('p-corpo').innerHTML=li.querySelector('.det').innerHTML;
    $('p-sol').hidden=!li.hasAttribute('data-lock');
    montaGaleria(li);
    var i=itens.indexOf(li);
    $('p-ant').textContent='\u2190 '+itens[(i-1+itens.length)%itens.length].querySelector('.t').textContent;
    $('p-prox').textContent=itens[(i+1)%itens.length].querySelector('.t').textContent+' \u2192';
    if(empurrar!==false){try{history.pushState({p:li.getAttribute('data-slug')},'','?p='+li.getAttribute('data-slug'));}catch(e){}}
    if(!painel.open){mostrar(painel);}
    painel.querySelector('.painel-in').scrollTop=0;
  }
  stage.addEventListener('click',function(e){
    var b=e.target.closest('.tile');
    if(!b){return;}
    ultimoFoco=b;
    abreProjeto(b.closest('.item'));
  });
  $('p-ant').addEventListener('click',function(){var i=itens.indexOf(atual);abreProjeto(itens[(i-1+itens.length)%itens.length]);});
  $('p-prox').addEventListener('click',function(){var i=itens.indexOf(atual);abreProjeto(itens[(i+1)%itens.length]);});
  painel.addEventListener('close',function(){
    if(new URLSearchParams(location.search).get('p')){try{history.pushState(null,'',location.pathname);}catch(e){}}
    if(ultimoFoco){ultimoFoco.focus();}
  });
  $('p-galeria').addEventListener('click',function(e){
    var b=e.target.closest('[data-gi]');if(!b||!window.__galeriaPS){return;}
    grupo=window.__galeriaPS.map(function(f){return{getAttribute:function(k){return k==='data-g'?f.src:f.cap;},querySelector:function(){return{alt:f.alt};}};});
    mostraFoto(+b.getAttribute('data-gi'));
    mostrar(lb);lb.querySelector('[data-fecha]').focus();
  });
  var slugInicial=new URLSearchParams(location.search).get('p');
  if(slugInicial){
    var alvo=itens.filter(function(li){return li.getAttribute('data-slug')===slugInicial;})[0];
    if(alvo){abreProjeto(alvo,false);}
  }


  // Menu do nome
  var nome=$('nome'),menu=$('menu');
  function menuAberto(a){menu.hidden=!a;nome.setAttribute('aria-expanded',a?'true':'false');}
  nome.addEventListener('click',function(e){e.stopPropagation();menuAberto(menu.hidden);});
  document.addEventListener('click',function(e){if(!menu.hidden&&!menu.contains(e.target)){menuAberto(false);}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){menuAberto(false);nome.focus();}});
  $('abre-sobre').addEventListener('click',function(){menuAberto(false);irSobre();});

  // Sobre: lado profissional / pessoal
  var abas=$('abas');
  abas.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){return;}
    var lado=b.getAttribute('data-lado');
    [].forEach.call(abas.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    $('s-pro').hidden=lado!=='pro';
    $('s-pes').hidden=lado!=='pes';
  });

  // Sobre: uma página inteira, como se fosse outro lugar (com endereço #sobre e botão Voltar)
  var fundo=[mapa,document.querySelector('.topo'),document.querySelector('.base')];
  function inertar(v){fundo.forEach(function(el){if(el){el.inert=v;}});}
  function abrirSobre(){
    pagina.hidden=false;
    inertar(true);
    $('volta').focus();
  }
  function fecharSobre(){
    pagina.hidden=true;
    inertar(false);
    nome.focus();
  }
  function irSobre(){
    if(!pagina.hidden||ocupado){return;}
    try{history.pushState({sobre:1},'','#sobre');}catch(e){}
    pixel(abrirSobre);
  }
  function sairSobre(){
    if(pagina.hidden||ocupado){return;}
    if(history.state&&history.state.sobre){history.back();}
    else{try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}pixel(fecharSobre);}
  }
  $('volta').addEventListener('click',sairSobre);
  window.addEventListener('popstate',function(){
    if(location.hash==='#sobre'){if(pagina.hidden){pixel(abrirSobre);}}
    else if(!pagina.hidden){pixel(fecharSobre);}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pagina.hidden&&!document.querySelector('dialog[open]')){sairSobre();}});
  if(location.hash==='#sobre'){abrirSobre();}

  // Pistas ao passar o mouse (ou focar) em Sobre e Voltar
  ['abre-sobre','volta'].forEach(function(id){
    var el=$(id);
    el.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){previa(true);}});
    el.addEventListener('pointerleave',function(){previa(false);});
    el.addEventListener('focus',function(){previa(true);});
    el.addEventListener('blur',function(){previa(false);});
  });

  // Fotos ampliadas no lado pessoal, com navegação dentro do bloco
  var lb=$('lightbox');
  var grupo=[],gi=0;
  function mostraFoto(i){
    gi=(i+grupo.length)%grupo.length;
    var f=grupo[gi];
    $('lb-img').src=f.getAttribute('data-g');
    $('lb-img').alt=f.querySelector('img.g').alt;
    $('lb-cap').textContent=f.getAttribute('data-cap')||'';
    var so=grupo.length<2;
    lb.querySelector('.lb-ant').hidden=so;
    lb.querySelector('.lb-prox').hidden=so;
  }
  if(lb){
    pagina.addEventListener('click',function(e){
      var f=e.target.closest('.foto');
      if(!f){return;}
      var caixa=f.closest('.fotos');
      grupo=caixa?[].slice.call(caixa.querySelectorAll('.foto')):[f];
      mostraFoto(grupo.indexOf(f));
      mostrar(lb);
      lb.querySelector('[data-fecha]').focus();
    });
    lb.querySelector('.lb-ant').addEventListener('click',function(){mostraFoto(gi-1);});
    lb.querySelector('.lb-prox').addEventListener('click',function(){mostraFoto(gi+1);});
    lb.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){mostraFoto(gi-1);}
      if(e.key==='ArrowRight'){mostraFoto(gi+1);}
    });
    lb.addEventListener('click',function(e){if(e.target===lb){lb.close();}});
    lb.addEventListener('close',function(){document.body.classList.remove('modal');$('lb-img').removeAttribute('src');});
    [].forEach.call(lb.querySelectorAll('[data-fecha]'),function(b){b.addEventListener('click',function(){lb.close();});});
  }

  // Retrato: inclina de leve seguindo o mouse
  var ret=document.querySelector('.retrato');
  if(ret&&!reduz){
    var rin=ret.querySelector('.r-in');
    ret.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse'){return;}
      var b=ret.getBoundingClientRect();
      var x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;
      rin.style.setProperty('--ry',(x*7).toFixed(1)+'deg');
      rin.style.setProperty('--rx',(-y*7).toFixed(1)+'deg');
    });
    ret.addEventListener('pointerleave',function(){
      rin.style.setProperty('--rx','0deg');rin.style.setProperty('--ry','0deg');
    });
  }

  // Fotos: chegam em pixels e ficam nítidas, aos poucos, quando entram na tela
  var fotos=[].slice.call(document.querySelectorAll('.foto:not(.larga)'));
  function nitido(f){
    var im=f.querySelector('img.g');
    function ir(){f.style.setProperty('--atraso',(Math.random()*0.45).toFixed(2)+'s');f.classList.add('nitido');}
    if(im.complete){ir();}else{im.addEventListener('load',ir,{once:true});}
  }
  if(reduz||!('IntersectionObserver' in window)){
    fotos.forEach(function(f){f.classList.add('nitido');});
  }else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){if(en.isIntersecting){io.unobserve(en.target);nitido(en.target);}});
    },{threshold:0.25});
    fotos.forEach(function(f){io.observe(f);});
  }

  // Mapa: a borda da tela sempre corta um item ao meio, indicando que há mais para o lado (ou para baixo)
  var rq=null;
  window.addEventListener('resize',function(){
    if(rq){return;}
    rq=requestAnimationFrame(function(){rq=null;if(window.__ajusta){window.__ajusta();}});
  });
})();
