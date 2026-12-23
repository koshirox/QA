-- 1. Дубли по исходному черновику
WITH requests(id,draft,amount) AS (VALUES (42,'A',50000),(43,'A',50000),(44,'B',50000))
SELECT draft,GROUP_CONCAT(id),COUNT(*),SUM(amount)
FROM (SELECT * FROM requests ORDER BY id)
GROUP BY draft HAVING COUNT(*) > 1;

-- 2. Контроль без дублей
WITH requests(id,draft,amount) AS (VALUES (42,'A',50000),(44,'B',50000))
SELECT draft,GROUP_CONCAT(id),COUNT(*),SUM(amount)
FROM (SELECT * FROM requests ORDER BY id)
GROUP BY draft HAVING COUNT(*) > 1;

-- 3. Неправильный ключ группировки
WITH requests(id,draft,amount) AS (VALUES (42,'A',50000),(43,'A',50000),(44,'B',50000))
SELECT amount,GROUP_CONCAT(id),COUNT(*),SUM(amount)
FROM (SELECT * FROM requests ORDER BY id)
GROUP BY amount HAVING COUNT(*) > 1;

-- 4. Сравнение с последним событием
WITH requests(id,status) AS (
  VALUES (42,'sent'),(43,'draft'),(44,'draft')
), history(request_id,step,status) AS (
  VALUES (42,1,'draft'),(42,2,'sent'),(43,1,'sent')
)
SELECT r.id,r.status,h.status,
 CASE WHEN h.request_id IS NULL THEN 'нет истории'
      WHEN h.status IS NOT r.status THEN 'расхождение'
      ELSE 'совпадает' END AS result
FROM requests r LEFT JOIN history h
 ON h.request_id=r.id AND h.step=(
  SELECT MAX(step) FROM history WHERE request_id=r.id
 ) ORDER BY r.id;
