import json
import re

def clean_wiki_text_v2(text):
    if not text:
        return ''
    t = text
    # Standardize HTML breaks
    t = re.sub(r'<br\s*/?>', '\n', t, flags=re.IGNORECASE)
    
    # Specific known templates
    t = re.sub(r'\{\{Draw\}\}', 'draw', t, flags=re.IGNORECASE)
    t = re.sub(r'\{\{Draw\|(\d+)\}\}', r'draw \1', t, flags=re.IGNORECASE)
    t = re.sub(r'\{\{Ener Charge\|?(\d+)?\}\}', lambda m: f"Ener Charge {m.group(1) or '1'}", t, flags=re.IGNORECASE)
    t = re.sub(r'\{\{Ability\|([^\}]+)\}\}', r'[\1]', t)
    t = re.sub(r'\{\{Keyword\|([^\}]+)\}\}', r'[\1]', t)
    t = re.sub(r'\{\{Action\}\}', '[Action]', t)
    t = re.sub(r'\{\{Auto\}\}', '[Auto]', t)
    t = re.sub(r'\{\{Constant\}\}', '[Constant]', t)
    t = re.sub(r'\{\{Guard\}\}', '[Guard]', t)
    t = re.sub(r'\{\{Multi Ener\}\}', '[Multi Ener]', t)
    t = re.sub(r'\{\{Exceed\|(\d+)\}\}', r'Exceed \1', t)
    t = re.sub(r'\{\{Recollect\|([^\}]+)\}\}', r'[Recollect: \1]', t)
    t = re.sub(r'\{\{1/Game\|?(\d+)?\}\}', '[1/Game]', t)
    t = re.sub(r'\{\{1/Turn\|?(\d+)?\}\}', '[Turn 1]', t)
    t = re.sub(r'\{\{Twice\|?(\d+)?\}\}', '[Turn 2]', t)
    t = re.sub(r'\{\{Once\|?(\d+)?\}\}', '[Turn 1]', t)
    t = re.sub(r'\{\{Down\}\}', '(Down)', t)
    t = re.sub(r'\{\{Up\}\}', '(Up)', t)
    t = re.sub(r'\{\{Shadow\}\}', '[Shadow]', t)
    t = re.sub(r'\{\{Assassin\}\}', '[Assassin]', t)
    t = re.sub(r'\{\{Lancer\}\}', '[Lancer]', t)
    t = re.sub(r'\{\{Double Crush\}\}', '[Double Crush]', t)
    t = re.sub(r'\{\{Life Burst\}\}', '[Life Burst]:', t)
    t = re.sub(r'\{\{Lrig Barrier\}\}', '[LRIG Barrier]', t, flags=re.IGNORECASE)
    t = re.sub(r'\{\{Signi Barrier\}\}', '[SIGNI Barrier]', t, flags=re.IGNORECASE)
    
    # Class template
    t = re.sub(r'\{\{Class\|([^\}]+)\}\}', r'<\1>', t)
    
    # Colors
    t = re.sub(r'\{\{W\|?(\d+)?\}\}', lambda m: f"White({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{R\|?(\d+)?\}\}', lambda m: f"Red({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{U\|?(\d+)?\}\}', lambda m: f"Blue({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{G\|?(\d+)?\}\}', lambda m: f"Green({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{B\|?(\d+)?\}\}', lambda m: f"Black({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{C\|?(\d+)?\}\}', lambda m: f"Colorless({m.group(1) or '1'})", t)
    t = re.sub(r'\{\{White\}\}', 'White', t)
    t = re.sub(r'\{\{Red\}\}', 'Red', t)
    t = re.sub(r'\{\{Blue\}\}', 'Blue', t)
    t = re.sub(r'\{\{Green\}\}', 'Green', t)
    t = re.sub(r'\{\{Black\}\}', 'Black', t)
    t = re.sub(r'\{\{Colorless\}\}', 'Colorless', t)
    t = re.sub(r'\{\{Cost\|([^\|\}]+)\|?([^\}]+)?\}\}', lambda m: f"{m.group(1)} x{m.group(2) or '1'}", t)
    
    # Remove remaining templates
    t = re.sub(r'\{\{[^\}]+\}\}', '', t)
    
    # Links [[Page|Label]] -> Label, [[Page]] -> Page
    t = re.sub(r'\[\[(?:[^\]\|]+\|)?([^\]]+)\]\]', r'\1', t)
    
    # HTML tags
    t = re.sub(r'<[^>]+>', '', t)
    
    # Bold / italic quotes
    t = re.sub(r"'''?", '', t)
    
    # Clean up double spaces
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n +', '\n', t)
    t = re.sub(r' +\n', '\n', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    return t.strip()

wt = '''{{Recollect|Four or more}} [[Target]] [[center]] [[LRIG]] on your [[field]] gain. <br>"{{Ability|Action}} {{Exceed|1}}: {{Draw}} two [[card]]s. This turn, your opponent cannot {{Keyword|Guard}} unless they pay an additional {{C}}. <br> {{Ability|Action}} {{Exceed|1}}: You gain a {{Keyword|LRIG Barrier}} <br> {{Ability|Action}} {{Exceed|2}}: [[Target]] [[LRIG]] on your [[field]] gain "{{Ability|Auto}} {{Twice|1}}: When this [[attack]]s, [[up]] this [[LRIG]], and this [[LRIG]] loses its other [[abilities]] until end of turn." until end of turn.'''

print('Result for Blade World:')
print(clean_wiki_text_v2(wt))

