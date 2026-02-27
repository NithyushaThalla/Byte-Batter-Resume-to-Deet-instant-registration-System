from flask import Flask, request, jsonify
from flask_cors import CORS
import os, re, uuid, json
import pytesseract
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

app = Flask(__name__)
CORS(app)

os.makedirs('uploads', exist_ok=True)
os.makedirs('data', exist_ok=True)

ALLOWED = {'pdf', 'png', 'jpg', 'jpeg'}

SKILLS_LIST = [
    'python','java','javascript','typescript','c++','c#','go','rust','kotlin','swift','php','ruby','scala',
    'react','react.js','vue','vue.js','angular','next.js','node.js','express','django','flask','fastapi','spring','laravel',
    'sql','mysql','postgresql','sqlite','mongodb','redis','firebase','elasticsearch','dynamodb',
    'docker','kubernetes','aws','azure','gcp','terraform','linux','git','github','gitlab','ci/cd','jenkins',
    'machine learning','deep learning','nlp','computer vision','tensorflow','keras',
    'pytorch','scikit-learn','pandas','numpy','matplotlib','opencv','hadoop','spark',
    'html','css','tailwind','bootstrap','sass','rest api','graphql','microservices',
    'figma','adobe xd','postman','jira','agile','scrum','devops','selenium','flutter',
    'c','matlab','r','excel','power bi','tableau','data analysis','data science',
]

# ── TEXT EXTRACTION ───────────────────────────────────────────

def extract_text(filepath):
    ext = filepath.rsplit('.', 1)[-1].lower()
    text = ""
    method = "unknown"
    if ext == 'pdf':
        try:
            import pdfplumber
            with pdfplumber.open(filepath) as pdf:
                for page in pdf.pages:
                    t = page.extract_text()
                    if t:
                        text += t + "\n"
            method = "pdfplumber"
        except Exception as e:
            print("pdfplumber error:", e)
        if len(text.strip()) < 50:
            try:
                import fitz
                from PIL import Image
                import io
                doc = fitz.open(filepath)
                for page in doc:
                    pix = page.get_pixmap(dpi=200)
                    img = Image.open(io.BytesIO(pix.tobytes("png")))
                    text += pytesseract.image_to_string(img) + "\n"
                doc.close()
                method = "tesseract_ocr"
            except Exception as e:
                print("OCR error:", e)
    elif ext in ['png', 'jpg', 'jpeg']:
        try:
            from PIL import Image
            img = Image.open(filepath).convert('L')
            text = pytesseract.image_to_string(img)
            method = "tesseract_ocr"
        except Exception as e:
            print("Image OCR error:", e)
    return text.strip(), method


# ── FIELD EXTRACTORS ─────────────────────────────────────────

def extract_email(text):
    m = re.search(r'[\w\.-]+@[\w\.-]+\.\w{2,4}', text)
    return m.group(0) if m else ""

def extract_phone(text):
    m = re.search(r'(\+?91[\s\-]?)?[6-9]\d{9}|(\+?\d{1,3}[\s\-]?)?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}', text)
    return m.group(0).strip() if m else ""

def extract_linkedin(text):
    # Full URL match
    m = re.search(r'(https?://)?(www\.)?linkedin\.com/in/[\w\-\.]+/?', text, re.I)
    if m:
        url = m.group(0)
        return url if url.startswith('http') else 'https://' + url
    # "LinkedIn: Sai Deepika Reddy" or "LinkedIn: username" format
    m = re.search(r'linkedin\s*[:\-]\s*([^\n—|,\-]+)', text, re.I)
    if m:
        val = m.group(1).strip()
        if val and len(val) > 2:
            slug = re.sub(r'\s+', '-', val).lower()
            return 'https://www.linkedin.com/in/' + slug
    return ""

def extract_github(text):
    # Full URL match
    m = re.search(r'(https?://)?(www\.)?github\.com/[\w\-]+/?', text, re.I)
    if m:
        url = m.group(0)
        return url if url.startswith('http') else 'https://' + url
    # "GitHub: deepikaramreddy" format
    m = re.search(r'github\s*[:\-]\s*([\w\-]+)', text, re.I)
    if m:
        val = m.group(1).strip()
        if val and len(val) > 2:
            return 'https://github.com/' + val
    return ""

