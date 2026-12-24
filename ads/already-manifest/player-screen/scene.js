// Draws the dream-home artwork as vectors, relit for each time of day.
(() => {
const P={
 morning:{sky:['#FFD3DE','#FFE4E4','#FFF3E6'],sun:'#FFFDF6',sunY:640,sunX:250,far:'#F2BCCB',mid:'#E4A0B5',near:'#CF8AA2',lawn:['#EDB9C4','#D791A8'],wall:['#FFFAF7','#F7DEE0'],side:'#EBC6CD',roof:['#6A2F50','#4A1B3A'],wood:'#B9785F',woodD:'#94573F',glass:['#FFE9C4','#FFD39B'],bl:['#FFE6EC','#FBC5D3','#F3A3BA','#E387A3'],path:'#FFF0EE',ink:'#5A2744',glow:.25,stars:0},
 afternoon:{sky:['#F6A9B9','#FCC7BC','#FFE3BF'],sun:'#FFF1CC',sunY:770,sunX:225,far:'#E9A1AE',mid:'#D58398',near:'#B96A85',lawn:['#DE9AA5','#BE718C'],wall:['#FFF0E4','#F5CBC3'],side:'#DFA9AE',roof:['#642A49','#431634'],wood:'#AD674B',woodD:'#874A34',glass:['#FFE3AE','#FFC57C'],bl:['#FFDDDF','#F8B3C0','#EB8FA7','#D47390'],path:'#FFE2D6',ink:'#4F1F3C',glow:.45,stars:0},
 night:{sky:['#4A1D42','#84406B','#D9839B'],sun:'#FFF0DC',sunY:560,sunX:240,far:'#8F4A72',mid:'#6F335C',near:'#552449',lawn:['#6E345A','#48203F'],wall:['#C08BA4','#99627F'],side:'#7D4A69',roof:['#381129','#270A1E'],wood:'#7C4350',woodD:'#592C3B',glass:['#FFE9B5','#FFC263'],bl:['#E9A9C0','#CC82A2','#A96086','#84456B'],path:'#B57F99',ink:'#2B0D22',glow:.9,stars:1}};
window.drawScene=(svg,time)=>{
 const c=P[time];let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
 const g=(id,a,x=0)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="1">${a.map((k,i)=>`<stop offset="${i/(a.length-1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
 const R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
 const D=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
 const blossom=(cx,cy,rx,ry,n,sz)=>{let o='';const a=[];
  for(let i=0;i<n;i++){const t=rr(0,6.283),q=Math.sqrt(r());a.push([cx+Math.cos(t)*rx*q,cy+Math.sin(t)*ry*q])}
  a.sort((p,q)=>q[1]-p[1]);
  for(const [x,y] of a){const l=(cy+ry-y)/(2*ry)+rr(-.28,.28);const k=l>.78?0:l>.48?1:l>.2?2:3;o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr(sz*.45,sz).toFixed(1)}" fill="${c.bl[k]}"/>`}return o};
 const win=(x,y,w,h,n)=>{let o=R(x-7,y-7,w+14,h+14,c.ink)+R(x,y,w,h,'url(#gl)');for(let i=1;i<n;i++)o+=R(x+w*i/n-3,y,6,h,c.ink);return o};
 let o=`<defs>${g('sk',c.sky)}${g('lw',c.lawn)}${g('wa',c.wall)}${g('ro',c.roof)}${g('gl',c.glass)}
 <radialGradient id="ha"><stop stop-color="${c.sun}" stop-opacity=".85"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient>
 <radialGradient id="gw"><stop stop-color="#FFCF85" stop-opacity="${c.glow}"/><stop offset="1" stop-color="#FFCF85" stop-opacity="0"/></radialGradient></defs>`;
 o+=R(0,0,1080,1270,'url(#sk)');
 if(c.stars)for(let i=0;i<70;i++)o+=`<circle cx="${rr(0,1080).toFixed()}" cy="${rr(0,700).toFixed()}" r="${rr(1.2,3.2).toFixed(1)}" fill="#FFE9D6" opacity="${rr(.35,.95).toFixed(2)}"/>`;
 o+=`<circle cx="${c.sunX}" cy="${c.sunY}" r="270" fill="url(#ha)"/><circle cx="${c.sunX}" cy="${c.sunY}" r="74" fill="${c.sun}"/>`;
 o+=D('M0 850C120 780 210 760 330 810S560 740 700 770 930 700 1080 760V1270H0Z',c.far);
 o+=D('M0 930C150 850 280 880 400 900S700 830 830 860 1000 830 1080 850V1270H0Z',c.mid);
 // tree line
 for(let i=0;i<26;i++){const x=i*44-10;o+=`<ellipse cx="${x}" cy="${1000+rr(-14,14)}" rx="${rr(34,52)}" ry="${rr(46,88)}" fill="${c.near}"/>`}
 o+=D('M0 1040C260 1000 760 1000 1080 1036V1270H0Z','url(#lw)');
 // rear cherry
 o+=D('M196 1070C204 990 190 950 180 890h26c4 50 14 100 20 180Z',c.ink)+blossom(180,850,150,112,210,30);
 // house: upper storey
 o+=R(420,690,380,190,'url(#wa)')+R(760,690,40,190,c.side);
 o+=win(462,735,176,112,3);
 for(let i=0;i<8;i++)o+=R(672+i*13,714,7,150,i%2?c.wood:c.woodD);
 o+=D('M372 694 610 590 848 694 842 710H378Z','url(#ro)')+R(378,706,464,8,c.woodD);
 // lower storey
 o+=R(320,880,600,190,'url(#wa)')+R(880,880,40,190,c.side);
 o+=win(362,912,296,152,4);
 // room seen through the glass
 o+=`<g opacity=".75">${R(388,1022,120,30,c.wood,'rx="10"')}${R(388,1000,120,30,c.wood,'rx="12"')}${R(590,985,5,70,c.woodD)}${D('M574 986 582 958H603L611 986Z','#FFF8E6')}<path d="M470 912v26" stroke="${c.ink}" stroke-width="3"/><circle cx="470" cy="950" r="15" fill="#FFFBEF"/></g>`;
 for(let i=1;i<4;i++)o+=R(362+74*i-3,912,6,152,c.ink);
 // door and slats
 o+=R(702,918,86,152,c.woodD)+R(709,925,72,145,c.wood)+R(767,985,6,34,'#F3C878')+R(716,934,18,128,'url(#gl)');
 for(let i=0;i<5;i++)o+=R(808+i*13,900,7,170,i%2?c.wood:c.woodD);
 o+=D('M268 884 316 848H924L972 884 966 900H274Z','url(#ro)')+R(274,896,692,8,c.woodD);
 // deck
 o+=R(296,1066,648,16,c.wood)+R(296,1082,648,10,c.woodD)+R(690,1092,112,14,c.wood)+R(674,1106,144,14,c.woodD);
 o+=`<ellipse cx="510" cy="1010" rx="330" ry="190" fill="url(#gw)"/><ellipse cx="550" cy="790" rx="210" ry="140" fill="url(#gw)"/>`;
 // stepping stones
 [[742,1130,54,8],[718,1149,62,9],[684,1171,72,11]].forEach(a=>o+=`<ellipse cx="${a[0]}" cy="${a[1]+5}" rx="${a[2]}" ry="${a[3]}" fill="${c.near}"/><ellipse cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}" fill="${c.path}"/>`);
 // shrubs
 o+=blossom(340,1100,80,34,70,18)+blossom(900,1104,70,36,70,18);
 // front cherry framing the right edge
 o+=D('M960 1190C984 1060 962 960 930 850L880 760 896 752 948 826 962 720H984L976 850C990 900 1000 930 1006 950L1046 860 1064 868 1022 1000C1016 1080 1024 1130 1040 1190Z',c.ink);
 o+=blossom(985,700,200,150,420,34)+blossom(880,770,90,50,90,24)+blossom(1050,850,80,64,90,26);
 for(let i=0;i<46;i++){const x=rr(20,1060),y=rr(620,1230);o+=`<ellipse cx="${x.toFixed()}" cy="${y.toFixed()}" rx="${rr(4,8).toFixed(1)}" ry="${rr(2.500,4.500).toFixed(1)}" transform="rotate(${rr(0,180).toFixed()} ${x.toFixed()} ${y.toFixed()})" fill="${c.bl[i%3]}"/>`}
 svg.innerHTML=o;
};
window.sceneInk={morning:'#35123F',afternoon:'#35123F',night:'#FFF1F4'};
})();
