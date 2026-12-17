"""Regression test for terrain telegraphs and active pet changes, SUITE=1."""
from open import *
t=b.new_page(offline=True)
t.set_default_timeout(180000)
t.add_init_script("for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{}")
t.goto(pathlib.Path('test/suite.html').resolve().as_uri())
t.wait_for_function('()=>window.jejak!=null')
t.evaluate("()=>{for(let k of ['new','choose','start','next','next','next'])document.querySelector('[data-a='+k+']').click()}")
print(t.evaluate('geometryChecks()'))
