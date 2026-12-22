[Prerequisites](#prerequisites) [Installation](#install) [Configuration](#configure) [Providers and models](#providers) [Launching](#launch) [Interactive CLI](#cli) [Approvals and safety](#safety) [Troubleshooting](#troubleshooting)

# CRAFT setup and usage guide

**CRAFT** (Coding and Reasoning Agent for Technical Tasks) is a controlled-autonomy software engineering CLI agent with a bundled Java 25 runtime and embedded local persistence.

## 1. Prerequisites

**End-user portable CLI (Windows x64):** no separate Java/JDK or PostgreSQL installation is required.

Choose at least one model provider:

- **Ollama (local):** [Ollama](https://ollama.com) running locally (default `http://localhost:11434`) with a pulled model such as `llama3.2` or `qwen2.5-coder`.
- **Google Gemini (hosted):** a Google AI Studio API key (`GEMINI_API_KEY`).
- **OpenAI (hosted):** an OpenAI API key (`OPENAI_API_KEY`).

## 2. Installation (portable Windows x64 ZIP)

1. Download `craft-0.0.1-SNAPSHOT-windows-x64.zip`.
2. Extract it to a folder of your choice (e.g. `C:\Tools\craft`).
3. Verify the launcher works using the bundled Java 25 runtime:

```
cd C:\Tools\craft\craft-0.0.1-SNAPSHOT-windows-x64
.\bin\craft.bat --version
```

## 3. First-time configuration

User configuration, the embedded H2 database and logs are stored outside the application directory under `CRAFT_HOME` (default `%USERPROFILE%\.craft` on Windows, `~/.craft` on Linux/macOS):

| Path under CRAFT_HOME | Contents |
| --- | --- |
| `config.properties` | Saved provider, model and API key (owner-only permissions) |
| `data/craft-db.mv.db` | Embedded H2 database: execution history, approvals, project context |
| `logs/craft.log` | Application logs |

### Option A: interactive setup (`/config`)

Launch CRAFT:

```
.\bin\craft.bat
```

At `Run first-time provider setup now? [y/N]:` enter `y` (or run `/config` anytime). Choose your provider (`OLLAMA`, `OPENAI` or `GEMINI`), model, and API key or Ollama URL. After saving a new OpenAI or Gemini key, exit:

```
/exit
```

Then relaunch:

```
.\bin\craft.bat
```

**Important:** provider clients read their API keys at startup. You must `/exit` and relaunch after saving a new `OPENAI` or `GEMINI` key via first-time setup or `/config`.

### Option B: environment variables

Set your API key or Ollama URL before launching.

```
# Gemini
$env:GEMINI_API_KEY = "AIza..."
.\bin\craft.bat --provider GEMINI --workspace C:\path\to\your\project

# OpenAI
$env:OPENAI_API_KEY = "sk-..."
.\bin\craft.bat --provider OPENAI --workspace C:\path\to\your\project

# Ollama
.\bin\craft.bat --provider OLLAMA --model llama3.2 --workspace C:\path\to\your\project
```

## 4. Supported providers and default models

| Provider | Default model | Default allowlist | Required config |
| --- | --- | --- | --- |
| `OLLAMA` (default) | `llama3.2` | `llama3.2`, `qwen2.5-coder` | `OLLAMA_BASE_URL` (default `http://localhost:11434`) |
| `GEMINI` | `gemini-2.5-flash` | `gemini-2.5-flash`, `gemini-2.5-pro` | `GEMINI_API_KEY` |
| `OPENAI` | `gpt-4o-mini` | `gpt-4o-mini`, `gpt-4o`, `gpt-4.1-mini`, `gpt-4.1` | `OPENAI_API_KEY` |

## 5. Launching CRAFT

### Interactive mode

```
.\bin\craft.bat --workspace C:\Work\my-java-project
```

### Single-objective (one-shot) mode

```
.\bin\craft.bat --provider GEMINI --workspace C:\Work\my-java-project --objective "Inspect the project and explain its architecture"
```

### CLI options

| Flag | Description | Default |
| --- | --- | --- |
| `-w, --workspace <path>` | Authorize a local project directory | Prompted at startup |
| `-p, --provider <name>` | Select `OPENAI`, `OLLAMA` or `GEMINI` | `OLLAMA` (or saved config) |
| `-m, --model <name>` | Model for the active provider | Provider default |
| `--max-steps <n>` | Maximum agent steps per execution | `10` |
| `--timeout <seconds>` | Overall execution timeout | `120` |
| `-o, --objective <text>` | Run one coding objective and exit | Interactive mode |
| `-v, --version` | Print CLI and Java runtime version | — |
| `-h, --help` | Print help and exit | — |

## 6. Using the interactive CLI

### Slash commands

| Command | Description |
| --- | --- |
| `/workspace [path]` | Show or authorize the project directory |
| `/provider [OPENAI\|OLLAMA\|GEMINI]` | Show or switch the AI provider |
| `/model [name\|default]` | Show or switch the model |
| `/config` | Run the provider/credential setup wizard |
| `/limits [steps] [seconds]` | Show or update `maxSteps` and `timeout` |
| `/history` | List recent persisted executions |
| `/resume <executionId>` | Resume a paused `AWAITING_APPROVAL` execution |
| `/status` | Show workspace, provider, model, limits and paths |
| `/version` | Show CLI version |
| `/new` | Start a fresh session context |
| `/help` | Show available commands |
| `/exit` or `/quit` | Exit the CLI |

### Entering objectives

For a single line, type your request and press Enter:

```
craft [my-project]> Inspect the codebase and add unit tests for UserService
```

For multiple lines, put `"""` on the first and last lines so the whole block runs as one objective:

```
craft [my-project]> """
... Inspect the existing Java project and implement an EmailValidator utility.
... Requirements:
... 1. Add EmailValidator.isValid(String email).
... 2. Add unit tests and run the test suite.
... """
```

## 7. Approvals and safety controls

**Workspace confinement:** CRAFT can only read, search, edit or run commands inside the authorized `--workspace` directory.

**Human-in-the-loop approvals:** mutating operations (`create_file`, `write_file`, `append_file`, `edit_file`) and non-verification `run_command` calls pause in `AWAITING_APPROVAL` and prompt you:

y Approve this operation n Deny this operation a Approve all pending operations in the current batch q Leave pending and pause (resume later with `/resume <executionId>`, even after restarting)

**Unsupported:** CRAFT does not delete files or simulate deletion through edits.

## 8. Troubleshooting

- **Slow local Ollama timeouts:** raise the timeout (`/limits 10 300` or `--timeout 300`) and make sure the model is pulled (`ollama pull llama3.2`).
- **Key saved via `/config` not active:** restart `craft.bat` once after saving a new OpenAI or Gemini key.
- **Invalid `CRAFT_HOME` error on startup:** point `CRAFT_HOME` to a writable directory, not an existing file.