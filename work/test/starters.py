"""Periksa penanda dan pelepasan jurus dua rekan lain dalam duel WebGL."""
import os
os.environ['PAGI']='1'
from hd_gl import *
import hd_gl
for number, move, target in [(5, 'Pijar Tanah','pijar'), (9,'Simpul Daun','simpul')]:
    t,req,errs=session(True)
    hd_gl.t, hd_gl.req, hd_gl.errs = t, req, errs
    frame(f'new choose choose:{number} start next next next')
    frame('observe')
    run('trainer next')
    t.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'}))")
    a=frame()
    assert a[0]=='duel'
    assert t.evaluate('jejak.state.battle.me.cast.m.name')==move
    shot(target+'-arah')
    for step in range(7):
        a=frame()
        if t.evaluate('!jejak.state.battle.me.cast'): break
    assert t.evaluate('!jejak.state.battle.me.cast')
    assert t.evaluate('jejak.state.battle.me.pet.id')==number
    assert a[0]=='duel'
    shot(target+'-lepas')
    print('OK',move)
    stop()
