import sys
s=open(sys.argv[1]).read()
o="""        <div class="an-chips"><span>Joints</span>${chips(m.joints, 'joint')}</div>
        ${exSection("""
assert s.count(o)==1 and 'PMC.musclePanel' not in s
s=s.replace(o,"""        <div class="an-chips"><span>Joints</span>${chips(m.joints, 'joint')}</div>
        ${typeof PMC !== 'undefined' && PMC.musclePanel && PMC.MUS[m.id] ? `<h4 style="margin:16px 0 4px">Your training</h4>${PMC.musclePanel(m.id)}` : ''}
        ${exSection(""")
open(sys.argv[2],'w').write(s)