def extract_name(text):
    for line in text.split('\n')[:10]:
        line = line.strip()
        words = line.split()
        if (2 <= len(words) <= 5
            and len(line) > 3
            and '@' not in line
            and not re.search(r'[\d@#\|/\\]', line)
            and not re.search(r'(?i)(resume|curriculum|vitae|cv|profile|summary|hyderabad|bangalore|mumbai)', line)):
            return line
    return ""

def extract_location(text):
    m = re.search(r'(?i)(hyderabad|bangalore|bengaluru|mumbai|delhi|chennai|pune|kolkata|noida|gurugram|gurgaon|ahmedabad|jaipur|lucknow|kochi|vizag|visakhapatnam|kurnool|nandyal|warangal|vijayawada)[,\s]*(\w+(\s\w+)?)?', text)
    if m:
        return m.group(0).strip().rstrip(',')
    return ""

def extract_skills(text):
    tl = text.lower()
    found = []
    for s in SKILLS_LIST:
        pattern = r'(?<![a-z])' + re.escape(s) + r'(?![a-z])'
        if re.search(pattern, tl):
            found.append(s.title())
    return list(dict.fromkeys(found))


# ── SECTION DETECTION ─────────────────────────────────────────

ALL_SECTION_PATTERNS = [
    r'(?i)^\s*(professional\s+)?summary|objective|about\s+me|career\s+objective',
    r'(?i)^\s*(work\s+)?experience|employment|work\s+history|professional\s+experience',
    r'(?i)^\s*internship|intern\b|training',
    r'(?i)^\s*education|academic|qualification|schooling',
    r'(?i)^\s*certif|license|credential|course|certificate',
    r'(?i)^\s*project|portfolio',
    r'(?i)^\s*(technical\s+)?skill|competenc|technolog|expertise|programming',
    r'(?i)^\s*achievement|award|honor|accomplishment',
    r'(?i)^\s*coding\s+profile|coding\s+platform|online\s+profile',
    r'(?i)^\s*language|spoken',
    r'(?i)^\s*interest|hobbi|activit',
    r'(?i)^\s*reference|declaration',
]

def is_section_header(line):
    stripped = line.strip()
    if not stripped or len(stripped) > 60:
        return False
    if stripped.isupper() and 2 <= len(stripped.split()) <= 6:
        return True
    for pat in ALL_SECTION_PATTERNS:
        if re.match(pat, stripped):
            return True
    return False

def get_section(text, pattern):
    lines = text.split('\n')
    capture, result = False, []
    for line in lines:
        if re.search(pattern, line.strip(), re.I) and len(line.strip()) < 70:
            capture = True
            continue
        if capture:
            if is_section_header(line) and not re.search(pattern, line.strip(), re.I):
                break
            result.append(line)
    return '\n'.join(result).strip()


# ── STRUCTURED EXTRACTORS ─────────────────────────────────────

