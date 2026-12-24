import re
import fitz

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


app = FastAPI(
    title="CareerMatch AI",
    description="AI CV and Job Matching Platform",
    version="1.0.0"
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# SKILL DATABASE
# --------------------------------------------------

SKILLS = [
    "python",
    "java",
    "javascript",
    "typescript",
    "react",
    "node.js",
    "express.js",
    "fastapi",
    "django",
    "flask",
    "html",
    "css",
    "sql",
    "mysql",
    "postgresql",
    "mongodb",
    "git",
    "github",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "machine learning",
    "deep learning",
    "artificial intelligence",
    "natural language processing",
    "scikit-learn",
    "pandas",
    "numpy",
    "rest api",
    "api development",
    "software testing",
    "unit testing",
    "pytest",
    "junit",
    "agile",
    "scrum",
    "figma",
    "ui/ux design",
    "wordpress",
    "php",
    "linux",
    "data analysis",
    "problem solving",
    "communication",
    "teamwork"
]


# --------------------------------------------------
# ROOT ENDPOINT
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "CareerMatch AI API is running successfully",
        "version": "1.0.0"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }


# --------------------------------------------------
# EXTRACT TEXT FROM PDF
# --------------------------------------------------

def extract_pdf_text(pdf_bytes):

    text = ""

    with fitz.open(stream=pdf_bytes, filetype="pdf") as document:

        for page in document:

            text += page.get_text()

    return text


# --------------------------------------------------
# CLEAN TEXT
# --------------------------------------------------

def clean_text(text):

    text = text.lower()

    text = re.sub(r"[^a-z0-9+#./ ]", " ", text)

    text = re.sub(r"\s+", " ", text)

    return text.strip()


# --------------------------------------------------
# EXTRACT SKILLS
# --------------------------------------------------

def extract_skills(text):

    cleaned_text = clean_text(text)

    found_skills = []

    for skill in SKILLS:

        escaped_skill = re.escape(skill)

        pattern = r"(?<!\w)" + escaped_skill + r"(?!\w)"

        if re.search(pattern, cleaned_text):

            found_skills.append(skill)

    return sorted(found_skills)


# --------------------------------------------------
# MATCHING ANALYSIS
# --------------------------------------------------

def calculate_matching_score(cv_text, job_description):

    documents = [
        cv_text,
        job_description
    ]

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    tfidf_matrix = vectorizer.fit_transform(documents)

    similarity = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:2]
    )[0][0]

    score = round(float(similarity) * 100, 2)

    return score


# --------------------------------------------------
# MATCH LEVEL
# --------------------------------------------------

def get_match_level(score):

    if score >= 80:

        return "Excellent Match"

    elif score >= 65:

        return "Strong Match"

    elif score >= 45:

        return "Moderate Match"

    else:

        return "Low Match"


# --------------------------------------------------
# CV ANALYSIS ENDPOINT
# --------------------------------------------------

@app.post("/api/analyze")
async def analyze_cv(

    cv_file: UploadFile = File(...),

    job_description: str = Form(...)

):

    # Validate file type

    if cv_file.content_type != "application/pdf":

        return {
            "error": "Please upload a PDF CV."
        }


    # Validate job description

    if not job_description.strip():

        return {
            "error": "Job description cannot be empty."
        }


    # Read uploaded PDF

    pdf_bytes = await cv_file.read()


    # Extract CV text

    cv_text = extract_pdf_text(pdf_bytes)


    if not cv_text.strip():

        return {
            "error": "Unable to extract text from the PDF."
        }


    # Extract skills

    cv_skills = extract_skills(cv_text)

    job_skills = extract_skills(job_description)


    # Identify matching skills

    matched_skills = sorted(
        list(set(cv_skills) & set(job_skills))
    )


    # Identify missing skills

    missing_skills = sorted(
        list(set(job_skills) - set(cv_skills))
    )


    # Calculate skill coverage

    if len(job_skills) > 0:

        skill_score = round(
            (len(matched_skills) / len(job_skills)) * 100,
            2
        )

    else:

        skill_score = 0


    # Calculate textual similarity

    similarity_score = calculate_matching_score(
        cv_text,
        job_description
    )


    # Combined matching score

    final_score = round(
        (similarity_score * 0.55) +
        (skill_score * 0.45),
        2
    )


    # Determine matching level

    match_level = get_match_level(final_score)


    # Generate recommendations

    recommendations = []


    if missing_skills:

        recommendations.append(
            "Consider demonstrating relevant experience "
            "with the missing skills identified in the report."
        )


    if final_score < 65:

        recommendations.append(
            "Review your CV and make sure your relevant "
            "experience and projects are clearly described."
        )


    if not recommendations:

        recommendations.append(
            "Your CV demonstrates a strong alignment "
            "with the job description."
        )


    # Return response

    return {

        "success": True,

        "matching_score": final_score,

        "match_level": match_level,

        "similarity_score": similarity_score,

        "skill_coverage_score": skill_score,

        "cv_skills": cv_skills,

        "job_skills": job_skills,

        "matched_skills": matched_skills,

        "missing_skills": missing_skills,

        "recommendations": recommendations,

        "cv_word_count": len(cv_text.split()),

        "job_description_word_count": len(
            job_description.split()
        )

    }