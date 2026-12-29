"""Build the LearnFlow curriculum from the elite 18-month manual.

Usage: python3 generate_curriculum.py /path/to/Manual_Ingenieria_Elite_18_meses.docx
The manual is source data; changing its table headings fails extraction explicitly.
"""

import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
DAYS = ("Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo")
DAY_EN = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
RESOURCE_CODE = re.compile(r"(?<!\w)(?:G|CS|SW|SEC|DS|P)\d{2}(?!\w)")
PHASES = (
    ("Fundamentos de alto rendimiento", "High-performance foundations"),
    ("Sistemas", "Systems"),
    ("Ingeniería de software y sistemas distribuidos", "Software engineering and distributed systems"),
    ("Ciencia de datos y Machine Learning", "Data science and machine learning"),
    ("Seguridad ofensiva y defensiva", "Offensive and defensive security"),
    ("IA segura, arquitectura y nivel staff", "Secure AI, architecture, and staff-level engineering"),
)
PROJECT_EN = {
    "P1": "Algorithms and data structures library with benchmarks",
    "P2": "Reproducible exploratory analysis (NYC TLC)",
    "P3": "HTTP server and key-value store with a WAL",
    "P4": "Production-grade simulated payments API",
    "P5": "End-to-end ML fraud detection system",
    "P6": "Purple team laboratory",
    "P7": "Capstone: secure real-time fraud detection platform",
}

# Titles are short curriculum labels, translated independently of the source document.
TITLE_EN = (
    "Assessment and professional environment",
    "Git, debugging, and testing",
    "Algorithm complexity and analysis",
    "Hashing and dynamic arrays",
    "Lists, stacks, and queues with invariants",
    "Balanced trees and heaps",
    "Graphs and shortest paths",
    "Dynamic programming and greedy algorithms",
    "Discrete mathematics and probability",
    "Linear algebra and calculus for ML",
    "Applied statistics",
    "Data with Python and SQL",
    "Introductory web security and phase assessment",
    "Data representation and C",
    "Machine-level programs (x86-64)",
    "Processes and scheduling",
    "Virtual memory",
    "Concurrency",
    "Persistence and recovery",
    "Networks I: TCP/IP and sockets",
    "Networks II: HTTP, TLS, and DNS",
    "Database internals I",
    "Database internals II",
    "Applied cryptography",
    "Systems and network security",
    "Phase assessment and P3 completion",
    "Design and complexity management",
    "Advanced testing",
    "API design",
    "API security and authentication",
    "Data and transactional patterns",
    "Hardened containers",
    "CI/CD and the supply chain",
    "Kubernetes",
    "Observability and SLOs",
    "Messaging and events",
    "Distributed systems I",
    "Consensus",
    "Phase assessment, P4, and cloud certification",
    "Regression and ML foundations",
    "Classification and validation",
    "Trees and ensembles",
    "Feature engineering and data leakage",
    "Unsupervised learning",
    "Experimentation and causality",
    "Deep learning I",
    "Deep learning II",
    "Transformers and NLP",
    "Data engineering",
    "MLOps",
    "ML security",
    "Annual assessment, P5, and ML certification",
    "Methodology and reconnaissance",
    "Advanced web I (BSCP preparation)",
    "Advanced web II and the BSCP exam",
    "Shells, transfers, services, and pivoting",
    "Privilege escalation",
    "Active Directory",
    "Binary exploitation",
    "Cloud security (AWS)",
    "Containers and Kubernetes",
    "Detection and response (purple team)",
    "AppSec: threat modeling, code review, and fuzzing",
    "Integrated simulation and professional reporting",
    "Phase assessment and the CPTS or OSCP+ exam",
    "LLM applications",
    "Evaluation of LLM systems",
    "LLM security",
    "Agents and MCP",
    "Performance engineering",
    "System design I",
    "System design II and reliability",
    "Research: read and reproduce",
    "Technical writing and communication",
    "Open-source contribution",
    "P7 capstone: integration",
    "P7 capstone: hardening and red teaming",
    "Final defense and 10-year plan",
)


def paragraphs(cell):
    return [
        text
        for para in cell.findall("./w:p", NS)
        if (text := "".join(node.text or "" for node in para.findall(".//w:t", NS)).strip())
    ]


def rows(table):
    return [[paragraphs(cell) for cell in row.findall("./w:tc", NS)]
            for row in table.findall("./w:tr", NS)]


