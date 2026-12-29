/* Offline category drawings. All coordinates and ornament are original.
   Item text only selects a shape and is never interpolated into markup. */
(() => {
  'use strict';
  const ink = '#302e2a', paper = '#fbf6eb', sand = '#ded5c3',
    wash = '#f0d4c0', red = '#b44a27', none = 'none';
  const many = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const path = (d,f=none,w=1.9,c=ink) =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const rect = (x,y,w,h,r=1,f=paper,s=1.8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke-width="${s}"/>`;
  const oval = (x,y,rx,ry=rx,f=paper,s=1.8) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke-width="${s}"/>`;
  const group = (t,body) => `<g transform="${t}">${body}</g>`;
  const at = (x,y,t,body) => group(`translate(${x} ${y}) rotate(${t})`,body);
  const hatch = (x,y,n) => many(n,i=>path(`M${x+i*4} ${y}l4 -5`,none,1));
  const plus = path('M-4 -12H4V-4H12V4H4V12H-4V4H-12V-4H-4Z',sand);
  const buttons = many(4,i=>group(`rotate(${i*90})`,oval(0,-10,4,4,i===1?red:paper)));
  const stick = oval(0,2,12,11,sand)+oval(0,-2,10,9,paper)+oval(0,-2,7,6,none,1.2);
  function gamepad(v) {
    const body='M-32 -33 Q-51 -39 -59 -19 Q-70 7 -72 34 C-74 52 -60 55 -51 46 L-28 22 Q-22 26 -14 22 H14 Q22 26 28 22 L51 46 C60 55 74 52 72 34 Q70 7 59 -19 Q51 -39 32 -33 Q0 -30 -32 -33Z';
    return at(100,75,-13+v*3,
      rect(-51,-39,29,13,5,sand)+rect(22,-39,29,13,5,sand)+
      group('translate(1 6)',path(body,sand))+path(body,paper)+
      many(2,i=>group(`scale(${i?-1:1} 1)`,
        path('M44 4Q59 12 64 3L68 35Q68 48 57 45L36 23Q42 21 44 4Z',v===5?red:v===2?wash:v===4?"#acd5c0":sand,1.3)+
        (v===4?path('M50 9L62 26M46 14L58 31',none,2.5,red):v%2?hatch(49,24,3):'')+rect(9,-18,8,4,2,ink,1)))+
      at(-40,-10,0,v%2?stick:plus)+at(-21,9,0,v%2?plus:stick)+
      at(41,-10,0,buttons)+at(21,9,0,stick)+
      (v===0||v===3?rect(-11,-11,22,11,3,wash):v===6?rect(-10,-11,20,9,3,ink):oval(0,-7,5,5,red))+
      path('M-4 13H4',none,2.6,red));
  }
  function split() {
    return many(2,i=>at(i?136:64,i?72:85,i?11:-9,
      group(`scale(${i?-1:1} 1)`,
        path('M22 -52V52H-4Q-27 52 -27 31V-30Q-27 -50 -6 -52Z',sand)+
        path('M15 -52V48H-6Q-29 48 -29 27V-32Q-29 -54 -6 -54Z',i?wash:paper)+
        path('M19 -44V41M-18 37H-6',none,1.3)+rect(-5,-45,13,4,2,ink,1)+
        at(-7,-21,0,i?buttons:stick)+at(-6,12,0,i?stick:plus)+oval(5,32,3,3,red))));
  }
  function handheld() {
    return at(99,77,-12,
      rect(-79,-34,162,78,18,sand)+rect(-81,-39,162,78,18,'#bdbcb6')+
      rect(-54,-39,108,78,2,ink)+rect(-49,-33,98,65,2,paper)+
      oval(24,-13,10,10,red,0)+
      path('M-49 9L-22 -16 0 6 10 -3 36 17 49 11V32H-49Z',sand,1.5)+
      path('M-49 23Q-33 16 -12 19T24 19Q37 16 49 23V32H-49Z',paper,1.5)+
      path('M-38 -16H-31M-34 -21H-14M-2 25H21M-8 29H7',none,1.3)+
      path('M-66 -31H-60M60 -31H66M63 -34V-28',none,2.2)+
      group('scale(.74)',at(-91,-19,0,stick)+at(91,-19,0,buttons)+
        at(91,14,0,stick)+at(-91,14,0,plus))+
      rect(-66,24,6,6,1,ink,1)+oval(63,27,3.6,3.6,paper,1.4)+
      path('M-54 39V44M54 39V44M-5 42H6',none,1.5));
  }
  function buttonSet() {
    const green='#acd5c0', purple='#c4b4d1';
    const letters=['M-4 -4L4 4M4 -4L-4 4','M-4 4L0 -4 4 4M-2 1H2',
      'M-3 -4H1C6 -4 5 0 1 0H-3H1C6 0 6 4 1 4H-3Z','M-4 -4L0 0 4 -4M0 0V4'];
    return at(100,78,-12,
      many(2,i=>group(`scale(${i?-1:1} 1)`,
        path('M-68 -19V-29Q-65 -44 -45 -44H-14V-29H-43Q-57 -29 -59 -19Z',purple)+
        path('M-68 -26Q-65 -45 -45 -45H-14V-36H-44Q-58 -36 -60 -26Z',green)+
        path('M-36 -41H-23',none,1.4)))+
      at(-37,10,0,group('scale(2)',
        path('M-12 0H12V7H4V15H-4V7H-12Z',purple,1)+
        path('M-4 -12H4V-4H12V4H4V12H-4V4H-12V-4H-4Z',green,1)+oval(0,0,2.5,2.5,purple,.8)))+
      many(4,i=>at([35,60,35,10][i],[-11,9,29,9][i],0,
        path('M-13 0V6C-13 19 13 19 13 6V0Z',i%2?green:purple)+
        oval(0,0,13,10,i%2?purple:green)+path(letters[i],none,1.8))));
  }
  function latchKit() {
    return at(100,77,-12,
      many(2,i=>at(i?22:-22,-15,0,group(`scale(${i?-1:1} 1)`,
        path('M-30 -26H8V-17H16V19H-3V9H-18V-5H-30Z',sand)+
        path('M-30 -32H8V-23H16V13H-3V3H-18V-11H-30Z',paper)+
        path('M-30 -11H-18V-5H-30ZM-18 3H-3V9H-18Z',sand)+
        oval(-5,-14,8,8,sand)+oval(-5,-14,4,4,ink,1)+hatch(-25,-20,3)+
        path('M-21 26H-18L-16 22 -12 30 -8 22 -4 30 0 22 4 30 7 26H11',none,1.6))))+
      many(2,i=>at(i?4:-4,25+19*i,0,group(`scale(${i?-1:1} 1)`,
        path('M-66 0L-61 -2H1V2H-61Z',sand)+rect(-5,-5,15,10,2,ink)+
        rect(3,-7,57,14,6,i?wash:sand)+rect(52,-7,10,14,4,red)+
        path('M12 -2H43M12 2H43',none,1.3)))));
  }
  function charging(v,compact) {
    const slots=compact?1:v%2?2:3;
    return at(100,84,-10+v*3,
      path('M-71 10 13 -6 73 11V27L-15 48 -71 25Z',sand)+
      path('M-71 10 14 -10 73 11 -14 31Z',paper)+path('M-14 31V48')+
      (!compact?many(slots,i=>at(-37+i*77/slots,-i*18/slots,0,
        path('M-8 3V-37L8 -43 21 -38V8L7 13Z',sand)+
        path('M-8 -37 7 -32V13L-8 7Z',v>1?wash:paper)+path('M7 -32 21 -38M12 -23V-4',none,1.6)+
        path('M-5 -19 -1 -17',none,3,red))):
        path('M-46 2 -54 -35 26 -53 37 -50 46 -8 -37 9Z',sand)+
        path('M-46 2 -54 -35 26 -53 35 -15Z',v%2?wash:paper)+
        path('M-41 -26 15 -39',none,2,red))+
      path('M-30 14 42 -2 53 2 -20 19Z',ink)+
      path('M3 8V2L14 -1V6Z',paper)+
      many(slots,i=>path(`M${-1+i*13} ${36-i*3}l6 -1.5`,none,3,red))+
      path('M-62 22l14 5M-62 18l14 5',none,1.2));
  }
  function charger(v) {
    return path('M103 96 C132 130 183 116 168 76 S139 26 121 40 Q112 46 118 57',none,5)+
      path('M103 96 C132 130 183 116 168 76 S139 26 121 40 Q112 46 118 57',none,1.6,sand)+
      at(119,56,-24,rect(-4,0,8,18,1,sand)+rect(-7,-4,14,14,3,red))+
      at(78,87,v?6:-7,
        path('M-34 -23 2 -39 32 -26V18L-4 36 -34 21Z',sand)+
        path('M-34 -23 2 -39 32 -26 -4 -9Z',paper)+
        path('M-34 -23 -4 -9V36L-34 21Z',paper)+
        many(2,i=>at(-26+i*13,-5+i*6,0,path('M0 0 -23 10V19L0 9Z',sand)+oval(-18,12.5,1,1,ink,1)))+
        path('M8 0 20 -6V2L8 8Z',red)+path('M8 18 21 12M8 22 21 16',none,1.1));
  }
  function caps(count,pattern=false) {
    const cols=count/2;
    return many(count,i=>{
      const x=i%cols, y=Math.floor(i/cols);
      return at(94+(x-(cols-1)/2)*49+14*y,58+46*y-(x-(cols-1)/2)*13, -8,
        path('M-20 -4V7C-20 23 20 23 20 7V-4Z',sand)+
        path('M-19 2C-16 16 17 16 19 2',none,1.2)+
        oval(0,-5,20,12,(i+y)%3?paper:wash)+oval(0,-5,15,8,none,1)+
        (count===4?many(5,j=>oval((j%3)*6-6+(j>2?3:0),j>2?-2:-7,1.5,1.1,red,0)):
          pattern?path('M-8 -6L-1 -3L8 -8',none,2.7,i%2?ink:red):oval(0,-5,6,3,i===0?red:sand,1.2)));
    });
  }
  function kit(old=false) {
    return many(2,i=>at(63+i*62,85-i*20,-8,
      path('M-28 3 4 -10 30 3V19L-3 34 -28 21Z',sand)+
      path('M-28 3 4 -10 30 3 -3 17Z',paper)+path('M-3 17V34')+
      path('M-14 4Q-16 -11 -6 -14V-24H8V-14Q17 -10 15 3C14 10 -12 12 -14 4Z',ink)+
      oval(1,-24,19,12,sand)+oval(1,-29,19,11,old?wash:paper)+oval(1,-29,13,7,none,1.1)+
      path('M5 21 20 14V19L5 26Z',red)))+
      at(134,113,old?72:61,rect(-2,-47,4,48,1,sand)+rect(-6,-7,12,37,5,wash)+path('M-6 -2H6M-2 6V22'));
  }
  function keys(v,pair,small,deck) {
    const cols=deck?3:small?6:v===2?12:13, rows=deck?2:5;
    const k=deck?27:small?14:v===2?12:11, w=cols*k+10,h=rows*k+10;
    const matrix=deck?'matrix(1 -.28 .58 .76 33 70)':small?'matrix(.92 -.31 .41 .75 35 57)':
      pair?'matrix(.74 -.25 .51 .68 12 77)':'matrix(.86 -.28 .62 .75 14 81)';
    const depth=deck?18:8;
    const top=group(matrix,
      rect(0,depth,w,h,5,sand)+rect(0,0,w,h,4,deck?ink:paper)+
      many(rows,r=>many(cols,c=>{
        if(!small&&!deck&&r===rows-1&&c>=4&&c<9) return '';
        const space=!small&&!deck&&r===rows-1&&c===3;
        const fill=deck?((c+r+v)%4===0?red:paper):
          (r===0&&c===0)||(r===2&&c===2&&v%2===1)?red:space||r===1&&c===2&&v%2===1?wash:v===0||v===3?paper:sand;
        return rect(5+c*k,5+r*k,space?6*k-2:k-2,k-2,deck?4:1.3,fill,deck?2:1.25);
      }))+
      (small?rect(4,h+1,w-8,25,7,sand)+hatch(35,h+17,4):''));
    return (!deck&&!pair&&!small?path(v===2?'M92 59Q83 33 113 27T154 21':v===1?'M91 58Q113 38 85 32T70 16':'M96 59Q135 39 95 31T111 13',none,2.5):'')+top+(pair?at(160,105,-28,
      oval(1,3,14,23,sand)+oval(0,0,14,23,paper)+
      path('M-13 -5Q0 1 13 -5M0 -22V-2')+rect(-2.5,-15,5,10,2,red,1.3)):'');
  }
  function headset(v) {
    const arm='M-49 2C-66 -85 62 -91 49 2';
    return at(98,79,-12+v*5,
      path(arm,none,14)+path(arm,none,10,v===1?wash:v===4?sand:paper)+
      path('M-43 -24Q-4 -77 44 -27',none,4)+
      path('M-55 -10L-44 -11M44 -12L55 -11',none,3,red)+
      many(2,i=>at(i?45:-45,17,i?17:-14,
        oval(i?-9:9,2,17,28,sand)+oval(i?-9:9,2,12,21,ink)+
        (i?oval(0,0,17,28,paper):oval(-5,0,13,27,paper))+
        (i?oval(2,0,12,21,v%2?wash:sand,1.6)+(v===2||v===4?hatch(-6,3,4):oval(3,0,6,12,none,1.3)+hatch(-1,3,2)):oval(6,1,13,23,sand)+oval(7,1,8,16,ink))))+
      path('M39 31Q33 51 0 49',none,5)+path('M39 31Q33 51 0 49',none,1.5,sand)+
      rect(-12,44,21,10,5,red));
  }
  function stand() {
    return path('M52 106 118 95 151 113V121L82 135 52 115Z',sand)+
      path('M52 106 118 95 151 113 83 126Z',paper)+
      path('M94 109V38L106 34V108L99 112Z',sand)+
      path('M99 112V37M92 128L105 125M112 124L125 121')+
      path('M68 35V27L94 21 131 31V40L104 46Z',sand)+
      path('M68 27 94 21 131 31 104 37Z',paper)+path('M104 37V46')+
      path('M104 74Q141 62 138 45',none,3)+oval(138,46,4,4,red);
  }
  function remote() {
    return at(100,78,31,rect(-20,-56,45,121,14,sand)+rect(-24,-61,45,122,14,paper)+
      oval(-12,-49,4,4,red)+rect(0,-51,12,4,2,sand)+
      many(3,i=>many(3,j=>rect(-17+j*11,-38+i*9,8,5,2,sand,1.3)))+
      oval(-1,5,14,14,sand)+oval(-1,5,7,7,paper)+
      many(3,i=>rect(-16,26+i*9,30,5,2,i===0?wash:paper,1.2)));
  }
  function vinyl() {
    return at(136,73,0,oval(0,0,48,48,ink)+
        many(6,i=>path(`M0 ${-42+4*i}a${42-4*i} ${42-4*i} 0 0 1 0 ${84-8*i}`,none,1.2,sand))+
        oval(0,0,16,16,red)+oval(0,0,3,3,paper))+
      group('matrix(.97 -.16 0 1 22 41)',rect(0,0,91,94,1,sand)+rect(4,-3,91,94,1,paper)+
        oval(52,41,30,30,wash,1.2)+many(6,i=>path(`M${12+i*7} 75l29 -60`,none,1.5))+
        path('M14 28H36',none,4,red));
  }
  function card() {
    return group('matrix(.94 -.24 .12 .93 30 62)',
      rect(1,6,132,76,7,sand)+rect(0,0,132,76,7,paper)+
      path('M1 12H131V25H1Z',ink)+
      path('M13 39H60M13 48H46M13 57H27',none,2)+
      oval(103,47,17,17,wash)+path('M103 35V48L111 51',none,2.5,red));
  }
  function cover(id) {
    const sun=oval(45,26,10,10,red,0);
    switch(id) {
      case 2826: return sun+path('M4 60 Q20 48 59 50L59 72H4Z',sand)+path('M5 45L21 30L37 45V62H5Z',wash)+path('M1 44L21 25L41 44L35 45L21 32L7 46Z',red)+rect(15,49,11,13,1,paper)+path('M36 72L49 56M45 72L57 57M54 72L60 65');
      case 391: return sun+path('M6 40L32 27L58 40V61L32 73L6 61Z',wash)+path('M6 40L32 51L58 40M32 51V73')+rect(21,16,22,20,1,sand);
      case 3757: return cover(303);
      case 6942: return cover(283);
      case 935: return cover(1342);
      case 3436: return path('M9 68V36C9 2 55 2 55 36V68ZM18 68V35C18 13 46 13 46 35V68Z',sand)+
        path('M18 35Q22 16 37 25V71L18 68Z',wash)+oval(32,50,2,2,red);
      case 6614: return oval(32,32,23,23,wash)+
        many(8,i=>group(`rotate(${i*45} 32 32)`,path('M32 32V8',none,1.25)+oval(32,9,3,3,i%2?paper:red,1.3)))+
        path('M16 71 32 32 48 71',none,3)+oval(32,32,5,5,red);
      case 7116: return sun+path('M6 59Q18 50 29 53Q51 52 57 59ZM26 53Q25 38 18 30M8 33Q14 25 21 30Q29 22 38 35M13 67H41M46 67H52',sand);
      case 11456: return sun+path('M9 70V40H6L16 22 25 40H21V46H27V27H23L32 7 41 27H37V47H44V40H40L49 24 57 40H54V70Z',sand)+
        path('M27 70V61A5 5 0 0 1 37 61V70Z',ink);
      case 283: return path('M44 10A29 29 0 1 0 52 60Q13 52 44 10Z',wash)+
        path('M46 22L49 32L58 35L49 38L46 48L43 38L34 35L43 32Z',red);
      case 303: return sun+many(4,i=>rect(6+i*13,[30,13,42,33][i],13,70-[30,13,42,33][i],0,i%2?sand:paper))+
        many(4,i=>many(3,j=>path(`M${10+i*13} ${47+j*8}h5`,none,2)));
      case 1342: return oval(31,38,20,20,wash)+path('M13 29C-2 34 4 48 31 47S67 31 51 32',none,3,red)+oval(48,14,4,4,sand);
      case 1285: return oval(32,37,23,23,wash)+path('M4 39H60M32 7V69M12 51 52 24')+
        oval(32,38,7,7,red);
      default: return sun+path('M5 67L28 20 49 67ZM20 67L43 39 59 67Z',sand)+path('M20 37 29 33 35 38');
    }
  }
  function game(id) {
    return group('matrix(.96 -.21 0 1 49 37)',
      path('M1 1 14 -8H90V101L77 110H1Z',sand)+path('M77 1 90 -8')+
      rect(0,0,77,110,2,paper)+path('M7 0V110M81 7V96',none,1.4)+
      rect(12,6,60,8,1,id===11202?red:sand,1.4)+
      at(9,15,0,cover(id))+path('M16 95H48M16 100H36',none,1.5)+
      rect(59,92,9,9,1,red,1.2));
  }
  // Product-family illustrations. Variants use the numeric ID only for
  // orientation, engraving and trim, never as a substitute for product data.
  const accent=v=>[wash,'#b6d3c9',sand,'#d7c8d9'][v]||sand;
  function mouse(v,wired,pad) {
    const body='M-37 -16C-36 -47 -22 -55 -2 -55Q31 -55 35 -22C36 -4 43 5 39 27C36 45 21 54 2 54C-22 54 -39 44 -39 21Z';
    const lead='M0 -53C1 -85 37 -52 48 -78';
    return (pad ? group('matrix(.97 -.23 .22 .8 10 58)',
      rect(0,3,155,99,10,sand)+rect(0,0,155,99,9,accent(v))+
      rect(4,4,147,91,7,none,1.1)+path('M15 78L27 66M15 86L28 73M22 86L34 74')) : '')+
      at(pad?117:97,pad?75:81,22+v*4,group(pad?'scale(.63)':'scale(1)',
        (wired&&!pad?path(lead,none,5)+path(lead,none,1.4,sand)+rect(-4,-58,8,10,1,sand):'')+
        group('translate(-4 6)',path(body,sand))+path(body,paper)+
        path('M-37 -15C-38 -61 -1 -54 0 -55V-6L-16 -4Z',accent(v))+
        path('M0 -6L14 -5 35 -17M-36 -10Q-26 19 -16 31M36 -12Q29 19 17 33')+
        path('M-34 -2L-30 9M-28 14L-24 22',none,3.7,ink)+
        rect(-6,-42,12,27,6,ink)+rect(-4,-41,8,21,4,red,1)+
        many(4,i=>path('M-2 '+(-36+i*4)+'h4',none,.9,paper))+
        rect(-5,0,10,5,2,sand,1.5)+path('M-8 28L0 35 8 28',none,3,red)+
        path('M-12 39Q1 44 13 39',none,1.25)));
  }
  function memoryCard(v,retro) {
    if (retro) return at(100,73,-12+v*2,
      rect(-48,-48,103,111,9,sand)+rect(-51,-53,103,110,8,paper)+
      path('M-50 -27H51M-50 -34H51M-45 52H45',none,1.4)+
      path('M-8 -38L0 -49 8 -38Z',red)+
      rect(-35,-17,71,51,4,accent(v),1.4)+rect(-35,-17,71,13,3,paper,1.3)+
      path('M-24 9H17M-24 20H-6',none,2)+
      many(7,i=>path('M'+(-21+7*i)+' 39v7',none,1.4)));

    const shell='M-40 52V18H-36V6H-40V-51H19L40 -30V52Z';
    return at(90,75,-12+v*2,
      group('translate(4 4)',path(shell,sand))+path(shell,paper)+
      rect(-32,-25,62,66,3,accent(v),1.3)+rect(-32,-26,62,19,2,red,1.3)+
      path('M-27 -33L-21 -43L-15 -33Z',ink)+
      path('M-23 4H8M-23 12H-2M-23 28H-13',none,2)+
      hatch(-22,37,4)+path('M22 -44V-34H33',none,1.2))+
      at(136,98,12,path('M-22 -29H22V30H-22V-9H-18V-15H-22Z',sand)+
      path('M-24 -32H20V27H-24V-12H-20V-18H-24Z',paper)+
      many(7,j=>rect(-19+j*5,-28,3.7,14-(j%3)*2,.5,'#d4ad63',1.1))+
      rect(-15,-7,28,23,2,sand,1.2)+hatch(-10,7,4));
  }
  function carryCase(v,pouch) {
    const rim=path('M-42 -25H42Q60 -25 60 -10V10Q60 25 42 25H-42Q-60 25 -60 10V-10Q-60 -25 -42 -25Z',none,1.3);
    return at(98,77,-10-v*2,
      (pouch?path('M-29 -28V-45Q-29 -56 -17 -56H17Q29 -56 29 -45V-28H20V-42Q20 -49 12 -49H-12Q-20 -49 -20 -42V-28Z',sand):'')+
      rect(-72,-21,149,74,23,sand)+rect(-74,-31,149,74,23,paper)+
      rect(-75,-39,148,74,22,accent(v))+rim+
      (pouch?rect(-16,-8,32,12,5,paper)+hatch(-9,1,4)+
          at(45,40,24,rect(-5,0,10,20,4,paper)+rect(-2,9,4,7,2,red,1.2)):
        rect(-32,-20,64,40,5,paper)+path('M-21 10L1 -12M-8 8L10 -10',none,1.2,sand)+
        oval(-46,-9,7,7,paper)+oval(46,8,7,7,paper)+
        many(4,i=>at(46,-10,90*i,oval(0,6,2.5,2.5,i===1?red:paper,1.2)))+
        at(-46,10,0,group('scale(.55)',plus)))+
      path('M-44 48H-27M-20 48H-12',none,1.4));
  }
  function cable(v) {
    const wire='M46 70C20 104 64 139 127 122C193 105 166 45 98 53C16 63 28 130 112 112C178 98 140 43 89 66C44 86 75 125 130 90';
    const end=(a,b,t,slim)=>at(a,b,t,
      rect(-6,-8,12,14,2,sand)+rect(-11,-30,22,24,4,accent(v))+
      rect(slim?-6:-9,-46,slim?12:18,16,slim?4:1,paper)+
      (slim?path('M-3 -41H3',none,2):path('M-5 -39H-3M3 -39H5',none,3))+
      path('M-6 -24H6M-6 -20H6',none,1.4)+rect(-5,-5,10,3,1,red,1.3));
    return path(wire,none,9)+path(wire,none,5.6,paper)+path(wire,none,1.4,sand)+
      end(45,69,32,false)+end(130,90,49,true)+
      at(97,117,-9,rect(-8,-13,16,26,3,wash)+rect(-8,-7,16,8,1,sand,1));
  }
  function screenFilm(v) {
    return at(100,82,-11,
      rect(-65,-24,142,84,8,sand)+rect(-69,-31,142,84,8,paper)+
      rect(-76,-47,142,84,8,accent(v))+rect(-70,-41,130,72,6,paper)+
      path('M-58 -12L-40 -30M-55 0L-27 -28M2 20L39 -17M21 15L44 -8',none,2,sand)+
      path('M34 -41V-17Q35 -10 40 -11L60 -12Z',wash)+
      path('M34 -41L60 -12V-35Q60 -41 54 -41Z',paper)+
      rect(-8,32,14,13,2,red,1.3));
  }
  function wheel(v) {
    const rim='M0 -54A54 54 0 0 1 0 54A54 54 0 0 1 0 -54Z';
    return at(101,78,-10+v*4,
      group('translate(0 5)',path(rim,none,18)+path(rim,none,14,sand))+
      path(rim,none,18)+path(rim,none,14,paper)+
      rect(-5,-61,10,14,2,red)+
      path('M-51 -15H51V7L21 16L9 53H-9L-21 16L-51 7Z',accent(v))+
      path('M-7 18L0 40 7 18Z',sand)+oval(0,0,19,19,paper)+oval(0,0,12,12,sand)+
      hatch(-6,3,3)+at(-34,-4,0,group('scale(.73)',plus))+
      at(34,-4,0,group('scale(.73)',buttons))+
      many(2,i=>group('scale('+(i?1:-1)+' 1)',path('M48 -21Q40 -19 44 -5L42 12Q40 18 50 22L60 20Q66 0 60 -21Z',sand)+hatch(47,7,3))));
  }
  function accessory(label,v) {
    // Compatibility lists and bundled extras frequently mention other product types.
    const head=label.split(/\s(?:with|includes?|featuring|w\/)\s|[,|;，]/)[0].slice(0,96);
    if (/\b(?:head ?strap|stand|skin decal|battery pack|adapter charger|docking station)\b/.test(head)) return '';
    if (/mystery case files|case of |jewel case|steelbook|case closed|cable included|mouse cable management|the case|case file/.test(head)) return '';
    const terms=[
      [/\b(?:carry(?:ing)?(?:\s+\w+)?\s+(?:case|bag)|travel\s+(?:bag|case)|storage (?:bag|case)|cases?)\b|收纳包|收纳盒/,()=>carryCase(v, !/protective|shell|silicone|tpu|保护壳/.test(head))],
      [/\b(?:screen (?:film|protectors?)|tempered glass)\b|钢化膜|保护膜/,()=>screenFilm(v)],
      [/\b(?:gaming |racing |steering )wheel\b|方向盘/,()=>wheel(v)],
      [/\b(?:memory cards?|(?:micro\s*)?sd(?:xc|hc)? cards?|micro\s*sd(?:xc|hc)?)\b|存储卡|内存卡/,()=>memoryCard(v,!/micro|sd|存储|内存/.test(head))],
      [/\b(?:cables?|cords?)\b(?! management)|数据线|连接线|充电线/,()=>cable(v)],
      [/\b(?:mice|mouse(?:pad|mat)?)\b|鼠标/,()=>mouse(v,/\bwired\b|有线/.test(head),/mouse\s*(?:pad|mat)|鼠标垫/.test(head))],
      [/\b(?:controller|keyboard|headset|headphone|charger|adapter|gamepad|dock|thumb grips?|memory card reader)\b|键盘|手柄/,()=> ''],
    ];
    if (/mickey mouse|mighty mouse|mouse hunt|mouse club|mouse trap|mouse tales|mouse adventures|mouse bungee|mouse skates|mouse feet|keyboard|键盘|wheel stand|racing wheel mount|protective case for (?:head|ear)|memory card reader/.test(head)) return '';
    if (/controller (?:charging |extension )?(?:cord|cable)/.test(head)) return cable(v);
    if (/(?:protective|silicone|tpu) (?:cover|shell)|保护壳/.test(head)) return carryCase(v,false);
    if (/mouse|mice|鼠标/.test(head) && !/case|cover|protect|controller|headset|gamepad|keyboard/.test(head))
      return mouse(v,!/wireless|无线/.test(label)&&/\bwired\b|有线/.test(label),/mouse\s*(?:pad|mat)|鼠标垫/.test(label));
    let earliest=Infinity,draw;
    for(const [pattern,fn] of terms) {
      const pos=head.search(pattern);
      if (pos>=0&&pos<earliest) { earliest=pos;draw=fn; }
    }
    return draw?draw():'';
  }
  function drawing(item) {
    const id=Number(item.id ?? item.item_id)||0;
    const label=String(item.title||'').toLowerCase();
    const v=Math.abs(Math.trunc(id%4))||0;
    // The known catalog IDs still select the right family with a translated or truncated title.
    const pad=[8986,8535,8530,11467,8951,11203,7342].indexOf(id);
    const dock=[11235,9429,7204,5643,9944,6459].indexOf(id);
    const phones=[1692,10933,7293,8476,772].indexOf(id);
    const board=[6709,5793,7520,9851,7275,7805].indexOf(id);
    if (pad>=0) return gamepad(pad);
    if (dock>=0) return charging(dock,dock>=4);
    if (phones>=0) return headset(phones);
    if (board>=0) return keys(board,board===0||board===4,board===5,false);
    if (id===11286||id===93) return charger(id===93);
    if (id===4258||id===7573) {
      const body=id===4258?'#b3cbb9':'#c7b9d7';
      return many(2,i=>at(66+67*i,85-i*9,-13,
        rect(-26,-49,52,98,16,body,3)+rect(-21,-44,42,88,12,none,1)+
        oval(0,i?11:-22,12,12,paper,2)+at(0,i?-21:11,0,
        many(4,k=>group('rotate('+90*k+')',oval(0,-10,4,4,paper))))+
        oval(-8,33,4,4,paper,1.5)+path('M5 33h10',none,2)));
    }
    if (id===1099 || /^(?:nintendo )?switch(?: oled(?: model)?)? (?:console )?with (?:gr[ae]y )?joy[ ‑–-]?con\b/.test(label)) return handheld();
    if (id===1396 || /\breplacement (?:abxy|direction(?:al)? keys)|\babxy (?:replacement buttons|button set)\b/.test(label)) return buttonSet();
    if (id===2019 || /\breplacement (?:lock )?latch(?:es)?\b|\bjoy[ ‑–-]?con (?:lock )?latch(?:es)?\b/.test(label)) return latchKit();
    if (id===628 || /repair kit|摇杆维修/.test(label)) return kit(id===1939);
    if ([11223,11370,481].includes(id)||/thumb grip|button cap|摇杆帽|按键帽/.test(label)) return caps(id===11370?4:6,id===481);
    if (id===693||/split pad|分体手柄/.test(label)) return split();
    if (id===2948||/(headset|headphone) stand|耳机支架/.test(label)) return stand();
    if (id===440||/stream deck|macro keys|宏键盘/.test(label)) return keys(v,false,false,true);
    const extra=accessory(label,v);
    if (extra) return extra;
    if (/keyboard|键盘/.test(label)) return keys(v,/mouse|键鼠/.test(label),/one hand|单手/.test(label),false);
    if (/head(set|phone)|耳机|耳麦/.test(label)) return headset(v);
    if (/charger dock|charging (dock|stand|station)|充电座|充电底座/.test(label)) return charging(v,/portable|compact/.test(label));
    if (/charger|ac adapter|power adapter|充电器|电源适配器/.test(label)) return charger(v%2);
    if (id===6315||/infrared remote|遥控/.test(label)) return remote();
    if (/gamepad|controller|joypad|手柄/.test(label)) return gamepad(v);
    if (id===11618||/vinyl|黑胶/.test(label)) return vinyl();
    if (id===1025||/time card|gift card|点卡|礼品卡/.test(label)) return card();
    return game(id);
  }
  window.sketch = item => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" aria-hidden="true" focusable="false" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${drawing(item||{})}</svg>`;
})();
