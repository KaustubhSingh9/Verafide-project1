from langgraph.graph import END, START, StateGraph

from src.agent.nodes import (
    MAX_RETRIES,
    fallback_node,
    generate_node,
    grade_node,
    retrieve_node,
    rewrite_node,
)
from src.agent.state import GraphState


def route_after_grade(state: GraphState) -> str:
    if state["docs"]:
        return "generate"
    if state["retries"] < MAX_RETRIES:
        return "rewrite"
    return "fallback"


def build_rag_graph():
    graph = StateGraph(GraphState)
    graph.add_node("retrieve", retrieve_node)
    graph.add_node("grade", grade_node)
    graph.add_node("rewrite", rewrite_node)
    graph.add_node("generate", generate_node)
    graph.add_node("fallback", fallback_node)

    graph.add_edge(START, "retrieve")
    graph.add_edge("retrieve", "grade")
    graph.add_conditional_edges(
        "grade",
        route_after_grade,
        {
            "generate": "generate",
            "rewrite": "rewrite",
            "fallback": "fallback",
        },
    )
    graph.add_edge("rewrite", "retrieve")
    graph.add_edge("generate", END)
    graph.add_edge("fallback", END)
    return graph.compile()
