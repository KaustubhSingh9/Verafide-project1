from src.llm_client import get_chat_reply

from src.agent.graph import build_rag_graph

rag_graph = build_rag_graph()

def ask_agentic_rag(question: str, retries: int = 0) -> str:
    result = rag_graph.invoke(
        {
            "question": question,
            "current_query": question,
            "docs": [],
            "generation": "",
            "retries": retries,
        }
    )
    print("Agentic rag being used")
    return result["generation"]+result["current_query"]

def run_chat():
    # This list IS the bot's conversation memory for the current session
    messages = [
        {
            "role": "system",
            "content": (
                "You are a helpful, concise study assistant. "
                "Explain concepts clearly with simple examples, and ask a quick "
                "check-in question when helpful."
            ),
        }
    ]

    print("Study Bot (Milestone 1) ready! Type 'exit' to quit or 'clear' to reset memory.\n")

    while True:
        user_input = input("You: ").strip()

        if not user_input:
            continue
        if user_input.lower() == "exit":
            print("Good luck studying!")
            break
        if user_input.lower() == "clear":
            # Reset memory back to just the system prompt
            messages = [messages[0]]
            print("Memory cleared!\n")
            continue

        # 1. Save what the user asked
        messages.append({"role": "user", "content": user_input})

        # 2. Send the full conversation so far to the LLM
        reply = ask_agentic_rag(user_input)

        # 3. Show the reply and save it so the bot remembers its own answers too
        print(f"\nBot: {reply}\n")
        messages.append({"role": "assistant", "content": reply})


if __name__ == "__main__":
    run_chat()