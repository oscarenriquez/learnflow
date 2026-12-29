"""Extract the learner-facing plan from the supplied operational manual.
Usage: python3 generate_curriculum.py /path/to/Manual_18_meses.docx
"""
import json, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
source = Path(sys.argv[1])
with zipfile.ZipFile(source) as archive:
    root = ET.fromstring(archive.read('word/document.xml'))
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
paragraphs = [''.join(t.text or '' for t in p.findall('.//w:t', ns)).strip()
              for p in root.findall('.//w:p', ns)]
paragraphs = [p for p in paragraphs if p]
resource_pattern = re.compile(r'^(R\d{2})\s*[· ]\s*(.+?)\s*[—-]\s*(.+?)\s+(https?://\S+)')
resources = {}
for paragraph in paragraphs:
    match = resource_pattern.match(paragraph)
    if match:
        code, title, description, url = match.groups()
        resources[code] = {'code': code, 'title': title.strip(), 'description': description.strip(), 'url': url.rstrip('.,')}
week_pattern = re.compile(r'^Semana\s+(\d{2})\s*\|\s*(.+)$')
starts = [(index, int(match.group(1)), match.group(2)) for index, paragraph in enumerate(paragraphs)
          if (match := week_pattern.match(paragraph))]
weeks = []
for pos, (start, number, title) in enumerate(starts):
    end = starts[pos + 1][0] if pos + 1 < len(starts) else len(paragraphs)
    block = paragraphs[start + 1:end]
    project_line = next((s for s in block if s.startswith('Proyecto de aplicación:')), '')
    project = project_line.split('Referencias iniciales:')[0].removeprefix('Proyecto de aplicación:').strip().rstrip('.')
    question = next((s.removeprefix('Pregunta guía:').strip() for s in block if s.startswith('Pregunta guía:')), '')
    references = re.findall(r'R\d{2}', project_line.split('Referencias iniciales:')[-1].split('Resultados esperados:')[0])
    day_rows = []
    for day in DAYS:
        try:
            i = block.index(day)
            day_rows.append({'day': day, 'plan': block[i + 1], 'evidence': block[i + 2]})
        except (ValueError, IndexError):
            raise ValueError(f'Incomplete day {day} in week {number}')
    reading = []
    for line in block:
        match = re.match(r'^(R\d{2})\s+(.+?):\s+(https?://\S+)', line)
        if match:
            code, label, url = match.groups()
            if code in resources and code not in [item['code'] for item in reading]:
                reading.append({'code': code, 'title': resources[code]['title'], 'url': resources[code]['url']})
    lab = [s for s in block if s.startswith(('Caso A ', 'Caso B ', 'Comparación:', 'Cierre:', 'Síntesis aplicada:'))]
    weeks.append({'number': number, 'title': title, 'project': project, 'question': question,
                  'references': references, 'days': day_rows, 'reading': reading, 'lab': lab})
assert len(weeks) == 78 and [w['number'] for w in weeks] == list(range(1, 79))
assert all(len(w['days']) == 7 and w['reading'] for w in weeks)
output = Path(__file__).parent / 'content' / 'curriculum.json'
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps({'weeks': weeks, 'resources': resources}, ensure_ascii=False, indent=2) + '\n')
print(f'{len(weeks)} weeks, {sum(len(w["days"]) for w in weeks)} sessions, {len(resources)} resources → {output}')
