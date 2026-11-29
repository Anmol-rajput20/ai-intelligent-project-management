
from sentence_transformers import SentenceTransformer, util

# Load the pretrained model only once
_model = None

SIMILARITY_THRESHOLD = 0.70


def get_model():
    global _model

    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2")

    return _model



def analyze_requirements(requirements: list[str]):
    if len(requirements) < 2:
        return []

    model = get_model()

    embeddings = model.encode(
        requirements,
        convert_to_tensor=True
    )

    similarity_matrix = util.cos_sim(
        embeddings,
        embeddings
    )

    results = []

    for i in range(len(requirements)):
        for j in range(i + 1, len(requirements)):

            score = float(similarity_matrix[i][j])

            results.append({
                "requirement_1": requirements[i],
                "requirement_2": requirements[j],
                "similarity_score": round(score * 100, 2),
                "status": (
                    "Potential Duplicate"
                    if score >= SIMILARITY_THRESHOLD
                    else "Not Similar"
                )
            })

    return results
