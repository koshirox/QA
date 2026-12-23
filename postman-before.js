// Сокращенный учебный пример старой логики: проверка status зависит от HTTP 200.
pm.test("HTTP 200", () => pm.response.to.have.status(200));
if (pm.response.code === 200) {
  const active = pm.request.url.query.all().filter(p => !p.disabled && p.key === "status");
  const expected = active.length === 1 ? pm.variables.replaceIn(active[0].value || "") : undefined;
  pm.test("Настройка: один допустимый status", () => {
    pm.expect(["available", "pending", "sold"].includes(expected)).to.equal(true);
  });
}