def flatten(cell):
    return " ".join(cell).strip()


def split_items(text):
    """Keep every semicolon or sentence-sized source instruction intact."""
    return [item.strip() for item in re.split(r"\s+·\s+", text)
            if item.strip()]


def pick(items, index):
    return items[index % len(items)]


def step(kind, minutes, instruction, instruction_en=""):
    return {"kind": kind, "minutes": minutes, "instruction": instruction,
            "instruction_en": instruction_en}


def continuing_tracks(number, day_index):
    tasks, tasks_en = [], []
    if (number <= 52 and day_index in (0, 2, 6)) or (
        number >= 53 and day_index in (2, 6)
    ):
        tasks.append("Resuelve un problema de CS03 sin IA y con límite de tiempo.")
        tasks_en.append("Solve one CS03 problem without AI and under a time limit.")
    if 13 <= number <= 55 and day_index in (1, 4):
        tasks.append("Completa un laboratorio de seguridad web de SEC02.")
        tasks_en.append("Complete one SEC02 web security lab.")
    if 27 <= number <= 78 and number % 2 == 0 and day_index == 6:
        tasks.append("Lee un paper de la lista P01–P17 y anota método, supuestos y límites.")
        tasks_en.append("Read a paper from P01–P17 and record its method, assumptions, and limits.")
    return tasks, tasks_en


