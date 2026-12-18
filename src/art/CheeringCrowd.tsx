import React from 'react';
import {Art, C, S, Flake, Sparkle, starPath, type ArtProps} from './_kit';

export const CheeringCrowd: React.FC<ArtProps> = ({size}) => (
  <Art size={size} label="CheeringCrowd">
{[[44,126,C.red],[100,112,C.blue],[156,126,C.green]].map(([x,y,c],i)=>(
<g key={i}>
<path d={`M${(x as number)-18} ${(y as number)+10} L${(x as number)-34} ${(y as number)-34} M${(x as number)+18} ${(y as number)+10} L${(x as number)+34} ${(y as number)-34}`} stroke={C.line} strokeWidth="19" strokeLinecap="round"/>
<path d={`M${(x as number)-18} ${(y as number)+10} L${(x as number)-34} ${(y as number)-34} M${(x as number)+18} ${(y as number)+10} L${(x as number)+34} ${(y as number)-34}`} stroke={C.skin} strokeWidth="9" strokeLinecap="round"/>
<path {...S} fill={c as string} d={`M${(x as number)-26} ${(y as number)+54} Q${x as number} ${(y as number)+8} ${(x as number)+26} ${(y as number)+54}Z`}/>
<circle {...S} cx={x as number} cy={(y as number)-2} r="20" fill={C.skin}/>
<path d={`M${(x as number)-9} ${(y as number)-2} q4 -5 8 0 M${(x as number)+3} ${(y as number)-2} q4 -5 8 0`} stroke={C.line} strokeWidth="3.5" fill="none" strokeLinecap="round"/>
<path d={`M${(x as number)-8} ${(y as number)+8} Q${x as number} ${(y as number)+18} ${(x as number)+8} ${(y as number)+8}Z`} fill={C.black}/>
</g>))}
{[[20,30,C.red],[60,16,C.gold],[100,34,C.blue],[140,14,C.green],[180,36,C.red],[80,60,C.gold],[124,58,C.pink],[40,72,C.blue],[164,70,C.gold]].map(([x,y,c],i)=><rect key={i} x={x as number} y={y as number} width="9" height="14" rx="2" fill={c as string} transform={`rotate(${i*37} ${x} ${y})`}/>)}
  </Art>
);
