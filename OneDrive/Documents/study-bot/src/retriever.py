import chromadb
from dotenv import load_dotenv
load_dotenv()
from sentence_transformers import SentenceTransformer

DB_PATH = "./vector_db"
COLLECTION_NAME = "study-notes"
EMBED_MODEL_NAME = "all-MiniLM-L6-v2"

# Load once when this module is first imported so every question doesn't reload the model
_embedder = SentenceTransformer(EMBED_MODEL_NAME)
_client = chromadb.PersistentClient(path=DB_PATH)


def retrieve_notes(query: str, top_k: int = 3) -> list[dict]:
    """
    Finds the top_k most relevant note chunks for a user's question.
    """
    collection = _client.get_collection(name=COLLECTION_NAME)
    query_vec = _embedder.encode([query]).tolist()

    results = collection.query(
        query_embeddings=query_vec,
        n_results=top_k,
    )

    # ChromaDB returns nested lists (one inner list per query).
    # Since we only passed 1 query, we take index [0].
    docs = results["documents"][0]
    metas = results["metadatas"][0]
    distances = results["distances"][0]

    matches = []
    for text, meta, dist in zip(docs, metas, distances):
        matches.append(
            {
                "text": text,
                "source": meta["source"],
                "distance": round(dist, 3),
            }
        )

    return matches