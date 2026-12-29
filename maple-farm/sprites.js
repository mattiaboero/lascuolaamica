/* Maple Farm · hand-drawn pixel sprites
   World origin of a sprite is midway between its feet. Times are in seconds. */
(() => {
  'use strict';
  const swatch = {
    k:'#392234', h:'#603141', r:'#8d4035', j:'#bd633c', l:'#ed9953',
    s:'#c7563c', m:'#ef9059', f:'#ffc087', v:'#ffda9d', q:'#ef6c59', p:'#ff957c',
    E:'#291c34', w:'#fffdf2', W:'#fff2d3', c:'#ecc595', C:'#be876c',
    B:'#343978', b:'#2c64a5', z:'#4198ce', Z:'#81d5ef',
    R:'#a02c3e', U:'#e74d38', u:'#ff8360',
    y:'#b46631', a:'#e38a2c', o:'#ffbd42', g:'#ffdc63', G:'#fff499',
    V:'#44612d', L:'#72a641', n:'#c9df57',
    A:'#c5aeb0', d:'#e6d9cd', D:'#f9f0e2', X:'#544757', M:'#766273',
    P:'#ed828c', F:'#ffa5a1', H:'#ffcbc1',
    T:'#eb7730', t:'#ff9934', i:'#ffc16b', I:'#ffe5ac'
  };

  // Each letter is one pixel. Layers can move independently during a step.
  function painter(ctx) {
    return function stamp(x,y,rows,flip=false) {
      rows.forEach((row,dy) => {
        for(let l=0,r; l<row.length; l=r) {
          const key=row[l];
          r=l+1;
          while(row[r]===key) ++r;
          if(key==='.') continue;
          ctx.fillStyle=swatch[key];
          ctx.fillRect(x+(flip?row.length-r:l),y+dy,r-l,1);
        }
      });
    };
  }
  const cap=[
    '.............kkkkkkkkkk.............',
    '..........kkkGGGgggggookkk..........',
    '.........kGGgggggggoggggaak.........',
    '........kGggGggogggggoggoaak........',
    '........kggggggggoggggggoaak........',
    '.......kGggogggggggggogoooaak.......',
    '.......kRgggggogggoggggoooaRk.......',
    '......kkURRooooooooooooaRRRUkk......',
    '....kkgkUuuRRRRRRRRRRRRRUURRkgkk....',
    '..kkGgggkUUUUUUUUUUUUUUURRRkoooakk..',
    '.kGggggogkkRRUUUUUUUUURRRkkoogooaak.',
    'kGggGggggookkkkkkkkkkkkkkoooooogoook',
    'koggogggggggooogggooogggoogoogoaooak',
    '.kyaooggogggggggoggggogggggooooaayk.',
    '..kkyaaaoooooooooooooooooooaaaaykk..',
    '....kkkkyyyyyyyyyyyyyyyyyyyykkkk....',
    '........kkkkkkkkkkkkkkkkkkkk........'
  ];
  const flower=[
    '...kk..kk',
    '..kWWkknk',
    '.kkwwknLk',
    'kWwoowVk.',
    'kwwoowWk.',
    '.kkwwkk..',
    '.LkWWk...',
    '.V.kk....'
  ];
  const front=[
    '...kkkkkkkkkkkkkkkkkk...',
    '..khrrrrrrrrrrrrrrrrhk..',
    '.khrjjrrrrjjjjrrrrrrrhk.',
    '.krjjrhhrrjjrrrrhhrrrhk.',
    '.krjrhhrhrrrhhmmmhrrrhk.',
    '.khrrhmmmmhhmmmmmmhrrhk.',
    '.kkhhmvvvffffffffffmhhk.',
    'kmmhfffEEffffffEEfffhmmk',
    'kfmhfffwEffffffwEffmhfsk',
    '.ksmfffEEffffffEEffmmsk.',
    'kkhmpqqpfsffffsfpqqpmhkk',
    '.krhmfffffssssfffffmhrk.',
    '.khhhmmffffffffffmmhhhk.',
    '..kkhkkmmmmmmmmmmkkhhk..',
    '....k..kkkkkkkkkk..kk...'
  ];
  const profile=[
    '....kkkkkkkkkkkkkkkk....',
    '...khrrrjjrrrrrrrrrhk...',
    '..khrrjjjrrrrrjjjrrrhk..',
    '.khrrjjrrhrrrjjrrrrrhk..',
    '.khrrrrrhhrjrrrrhhrrhk..',
    '..khrrhhhrhrrhhmfmhhk...',
    '..khhrhhhhhrrhmfffffk...',
    '.khrhhmfmhhrhmfffEEfk...',
    '.khrrhffmhhhfffffwEfmkk.',
    '..khhhmmsmhffffffEEfffk.',
    '.krrhhhmmffffpqqpfsmfk..',
    'khrhhhhhmmffffffffffmk..',
    '.kkhhrhhhmffffffffmmk...',
    '...kkhhkkmmmmmmmmmkk....',
    '.....kk..kkkkkkkkk......'
  ];
  const rear=[
    '...kkkkkkkkkkkkkkkkkk...',
    '..khrjrrrrrjjrrrrrrrhk..',
    '.khrjjrrrrjjjrrrrrrrrhk.',
    '.krjjrrrrrjjrrrrrjjrrhk.',
    '.khrrrrjrrrrrrjjrrrrrhk.',
    '..khrrjjrrhrrrjrrrhrrk..',
    '..khrjjrrrhrjjrrrrhrrk..',
    '.kmhrrrhrhrrjrrrhhrrhmk.',
    '.kmhrrhhrrhrrrrhhrrrhmk.',
    '..khrrhhrhrrrhhrrrrhhk..',
    '.khrrhhrhrrrhhrrrrhhhk..',
    'khrhhhhhhrrrhhrrrhhhhrk.',
    '.kkhhrhhrrrhhhrhhhhhhk..',
    '...kkhhhhhkhhhhhhkkhk...',
    '.....kkkkk.kkkkkk..k....'
  ];
  function head(draw,dir,dy,blink){
    const side=dir==='right';
    draw(6,13+dy,side?profile:dir==='up'?rear:front);
    if(blink){
      if(dir==='down'){
        for(const x of [13,21])draw(x,20+dy,['fff','fff','hkh']);
      }else if(side)draw(23,20+dy,['fff','fff','hkh']);
    }
    draw(0,dy,cap);
    if(dir==='down'){
      draw(8,17+dy,['rrrhhrrrhhrrrhrrrrrh','rrh.hmrrhhmmh...mhrh','rh....hrrh.......mhr','h......hh..........h']);
    }
    if(dir!=='up')draw(side?6:23,4+dy,flower,side);
  }
  const bib=[
    '...kkkkkkkkkk...',
    '..kzbWWWWWWbzk..',
    '.kWzbRUUURRbzWk.',
    'kwWzbcRRRRcbzcCk',
    'kwWzozzzzzzozcCk',
    '.kWbzzZZZZzzbck.',
    '..kbzbzzzzbzbk..',
    '..kzzbbbbbbzbk..',
    '..kzbbbbbbbbBk..',
    '..kbbbbBBbbbBk..',
    '...kkkk..kkkk...'
  ];
  const straps=[
    '...kkkkkkkkkk...',
    '..kzbWWWWWWbzk..',
    '.kWbzbcRRRbzbck.',
    'kwWWbzbRRbzbccCk',
    'kwWWcbzbbzbcccCk',
    '.kWWccbzbbcccCk.',
    '..kzZZzzzzzzbk..',
    '..kzbzzzzzzzbk..',
    '..kzbbbbbbbbBk..',
    '..kbbbbBBbbbBk..',
    '...kkkk..kkkk...'
  ];
  const sideBib=[
    '...kkkkkkkkkk...',
    '..kwWWWWWWRRk...',
    '..kWWWWWWbURRk..',
    '..kWWWWWWbzcRk..',
    '..kcWWWccbzozk..',
    '..kccccccbzzbk..',
    '..kzzzzzbzzzbk..',
    '..kbzzzzbbbbBk..',
    '..kbbbbbbbbbBk..',
    '...kbbbBBbbbBk..',
    '....kkk..kkkk...'
  ];
  const sleeve=[
    '..kkk.', '.kWWwk','kWwwWk','kWwwck','kWccCk','kcccCk','.kmmmk','kfvffk','kffmmk','.kkkk.'
  ];
  const shoe=[
    '.kkkkk.', '.kzbBk.', '.kbbBk.', '.krrhk.', 'kljrrk.', 'kjrrrhk', 'kkkkkkk'
  ];
  function farmer(draw,dir,frame,moving,blink){
    const left=moving&&frame===1, right=moving&&frame===3;
    const dy=(moving?(left||right):frame===2)?1:0;
    const side=dir==='right';
    if(side){
      const step=left?3:right?-3:1;
      draw(15+step,33-(left?1:0),shoe,true);
      draw(14-step,33-(right?1:0),shoe,true);
      draw(16-step,24+dy,sleeve);
      draw(10,23+dy,sideBib);
      draw(15+step,24+dy-(left||right?1:0),sleeve,true);
    }else{
      draw(12,33-(left?2:0),shoe);
      draw(18,33-(right?2:0),shoe,true);
      draw(10,23+dy,dir==='up'?straps:bib);
      draw(7-(right?1:0),24+dy-(right?2:0),sleeve);
      draw(23+(left?1:0),24+dy-(left?2:0),sleeve,true);
    }
    head(draw,dir,dy,blink);
  }
  const tuft=[
    '....kk.........',
    '...kuuUkk......',
    '.kkkUUUUk......',
    'kuUkUUUUk......',
    'kUUURRURRkk....',
    '.kRRRRRRRUk....',
    '..kkkkkkkk.....'
  ];
  const henFace=[
    '....kkkkkkk....',
    '..kkwwwwwwwkk..',
    '.kwwwwwwwwwwdk.',
    '.kwwwwwwwwwwdk.',
    'kwwEEwwwwwEEwdk',
    'kwDwEwkkkwEwDdk',
    'kwDddkoookddDdk',
    'kwwDdaaoadDDddk',
    '.kwwwwkayDDddk.',
    '..kwwkUUUkddk..',
    '..kwDkUURkddk..',
    '.kwdddkRRkdddk.',
    '..k..d.kk..dk..'
  ];
  const beak=[
    '....kkkkkkk....',
    '..kkwwwwwwwk...',
    '.kwwwwwwwwwdk..',
    'kwwwwwwwwwwdk..',
    'kwwwwwwwEEwwk..',
    'kwwwwwwwEwkkk..',
    'kwwwwDdddkoookk',
    'kDwwwDDddkaayk.',
    'kdDwwwDdkUkkk..',
    '.kdDwwDdkuUk...',
    '.kdDDDDdkURk...',
    'kDDddddddkk....'
  ];
  const henBack=[
    '....kkkkkkk....',
    '..kkwwwwwwwkk..',
    '.kwwwwwwwwwwdk.',
    '.kwwwwwwwwwwdk.',
    'kwwwwwwwwwwwDdk',
    'kwwwwwwwwwwwDdk',
    'kwwwwwwDwwwwDdk',
    'kDwwwwddDwwDddk',
    '.kDwwDdddwDddk.',
    '..kDdddDddddk..',
    '..kdDDdDDdDdk..'
  ];
  const henBody=[
    '.......kkkkkkk.......',
    '....kkkwwwwwwwkkk....',
    '...kwwwwwwwwwwwwwk...',
    '..kwwwwwwwwwwwwwwdk..',
    '.kwwwwwwwwwwwwwwDDdk.',
    '.kwwwwwwwwwwwwwDDDdk.',
    'kwwwwwwwwwwwwwDDDDddk',
    'kwwwDwwwwwwwDDDDDDddk',
    'kwwDdwDwwDwwDDDDDDddk',
    '.kDDddDddDddDDDDdddk.',
    '..kddDDDDDDDDDddddk..',
    '...kddddddddddddAk...',
    '....kkAAAAAAAAAkk....',
    '......kkkkkkkkk......'
  ];
  const henTail=[
    '.kk..kk..', 'kwwkkwwk.', 'kwwDwDDdk', 'kwwDdDDdk', 'kDwwDdddk', '.kdDwwDdk', '..kdddAk.', '...kkkk..'
  ];
  function hen(draw,dir,frame,moving,blink){
    const side=dir==='right';
    const dip=frame===2&&!moving;
    const dy=(moving&&frame%2===1)?-1:0;
    for(const i of [0,1]){
      const x=8+i*7;
      draw(x,21-Number(moving&&frame===1+2*i),['.kyk.','.kok.','.kok.',side?'.kook':'kooik',side?'.kkkk':'kkkkk']);
    }
    if(side)draw(1,7+dy-(frame===1?1:0),henTail);
    draw(4,9+dy,henBody);
    if(side)draw(5,12+dy,[
      '.....kkkk...', '...kkwwwDk..', '.kkwwwwwwdk.', 'kwwDwDwwwDdk',
      '.kDddDwwDddk', '..kkDDddAAk.', '....kkkkkk..'
    ]);
    const x=side?13:7, y=dy+Number(dip)*(side?6:3);
    draw(x+(side?1:0),y,tuft);
    draw(x,5+y,side?beak:dir==='up'?henBack:henFace);
    if(blink){
      if(side)draw(x+7,9+y,['www','kEk']);
      if(dir==='down'){
        draw(x+3,9+y,['www','kEk']);
        draw(x+10,9+y,['www','kEk']);
      }
    }
    if(dir==='up')draw(10,14+dy,henTail);
  }

  // Three-quarter view. Keep the muzzle and ears on the head as it nods.
  const cowHead=[
    '.........kk...........kk.........',
    '.........kWk.........kWk.........',
    '.........kwWk.kkkkkk.kWk.........',
    '.........kWckkwwwwwwkWck.........',
    '..........kkXXwwwwwwwkkk.........',
    '...kkkkkkkXXMMXwwwwwwwwkkkkkkkk..',
    '.kkMMMMXkXXXXXXXwwwwwwwwkkXMMMMk.',
    'kXXXhhhXkXXXXXXXwwwwwwwwwkXXhhhXk',
    'kXHHFFPXkXXXXXXwwwwwwwwwwkPFFHHXk',
    '.kXFFPXkXXXXXXwwwwwwwwwwwDkPFFXk.',
    '..kkXXkkXXXXXwwEEwwwwwwEEWkXXkk..',
    '....kkkkXXXXwwwEEwwwwwwEEDkkk....',
    '.......kXXXwwwwEEwwwwwwEEDk......',
    '.......kXXwwwwwwwwwwwwwwwDk......',
    '.......kXDwFFHwwwHHHHHHHwPk......',
    '........kDwwwwHHHHFFFFFFHHkk.....',
    '........kDDwwHFFFFFFFFFFFFPk.....',
    '.........kDDHFFhFFFFFFFFhFPk.....',
    '..........kkPFFhhFFFFFFhhFPk.....',
    '............kPFFFFFFFFFFPPk......',
    '.............kkPPPPPPPPPkk.......',
    '...............kkkkkkkkk.........'
  ];
  const cowRear=[
    ...cowHead.slice(0,5),
    '...kkkkkkkXXMMXwwwwwwwwkkkkkkkk..',
    '.kkMMMMXkXXXXXXXwwwwwwwwkkXMMMMk.',
    'kXXXXXXXkXXXXXXXwwwwwwwwwkXXXXXXk',
    'kXXXXXXXkXXXXXXwwwwwwwwwwkXXXXXXk',
    '.kXXXXXkXXXXXXwwwwwwwwwwwDkXXXXk.',
    '..kkXXkkXXXXXwwwwwwwwwwwwDkXXkk..',
    '....kkkkXXXXwwwwwwwwwwwwwDkkk....',
    '.......kXXXwwwwwwwwwwwwwwDk......'
  ];
  const cowTail=[
    '.....kkkk',
    '...kkwwwk',
    '..kwDdkk.',
    '.kDdkk...',
    '.kDk.....',
    '.kDk.....',
    '.kDk.....',
    '.kDk.....',
    '.kdk.....'
  ];
  const cowTailSwing=[
    ...cowTail.slice(0,5),
    '.kDk.....',
    'kDdk.....',
    'kDk......',
    'kdk......'
  ];
  const cowTuft=['.kXk.','kXMXk','kMXXk','kXXXk','.kXk.','..k..'];
  const cowBody=[
    '.......kkkkkkkkkkkkkkk.......',
    '.....kkwwwwwwwwXXXXXXXkk.....',
    '...kkwwwwwwwwwwXXXXXXXXXkk...',
    '..kXXwwwwwwwwwwXXXXXXXXXXDk..',
    '.kXXXXwwwwwwwwXXXXXXXXXXDDdk.',
    '.kXXXXXwwwwwwwXXXXXXXXXDDddk.',
    'kXXXXXXwwwwwwwXXXXXXXXDDDdddk',
    'kXXXXXXwwwwwwwwXXXXXXDDDDdddk',
    'kXXXXXwwwwwwwwwwXXXDDDDDDdddk',
    'kXXXXwwwwwwwwwwwwDDDDXXXddddk',
    'kXXXwwwwwwwDwwwwDDDDXXXXXXddk',
    'kXXwwwwwwDDDwwDDDDDDXXXXXXddk',
    '.kDwwwwwDDDDDDDDDDDDXXXXXXAk.',
    '.kDDwwDDDDDDDDDDDDdXXXXXXkAk.',
    '..kDDDDDDDDDDDDdddXXXXXXkkk..',
    '...kddddddddddddAAAXXXkkkk...',
    '....kkdAAAAAAAXXXAAkkkkk.....',
    '......kkkkkkkkkkkkkk.........'
  ];
  const hoof=['.kkkk.','kwwDdk','kwwDdk','kwDddk','kDddAk','kddAAk','kXXXkk','kXXkkk','.kkkk.'];
  function cow(draw,dir,frame,moving,blink){
    const side=dir==='right', back=dir==='up';
    const dy=moving&&frame%2===1?-1:0;
    const bob=!moving&&frame===2?2:0;
    const ax=side?5:10, hx=side?15:8;
    const shift=moving?(frame===1?2:frame===3?-2:0):0;
    const leg=(x,far,i)=>draw(x+(side&&moving?i*shift:0),25-Number(far)-Number(i*shift>0),hoof);
    if(side){
      leg(ax+6,true,-1);
      leg(ax+21,true,1);
      draw(ax+6,21+dy,['.kkkkkkkk.','kHHHHHFFPk','kHFFFFFPPk','kFFPPPPPPk','.kFPkFPkk.','.kPPkPPk..','..kk.kk...']);
    }
    function tail(x,y){
      // The tip swings out without moving the base away from the rump.
      const swing=frame%2===1;
      draw(x,y,swing?cowTailSwing:cowTail);
      draw(x-Number(swing),y+cowTail.length,cowTuft);
    }
    if(side)tail(0,12+dy);
    leg(ax+2,false,1);
    leg(ax+17,false,-1);
    const headY=dy+bob;
    if(back)draw(hx,headY,cowRear);
    draw(ax,9+dy,cowBody);
    if(back)tail(19,15+dy);
    else{
      draw(hx+8,18+dy,['kRRRRRRRRRRRRRRk','kUUUUUUUUUUURRRk','.kRRRRRooRRRRRk.','..kkkkkggkkkkk..','.....kGgook.....','.....kgoook.....','....kgoooaak....','....kkkkkkkk....','.......kk.......']);
      draw(hx,headY,cowHead);
      if(blink){
        for(const x of [hx+14,hx+22])draw(x,headY+10,['www','EEE','www']);
      }
    }
  }
  const catHead=[
    '..kk..........kk..',
    '..ktk........ktk..',
    '..kiTkkkkkkkkTik..',
    '..kPitttTTtttiPk..',
    '.kPFittTiiTttiFPk.',
    '.kiitTtiiittTtiik.',
    '.kttTttttttttTttk.',
    'kTttEEttIittEEttTk',
    'kittwEttWittwEttik',
    'kiitEEiWWWiiEEiiTk',
    'ktpqqIWwhhwwIqqpTk',
    '.ktiWWwwkkwwWWiTk.',
    '..kTiwWkWWkWWiTk..',
    '...kkIIWWWWIIkk...',
    '.....kkkkkkkk.....'
  ];
  const catBack=[
    '..kk..........kk..',
    '..ktk........ktk..',
    '..kiTkkkkkkkkTik..',
    '..ktiittTTttittk..',
    '.kttittTiiTttiitk.',
    '.kTttTtiiittTttTk.',
    '.kttTttttttttTttk.',
    'kTttttttttttttttTk',
    'kittttttttttttttik',
    'kiittttttttttttiTk',
    'kttiitttttttttiTTk',
    '.kttttttttttttTTk.',
    '..kTttttttttttTk..',
    '...kkTTTTTTTTkk...',
    '.....kkkkkkkk.....'
  ];
  const catBody=[
    '....kkkkkkkkk....',
    '..kkittTTitTTkk..',
    '.kttittTTitTTtik.',
    'ktTittTTiitTTttik',
    'kTttttTTiitTttttk',
    'kttttttttttttttTk',
    'kTttttttttttttTTk',
    'kTTitttttttttTTTk',
    '.kTTttiiiiiitTTk.',
    '.kTTTTTTTTTTTTTk.',
    '..kkkkkkkkkkkkk..'
  ];
  function cat(draw,dir,frame,moving,blink){
    const side=dir==='right', back=dir==='up';
    const dy=(moving?(frame%2===1):frame===2)?1:0;
    const hx=side?13:7, ax=side?5:7;
    const paws=['kTTTk','ktTTk','kitTk','kIIik','kwWIk','kkkkk'];
    if(side){
      draw(ax+4,19-(moving&&frame===3?1:0),paws);
      draw(ax+15,19-(moving&&frame===1?1:0),paws);
    }
    const tail=(x,y)=>draw(x,y,['..kk...','.kIIk..','.kWIk..','kIIik..','kTTTk..','kttk...','kttk...','kTTk...','ktTkk..','.ktTTk.','..kTTTk','...kkTk','.....kk'],back);
    if(!back)tail(ax-5+(frame===3?1:0),5+dy);
    draw(ax+1,20-(moving&&frame===1?2:0),paws);
    draw(ax+11,20-(moving&&frame===3?2:0),paws);
    draw(ax,11+dy,catBody);
    if(!back){
      draw(hx+5,12+dy,['wIIIIIIw','UURUURRR','IRRgoRRI','iWIooWIi','iWIkkWIi','.iWIWIi.','..iIIi..','...ii...']);
    }
    draw(hx,dy,back?catBack:catHead);
    if(blink&&!back){
      for(const x of [hx+4,hx+12])draw(x,dy+7,['tt','kk','ii']);
    }
    if(back)tail(15,13+dy);
  }

  const actors={
    farmer:{w:36,h:40,foot:18,rx:11,ry:3,draw:farmer},
    cow:{w:48,h:34,foot:24,rx:17,ry:4,draw:cow},
    hen:{w:29,h:26,foot:14,rx:10,ry:3,draw:hen},
    cat:{w:32,h:26,foot:16,rx:9,ry:2,draw:cat}
  };
  const sprites=new Map();
  function sheet(type,dir,frame,moving,blink){
    const id=[type,dir,frame,+moving,+blink].join('/');
    if(!sprites.has(id)){
      const spec=actors[type];
      const canvas=document.createElement('canvas');
      canvas.width=spec.w+4;
      canvas.height=spec.h+spec.ry+3;
      const ctx=canvas.getContext('2d');
      ctx.translate(2,2);
      if(dir==='left'){
        ctx.translate(spec.w,0);
        ctx.scale(-1,1);
        dir='right';
      }
      const rx=spec.rx+(dir==='right'&&type==='cow'?1:0);
      const ry=spec.ry;
      const fx=dir==='right'&&type==='cow'?spec.foot-4:spec.foot;
      for(let y=-ry;y<=ry;y++){
        const span=Math.round(rx*Math.sqrt(1-(y/(ry+.4))**2));
        ctx.fillStyle='rgba(56,36,47,0.12)';
        ctx.fillRect(fx-span,spec.h-1+y,2*span,1);
        if(Math.abs(y)<ry){
          ctx.fillStyle='rgba(56,36,47,0.17)';
          ctx.fillRect(fx-span+3,spec.h-1+y,2*span-6,1);
        }
      }
      spec.draw(painter(ctx),dir,frame,moving,blink);
      sprites.set(id,canvas);
    }
    return sprites.get(id);
  }

  window.actor=function actor(ctx,type,x,y,height,dir='down',t=0,moving=false){
    const spec=actors[type];
    if(!spec||height<=0)return;
    const phase=t+spec.h*.13;
    const frame=moving?Math.floor(t*8)%4:Math.floor(phase*1.6)%4;
    const blink=phase%3.61<.13;
    const source=sheet(type,dir,frame,moving,blink);
    const scale=height/spec.h;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(source,Math.round(x-scale*(spec.foot+2)),Math.round(y-scale*(spec.h+2)),
      Math.round(source.width*scale),Math.round(source.height*scale));
    ctx.restore();
  };
  window.portrait=function portrait(ctx,x,y,size){
    const source=sheet('farmer','down',0,false,false);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(source,2,2,36,36,x,y,size,size);
    ctx.restore();
  };
})();
