/* Glovebox Diagnose: what the person can tap to describe a problem.
   GROUPS: k = key (saved in the database, never rename), n = name, i = icon, s = the things it can do.
   A symptom: [key, label, what to do right now if it is dangerous]. x = fuels it does not apply to.
   FLASH: lights that mean something else when they flash. MUST: how careful the verdict has to be at least when a light is on
   (2 don't drive, 1 fix soon, 0 fine), whatever Claude says. */
const Faults=(()=>{
const EV=['ev'];
const GROUPS=[
 {k:'noise',n:'Noise',i:'sound',s:[['n1','Squeal or squeak'],['n2','Grinding'],['n3','Clunk or knock'],['n4','Clicking or ticking'],['n5','Rattle'],['n6','Hum that grows with speed'],['n7','Hiss']]},
 {k:'start',n:'Starting',i:'key',s:[['s1','Cranks but won’t start'],['s2','Just clicks'],['s3','Nothing at all'],['s4','Slow to start'],['s5','Starts, then dies']]},
 {k:'run',n:'Engine',i:'engine',s:[['r1','Rough idle',0,EV],['r2','Stalls',0,EV],['r3','Hesitates or jerks'],['r4','Low on power'],['r5','Uses more gas',0,EV],['r6','Running hot','Turn the heater to full hot, pull over and shut the engine off. Never open a hot radiator cap.']]},
 {k:'brake',n:'Brakes',i:'brakes',s:[['b1','Soft or sinking pedal','Don’t drive it. A pedal that sinks can mean the brakes are about to fail. Have it towed.'],['b2','Takes longer to stop','Don’t drive it until the brakes have been checked.'],['b3','Shakes when braking'],['b4','Pulls to one side when braking'],['b5','Parking brake won’t hold']]},
 {k:'steer',n:'Steering and ride',i:'wheel',s:[['t1','Pulls to one side'],['t2','Vibrates at speed'],['t3','Hard to turn'],['t4','Loose or wandering','Don’t drive it until someone has looked underneath. A steering or suspension joint may be coming apart.'],['t5','Bouncy over bumps'],['t6','Tire keeps losing air']]},
 {k:'shift',n:'Shifting',i:'trans',s:[['h1','Slips or revs up',0,EV],['h2','Jerky shifts',0,EV],['h3','Shudders pulling away'],['h4','Slow to go into gear'],['h5','Won’t go into gear']]},
 {k:'leak',n:'Leak or smoke',i:'oil',s:[['l1','Clear water'],['l2','Green, pink or blue'],['l3','Brown or black',0,EV],['l4','Red'],['l5','White smoke from the back',0,EV],['l6','Blue smoke from the back',0,EV],['l7','Black smoke from the back',0,EV],['l8','Smoke from under the hood','Pull over, switch it off and get everyone well away. Leave the hood shut. If you see flames, call 911.']]},
 {k:'smell',n:'Smell',i:'cabin',s:[['m1','Gas','Park outside, away from flames, and don’t start it again until the leak is found.',EV],['m2','Burning oil',0,EV],['m3','Burning rubber'],['m4','Burning plastic or wires','Pull over, switch it off and get out. If you see smoke, stay well away and call 911.'],['m5','Sweet, like syrup'],['m6','Rotten eggs',0,EV],['m7','Musty from the vents'],['m8','Exhaust inside the car','Open every window and don’t drive it. Exhaust carries carbon monoxide, which can knock you out before you notice.',EV]]},
 {k:'elec',n:'Electrical',i:'bolt',s:[['e1','Battery keeps dying'],['e2','Lights dim or flicker'],['e3','Something stopped working'],['e4','Windows or locks'],['e5','Screen or radio'],['e6','Won’t charge',0,['gas','diesel','hybrid']]]},
 {k:'air',n:'Heat and A/C',i:'snow',s:[['a1','A/C blows warm'],['a2','No heat'],['a3','Weak air'],['a4','Windows fog up'],['a5','Noisy fan']]}];
const WHEN=[['cold','Cold start'],['warm','Once it’s warm'],['idle','Sitting still'],['go','Speeding up'],['fast','Highway speed'],['stop','Braking'],['turn','Turning'],['bump','Over bumps'],['wet','Rain or cold'],['some','Comes and goes'],['all','All the time']];
const SINCE=[['d','Today'],['w','This week'],['m','This month'],['y','Longer']];
const FLASH={
 engine:{sev:2,t:'A flashing light means the engine is misfiring right now.',s:'Ease off, stop when it is safe and switch it off. Driving on can ruin the catalytic converter, which costs far more than the misfire.'},
 tpms:{sev:1,t:'If it flashes for about a minute and then stays on, a tire sensor has probably failed.',s:'Check the pressures with a gauge anyway, because the car can no longer warn you.'},
 skid:{sev:0,t:'It flashes while it works, because the tires are slipping.',s:'Slow down, the road is slick. If it flashes on a dry road, that is worth looking into.'}};
const MUST={oilp:2,temp:2,brake:2,charge:1,steer:1,engine:1,tpms:1,abs:1,airbag:1};
return{GROUPS,WHEN,SINCE,FLASH,MUST}})();
