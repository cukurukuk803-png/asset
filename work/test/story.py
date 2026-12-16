from open import *
import json
def game(t,start=1,full=True):
 t.set_default_timeout(120000)
 def do(code):return t.evaluate('()=>{let o=jejak.state,{g,mode,sim,panel,battle,focus}=o,click=k=>{let e=document.querySelector(\'[data-a="\'+k+\'"]\');if(!e)throw Error(k+document.body.innerText);e.click()};'+code+'}')
 def click(*ks):
  t.evaluate("""async ks=>{for(let k of ks){let node,n=0;while(!(node=document.querySelector('[data-a="'+k+'"]'))){if(n++>100)throw Error('tombol tidak ada '+k);await new Promise(f=>requestAnimationFrame(f))}node.click()}}""",list(ks))
 def state():print(do("return [mode,g.stage,o.A.id,g.box.length,Math.round(sim),o.weather,o.stats.triangles,o.memory,panel,o.fpsText,g.team]"))
 def wait(code):t.wait_for_function("()=>{let o=jejak.state,g=o.g;return "+code+"}")
 def travel(i):
  click('map','map:'+str(i),'travel:'+str(i));wait('o.A.id=='+str(i));state()
 def route(n=1):
  for _ in range(n):
   click('task')
   wait("!o.panel&&document.querySelector('#context [data-a=task]')&&!document.querySelector('#context [data-a=task]').innerText.includes('Ikuti')")
   click('task')
   t.wait_for_timeout(140)
 def fight():
  click('trainer','next');wait("o.mode=='duel'")
  for n in range(335):
   more=do("""
   if(!battle)return false
   let send=code=>window.dispatchEvent(new KeyboardEvent("keydown",{code}))
   if(battle.me.pet.hp<44&&g.potion)send('KeyH')
   if(battle.me.pet.hp<25&&g.team.length>1)send('KeyQ')
   for(let k of ['Digit3','Digit1','Digit2','Digit4','KeyX'])send(k)
   return true
   """)
   if not more:break
   t.wait_for_timeout(162)
  state()
 try:
  click('new','choose','choose:'+str(start),'start','next','next','next')
  click('observe','low','aim')
  for attempt in range(10):
   wait("document.querySelector('#context')?.innerText.includes('%') && (document.querySelector('[data-a=throw]').click(),!!jejak.state.pending)");wait('!o.pending')
   if do('return g.box.length>1'):click('next');break
   print('retry',attempt);click('prep','aim')
  assert do('return g.box.length')==2
  fight();click('next');click('pause','rest','sleep:6','chime:1','chime:0','chime:2','pause','save')
  state();t.reload();click('load');wait('o.mode=="roam"');state()
  assert do('return g.box.length==2&&g.stage==2')
  if not full:return
  travel(1);route();click('next');travel(3);travel(2);click('next');route(2);click('solve:0');travel(1);travel(12);travel(5);click('next');route(2);click('solve:1');travel(4);travel(9);travel(10);travel(6);click('next');route(2);click('solve:0','next')
  state();click('pause','rest','sleep:9','wake');travel(4);travel(8);travel(26);route();click('note:1','note:0','note:2');travel(29);travel(30);route();state()
  fight();wait("g.stage==8")
  route();click('note:0','note:1','note:2','next');state()
  assert do('return g.stage==9&&o.A.id===4&&mode=="roam"')
  print('epilog',do('return [g.flags,g.log,g.wins]'))
  click('pause','save');t.reload();click('load');wait('g.stage==9&&g.team.length==2');print('save epilog OK')
 except Exception as err:
  print(str(err)[:500],do('return document.body.innerText')[:450]);state();raise
if __name__=='__main__':
 t=page(True);game(t);t.close()
 for i in [5,9]:
  t=page(True);game(t,i,False);t.close()
