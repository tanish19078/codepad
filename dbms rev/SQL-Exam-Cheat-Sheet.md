# SQL & MySQL Exam Cheat Sheet (Complete Syllabus)

Last-minute crammer: memorize the **syntax template** + one **example** per block. Covers Core SQL (DDL, DML, DQL, Joins, Subqueries, Set Ops, DCL, Views, Indexes) + MySQL Stored Programs (Procedures, Functions, Loops, Cursors, Error Handling, Triggers) + 2NF/3NF Normalization SQL + Transactions.

---

## 1. DDL — Table Statements

**CREATE TABLE**
```sql
CREATE TABLE IF NOT EXISTS table_name(
  column1 DataType TableConstraint DEFAULT default_value,
  column2 DataType TableConstraint ...
);
```
Basic example:
```sql
CREATE TABLE employee (
  empId INT,
  empName VARCHAR(50),
  joining DATE,
  salary INT
);
```

**ALTER TABLE — add column**
```sql
ALTER TABLE table_name ADD column DataType;
ALTER TABLE student ADD gender VARCHAR(1);
```

**ALTER TABLE — modify / drop / rename column**
```sql
ALTER TABLE table_name MODIFY column_name new_definition;
ALTER TABLE table_name DROP COLUMN column_name;
ALTER TABLE table_name RENAME COLUMN old_name TO new_name;
```

**RENAME TABLE / DROP TABLE**
```sql
ALTER TABLE table_name RENAME TO new_table_name;
DROP TABLE IF EXISTS table_name;
```

---

## 2. Constraints (very exam-heavy)

| Constraint | Syntax |
|---|---|
| PRIMARY KEY | `id INTEGER PRIMARY KEY,` |
| NOT NULL | `name VARCHAR(50) NOT NULL,` |
| UNIQUE | `email VARCHAR(50) UNIQUE,` |
| CHECK | `age INT CHECK(age > 15)` or `check (marks between 0 and 100)` |
| DEFAULT | `branch VARCHAR(10) DEFAULT 'CSE'` |
| FOREIGN KEY | `FOREIGN KEY(dept_id) REFERENCES dept(dept_id)` |
| Composite PK | `PRIMARY KEY(student_id, course_code)` |

Full combined example (page 130):
```sql
create table student_courses(
  student_id INT,
  course_code VARCHAR(10),
  dept_id INT,
  student_email VARCHAR(100) UNIQUE,
  student_name VARCHAR(80),
  marks INT,
  grade CHAR(2),
  enroll_date DATE,
  primary key(student_id, course_code),
  foreign key(dept_id) references departments(dept_id),
  check (marks between 0 and 100)
);
```

Remember: **INTEGER PRIMARY KEY = auto-increment behavior** in SQLite. UNIQUE allows one NULL, PRIMARY KEY allows none. A table has ONE primary key but MANY unique columns.

---

## 3. DML — Data Manipulation

**INSERT** (all columns / specific columns / multiple rows)
```sql
INSERT INTO table_name VALUES(v1, v2, v3);
INSERT INTO table_name (col1, col2) VALUES (v1, v2);
INSERT INTO table_name VALUES(1,'A',3), (2,'B',4);   -- multiple rows
```

**UPDATE**
```sql
UPDATE table_name SET column = value, other = val WHERE condition;
UPDATE student SET studentName = 'Sumit Sharma' WHERE rollNo = 654;
```

**DELETE**
```sql
DELETE FROM table_name WHERE condition;
DELETE FROM student WHERE branch = 'ECE';
```
(omit WHERE to delete all rows; `DELETE FROM emp WHERE salary IS NULL;`)

---

## 4. SELECT + WHERE — operators

```sql
SELECT col1, col2 FROM table WHERE condition;
SELECT * FROM table;
```

**Operators**

| Type | Symbol/Syntax |
|---|---|
| Relational | `<, <=, >, >=, =, != (or <>), ==` |
| Logical | `AND`, `OR`, `NOT` |
| Value presence | `IN ('IT','ECE','ME')`, `NOT IN (...)` |
| Range | `BETWEEN 10 AND 20`, `NOT BETWEEN` |
| Missing | `IS NULL`, `IS NOT NULL` |
| Pattern | `LIKE` with `%` (any chars) and `_` (one char) |
| Arithmetic | `+ - * / %` (in WHERE too, e.g. `marks/2 > 40` or `age%2 = 0`) |

