from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

from src.agent.state import DocChunk, GraphState

MAX_RETRIES = 2
_llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite")


class Grade(BaseModel):
    relevant: bool = Field(description="True if the chunk helps answer the question")
    reason: str = Field(description="Short reason")


_grader = _llm.with_structured_output(Grade)


def retrieve_node(state: GraphState) -> dict:
    query = state["current_query"] or state["question"]
    # Replace with your actual function in src/retriever.py if named differently
    from src import retriever

    raw_results = retriever.retrieve_notes(query,4)
    chunks: list[DocChunk] = [
        {
            "content": item["text"] if isinstance(item, dict) else str(item),
            "metadata": item.get("source", {}) if isinstance(item, dict) else {},
        }
        for item in raw_results
    ]
    return {"docs": chunks, "query": query}


def grade_node(state: GraphState) -> dict:
    kept: list[DocChunk] = []
    for doc in state["docs"]:
        verdict = _grader.invoke(
            [
                HumanMessage(
                    content=(
                        f"Question: {state['question']}\n"
                        f"Chunk:\n{doc['content']}"
                    )
                )
            ]
        )
        if verdict.relevant:
            kept.append(doc)
    return {"docs": kept}


def rewrite_node(state: GraphState) -> dict:
    rewritten = _llm.invoke(
        [
            HumanMessage(
                content=(
                    "Rewrite this into a clearer search query for study notes. "
                    "Output only the rewritten query.\n"
                    f"Query: {state['query']}"
                )
            )
        ]
    ).content.strip()
    return {
        "query": rewritten or state["question"],
        "retries": state["retries"] + 1,
    }


def generate_node(state: GraphState) -> dict:
    context = "\n\n---\n\n".join(
        f"[{i+1}] {d['content']}" for i, d in enumerate(state["docs"])
    )
    resp = _llm.invoke(
        [
            HumanMessage(
                content=(
                    "Answer using ONLY the numbered notes below. Cite chunks like [1].\n\n"
                    f"Question: {state['question']}\n\nNotes:\n{context}"
                )
            )
        ]
    )
    return {"generation": resp.text}


def fallback_node(state: GraphState) -> dict:
    return {
        "generation": (
            "I couldn't find enough relevant material in your indexed notes after "
            f"{state['retries']} query rewrites to answer that safely."
        )
    }
