from typing import TypedDict, List
from langchain_core.documents import Document

class DocChunk(TypedDict):
    content: str
    metadata: dict


class GraphState(TypedDict):
    question: str
    current_query: str      # Gets updated by rewrite_query
    docs: List[Document]
    generation: str
    retry_count: int

