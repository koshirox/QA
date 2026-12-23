from pathlib import Path
import sqlite3

# Читаем те же запросы, которые предлагаются в SQLite Fiddle.
sql = Path(__file__).with_name("checks.sql").read_text(encoding="utf-8-sig")
queries = []
pending = ""
for line in sql.splitlines(keepends=True):
    pending += line
    if sqlite3.complete_statement(pending):
        queries.append(pending)
        pending = ""
assert not pending.strip(), "Незавершённый запрос"
expected = [
    [("A", "42,43", 2, 100000)],
    [],
    [(50000, "42,43,44", 3, 150000)],
    [(42, "sent", "sent", "совпадает"),
     (43, "draft", "sent", "расхождение"),
     (44, "draft", None, "нет истории")]
]
labels = ["Дубли", "Без документа 43", "Группировка по amount", "История"]
assert len(queries) == len(expected)
with sqlite3.connect(":memory:") as db:
    for label, query, wanted in zip(labels, queries, expected):
        actual = db.execute(query).fetchall()
        print(label + ":", actual)
        assert actual == wanted, (label, actual, wanted)
print("Локальная самопроверка пройдена.")