def daily_steps(number, day_index, topic, topic_en, study_items, workshop_items,
                deliverable, study_items_en, workshop_items_en, deliverable_en,
                example=None, example_en=None):
    day = DAYS[day_index]
    if example:
        study = example["study"]
        workshop = example["workshop"]
        closure = example["closure"]
        study_en = example_en["study"] if example_en else ""
        workshop_en = example_en["workshop"] if example_en else ""
        closure_en = example_en["closure"] if example_en else ""
    elif day_index < 5:
        study = pick(study_items, day_index)
        workshop = pick(workshop_items, day_index)
        closure = f"Registra el avance hacia el entregable: {deliverable}"
        study_en = pick(study_items_en, day_index) if study_items_en else ""
        workshop_en = pick(workshop_items_en, day_index) if workshop_items_en else ""
        closure_en = f"Record progress toward the deliverable: {deliverable_en}" if deliverable_en else ""
    elif day_index == 5:
        study = f"Repasa el recurso de la semana y los criterios de aceptación de {topic}."
        workshop = f"Integra, prueba y documenta el trabajo de la semana: {deliverable}"
        closure = f"Verifica el entregable semanal: {deliverable}"
        study_en = f"Review this week's source and the acceptance criteria for {topic_en}."
        workshop_en = f"Integrate, test, and document this week's work: {deliverable_en}" if deliverable_en else ""
        closure_en = f"Verify the weekly deliverable: {deliverable_en}" if deliverable_en else ""
    else:
        study = f"Revisa sin IA tus errores, notas y recursos de {topic}."
        workshop = f"Reconstruye de memoria el ejercicio más difícil de la semana: {pick(workshop_items, 0)}"
        closure = f"Autoevalúa tu dominio de 0 a 4 y planifica la siguiente semana. Entregable: {deliverable}"
        study_en = f"Review your errors, notes, and resources for {topic_en} without AI."
        workshop_en = (f"Reconstruct this week's hardest exercise from memory: {pick(workshop_items_en, 0)}"
                       if workshop_items_en else "")
        closure_en = (f"Score your mastery from 0 to 4 and plan next week. Deliverable: {deliverable_en}"
                      if deliverable_en else "")

    if number in (13, 26, 39, 52, 65, 78) and day_index == 6:
        result = [
            step("recall", 15, "Prepara el examen sin IA; recuerda los conceptos de esta fase y las anteriores.",
                 "Prepare for the no-AI assessment; recall this phase and earlier phases."),
            step("assessment", 45, "Examen sin IA: resuelve un problema nuevo del pilar de la fase.",
                 "No-AI exam: solve a new problem from this phase's focus."),
            step("break", 10, "Haz una pausa sin pantalla.", "Take a screen-free break."),
            step("assessment", 45, "Examen sin IA: resuelve un problema de una fase anterior.",
                 "No-AI exam: solve a problem from an earlier phase."),
            step("defense", 20, "Defiende oralmente el proyecto de la fase ante un colega o mentor si es posible.",
                 "Defend the phase project orally, ideally before a colleague or mentor."),
            step("break", 10, "Haz una segunda pausa sin pantalla.", "Take a second screen-free break."),
            step("audit", 20, "Audita el portafolio: tests, README reproducible y deudas técnicas declaradas.",
                 "Audit the portfolio: tests, reproducible README, and declared technical debt."),
            step("log", 15, "Recalifica todas las áreas 0–4; si alguna está 2 puntos bajo la meta, reserva los primeros 3 sábados de la fase siguiente para cerrarla. Registra el siguiente paso.",
                 "Re-score all areas 0–4; if any is two points below target, reserve the first three Saturdays of the next phase for it. Record the next step."),
        ]
        return {"day": day, "day_en": DAY_EN[day_index],
                "plan": " · ".join(f'{item["minutes"]} min {item["instruction"]}' for item in result),
                "evidence": f"Examen 90 min, defensa oral 20 min y evaluación de fase. {deliverable}",
                "evidence_en": f"90-minute exam, 20-minute oral defense, and phase assessment. {deliverable_en}",
                "steps": result}

    tracks, tracks_en = continuing_tracks(number, day_index)
    if tracks:
        workshop += " Pista continua: " + " ".join(tracks)
        if workshop_en:
            workshop_en += " Continuing track: " + " ".join(tracks_en)
    if number >= 40 and day_index == 6:
        closure += " Explica en inglés técnico el tema de la semana durante 10 minutos y grábalo."
        if closure_en:
            closure_en += " Explain and record this week's topic in technical English for 10 minutes."
    recall = ("Sin consultar notas, responde tres preguntas de la sesión anterior y repasa Anki."
              if day_index != 6 else
              "Sin IA ni notas, responde tres preguntas sobre lo aprendido esta semana.")
    result = [
        step("recall", 15, recall, "Recall yesterday's work from memory: answer three questions and review Anki."),
        step("study", 30, f"Estudia el material indicado y anota conceptos propios: {study}",
             f"Study the assigned source and write your own notes: {study_en}" if study_en else ""),
        step("break", 10, "Haz una pausa sin pantalla.", "Take a screen-free break."),
        step("study", 30, f"Continúa {study}; escribe un ejemplo y una pregunta que aún no puedas responder.",
             f"Continue {study_en}; write an example and one open question." if study_en else ""),
        step("workshop", 35, f"Primer intento sin IA: {workshop}",
             f"First attempt without AI: {workshop_en}" if workshop_en else ""),
        step("break", 10, "Haz una segunda pausa sin pantalla.", "Take a second screen-free break."),
        step("workshop", 30, f"Prueba, mide o explica tu solución y sus límites: {workshop}",
             f"Test, measure, or explain your solution and its limits: {workshop_en}" if workshop_en else ""),
        step("log", 20, f"Bitácora: qué funcionó, qué falló, causa y siguiente paso. Haz commit. {closure}",
             f"Log the result, failure, cause, and next step; commit. {closure_en}" if closure_en else ""),
    ]
    assert sum(item["minutes"] for item in result) == 180
    return {"day": day, "day_en": DAY_EN[day_index],
            "plan": " · ".join(f'{item["minutes"]} min {item["instruction"]}' for item in result),
            "evidence": closure, "evidence_en": closure_en, "steps": result}


