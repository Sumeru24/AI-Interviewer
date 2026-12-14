# File: `src/agents/tts_utils.py`

## 1. File Path

- Repository path: `src/agents/tts_utils.py`
- Source file line count: 101

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 7 | `import re` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 10 | Function | `prepare_text_for_tts` |
| 43 | Function | `normalize_numbers_and_symbols` |
| 57 | Function | `split_into_sentences` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Text-to-speech utility functions for natural TTS delivery.` |
| 2 | `` |
| 3 | `These utilities prepare and normalize text for better TTS pronunciation` |
| 4 | `and prosody in voice AI conversations.` |
| 5 | `"""` |
| 6 | `` |
| 7 | `import re` |
| 8 | `` |
| 9 | `` |
| 10 | `def prepare_text_for_tts(text: str) -&gt; str:` |
| 11 | `    """` |
| 12 | `    Prepare text for natural TTS delivery.` |
| 13 | `` |
| 14 | `    Based on best practices:` |
| 15 | `    - Normalize punctuation for better prosody` |
| 16 | `    - Fix common formatting issues` |
| 17 | `    - Ensure proper sentence structure` |
| 18 | `    """` |
| 19 | `    if not text:` |
| 20 | `        return text` |
| 21 | `` |
| 22 | `    # Strip whitespace` |
| 23 | `    text = text.strip()` |
| 24 | `` |
| 25 | `    # Replace colons with periods (colons can sound awkward in TTS)` |
| 26 | `    text = text.replace(":", ".")` |
| 27 | `` |
| 28 | `    # Normalize em dashes to commas (better for natural pauses)` |
| 29 | `    text = text.replace("—", ",")` |
| 30 | `    text = text.replace("–", ",")` |
| 31 | `` |
| 32 | `    # Remove multiple spaces` |
| 33 | `    while "  " in text:` |
| 34 | `        text = text.replace("  ", " ")` |
| 35 | `` |
| 36 | `    # Ensure sentences end with proper punctuation` |
| 37 | `    if text and text[-1] not in ".!?":` |
| 38 | `        text += "."` |
| 39 | `` |
| 40 | `    return text` |
| 41 | `` |
| 42 | `` |
| 43 | `def normalize_numbers_and_symbols(text: str) -&gt; str:` |
| 44 | `    """` |
| 45 | `    Normalize numbers and symbols for better TTS pronunciation.` |
| 46 | `` |
| 47 | `    This helps with:` |
| 48 | `    - Percentage pronunciation (5% -&gt; "5 percent")` |
| 49 | `    - Clean up common formatting issues` |
| 50 | `    """` |
| 51 | `    # Normalize percentages: 5% -&gt; 5 percent (for better pronunciation)` |
| 52 | `    text = re.sub(r'(\d+)%', r'\1 percent', text)` |
| 53 | `` |
| 54 | `    return text` |
| 55 | `` |
| 56 | `` |
| 57 | `def split_into_sentences(text: str, max_length: int = 200) -&gt; list[str]:` |
| 58 | `    """` |
| 59 | `    Split text into sentences for chunked delivery.` |
| 60 | `` |
| 61 | `    Shorter sentences = better TTS naturalness` |
| 62 | `    Max length ensures we don't send overly long chunks` |
| 63 | `    """` |
| 64 | `    # Split on sentence boundaries (. ! ?)` |
| 65 | `    sentences = re.split(r'([.!?]+)', text)` |
| 66 | `` |
| 67 | `    # Recombine sentences with their punctuation` |
| 68 | `    result = []` |
| 69 | `    i = 0` |
| 70 | `    while i &lt; len(sentences):` |
| 71 | `        sentence = sentences[i].strip()` |
| 72 | `        if i + 1 &lt; len(sentences):` |
| 73 | `            punctuation = sentences[i + 1]` |
| 74 | `            sentence += punctuation` |
| 75 | `            i += 2` |
| 76 | `        else:` |
| 77 | `            i += 1` |
| 78 | `` |
| 79 | `        if not sentence:` |
| 80 | `            continue` |
| 81 | `` |
| 82 | `        # If sentence is too long, split on commas or conjunctions` |
| 83 | `        if len(sentence) &gt; max_length:` |
| 84 | `            # Try splitting on commas first` |
| 85 | `            parts = re.split(r'(,+)', sentence)` |
| 86 | `            current = ""` |
| 87 | `            for part in parts:` |
| 88 | `                if len(current + part) &gt; max_length and current:` |
| 89 | `                    result.append(current.strip())` |
| 90 | `                    current = part` |
| 91 | `                else:` |
| 92 | `                    current += part` |
| 93 | `            if current:` |
| 94 | `                result.append(current.strip())` |
| 95 | `        else:` |
| 96 | `            result.append(sentence)` |
| 97 | `` |
| 98 | `    return [s.strip() for s in result if s.strip()]` |
| 99 | `` |
| 100 | `` |
| 101 | `` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
