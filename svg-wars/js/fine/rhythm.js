// The step, anticipation and return are independent. A long-legged archer
// can share a bow with a skeleton without acquiring the skeleton's gait.
// Nothing here advances a clock. Attack contact is always the firing tick.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const {sin,cos,abs,min,max,PI}=Math;
const cache=new WeakMap();
const timings={
  // Seconds to prepare, recover, pause on contact, fraction of the
  // anticipation used to gather weight before moving towards the target.
  slash:[.32,.36,.043,.70], chop:[.42,.45,.066,.74], knife:[.175,.205,.027,.81],
  jab:[.31,.34,.054,.81], guard:[.28,.34,.055,.73], crush:[.60,.62,.086,.68],
  rake:[.245,.32,.038,.77], bite:[.27,.30,.063,.79], pounce:[.365,.38,.051,.77],
  coil:[.40,.34,.044,.86], sting:[.21,.29,.041,.84], dart:[.172,.19,.031,.79],
  grab:[.42,.45,.086,.65], drain:[.34,.42,.086,.79], engulf:[.44,.48,.092,.63],
  dive:[.405,.43,.05,.72], haunt:[.48,.42,.084,.64], burst:[.47,.48,.056,.72],
  tongue:[.39,.45,.071,.87], draw:[.58,.41,.045,.78], bolt:[.58,.74,.069,.80],
  pitch:[.56,.52,.049,.67], siege:[1.03,1.18,.102,.86], cast:[.55,.54,.071,.69],
  chill:[.59,.49,.083,.72], spark:[.42,.43,.039,.75], grow:[.65,.59,.09,.65],
  mend:[.40,.44,.072,.64], raise:[.66,.58,.11,.67], wail:[.75,.71,.115,.7],
  inhale:[.58,.35,.044,.72], spit:[.35,.37,.059,.76], rush:[.35,.42,.065,.71]
};
function rhythm(d){
  let result=cache.get(d);if(result)return result;
  const id=d.id,base=d.tree?.base||id,a=d.attack;
  let {gait,style,pace}=FO.walkCycle(d);
  if(id==='mouse_ratking'||id==='mouse_capybara'||id.startsWith('gator'))style='bite';
  if(id.startsWith('skunk_')&&a.type==='melee')style='rake';
  if(d.flying&&base==='mouse')style='drain';
  if(id.endsWith('_awake'))style='dive';
  switch(a.type){
    case 'melee':
      if(FO.flags.coherence?FO.bodyOf(d).guard:d.shotCatch)style='guard';
      else if(d.thrust||base==='pikeman'||id==='skel_lancer')style='jab';
      else if(a.sweep||id==='mino_axe'||id==='mino_lord')style='chop';
      else if(gait==='stamp'&&base!=='babydragon')style='crush';
      else if(base==='babydragon')style='bite';
      break;
    case 'lob':style=d.ai==='engine'?'siege':'pitch';break;
    case 'junk':style='pitch';break;
    case 'kamikaze':style='burst';break;
    case 'longshot':style='draw';break;
    case 'shout':style='wail';break;
    case 'heal':style='mend';break;
    case 'tongue':style='tongue';break;
    case 'breath':style='inhale';break;
    case 'zap':style='spark';break;
    case 'bling':style='cast';break;
    case 'shoot':
      if(base==='snake'||base==='hedgehog')style='spit';
      else if(base==='snowman'||base==='javelin'||base==='skeleton')style='pitch';
      else if(a.hitscan||id.startsWith('crossbow'))style='bolt';
      else if(a.look==='arrow'||base==='archer')style='draw';
      else if(base==='dryad')style='grow';
      else if(base==='necromancer')style='raise';
      else if(a.el==='cold')style='chill';
      else style='cast';
      break
  }
  const [lead,recover,hold,start]=timings[style];
  result={base,gait,style,lead,recover,hold,start,pace};
  cache.set(d,result);return result
}
// The contact layer and sound use the same stride as the feet. Warping
// phase inside the cycle gives a dragging leg or a hanging jump without
// changing how far a fighter travels over a complete stride.
function stride(u){
  const m=rhythm(u.def),a=u.phase*m.pace;
  switch(m.gait){
    case 'shuffle':return a+.59*(1-cos(a));
    case 'stamp':return a-.26*sin(2*a);
    case 'hop':case 'ooze':return a+.42*sin(a);
    case 'skip':return a-.38*sin(a);
    case 'stalk':return a+.22*sin(2*a);
    default:return a
  }
}
function foot(u){
  const gait=rhythm(u.def).gait;
  return Math.floor(stride(u)/(gait==='hop'||gait==='ooze'?2*PI:PI))
}
fine.rhythm=rhythm;fine.stride=stride;fine.foot=foot;
})(window.FO);