def extract_education(text):
    """
    Handles resume format where college name comes BEFORE degree:
    Institute of Aeronautical Engineering, Hyderabad   2027
    B.Tech in Data Science GPA: 8.68
    """
    section = get_section(text, r'^\s*education|academic|qualification')
    if not section:
        return []

    entries = []
    degree_pat = r'(?i)(b\.?\s*tech|b\.?\s*e\.?|b\.?\s*sc|b\.?\s*com|bca|bba|m\.?\s*tech|m\.?\s*sc|mba|mca|phd|bachelor|master|diploma|higher secondary|secondary school|ssc|hsc|intermediate|10th|12th)'
    institute_pat = r'(?i)(university|college|institute|school|academy|iit|nit|bits|jntu|osmania)'

    lines = [l.strip() for l in section.split('\n') if l.strip()]
    i = 0
    while i < len(lines):
        line = lines[i]
        year_m = re.search(r'(20\d{2}|19\d{2})', line)
        year = year_m.group(0) if year_m else ""

        # Pattern: Institution line first, then degree on next line
        if re.search(institute_pat, line):
            institution = line
            degree = ""
            # Check next line for degree
            if i + 1 < len(lines) and re.search(degree_pat, lines[i+1]):
                degree = lines[i+1]
                i += 1
            elif i > 0 and re.search(degree_pat, lines[i-1]):
                degree = lines[i-1]
            entries.append({'degree': degree or line, 'institution': institution, 'year': year})

        # Pattern: Degree line directly
        elif re.search(degree_pat, line) and not any(e['degree'] == line for e in entries):
            institution = ""
            if i + 1 < len(lines) and not re.search(degree_pat, lines[i+1]):
                institution = lines[i+1]
            entries.append({'degree': line, 'institution': institution, 'year': year})

        i += 1

    # Deduplicate
    seen = set()
    unique = []
    for e in entries:
        key = e['degree'][:30]
        if key not in seen:
            seen.add(key)
            unique.append(e)
    return unique[:5]

def extract_experience(text):
    # Get both internship and experience sections
    exp_text = get_section(text, r'(work\s+)?experience|employment|professional\s+experience')
    intern_text = get_section(text, r'internship|intern\b|training')
    combined = exp_text + "\n" + intern_text

    if not combined.strip():
        return []

    entries, current = [], None
    role_pat = r'(?i)(engineer|developer|intern|analyst|designer|manager|lead|architect|consultant|scientist|trainee|associate|executive|volunteer|researcher)'
    date_pat = r'(?i)(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current|\d{4})'

    for line in [l.strip() for l in combined.split('\n') if l.strip()]:
        is_bullet = line.startswith(('•', '-', '*', '–'))
        has_role = bool(re.search(role_pat, line))
        has_date = bool(re.search(date_pat, line))
        is_short = len(line) < 120

        if (has_role or has_date) and is_short and not is_bullet:
            if current:
                entries.append(current)
            current = {'title': line, 'company': '', 'duration': '', 'description': []}
            dur = re.search(r'(\w+\.?\s*\d{4}|\d{4})\s*[-–to]+\s*(\w+\.?\s*\d{4}|present|current)', line, re.I)
            if dur:
                current['duration'] = dur.group(0)
        elif current:
            if is_bullet or len(line) > 10:
                current['description'].append(line.lstrip('•-*– '))
            elif not current['company']:
                current['company'] = line

    if current:
        entries.append(current)
    return entries[:6]

def extract_projects(text):
    section = get_section(text, r'^\s*project|portfolio')
    if not section:
        return []
    projects, current = [], None
    for line in [l.strip() for l in section.split('\n') if l.strip()]:
        is_bullet = line.startswith(('•', '-', '*', '–'))
        # Project name: short line, not a bullet, not pure tech keywords
        if not is_bullet and len(line) < 100:
            if current:
                projects.append(current)
            # Separate tech stack if on same line (e.g. "Project Name HTML, CSS, JS")
            tech_m = re.search(r'(?i)\s+(html|css|js|python|react|node|docker|java|flutter).*$', line)
            name = line[:tech_m.start()].strip() if tech_m else line
            tech = tech_m.group(0).strip() if tech_m else ''
            current = {'name': name, 'description': [], 'tech': tech}
        elif current:
            if re.search(r'(?i)^(html|css|java|python|react|node|docker|flutter|javascript)', line):
                current['tech'] = line
            else:
                current['description'].append(line.lstrip('•-*– '))
    if current:
        projects.append(current)
    return projects[:6]

def extract_certifications(text):
    # Try dedicated section first
    section = get_section(text, r'^\s*certif|certificate|credential|course')
    lines = []
    if section:
        lines = [l.strip().lstrip('•-*–0123456789. ') for l in section.split('\n') if l.strip() and len(l.strip()) > 5]

    # If nothing found, scan whole text for cert patterns
    if not lines:
        cert_pat = r'(?i)(certified|certification|certificate|internship|course|program)\s*[:\-–]?\s*([\w\s,\.\-]+?)(?:\s*\d{4})?(?:\n|$)'
        for m in re.finditer(cert_pat, text):
            val = m.group(0).strip()
            if 8 < len(val) < 100:
                lines.append(val)

    return list(dict.fromkeys(lines))[:8]