**LIKE patterns to memorize**
```sql
LIKE 'a%'   -- starts with a
LIKE '%b'   -- ends with b
LIKE '%c%'  -- contains c
LIKE 'Dav_' -- starts 'Dav', exactly 4 chars
LIKE '_a%'  -- 2nd char is a
LIKE '_____v' -- ends with v AND exactly 6 letters
```

**Alias**
```sql
SELECT FirstName AS FName FROM Worker;
```

**DISTINCT (unique values)**
```sql
SELECT DISTINCT Department FROM Worker;
SELECT DISTINCT LENGTH(DEPARTMENT) FROM Worker;   -- unique lengths
```

---

## 5. Aggregate Functions

```sql
SELECT COUNT(*) ...                -- number of rows
SELECT SUM(marks) ...              -- total
SELECT AVG(marks) ...              -- average
SELECT MAX(marks), MIN(marks) ...  -- highest & lowest
```
Example:
```sql
SELECT COUNT(*), SUM(SALARY), AVG(SALARY) FROM employee;
SELECT count(*) FROM students WHERE stud_marks > 50;
SELECT max(stud_marks), min(stud_marks) FROM students;
```

---

## 6. GROUP BY / HAVING / ORDER BY / LIMIT

**ORDER BY (sort)** — default ASC, works on multiple columns left-to-right
```sql
SELECT * FROM table ORDER BY col1 ASC, col2 DESC;
SELECT * FROM Worker ORDER BY FirstName ASC, department DESC;
```

**GROUP BY (groups identical values)**
```sql
SELECT dept, COUNT(EmpID) FROM employee GROUP BY dept;
```

**HAVING (filters groups AFTER GROUP BY; WHERE filters rows BEFORE grouping)**
```sql
SELECT Dept, COUNT(EmpID) FROM employee GROUP BY dept HAVING dept='HR';
SELECT stud_dept, count(stud_dept) FROM students
GROUP BY stud_dept HAVING stud_dept IN ('CSE','Mechanical');
```

**LIMIT (top N)**
```sql
SELECT course_name, department, fee FROM Course
ORDER BY fee DESC, course_name ASC LIMIT 5;
```

Order of clauses (memorize!): `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...`

---

## 7. String / Number / Date Functions

**String (character) functions**
```sql
UPPER(name) / LOWER(name) / LENGTH(name)
CONCAT(fname, ' ', lname)               -- join strings
SUBSTR(name, 1, 3)                      -- substring (start, length); also SUBSTRING(fname,1,5)
REPLACE(fname, 'a', 'i')                -- replace char/string
LTRIM(name) / RTRIM(name) / TRIM(name)  -- remove spaces
LPAD(str, 20, '#') / RPAD(str, 20, '#')
INSTR('CodeQuotient','Code')            -- position of a substring (1-based)
```

**Number functions**
```sql
ROUND(135.375, 2)      -- 135.38
TRUNCATE(123.45678, 2) -- 123.45
MOD(5, 3)              -- 2
ABS(-5)                -- 5
```
Exam example:
```sql
SELECT ROUND(CGPA, 2) AS Rounded FROM students;
SELECT truncate(CGPA, 1) AS Truncated FROM students;
```

**Date functions**
```sql
DATEDIFF(date1, date2)              -- difference in days (use ABS() for absolute)
ADDDATE('2021-02-15', INTERVAL 10 DAY)
DAY(date) / MONTH(date) / YEAR(date)
DAYNAME(date) / MONTHNAME(date)
SYSDATE()                           -- current date+time
```
Exam example:
```sql
SELECT month(birthdate) AS MonthNumber FROM students;
SELECT dayname(birthdate) AS Name FROM students;
SELECT abs(datediff(birthdate,'2021-03-11')) AS DateDifference FROM students;
```

---

## 8. Joins

