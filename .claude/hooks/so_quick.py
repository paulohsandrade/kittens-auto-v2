"""PreToolUse: o chat principal nao le nem busca em volume; delega ao subagente quick."""
import json
import os
import re
import sys

MAX_LINHAS = 80
MAX_BYTES = 6000
BUSCA = re.compile(
    r"^\s*(cat|grep|rg|sed|awk|head|tail|find|findstr|type|gc|sls|get-content|select-string)\b",
    re.I,
)
RUNNER = re.compile(r"tools[/\\]runner[/\\](run|wait|batch)\.sh")


def motivo(dados):
    if dados.get("agent_id"):  # subagente: liberado
        return None
    tool = dados.get("tool_name", "")
    args = dados.get("tool_input") or {}
    if tool in ("Grep", "Glob"):
        return "busca em arquivos"
    if tool == "Read":
        path = args.get("file_path", "")
        if path.lower().endswith((".png", ".jpg", ".jpeg")):
            return None
        limite = args.get("limit")
        if limite:
            return None if limite <= MAX_LINHAS else f"leitura de mais de {MAX_LINHAS} linhas"
        if os.path.isfile(path) and os.path.getsize(path) > MAX_BYTES:
            return "leitura de arquivo grande inteiro"
        return None
    if tool in ("Bash", "PowerShell"):
        comando = args.get("command", "")
        if RUNNER.search(comando):
            return "rodar ou esperar o runner"
        # so o primeiro programa de cada comando; "git log | head" continua valendo
        if any(BUSCA.match(parte) for parte in re.split(r"&&|\|\||;|\n", comando)):
            return "leitura ou busca pelo terminal"
    return None


def main():
    try:
        razao = motivo(json.load(sys.stdin))
    except Exception:
        return 0  # a trava nunca deve parar o trabalho por erro dela
    if not razao:
        return 0
    print(
        f"Bloqueado no chat principal: {razao}. Chame o Agent com subagent_type 'quick' "
        "e peca so o resumo ou as linhas necessarias. Para editar, leia apenas o trecho "
        f"(offset + limit <= {MAX_LINHAS}).",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
