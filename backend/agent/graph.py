"""Minimal LangGraph: single LLM node backed by Groq."""

from typing import TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import END, START, StateGraph

from agent.groq_model import SYSTEM_PROMPT, get_chat_model


class EstateState(TypedDict, total=False):
    question: str
    answer: str
    agent_steps: list


def _llm_node(state: EstateState) -> EstateState:
    llm = get_chat_model()
    if llm is None:
        return {
            "answer": (
                "I am not connected to a language model yet. Add `GROQ_API_KEY` to `backend/.env` "
                "(get a free key at https://console.groq.com/) and restart the API."
            ),
            "agent_steps": [{"node": "llm", "status": "skipped", "reason": "missing_groq_api_key"}],
        }
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=state["question"]),
    ]
    resp = llm.invoke(messages)
    text = (getattr(resp, "content", None) or "") or ""
    if isinstance(text, list):
        text = "".join(str(p) for p in text)
    return {
        "answer": str(text).strip(),
        "agent_steps": [{"node": "llm", "status": "complete", "provider": "groq"}],
    }


_builder = StateGraph(EstateState)
_builder.add_node("llm", _llm_node)
_builder.add_edge(START, "llm")
_builder.add_edge("llm", END)
estate_graph = _builder.compile()


def run_chat(question: str) -> tuple[str, list]:
    out = estate_graph.invoke({"question": question})
    return out.get("answer", ""), list(out.get("agent_steps") or [])
