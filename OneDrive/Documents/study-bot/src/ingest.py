from pathlib import Path
import chromadb
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer

DB_PATH="./vector_db"
COLLECTION_NAME="study-notes"
EMBED_MODEL_NAME="all-MiniLM-L6-v2"

def load_files(notes_dir: str="./notes") -> list[dict]:
    docs=[]
    for file_path in Path(notes_dir).glob("*"):
        if file_path.suffix.lower()==".txt":
            text = file_path.read_text(encoding="utf-8")
            docs.append({"text": text, "source": file_path.name})
        elif file_path.suffix.lower() == ".pdf":
            reader = PdfReader(str(file_path))
            for page_num, page in enumerate(reader.pages, start=1):
                page_text = page.extract_text() or ""
                if page_text.strip():
                    docs.append({
                        "text": page_text,
                        "source": f"{file_path.name} (page {page_num})",
                    })
    return docs

def chunk_text(text:str, chunk_size: int =500 , overlap: int =100)->list[str]:
               chunks=[]
               start=0
               while start< len(text):
                    end=start+chunk_size
                    chunks.append(text[start:end].strip())
                    start+=chunk_size-overlap
               return [c for c in chunks if c]


def build_vector_db(notes_dir: str = "./notes"):
    docs = load_files(notes_dir)
    if not docs:
        print("No .txt or .pdf files found in ./notes!")
        return

    embedder = SentenceTransformer(EMBED_MODEL_NAME)
    client = chromadb.PersistentClient(path=DB_PATH)

    try:
        client.delete_collection(COLLECTION_NAME)
    except Exception:
        pass
    collection = client.create_collection(name=COLLECTION_NAME)

    all_chunks, all_metadatas, all_ids = [], [], []
    chunk_counter = 0

    for doc in docs:
        for chunk in chunk_text(doc["text"]):
            all_chunks.append(chunk)
            all_metadatas.append({"source": doc["source"]})
            all_ids.append(f"chunk_{chunk_counter}")
            chunk_counter += 1

    embeddings = embedder.encode(all_chunks).tolist()
    collection.add(
        ids=all_ids,
        documents=all_chunks,
        embeddings=embeddings,
        metadatas=all_metadatas,
    )
    print(f"Indexed {len(all_chunks)} chunks from {len(docs)} items into {DB_PATH}!")
    print(embeddings)

if __name__ == "__main__":
    build_vector_db()