def extract(source, translations=None):
    translations = translations or {}
    with zipfile.ZipFile(source) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
    tables = [rows(table) for table in root.findall(".//w:tbl", NS)]
    resources = {}
    for table in tables:
        header = [flatten(cell) for cell in table[0]]
        if header == ["Código", "Recurso", "Tipo", "Costo", "Enlace"]:
            for cells in table[1:]:
                code, title, kind, cost, url = map(flatten, cells)
                if code == "CS06":
                    url = "https://csapp.cs.cmu.edu/3e/labs.html"
                elif code == "SEC16":
                    url = "https://pentest-standard.readthedocs.io/en/master/"
                assert code not in resources and url.startswith(("http://", "https://"))
                resources[code] = {"code": code, "title": title, "description": kind,
                                   "type": kind, "cost": cost, "url": url}
        elif header == ["Código", "Referencia", "Enlace", "Semana sugerida"]:
            for cells in table[1:]:
                code, title, url, suggested = map(flatten, cells)
                assert code not in resources and url.startswith(("http://", "https://"))
                resources[code] = {"code": code, "title": title, "description": "Paper",
                                   "type": "Paper", "cost": "Gratis", "url": url,
                                   "suggested_week": suggested}
    assert len(resources) == 162, f"Expected 162 source resources, found {len(resources)}"

    project_table = next(table for table in tables if
                         [flatten(cell) for cell in table[0]] ==
                         ["Código", "Proyecto", "Semanas", "Pilares que integra"])
    projects = {flatten(row[0]): flatten(row[1]) for row in project_table[1:]}
    example_table = next(table for table in tables if
                         [flatten(cell) for cell in table[0]] ==
                         ["Día", "Estudio guiado (60 min)", "Workshop (65 min)", "Cierre"])
    example_days = {flatten(row[0]): {"study": flatten(row[1]),
                                      "workshop": flatten(row[2]),
                                      "closure": flatten(row[3])}
                    for row in example_table[1:]}
    assert set(example_days) == set(DAYS)

    weeks = []
    for table in tables:
        if [flatten(cell) for cell in table[0]] != [
            "Sem", "Tema y estudio guiado", "Workshop / ejercicios", "Entregable verificable"
        ]:
            continue
        for cells in table[1:]:
            number = int(flatten(cells[0]))
            assert len(cells[1]) >= 2 and cells[1][1].startswith("Estudio:"), number
            title, study = cells[1][0], cells[1][1][len("Estudio:"):].strip()
            workshop, deliverable = flatten(cells[2]), flatten(cells[3])
            study_items, workshop_items = split_items(study), split_items(workshop)
            assert study_items and workshop_items and deliverable
            translated = translations.get(str(number), {})
            study_en = translated.get("study_en", "")
            workshop_en = translated.get("workshop_en", "")
            deliverable_en = translated.get("deliverable_en", "")
            study_items_en = split_items(study_en) if study_en else []
            workshop_items_en = split_items(workshop_en) if workshop_en else []
            phase = (number - 1) // 13 + 1
            mentioned = list(dict.fromkeys(re.findall(r"\bP[1-7]\b", workshop + " " + deliverable)))
            if not mentioned:
                mentioned = ["P2" if 11 <= number <= 13 else f"P{min(phase + 1, 7)}"]
                if phase == 1 and number <= 10:
                    mentioned = ["P1"]
            project = " / ".join(projects[code] for code in mentioned)
            project_en = " / ".join(PROJECT_EN[code] for code in mentioned)
            ref_codes = list(dict.fromkeys(RESOURCE_CODE.findall(study + " " + workshop + " " + deliverable)))
            assert all(code in resources for code in ref_codes), (number, ref_codes)
            days_en = translated.get("days_en", [])
            if days_en:
                assert number == 36 and len(days_en) == 7, number
            days = [daily_steps(
                        number, index, title, TITLE_EN[number - 1],
                        study_items, workshop_items, deliverable,
                        study_items_en, workshop_items_en, deliverable_en,
                        example_days[DAYS[index]] if number == 36 else None,
                        days_en[index] if days_en else None)
                    for index in range(7)]
            weeks.append({
                "number": number, "phase": phase, "phase_title": PHASES[phase - 1][0],
                "phase_title_en": PHASES[phase - 1][1], "title": title,
                "title_en": TITLE_EN[number - 1], "project": project,
                "project_en": project_en,
                "question": f"¿Qué evidencia reproducible demuestra dominio de {title}?",
                "study": study, "workshop": workshop, "deliverable": deliverable,
                "study_en": study_en, "workshop_en": workshop_en,
                "deliverable_en": deliverable_en,
                "references": ref_codes, "reading": [
                    {"code": code, "title": resources[code]["title"], "url": resources[code]["url"]}
                    for code in ref_codes],
                "lab": [workshop], "days": days,
            })
    weeks.sort(key=lambda week: week["number"])
    assert len(weeks) == 78 and [week["number"] for week in weeks] == list(range(1, 79))
    assert all(len(week["days"]) == 7 for week in weeks)
    return {"weeks": weeks, "resources": resources}


if __name__ == "__main__":
    source = Path(sys.argv[1])
    output = Path(__file__).parent / "content" / "curriculum.json"
    translation_file = Path(__file__).parent / "content" / "elite_translations.json"
    translations = json.loads(translation_file.read_text()) if translation_file.exists() else {}
    curriculum = extract(source, translations)
    output.write_text(json.dumps(curriculum, ensure_ascii=False, indent=2) + "\n")
    print(f'{len(curriculum["weeks"])} weeks, 546 sessions, '
          f'{len(curriculum["resources"])} resources → {output}')