**CROSS JOIN (Cartesian product = all rows × all rows)**
```sql
SELECT * FROM students CROSS JOIN stud_marks;
```

**INNER JOIN (only matching rows; default JOIN)**
```sql
SELECT * FROM table1 INNER JOIN table2 ON t1.col = t2.col WHERE condition;
SELECT * FROM students INNER JOIN stud_marks ON students.roll_no = stud_marks.stud_roll
WHERE stud_marks.marks > 75;
```

**LEFT OUTER JOIN (all left rows + matching right; NULL for unmatched)**
```sql
SELECT * FROM table1 LEFT JOIN table2 ON t1.col = t2.col;
SELECT * FROM students LEFT JOIN stud_marks ON students.roll_no = stud_marks.stud_roll;
```

**NATURAL JOIN (no ON clause, auto-matches same-named columns)**
```sql
SELECT * FROM table1 NATURAL JOIN table2;
SELECT * FROM students NATURAL JOIN stud_marks WHERE marks >= 45;
```

**RIGHT OUTER JOIN (all right rows + matching left; NULL for unmatched)**
```sql
SELECT * FROM table1 RIGHT JOIN table2 ON t1.col = t2.col;
```

**FULL OUTER JOIN (all rows from both; MySQL emulates with LEFT UNION RIGHT)**
```sql
-- Standard SQL:
SELECT * FROM table1 FULL OUTER JOIN table2 ON t1.col = t2.col;
-- MySQL equivalent:
SELECT * FROM table1 LEFT JOIN table2 ON t1.col = t2.col
UNION
SELECT * FROM table1 RIGHT JOIN table2 ON t1.col = t2.col;
```

**SELF JOIN (table joined with itself using aliases)**
```sql
SELECT e.emp_name AS employee, m.emp_name AS manager
FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id;
```

---

## 9. Subqueries (Nested Queries)

Rules: subquery **must be in parentheses**, returns **one column**, use `IN` if it returns multiple rows.

```sql
SELECT col FROM table WHERE col IN (SELECT col2 FROM table2 WHERE condition);
-- one value:
select * from employee where emp_dept = (select dept_id from department where dept_name='Accounts');
-- with IN:
select teacher_name from teacher where class_id in (select class_id from class where no_of_students>35);
select stud_name from students where class_id in (select class_id from class where no_of_students>30);
```