def extract_summary(text):
    section = get_section(text, r'summary|objective|about\s+me|career\s+objective|profile')
    if section and len(section) > 20:
        return section
    paragraphs = [p.strip() for p in text[:1500].split('\n\n') if len(p.strip()) > 80]
    return paragraphs[0] if paragraphs else ""


# ── MASTER PROFILE BUILDER ────────────────────────────────────

def build_profile(text, method):
    profile = {
        'name':           extract_name(text),
        'email':          extract_email(text),
        'phone':          extract_phone(text),
        'linkedin':       extract_linkedin(text),
        'github':         extract_github(text),
        'location':       extract_location(text),
        'summary':        extract_summary(text),
        'skills':         extract_skills(text),
        'experience':     extract_experience(text),
        'education':      extract_education(text),
        'certifications': extract_certifications(text),
        'projects':       extract_projects(text),
        'ocr_method':     method,
        'raw_text_length': len(text),
    }

    keys = ['name', 'email', 'phone', 'skills', 'experience', 'education', 'projects']
    filled = sum(1 for k in keys if profile.get(k))
    profile['extraction_confidence'] = round(filled / len(keys), 2)

    print("\n--- EXTRACTED PROFILE ---")
    print(f"Name: {profile['name']}")
    print(f"Email: {profile['email']}")
    print(f"Phone: {profile['phone']}")
    print(f"LinkedIn: {profile['linkedin']}")
    print(f"GitHub: {profile['github']}")
    print(f"Location: {profile['location']}")
    print(f"Skills: {profile['skills']}")
    print(f"Education entries: {len(profile['education'])}")
    print(f"Experience entries: {len(profile['experience'])}")
    print(f"Projects: {len(profile['projects'])}")
    print(f"Certifications: {len(profile['certifications'])}")
    print(f"Confidence: {profile['extraction_confidence']}")
    print("-------------------------\n")

    return profile


# ── ROUTES ───────────────────────────────────────────────────

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'DEET API running'})

@app.route('/api/resume/upload', methods=['POST'])
def upload():
    print("Upload request received!")
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    if not file.filename:
        return jsonify({'error': 'Empty filename'}), 400
    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in ALLOWED:
        return jsonify({'error': f'File type .{ext} not supported'}), 400
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join('uploads', filename)
    file.save(filepath)
    try:
        text, method = extract_text(filepath)
        if not text:
            return jsonify({'error': 'Could not extract text from file'}), 422
        print("\n--- RAW TEXT ---")
        print(text[:3000])
        print("--- END RAW TEXT ---\n")
        profile = build_profile(text, method)
        return jsonify({'success': True, 'profile': profile, 'ocr': {'method': method, 'char_count': len(text)}})
    except Exception as e:
        print("Error:", e)
        import traceback; traceback.print_exc()
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

@app.route('/api/profile/submit', methods=['POST'])
def submit():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data'}), 400
    profile_id = str(uuid.uuid4())
    record = {'_id': profile_id, **data.get('extracted', {}), **data.get('user_edits', {})}
    path = 'data/profiles.json'
    profiles = []
    if os.path.exists(path):
        with open(path) as f:
            profiles = json.load(f)
    profiles.append(record)
    with open(path, 'w') as f:
        json.dump(profiles, f, indent=2)
    return jsonify({'success': True, 'profile_id': profile_id}), 201

@app.route('/api/profile/list')
def list_profiles():
    path = 'data/profiles.json'
    if not os.path.exists(path):
        return jsonify({'total': 0, 'profiles': []})
    with open(path) as f:
        profiles = json.load(f)
    return jsonify({'total': len(profiles), 'profiles': profiles})

if __name__ == '__main__':
    print("\n✅ DEET Backend running at http://localhost:5000")
    print("   Health check: http://localhost:5000/api/health\n")
    app.run(debug=True, port=5000)