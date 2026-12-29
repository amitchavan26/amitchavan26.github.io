import React from 'react'
import '../styles/Stack.css'

const range = Array.from({length: 13}, (_, i) => i - 6)

function Plate({ y, level }) {
  const color = ['#5687ff', '#32baff', '#51f7de'][level]
  return <g transform={`translate(290 ${y})`} color={color}>
    {[16,12,8,4,0].map(d => <rect key={d} transform={`translate(0 ${d}) scale(1 .54) rotate(45)`}
      x="-141" y="-141" width="282" height="282" rx="26" fill={d ? '#102743' : 'url(#glass)'}
      stroke="currentColor" strokeOpacity={d === 16 || !d ? .95 : .18} strokeWidth="2"/>)}
    <g transform="scale(1 .54) rotate(45)" stroke="currentColor" fill="none">
      <rect x="-130" y="-130" width="260" height="260" rx="20" opacity=".48"/>
      {range.map(n => <path key={n} opacity=".16" d={`M-121 ${n*18}h242 M${n*18} -121v242`}/>)}
      <rect x="-101" y="-101" width="202" height="202" rx="12" strokeDasharray="5 7" opacity=".6"/>
    </g>
    <path d="M-180 15  -12 106Q0 112 12 106L180 15" stroke="currentColor" strokeWidth="5" filter="url(#glow)" fill="none"/>
    {[0,1,2].map(n=><circle key={n} cx={120+n*10} cy={53-n*5.4} r="2.6" fill="currentColor"/>)}
    {level === 2 && <g transform="scale(1 .63) rotate(-28)" strokeLinejoin="round" strokeLinecap="round">
      {[true,false].map(blur=><path key={String(blur)} d="M-39 -37 -82 0 -39 37 M39 -37 82 0 39 37 M17 -55 -17 55"
        stroke={blur ? color : '#bcfff7'} strokeWidth={blur ? 20 : 12} fill="none" filter={blur ? 'url(#glow)' : undefined}/>)}
    </g>}
  </g>
}

export default function Stack() {
  return <svg className="stack" viewBox="0 0 580 530" aria-hidden="true">
    <defs>
      <linearGradient id="glass" x2="1" y2="1">
        <stop stopColor="#24618a"/><stop offset=".46" stopColor="#102642"/><stop offset="1" stopColor="#10556b"/>
      </linearGradient>
      <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <g transform="translate(290 315) scale(1 .54) rotate(45)" stroke="#498abd" opacity=".22">
      {range.map(n=><path key={n} d={`M-260 ${n*36}h520 M${n*36} -260v520`}/>)}
    </g>
    {[[43,198],[75,345],[508,120],[532,326],[163,77],[418,446],[126,456]].map(([x,y],i)=>
      <g key={x} transform={`translate(${x} ${y})`} color={i%2 ? '#589cff':'#4feede'}>
        <path d={`M0 0v${y>310?-43:43}l${x<290?106:-106} ${y>310?-57:57}`} fill="none" stroke="currentColor" strokeDasharray="4 5" opacity=".75"/>
        <circle r="10" fill="currentColor" filter="url(#glow)" opacity=".52"/><circle r="4" fill="currentColor"/>
      </g>)}
    <g className="floating-plates">
      {[355,260,165].map((y, i) => (
        <g key={y} className="plate" style={{ '--spread': (1 - i) * 9 + 'px' }}>
          <Plate y={y} level={i}/>
        </g>
      ))}
    </g>
  </svg>
}