**Correlated subquery** (inner query references the OUTER query's alias — runs once per row)
```sql
SELECT ... FROM table1 AS outer WHERE cond [= / > / < / IN]
  (SELECT expr FROM table2 WHERE x = outer.y);
```
Examples:
```sql
-- salary >= avg salary of own department
select * from employee as emp where salary >= (select AVG(salary) from employee where emp_dept=emp.emp_dept);
-- max marks per dept
select * from students as stud where stud_marks = (select max(stud_marks) from students where stud_dept=stud.stud_dept);
-- eldest per dept
select * from students as stud where stud_age = (select max(stud_age) from students where stud_dept=stud.stud_dept);
-- product price > avg price in same category
SELECT * FROM Product p1 WHERE price > (SELECT AVG(price) FROM Product p2 WHERE p2.category = p1.category)
ORDER BY category ASC, price DESC;
-- highest priced product per category
SELECT category, pname, price FROM Product p1
WHERE price = (SELECT MAX(price) FROM Product p2 WHERE p2.category = p1.category)
ORDER BY category ASC;
```

---

## 10. Triggers (MySQL Syntax — Exam Ready!)

```sql
DELIMITER $$

CREATE TRIGGER trigger_name
{BEFORE | AFTER} {INSERT | UPDATE | DELETE}
ON table_name
FOR EACH ROW
BEGIN
    -- trigger logic (use ; inside, end with END$$)
END$$

DELIMITER ;
```

**`OLD` vs `NEW` availability:**
| Event | `OLD.col` | `NEW.col` | Can run `SET NEW.col = ...`? |
|---|---|---|---|
| `INSERT` | No | Yes | Only in **`BEFORE INSERT`** |
| `UPDATE` | Yes | Yes | Only in **`BEFORE UPDATE`** |
| `DELETE` | Yes | No | No |

**1. BEFORE INSERT — sanitize incoming value**
```sql
DELIMITER $$
CREATE TRIGGER trg_student_upper
BEFORE INSERT ON students FOR EACH ROW
BEGIN
    SET NEW.name = UPPER(NEW.name);
END$$
DELIMITER ;
```

**2. BEFORE INSERT — validate & reject bad row with `SIGNAL`**
```sql
DELIMITER $$
CREATE TRIGGER trg_check_salary
BEFORE INSERT ON employees FOR EACH ROW
BEGIN
    IF NEW.salary < 10000 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Salary below minimum';
    END IF;
END$$
DELIMITER ;
```

**3. AFTER INSERT — reduce stock / insert audit log**
```sql
DELIMITER $$
CREATE TRIGGER trg_reduce_stock
AFTER INSERT ON sales FOR EACH ROW
BEGIN
    UPDATE products SET stock = stock - NEW.qty WHERE product_id = NEW.product_id;
END$$
DELIMITER ;
```

**4. AFTER UPDATE — log only when salary actually changed**
```sql
DELIMITER $$
CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON employees FOR EACH ROW
BEGIN
    IF OLD.salary <> NEW.salary THEN
        INSERT INTO salary_audit (emp_id, old_salary, new_salary)
        VALUES (NEW.emp_id, OLD.salary, NEW.salary);
    END IF;
END$$
DELIMITER ;
```

**5. AFTER DELETE — archive deleted row using `OLD`**
```sql
DELIMITER $$
CREATE TRIGGER trg_archive_student
AFTER DELETE ON students FOR EACH ROW
BEGIN
    INSERT INTO deleted_students (roll_no, name, marks)
    VALUES (OLD.roll_no, OLD.name, OLD.marks);
END$$
DELIMITER ;
```

**Drop trigger**
```sql
DROP TRIGGER IF EXISTS trigger_name;
```

---

## 11. Indexes

```sql
CREATE [UNIQUE] INDEX index_name ON table_name(column_list);
DROP INDEX [IF EXISTS] index_name;
```
Example:
```sql
CREATE INDEX stud_index ON students(roll_no);
DROP INDEX stud_index;
```
Purpose: speed up SELECT/WHERE (uses B-tree), but slows INSERT/UPDATE.

---

## 12. Views

```sql
CREATE [OR REPLACE] VIEW view_name AS SELECT ... FROM table WHERE ...;
ALTER VIEW view_name AS select_statement;   -- redefine
RENAME TABLE old_view TO new_view;          -- rename view
DROP VIEW [IF EXISTS] view_name;            -- delete view (NOT the base table data)
```
Examples:
```sql
create view student_view as
select roll_no as id, marks from students where marks > 75;

alter view student_view as
select roll_no as id, stud_name as name, marks from students where marks > 50;
```

**Calculated / Aggregate / Joined View + `WITH CHECK OPTION`**
```sql
CREATE VIEW OrderSummary AS
SELECT order_id, customer_name, product_name, quantity * unit_price AS total_amount
FROM OrderDetails;

CREATE VIEW DeptAvg AS
SELECT department, AVG(salary) AS avg_salary FROM Employee GROUP BY department;

-- WITH CHECK OPTION rejects INSERT/UPDATE through the view that violate WHERE:
CREATE VIEW HighSalary AS
SELECT emp_id, emp_name, salary FROM Employee WHERE salary > 50000
WITH CHECK OPTION;
```
Remember: Views are **virtual** (updates to base table appear immediately). Views with `GROUP BY`, aggregates, `DISTINCT`, or `UNION` are **read-only**.


---

## 13. Multi-part Exam Question Patterns (memorize these combos)

**Pattern A — avg-priced vs own-category (page 126)**
```sql
SELECT product_id, pname, category, price FROM Product p1
WHERE price > (SELECT AVG(price) FROM Product p2 WHERE p2.category = p1.category)
ORDER BY category ASC, price DESC;

select category, avg(price) as average_price from Product group by category order by category ASC;

SELECT category, pname, price FROM Product p1
WHERE price = (SELECT MAX(price) FROM Product p2 WHERE p2.category = p1.category)
ORDER BY category ASC;
```

**Pattern B — fee vs avg overall / avg per dept (page 127)**
```sql
select course_id, course_name, fee from Course
where fee > (select avg(fee) from course) order by fee ASC;

select course_id, course_name, department, fee from course c1
where fee > (select avg(fee) from course c2 where c2.department = c1.department)
order by fee desc;
```

**Pattern C — LibraryBooks full DML set (page 129)**
```sql
SELECT book_title, category, price FROM LibraryBooks
WHERE category IN ('Programming','Database') ORDER BY price DESC LIMIT 4;

SELECT category, SUM(quantity) AS total_quantity FROM LibraryBooks
GROUP BY category HAVING SUM(quantity) > 10;

UPDATE LibraryBooks SET price = price * 1.10 WHERE category = 'Database';

SELECT book_title, category, price FROM LibraryBooks
WHERE category = 'Database' ORDER BY price ASC;
```

**Pattern D — cross join + group + having (page 131)**
```sql
select r.region_name, count(*) as high_paying_jobs
from regions r cross join jobs j
where j.max_salary > 10000
group by r.region_name
having count(*)>5;
```

**Pattern E — join 3 tables + aggregate (page 132)**
```sql
SELECT d.department_name,
       COUNT(e.employee_id) AS emp_count,
       ROUND(AVG(e.salary),2) AS avg_salary,
       MAX(e.salary) AS max_salary
FROM employees e
JOIN departments d ON d.department_id = e.department_id
WHERE e.commission_pct IS NOT NULL
GROUP BY d.department_name
HAVING AVG(e.salary) > 7000
ORDER BY avg_salary DESC;
```

---

## 14. SQL Command Categories (know what each does)

| Category | Purpose | Commands |
|---|---|---|
| DDL | Define/modify database structure | `CREATE`, `ALTER`, `DROP`, `RENAME`, `TRUNCATE` |
| DML | Manipulate data | `INSERT`, `UPDATE`, `DELETE` |
| DQL | Query data | `SELECT` |
| DCL | Control access/permissions | `GRANT`, `REVOKE` |
| TCL | Manage transactions | `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

**DCL**
```sql
GRANT privilege ON object TO user;
GRANT SELECT ON employee TO ram;                -- give SELECT access on employee
REVOKE privilege ON object FROM user;
REVOKE SELECT ON employee FROM ram;             -- remove access
```
Common privileges: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `ALL`.

**TCL**
```sql
COMMIT;                              -- save the current transaction permanently
ROLLBACK;                            -- undo work since the last COMMIT
SAVEPOINT sp1;                       -- set a bookmark to roll back to
ROLLBACK TO sp1;                     -- undo only to the savepoint
```
(Not in your manual — added since these are standard exam questions.)

---

## 15. Set Operations (UNION / UNION ALL / INTERSECT / EXCEPT)

Combine result sets from two SELECTs. Rule: **both queries must return the same number of columns** with compatible data types; duplicates are removed (except UNION ALL).

| Operation | Meaning |
|---|---|
| `UNION` | Rows from both queries, duplicates removed |
| `UNION ALL` | Rows from both, duplicates kept |
| `INTERSECT` | Rows present in **both** |
| `EXCEPT` (SQLite/Postgres) or `MINUS` (Oracle) | Rows in first query **but not** in second |

```sql
SELECT city FROM students
UNION
SELECT city FROM teachers;

SELECT emp_id FROM employee
INTERSECT
SELECT emp_id FROM old_employees;

SELECT course_name FROM semester1
EXCEPT
SELECT course_name FROM semester2;     -- in sem1 but not sem2

SELECT name FROM student_a
UNION ALL
SELECT name FROM student_b;            -- keeps all duplicates
```

---
---

## 16. MySQL Stored Program Basics (`DELIMITER`, Variables, Scope, Data Types)

- **Why `DELIMITER $$`?** Stops the `mysql` CLI from ending `CREATE PROCEDURE/FUNCTION/TRIGGER` on internal `;` semicolons. Always restore `DELIMITER ;` at the end.
- **Strict `DECLARE` order inside `BEGIN ... END`:**
  1. **Variables & Conditions**
  2. **Cursors**
  3. **Handlers**
  4. **Executable statements**

```sql
DECLARE v_count INT DEFAULT 0;   -- Local variable (destroyed when proc ends)
DECLARE v_x INT;                 -- No DEFAULT → initialized to NULL (NOT 0!)
SET @total = 100;                -- Session variable (persists after CALL finishes!)
```

- **Assign from query:** `SELECT IFNULL(SUM(amount), 0) INTO v_sum FROM orders WHERE customer_id = p_id;`
- **`DECIMAL(M, D)` trap:** `M` = total digits, `D` = decimals → `DECIMAL(5, 2)` max = **`999.99`** (3 digits before `.`, 2 after).
- **Integer math:** `n DIV 10` (integer division), `n MOD 10` (remainder), `ABS(n)`, `ROUND(x, 2)`.

---

## 17. Control Flow in MySQL (`IF`, `CASE`, Loops)

**IF / ELSEIF / ELSE** *(spell `ELSEIF` as one word)*
```sql
IF marks < 0 OR marks > 100 THEN SET grade = 'Invalid';
ELSEIF marks >= 90 THEN SET grade = 'A';
ELSEIF marks >= 75 THEN SET grade = 'B';
ELSE SET grade = 'F';
END IF;
```

**CASE Statement** *(Always include `ELSE` — omitting it throws **Error 1339: Case not found** when nothing matches!)*
```sql
CASE p_day
    WHEN 1 THEN SET p_name = 'Monday';
    WHEN 7 THEN SET p_name = 'Sunday';
    ELSE SET p_name = 'Invalid day';
END CASE;
```

**Three Loops + `LEAVE` (break) & `ITERATE` (continue)**
```sql
-- 1. WHILE (pre-tested: runs 0 or more times)
WHILE v_num > 0 DO
    SET p_rev = p_rev * 10 + (v_num MOD 10);
    SET v_num = v_num DIV 10;
END WHILE;

-- 2. REPEAT (post-tested: ALWAYS runs at least once; NO semicolon after UNTIL!)
REPEAT
    SET p_count = p_count + 1;
    SET v_num = v_num DIV 10;
UNTIL v_num = 0
END REPEAT;

-- 3. Labeled LOOP (manual LEAVE / ITERATE)
sum_loop: LOOP
    IF v_i > p_n THEN LEAVE sum_loop; END IF;
    SET p_sum = p_sum + v_i;
    SET v_i = v_i + 1;
END LOOP sum_loop;
```

---

## 18. Stored Procedures (`IN`, `OUT`, `INOUT`)

| Mode | Direction | Initial value in proc | Call syntax |
|---|---|---|---|
| `IN` *(default)* | Caller → Proc | Caller's value | `CALL p(10);` |
| `OUT` | Proc → Caller | `NULL` | `CALL p(@out);` |
| `INOUT` | Caller ↔ Proc | Caller's value (updated back out) | `SET @x = 100; CALL p(@x);` |

**Complete Exam Template (`IN` + `INOUT` + `OUT`):**
```sql
DROP PROCEDURE IF EXISTS add_customer_total;
DELIMITER $$

CREATE PROCEDURE add_customer_total(
    IN    p_customer_id   INT,
    INOUT p_running_total DECIMAL(12,2),
    OUT   p_order_count   INT
)
BEGIN
    DECLARE v_sum DECIMAL(12,2);

    SELECT IFNULL(SUM(amount), 0), COUNT(*)
      INTO v_sum, p_order_count
      FROM orders
     WHERE customer_id = p_customer_id;

    SET p_running_total = p_running_total + v_sum;
END$$

DELIMITER ;

-- Test call:
SET @total = 0;
CALL add_customer_total(201, @total, @cnt);
SELECT @total AS running_total, @cnt AS order_count;
```

---

## 19. Stored Functions (`CREATE FUNCTION`)

```sql
DROP FUNCTION IF EXISTS GetDepartmentAverageSalary;
DELIMITER $$

CREATE FUNCTION GetDepartmentAverageSalary(p_dept_id INT)
RETURNS DECIMAL(10,2)
READS SQL DATA                   -- Use DETERMINISTIC if pure math (no table reads)
BEGIN
    DECLARE avg_sal DECIMAL(10,2);
    SELECT COALESCE(AVG(salary), 0.00)
      INTO avg_sal
      FROM Employee
     WHERE department_id = p_dept_id;
    RETURN avg_sal;
END$$

DELIMITER ;

SELECT GetDepartmentAverageSalary(101);
```
**Procedure vs Function:** Procedure = `CALL p(...)`, supports `IN`/`OUT`/`INOUT`, optional return. Function = used in `SELECT func(...)`, `IN` params only, **must** `RETURN` 1 scalar value.

---

## 20. Cursors & Error Handling in MySQL

**Explicit Cursor Order:** **`DECLARE` → `OPEN` → `FETCH` → `CLOSE`**
```sql
DELIMITER $$
CREATE PROCEDURE fee_total()
BEGIN
    DECLARE done  INT DEFAULT 0;
    DECLARE v_amt INT;
    DECLARE total INT DEFAULT 0;
    DECLARE c CURSOR FOR SELECT amount FROM fees;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

    OPEN c;
    read_loop: LOOP
        FETCH c INTO v_amt;
        IF done = 1 THEN LEAVE read_loop; END IF;   -- MUST be BEFORE adding!
        SET total = total + v_amt;
    END LOOP;
    CLOSE c;
    SELECT total;
END$$
DELIMITER ;
```

**Exception Handlers (`NOT FOUND`, `1062` Duplicate Key, `SQLEXCEPTION`, `SIGNAL`):**
```sql
-- 1. Handle missing row (NOT FOUND)
DECLARE EXIT HANDLER FOR NOT FOUND
BEGIN
    SELECT 'Employee not found' AS Message;
END;

-- 2. Handle duplicate PK/UNIQUE key (Error 1062)
DECLARE EXIT HANDLER FOR 1062
BEGIN
    SELECT 'Employee ID already exists' AS Message;
END;

-- 3. Handle any SQL error + read error details
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
    GET DIAGNOSTICS CONDITION 1
        @state = RETURNED_SQLSTATE,
        @msg   = MESSAGE_TEXT;
    SELECT @state AS sql_state, @msg AS error_message;
END;

-- 4. Raise a custom error (SQLSTATE '45000')
IF age < 18 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Age must be 18 or above';
END IF;
```

---

## 21. Normalization SQL Patterns (2NF & 3NF)

**2NF Pattern** — Composite key `(A, B)` with partial dependencies `A → a_info`, `B → b_info`, `(A, B) → attr`:
```sql
-- Create both parent tables first, then the junction table with composite PK + 2 FKs
CREATE TABLE Student (student_id VARCHAR(10) PRIMARY KEY, student_name VARCHAR(50));
CREATE TABLE Course  (course_id  VARCHAR(10) PRIMARY KEY, course_name  VARCHAR(50));
CREATE TABLE Student_Course (
    student_id VARCHAR(10),
    course_id  VARCHAR(10),
    marks INT,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (course_id)  REFERENCES Course(course_id)
);
-- INSERT order: Parent tables (Student, Course) FIRST → Child table (Student_Course) LAST!
```

**3NF Pattern** — Transitive chain `booking_id → room_id → branch_id → (branch_name, city)`:
```sql
-- Create top-most parent first (Branch → Room → Room_Booking)
CREATE TABLE Branch (branch_id VARCHAR(10) PRIMARY KEY, branch_name VARCHAR(50), city VARCHAR(50));
CREATE TABLE Room   (room_id VARCHAR(10) PRIMARY KEY, room_type VARCHAR(50), branch_id VARCHAR(10),
                     FOREIGN KEY (branch_id) REFERENCES Branch(branch_id));
CREATE TABLE Room_Booking (booking_id VARCHAR(10) PRIMARY KEY, guest_name VARCHAR(50), room_id VARCHAR(10),
                           FOREIGN KEY (room_id) REFERENCES Room(room_id));
-- INSERT order: Branch → Room → Room_Booking!
```

---

## 22. Transactions, ACID & Isolation Levels (MySQL)

```sql
START TRANSACTION;                      -- or BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
SAVEPOINT sp1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
ROLLBACK TO sp1;                        -- undo back to savepoint
ROLLBACK;                               -- undo entire transaction
COMMIT;                                 -- permanently save changes
```
- **ACID:** **A**tomicity (all-or-nothing), **C**onsistency (constraints preserved), **I**solation (no concurrent interference), **D**urability (survives crashes).
- **Isolation levels (least → most strict):** `READ UNCOMMITTED` → `READ COMMITTED` → **`REPEATABLE READ` (MySQL InnoDB default)** → `SERIALIZABLE`.
- **DDL auto-commits:** `CREATE`/`ALTER`/`DROP`/`TRUNCATE` implicitly commit any open transaction!

---

## Quick "Mirror Checklist" — 60-Second Full-Syllabus Revision

- **Constraints:** `NOT NULL` = no NULL; `UNIQUE` = multiple NULLs allowed in MySQL; `PRIMARY KEY` = no NULL, max 1/table
- **Clause order:** `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`
- **Execution order:** `FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT`
- **Filters:** `WHERE` = row filter (no aggregates); `HAVING` = group filter (after `GROUP BY`, aggregates allowed)
- **Patterns & NULLs:** `%` = 0+ chars, `_` = 1 char; `= NULL` fails (use `IS NULL`); `NOT IN` + NULL → empty (use `NOT EXISTS`)
- **Joins:** `LEFT JOIN` keeps all left rows; `FULL OUTER JOIN` in MySQL = `LEFT JOIN UNION RIGHT JOIN`; `NATURAL JOIN` has no `ON`
- **Set ops:** Same column count; `UNION` removes dupes, `UNION ALL` keeps them; `INTERSECT` = common; `EXCEPT`/`MINUS` = A − B
- **Command types:** DDL (auto-commit structure), DML (data, rollbackable), DQL (`SELECT`), DCL (`GRANT`/`REVOKE`), TCL (`COMMIT`/`ROLLBACK`/`SAVEPOINT`)
- **Views:** Virtual query; base-table updates appear immediately; `WITH CHECK OPTION` enforces `WHERE` on inserts/updates
- **Normalization:** 1NF = atomic | 2NF = no partial dep (composite key) | 3NF = no transitive dep (`X` superkey OR `Y` prime) | BCNF = every determinant `X` is a superkey
- **Decomposition:** Lossless iff `(R1 ∩ R2) → R1` or `R2`; 3NF always lossless + dep-preserving; BCNF lossless but not always dep-preserving
- **Storage & Index:** `bfr = ⌊Block / Record⌋`; Primary/Clustering = sparse (max 1); Secondary = dense (many); B+ Tree = linked leaves (great for ranges); Hash `h(K) = K mod M` = `O(1)` equality
- **MySQL Stored Programs:** `DELIMITER $$` ... `END$$` ... `DELIMITER ;`; `DECLARE` order = **Variables → Cursors → Handlers**
- **Variables & Types:** Uninitialized `DECLARE v INT;` = **`NULL`**; `DECIMAL(5,2)` max = **`999.99`**; local dies after `CALL`, `@var` stays in session
- **Control Flow:** `ELSEIF` (one word); `CASE` without `ELSE` throws **Error 1339**; `REPEAT ... UNTIL` runs ≥1 time; `LEAVE` = break, `ITERATE` = continue
- **Cursors & Errors:** `DECLARE → OPEN → FETCH → CLOSE`; check `IF done = 1 THEN LEAVE` **before** summing; `1062` = duplicate key; `SIGNAL SQLSTATE '45000'` = custom error
- **Triggers:** `FOR EACH ROW`; `SET NEW.col = ...` only in `BEFORE`; `INSERT` = `NEW`, `DELETE` = `OLD`, `UPDATE` = both
- **Transactions:** `START TRANSACTION` / `COMMIT` / `ROLLBACK` / `SAVEPOINT`; MySQL default isolation = `REPEATABLE READ`
