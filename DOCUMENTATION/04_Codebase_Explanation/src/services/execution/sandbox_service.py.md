# File: `src/services/execution/sandbox_service.py`

## 1. File Path

- Repository path: `src/services/execution/sandbox_service.py`
- Source file line count: 333

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import asyncio` |
| 4 | `import logging` |
| 5 | `import tarfile` |
| 6 | `import io` |
| 7 | `import uuid` |
| 8 | `from pathlib import Path` |
| 9 | `from typing import Optional, Dict, Any` |
| 10 | `from enum import Enum` |
| 13 | `import docker` |
| 20 | `from src.core.config import settings` |
| 174 | `import time` |
| 269 | `import time` |
| 270 | `import subprocess` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 25 | Class | `Language` |
| 32 | Class | `ExecutionResult` |
| 35 | Function | `__init__` |
| 50 | Function | `to_dict` |
| 62 | Class | `SandboxService` |
| 65 | Function | `__init__` |
| 85 | Function | `_get_language_image` |
| 93 | Function | `_prepare_code_files` |
| 111 | Async function | `execute_code` |
| 164 | Function | `_execute_in_container` |
| 265 | Async function | `_execute_fallback` |
| 325 | Async function | `health_check` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Sandbox service for secure code execution in isolated containers."""` |
| 2 | `` |
| 3 | `import asyncio` |
| 4 | `import logging` |
| 5 | `import tarfile` |
| 6 | `import io` |
| 7 | `import uuid` |
| 8 | `from pathlib import Path` |
| 9 | `from typing import Optional, Dict, Any` |
| 10 | `from enum import Enum` |
| 11 | `` |
| 12 | `try:` |
| 13 | `    import docker` |
| 14 | `    DOCKER_AVAILABLE = True` |
| 15 | `except ImportError:` |
| 16 | `    DOCKER_AVAILABLE = False` |
| 17 | `    logging.warning(` |
| 18 | `        "Docker SDK not available. Sandbox service will be limited.")` |
| 19 | `` |
| 20 | `from src.core.config import settings` |
| 21 | `` |
| 22 | `logger = logging.getLogger(__name__)` |
| 23 | `` |
| 24 | `` |
| 25 | `class Language(str, Enum):` |
| 26 | `    """Supported programming languages."""` |
| 27 | `` |
| 28 | `    PYTHON = "python"` |
| 29 | `    JAVASCRIPT = "javascript"` |
| 30 | `` |
| 31 | `` |
| 32 | `class ExecutionResult:` |
| 33 | `    """Result of code execution."""` |
| 34 | `` |
| 35 | `    def __init__(` |
| 36 | `        self,` |
| 37 | `        stdout: str = "",` |
| 38 | `        stderr: str = "",` |
| 39 | `        exit_code: int = 0,` |
| 40 | `        execution_time_ms: float = 0.0,` |
| 41 | `        error: Optional[str] = None,` |
| 42 | `    ):` |
| 43 | `        self.stdout = stdout` |
| 44 | `        self.stderr = stderr` |
| 45 | `        self.exit_code = exit_code` |
| 46 | `        self.execution_time_ms = execution_time_ms` |
| 47 | `        self.error = error` |
| 48 | `        self.success = exit_code == 0 and error is None` |
| 49 | `` |
| 50 | `    def to_dict(self) -&gt; Dict[str, Any]:` |
| 51 | `        """Convert to dictionary."""` |
| 52 | `        return {` |
| 53 | `            "stdout": self.stdout,` |
| 54 | `            "stderr": self.stderr,` |
| 55 | `            "exit_code": self.exit_code,` |
| 56 | `            "execution_time_ms": self.execution_time_ms,` |
| 57 | `            "success": self.success,` |
| 58 | `            "error": self.error,` |
| 59 | `        }` |
| 60 | `` |
| 61 | `` |
| 62 | `class SandboxService:` |
| 63 | `    """Service for executing code in isolated Docker containers."""` |
| 64 | `` |
| 65 | `    def __init__(self):` |
| 66 | `        """Initialize sandbox service."""` |
| 67 | `        self.docker_client = None` |
| 68 | `        self.timeout_seconds = settings.SANDBOX_TIMEOUT_SECONDS` |
| 69 | `        self.memory_limit = settings.SANDBOX_MEMORY_LIMIT` |
| 70 | `        self.cpu_limit = settings.SANDBOX_CPU_LIMIT` |
| 71 | `` |
| 72 | `        if DOCKER_AVAILABLE:` |
| 73 | `            try:` |
| 74 | `                self.docker_client = docker.from_env()` |
| 75 | `                self.docker_client.ping()` |
| 76 | `            except Exception as e:` |
| 77 | `                logger.warning(f"Failed to initialize Docker client: {e}")` |
| 78 | `                logger.warning(` |
| 79 | `                    "Sandbox service will use fallback execution (less secure)")` |
| 80 | `                self.docker_client = None` |
| 81 | `        else:` |
| 82 | `            logger.warning(` |
| 83 | `                "Docker SDK not installed. Install with: pip install docker")` |
| 84 | `` |
| 85 | `    def _get_language_image(self, language: Language) -&gt; str:` |
| 86 | `        """Get Docker image for language."""` |
| 87 | `        images = {` |
| 88 | `            Language.PYTHON: "python:3.11-slim",` |
| 89 | `            Language.JAVASCRIPT: "node:20-slim",` |
| 90 | `        }` |
| 91 | `        return images.get(language, "python:3.11-slim")` |
| 92 | `` |
| 93 | `    def _prepare_code_files(` |
| 94 | `        self, code: str, language: Language, files: Optional[Dict[str, str]] = None` |
| 95 | `    ) -&gt; Dict[str, str]:` |
| 96 | `        """Prepare code files for execution."""` |
| 97 | `        files_dict = files or {}` |
| 98 | `` |
| 99 | `        if language == Language.PYTHON:` |
| 100 | `            main_file = "main.py"` |
| 101 | `        elif language == Language.JAVASCRIPT:` |
| 102 | `            main_file = "main.js"` |
| 103 | `        else:` |
| 104 | `            main_file = "main.py"` |
| 105 | `` |
| 106 | `        if main_file not in files_dict:` |
| 107 | `            files_dict[main_file] = code` |
| 108 | `` |
| 109 | `        return files_dict` |
| 110 | `` |
| 111 | `    async def execute_code(` |
| 112 | `        self,` |
| 113 | `        code: str,` |
| 114 | `        language: Language = Language.PYTHON,` |
| 115 | `        files: Optional[Dict[str, str]] = None,` |
| 116 | `        timeout_seconds: Optional[int] = None,` |
| 117 | `        memory_limit: Optional[str] = None,` |
| 118 | `        cpu_limit: Optional[str] = None,` |
| 119 | `    ) -&gt; ExecutionResult:` |
| 120 | `        """` |
| 121 | `        Execute code in isolated container.` |
| 122 | `` |
| 123 | `        Args:` |
| 124 | `            code: Code to execute` |
| 125 | `            language: Programming language` |
| 126 | `            files: Additional files (filename -&gt; content)` |
| 127 | `            timeout_seconds: Execution timeout` |
| 128 | `            memory_limit: Memory limit (e.g., "128m")` |
| 129 | `            cpu_limit: CPU limit (e.g., "0.5")` |
| 130 | `` |
| 131 | `        Returns:` |
| 132 | `            ExecutionResult with stdout, stderr, exit_code, etc.` |
| 133 | `        """` |
| 134 | `        timeout = timeout_seconds or self.timeout_seconds` |
| 135 | `        memory = memory_limit or self.memory_limit` |
| 136 | `        cpu = cpu_limit or self.cpu_limit` |
| 137 | `` |
| 138 | `        if self.docker_client is None:` |
| 139 | `            logger.warning("Using fallback execution (Docker not available)")` |
| 140 | `            return await self._execute_fallback(code, language, timeout)` |
| 141 | `` |
| 142 | `        code_files = self._prepare_code_files(code, language, files)` |
| 143 | `        image = self._get_language_image(language)` |
| 144 | `` |
| 145 | `        try:` |
| 146 | `            loop = asyncio.get_event_loop()` |
| 147 | `            result = await loop.run_in_executor(` |
| 148 | `                None,` |
| 149 | `                self._execute_in_container,` |
| 150 | `                code_files,` |
| 151 | `                language,` |
| 152 | `                image,` |
| 153 | `                timeout,` |
| 154 | `                memory,` |
| 155 | `                cpu,` |
| 156 | `            )` |
| 157 | `            return result` |
| 158 | `        except Exception as e:` |
| 159 | `            logger.error(f"Error executing code: {e}", exc_info=True)` |
| 160 | `            return ExecutionResult(` |
| 161 | `                error=f"Execution failed: {str(e)}", exit_code=1` |
| 162 | `            )` |
| 163 | `` |
| 164 | `    def _execute_in_container(` |
| 165 | `        self,` |
| 166 | `        files: Dict[str, str],` |
| 167 | `        language: Language,` |
| 168 | `        image: str,` |
| 169 | `        timeout: int,` |
| 170 | `        memory: str,` |
| 171 | `        cpu: str,` |
| 172 | `    ) -&gt; ExecutionResult:` |
| 173 | `        """Execute code in Docker container (synchronous)."""` |
| 174 | `        import time` |
| 175 | `` |
| 176 | `        start_time = time.time()` |
| 177 | `        container = None` |
| 178 | `` |
| 179 | `        try:` |
| 180 | `            if language == Language.PYTHON:` |
| 181 | `                command = ["python", "/workspace/main.py"]` |
| 182 | `            elif language == Language.JAVASCRIPT:` |
| 183 | `                command = ["node", "/workspace/main.js"]` |
| 184 | `            else:` |
| 185 | `                command = ["python", "/workspace/main.py"]` |
| 186 | `` |
| 187 | `            container_name = f"sandbox-{uuid.uuid4().hex[:12]}"` |
| 188 | `            ` |
| 189 | `            container = self.docker_client.containers.create(` |
| 190 | `                image,` |
| 191 | `                command=command,` |
| 192 | `                name=container_name,` |
| 193 | `                working_dir="/workspace",` |
| 194 | `                mem_limit=memory,` |
| 195 | `                cpu_quota=int(float(cpu) * 100000),` |
| 196 | `                cpu_period=100000,` |
| 197 | `                network_disabled=True,` |
| 198 | `                auto_remove=False,` |
| 199 | `            )` |
| 200 | `` |
| 201 | `            tar_stream = io.BytesIO()` |
| 202 | `            with tarfile.open(fileobj=tar_stream, mode='w') as tar:` |
| 203 | `                for filename, content in files.items():` |
| 204 | `                    tarinfo = tarfile.TarInfo(name=filename)` |
| 205 | `                    content_bytes = content.encode('utf-8')` |
| 206 | `                    tarinfo.size = len(content_bytes)` |
| 207 | `                    tarinfo.mode = 0o644` |
| 208 | `                    tar.addfile(tarinfo, io.BytesIO(content_bytes))` |
| 209 | `` |
| 210 | `            tar_stream.seek(0)` |
| 211 | `            container.put_archive("/workspace", tar_stream)` |
| 212 | `` |
| 213 | `            container.start()` |
| 214 | `` |
| 215 | `            # Wait for container with timeout` |
| 216 | `            try:` |
| 217 | `                container.wait(timeout=timeout)` |
| 218 | `            except Exception as e:` |
| 219 | `                # Container timed out or error` |
| 220 | `                container.kill()` |
| 221 | `                raise` |
| 222 | `` |
| 223 | `            # Get logs` |
| 224 | `            logs = container.logs(stdout=True, stderr=True)` |
| 225 | `            stdout_logs = container.logs(stdout=True, stderr=False)` |
| 226 | `            stderr_logs = container.logs(stdout=False, stderr=True)` |
| 227 | `` |
| 228 | `            # Decode logs` |
| 229 | `            stdout = stdout_logs.decode(` |
| 230 | `                "utf-8", errors="replace") if stdout_logs else ""` |
| 231 | `            stderr = stderr_logs.decode(` |
| 232 | `                "utf-8", errors="replace") if stderr_logs else ""` |
| 233 | `` |
| 234 | `            # Get exit code` |
| 235 | `            container.reload()` |
| 236 | `            exit_code = container.attrs["State"]["ExitCode"] or 0` |
| 237 | `` |
| 238 | `            execution_time = (time.time() - start_time) * \` |
| 239 | `                1000  # Convert to ms` |
| 240 | `` |
| 241 | `            return ExecutionResult(` |
| 242 | `                stdout=stdout,` |
| 243 | `                stderr=stderr,` |
| 244 | `                exit_code=exit_code,` |
| 245 | `                execution_time_ms=execution_time,` |
| 246 | `            )` |
| 247 | `` |
| 248 | `        except Exception as e:` |
| 249 | `            execution_time = (time.time() - start_time) * 1000` |
| 250 | `            error_msg = str(e)` |
| 251 | `            if "timeout" in error_msg.lower():` |
| 252 | `                error_msg = f"Execution timed out after {timeout} seconds"` |
| 253 | `            return ExecutionResult(` |
| 254 | `                error=error_msg,` |
| 255 | `                exit_code=1,` |
| 256 | `                execution_time_ms=execution_time,` |
| 257 | `            )` |
| 258 | `        finally:` |
| 259 | `            if container:` |
| 260 | `                try:` |
| 261 | `                    container.remove(force=True)` |
| 262 | `                except Exception:` |
| 263 | `                    pass` |
| 264 | `` |
| 265 | `    async def _execute_fallback(` |
| 266 | `        self, code: str, language: Language, timeout: int` |
| 267 | `    ) -&gt; ExecutionResult:` |
| 268 | `        """Fallback execution when Docker is not available (development only)."""` |
| 269 | `        import time` |
| 270 | `        import subprocess` |
| 271 | `` |
| 272 | `        start_time = time.time()` |
| 273 | `` |
| 274 | `        try:` |
| 275 | `            if language == Language.PYTHON:` |
| 276 | `                process = await asyncio.create_subprocess_exec(` |
| 277 | `                    "python",` |
| 278 | `                    "-c",` |
| 279 | `                    code,` |
| 280 | `                    stdout=asyncio.subprocess.PIPE,` |
| 281 | `                    stderr=asyncio.subprocess.PIPE,` |
| 282 | `                )` |
| 283 | `            elif language == Language.JAVASCRIPT:` |
| 284 | `                process = await asyncio.create_subprocess_exec(` |
| 285 | `                    "node",` |
| 286 | `                    "-e",` |
| 287 | `                    code,` |
| 288 | `                    stdout=asyncio.subprocess.PIPE,` |
| 289 | `                    stderr=asyncio.subprocess.PIPE,` |
| 290 | `                )` |
| 291 | `            else:` |
| 292 | `                return ExecutionResult(` |
| 293 | `                    error=f"Unsupported language: {language}", exit_code=1` |
| 294 | `                )` |
| 295 | `` |
| 296 | `            try:` |
| 297 | `                stdout, stderr = await asyncio.wait_for(` |
| 298 | `                    process.communicate(), timeout=timeout` |
| 299 | `                )` |
| 300 | `            except asyncio.TimeoutError:` |
| 301 | `                process.kill()` |
| 302 | `                await process.wait()` |
| 303 | `                return ExecutionResult(` |
| 304 | `                    error=f"Execution timed out after {timeout} seconds",` |
| 305 | `                    exit_code=1,` |
| 306 | `                    execution_time_ms=(time.time() - start_time) * 1000,` |
| 307 | `                )` |
| 308 | `` |
| 309 | `            execution_time = (time.time() - start_time) * 1000` |
| 310 | `` |
| 311 | `            return ExecutionResult(` |
| 312 | `                stdout=stdout.decode("utf-8", errors="replace"),` |
| 313 | `                stderr=stderr.decode("utf-8", errors="replace"),` |
| 314 | `                exit_code=process.returncode or 0,` |
| 315 | `                execution_time_ms=execution_time,` |
| 316 | `            )` |
| 317 | `` |
| 318 | `        except Exception as e:` |
| 319 | `            return ExecutionResult(` |
| 320 | `                error=f"Execution failed: {str(e)}",` |
| 321 | `                exit_code=1,` |
| 322 | `                execution_time_ms=(time.time() - start_time) * 1000,` |
| 323 | `            )` |
| 324 | `` |
| 325 | `    async def health_check(self) -&gt; bool:` |
| 326 | `        """Check if sandbox service is healthy."""` |
| 327 | `        if self.docker_client is None:` |
| 328 | `            return False` |
| 329 | `        try:` |
| 330 | `            self.docker_client.ping()` |
| 331 | `            return True` |
| 332 | `        except Exception:` |
| 333 | `            return False` |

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
