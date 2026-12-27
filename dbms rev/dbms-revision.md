# DBMS — Complete Self-Study & Exam Revision Guide

> Covers the **entire DBMS syllabus (Lectures 1–30)** end-to-end — from fundamentals, ER modelling, Relational Algebra, and SQL through Views, Functional Dependencies, Normalization (1NF–BCNF with worked exercises), File Structures, Indexing/Hashing/B+ Trees, MySQL Stored Programs (Procedures, Functions, Loops, Cursors, Error Handling, Triggers), Transactions/ACID, Concurrency Problems, Serializability, Lock-Based Protocols/Deadlocks, and Database Recovery.

## Table of Contents

- **Part I — Foundations, ER Modelling & Relational Algebra**
  - [1. Introduction: File Systems vs DBMS](#1-introduction-file-systems-vs-dbms)
  - [2. DBMS Architecture](#2-dbms-architecture)
  - [3. Users, Schema, Instance, Metadata](#3-users-schema-instance-metadata)
  - [4. Keys](#4-keys)
  - [5. Entities, Relationships, ER Modelling](#5-entities-relationships-er-modelling)
  - [6. Relational Model Basics](#6-relational-model-basics)
  - [7. ER → Relational Model Conversion](#7-er--relational-model-conversion)
  - [8. Relational Algebra](#8-relational-algebra)
- **Part II — Core SQL**
  - [9. SQL Command Categories](#9-sql-command-categories)
  - [10. DDL](#10-ddl)
  - [11. DML](#11-dml)
  - [12. DQL: SELECT, WHERE, ORDER BY](#12-dql-select-where-order-by)
  - [13. Aggregate Functions & Grouping](#13-aggregate-functions--grouping)
  - [14. Joins](#14-joins)
  - [15. Nested Queries / Subqueries](#15-nested-queries--subqueries)
  - [16. Set Operations in SQL](#16-set-operations-in-sql)
  - [17. DCL: GRANT and REVOKE](#17-dcl-grant-and-revoke)
  - [18. Views and Operations on Views](#18-views-and-operations-on-views)
- **Part III — Relational Design & Normalization**
  - [19. Functional Dependencies, Closure & Candidate Keys](#19-functional-dependencies-closure--candidate-keys)
  - [20. Decomposition: Lossless Join & Dependency Preservation](#20-decomposition-lossless-join--dependency-preservation)
  - [21. Normalization: 1NF, 2NF, 3NF, BCNF](#21-normalization-1nf-2nf-3nf-bcnf)
  - [22. Mini Exercises: Step-by-Step Normalization](#22-mini-exercises-step-by-step-normalization)
- **Part IV — Storage, Indexing & Hashing**
  - [23. File Structures & Record Formats](#23-file-structures--record-formats)
  - [24. Indexing Concepts: Primary, Secondary, Clustered & Multilevel](#24-indexing-concepts-primary-secondary-clustered--multilevel)
  - [25. Hashing & B-Tree / B+ Tree Basics](#25-hashing--b-tree--b-tree-basics)
- **Part V — MySQL Stored Programming**
  - [26. Introduction to MySQL & Stored Program Block Structure](#26-introduction-to-mysql--stored-program-block-structure)
  - [27. Variables, Scope & Data Types in MySQL](#27-variables-scope--data-types-in-mysql)
  - [28. Control Flow Structures in MySQL](#28-control-flow-structures-in-mysql)
  - [29. Cursors & Error Handling in MySQL](#29-cursors--error-handling-in-mysql)
  - [30. Stored Procedures, Functions & Triggers in MySQL](#30-stored-procedures-functions--triggers-in-mysql)
- **Part VI — Transactions, Concurrency Control & Database Recovery**
  - [31. Transactions, ACID Properties & Isolation Levels](#31-transactions-acid-properties--isolation-levels)
  - [32. Concurrency Problems & Serializability Concepts](#32-concurrency-problems--serializability-concepts)
  - [33. Lock-Based Protocols & Deadlocks](#33-lock-based-protocols--deadlocks)
  - [34. Database Recovery](#34-database-recovery)
- [Quick Exam Traps Checklist (All Units)](#quick-exam-traps-checklist-all-units)

---

## 1. Introduction: File Systems vs DBMS

**File system**: data stored in OS files; application code handles structure and access.

Problems with file systems:
- **Data redundancy** — same data duplicated across files
- **Inconsistency** — update one copy, others go stale
- **No/weak concurrency control** — lost updates
- **No atomicity** — partial writes on crash
- **Difficult access** — every new query needs a new program
- **No integrity enforcement** — rules live in code, not data
- **Security is all-or-nothing** — file-level, not row/column level

**DBMS** = software that stores, manages, and provides controlled access to data. Gives: data independence, concurrency control, recovery, integrity, security, declarative querying (ask *what*, not *how*).

**ACID** (transaction properties — frequent MCQ):
- **A**tomicity — all or nothing
- **C**onsistency — valid state → valid state
- **I**solation — concurrent txns don't interfere
- **D**urability — committed changes survive crashes

---

## 2. DBMS Architecture

### Three-level (ANSI/SPARC) architecture

| Level | Also called | Contains |
|---|---|---|
| **External** | View level | Many user-specific views; hides irrelevant data |
| **Conceptual** | Logical level | Whole DB: entities, attributes, relationships, constraints |
| **Internal** | Physical level | Storage layout, files, indexes, access paths |

**Mappings**: external↔conceptual, conceptual↔internal.

**Data independence**:
- **Logical data independence** — change conceptual schema without changing external schemas/apps. *Harder to achieve.*
- **Physical data independence** — change internal schema (add index, change file org) without touching conceptual schema. *Easier.*

### Tier architectures
- **1-tier** — user directly on the DB (local)
- **2-tier** — client app → DB server (ODBC/JDBC)
- **3-tier** — client → application server → DB server (most web apps; better scalability + security)

---

## 3. Users, Schema, Instance, Metadata

- **Schema** — the *design/structure* of the DB. Changes rarely. (Also called intension.)
- **Instance** — the *data* in the DB at a given moment. Changes constantly. (Also called extension / snapshot / state.)
  - Mnemonic: schema = variable declaration, instance = its current value.
- **Metadata** — "data about data": table names, column names, types, constraints, users, indexes. Stored in the **data dictionary / system catalog**.

**Users**:
| Role | Does what |
|---|---|
| **DBA** | Schema definition, grants/revokes, backup & recovery, tuning. Highest authority. |
| **Database designer** | Identifies data, designs schema |
| **Application programmer** | Writes programs with embedded SQL |
| **End user** (naive / sophisticated) | Naive = uses forms/apps; sophisticated = writes own queries |
| **System analyst** | Determines end-user requirements |

**Data Definition vs Manipulation language processor**, **query optimizer**, **storage manager**, **transaction manager**, **buffer manager** are DBMS internal components.

---

## 4. Keys

Given a relation, keys are about **uniqueness**:

- **Super key** — any set of attributes that uniquely identifies a tuple (may have extras).
- **Candidate key** — a *minimal* super key (no proper subset is a super key).
- **Primary key** — the candidate key chosen by the designer. **Unique + NOT NULL**. Only one per relation.
- **Alternate / secondary key** — candidate keys not chosen as primary.
- **Composite key** — a key made of ≥2 attributes.
- **Foreign key** — attribute(s) in one relation referencing the primary key of another (possibly the same) relation. Enforces **referential integrity**. *Can* be NULL (unless declared NOT NULL); *can* have duplicates.
- **Surrogate key** — system-generated artificial key (e.g. auto-increment id), no business meaning.

Relationships between them: **Primary ⊆ Candidate ⊆ Super**.

**Constraint types (integrity)**:
- **Domain constraint** — value must be from the attribute's domain / datatype
- **Entity integrity** — PK cannot be NULL
- **Referential integrity** — FK must match an existing PK value or be NULL
- **Key constraint** — no two tuples have the same key value

---

## 5. Entities, Relationships, ER Modelling

**Entity** — a distinguishable real-world object. **Entity set** — collection of similar entities (becomes a table).
- **Strong entity** — has its own primary key. Drawn as a rectangle.
- **Weak entity** — no sufficient key of its own; depends on an owner/identifying entity. Drawn as a **double rectangle**, connected by a **double diamond** (identifying relationship) with **total participation**. Has a **partial key / discriminator** (dashed underline).

**Attributes** (ellipse):
- **Simple** vs **Composite** (has sub-attributes, e.g. Name → First, Last)
- **Single-valued** vs **Multivalued** (double ellipse, e.g. PhoneNumbers)
- **Derived** (dashed ellipse, e.g. Age from DOB) vs **Stored**
- **Key attribute** — underlined
- **Complex** — composite + multivalued combined

**Relationship** (diamond) — association among entities. **Degree** = number of participating entity sets: unary/recursive (1), binary (2), ternary (3), n-ary.

**Cardinality ratio** (for binary): 1:1, 1:N, N:1, M:N.

**Participation constraint**:
- **Total participation** (double line) — every entity must participate. = existence dependency, mandatory.
- **Partial participation** (single line) — optional.

**Extended ER (EER)**:
- **Specialization** — top-down, split a superclass into subclasses
- **Generalization** — bottom-up, combine entities into a superclass
- **Aggregation** — treat a whole relationship as one higher-level entity so another relationship can connect to it
- **Disjoint (d)** vs **Overlapping (o)** constraint; **total** vs **partial** completeness
- **Inheritance** — subclasses inherit attributes + relationships of superclass

---

## 6. Relational Model Basics

A **relation** = a table. Formally, a subset of the Cartesian product of its domains.

Terminology (know both columns — MCQs love this):

| Formal | Informal |
|---|---|
| Relation | Table |
| Tuple | Row / record |
| Attribute | Column / field |
| Degree / arity | Number of **attributes** |
| Cardinality | Number of **tuples** |
| Domain | Set of allowed atomic values for an attribute |
| Relation schema | R(A1, A2, …, An) |

Properties:
- Tuples are **unordered**; attributes are unordered (by name)
- **No duplicate tuples** (a relation is a set)
- All values are **atomic** (1NF by definition)
- **NULL** = unknown / not applicable / missing. NULL ≠ 0 and NULL ≠ ''.

**Referential actions** on FK: `ON DELETE / ON UPDATE` → `CASCADE`, `SET NULL`, `SET DEFAULT`, `RESTRICT`, `NO ACTION`.

Proposed by **E. F. Codd** (1970). Codd's 12 rules define a fully relational DBMS.

---

## 7. ER → Relational Model Conversion

| ER construct | Relational result |
|---|---|
| **Strong entity** | Table; key attribute → PK |
| **Weak entity** | Table with PK = (owner's PK + partial key); FK to owner, `ON DELETE CASCADE` |
| **Composite attribute** | One column per simple sub-attribute (flatten) |
| **Multivalued attribute** | **New table**: (entity PK, the multivalued attr) with both as composite PK |
| **Derived attribute** | Usually **not stored** (compute it) |
| **1:1 relationship** | Add FK to either side — prefer the side with **total participation**; or merge tables |
| **1:N relationship** | Add FK on the **N (many) side** pointing to the 1 side. No new table needed. |
| **M:N relationship** | **New relationship table**: PK = both FKs combined, plus any descriptive attributes |
| **n-ary (n≥3)** | New table with FKs to all participants |
| **Generalization/specialization** | Options: (a) one table per subclass with inherited attrs, (b) superclass table + subclass tables sharing PK, (c) single table with a type discriminator |

Rule of thumb for MCQs: **minimum number of tables** for two entities with a 1:N relation = 2; with M:N = 3.

---

## 8. Relational Algebra

**Procedural** query language; closed (output of an operation is a relation, so operations compose).

**Basic / fundamental operators (5)**: σ (select), π (project), ∪ (union), − (set difference), × (Cartesian product). Also ρ (rename).

**Derived operators**: ∩ (intersection), ⋈ (join), ÷ (division).

### Selection — σ
`σ_condition(R)` — picks **rows**. Horizontal subset. Degree unchanged, cardinality ≤ original.
- Condition uses =, ≠, <, ≤, >, ≥ and ∧ ∨ ¬.
- σ is **commutative**: σ_c1(σ_c2(R)) = σ_c2(σ_c1(R)).
- SQL equivalent: `WHERE`.

### Projection — π
`π_A1,A2(R)` — picks **columns**. Vertical subset. **Removes duplicate rows** (set semantics!). Cardinality ≤ original.
- SQL equivalent: `SELECT` list — but SQL keeps duplicates unless you write `DISTINCT`.
- Not commutative in general: π_A(π_{A,B}(R)) is valid, the reverse isn't.

### Set operations
∪, ∩, − require **union compatibility**: same number of attributes AND corresponding domains compatible. (Names need not match.)
- ∪ and ∩ are commutative and associative; **− is not**.
- R ∩ S = R − (R − S)

### Cartesian product — ×
R(m attrs, x tuples) × S(n attrs, y tuples) → degree **m+n**, cardinality **x·y**. No union compatibility needed.

### Joins
- **Theta join** `R ⋈_θ S` = σ_θ(R × S)
- **Equi join** — theta join where θ uses only `=`
- **Natural join** `R ⋈ S` — equi-join on all common attribute names, with the duplicate column removed. If no common attributes → behaves like Cartesian product.
- **Outer joins** — preserve unmatched tuples, padding with NULLs: left ⟕, right ⟖, full ⟗
- **Semi join**, **anti join** — keep only left-side attributes

### Division — ÷
`R ÷ S` — answers "**for all**" queries: e.g. students who took *every* course. Result attributes = attrs(R) − attrs(S).

### Others
- **Rename** ρ_S(R) or ρ_{S(a,b)}(R)
- **Assignment** ←
- **Generalized projection** — allows arithmetic in the projection list
- **Aggregation** — 𝒢 (script G), e.g. `dept 𝒢 SUM(salary)(Emp)`

**Relational calculus** (contrast): **non-procedural/declarative**; TRC (tuple) and DRC (domain). Relational algebra and safe relational calculus are **equivalent in expressive power** — both are *relationally complete* but weaker than Turing-complete.

---

## 9. SQL Command Categories

| Category | Commands | Note |
|---|---|---|
| **DDL** | CREATE, ALTER, DROP, TRUNCATE, RENAME | Auto-commit; structure |
| **DML** | INSERT, UPDATE, DELETE, (MERGE) | Data; can be rolled back |
| **DQL/DRL** | SELECT | Retrieval |
| **DCL** | GRANT, REVOKE | Permissions |
| **TCL** | COMMIT, ROLLBACK, SAVEPOINT | Transactions |

SQL is **non-procedural / declarative**. Based on relational algebra + tuple calculus. Uses **multiset (bag)** semantics — duplicates allowed unless DISTINCT.

---

## 10. DDL

```sql
CREATE TABLE Student (
  roll_no   INT PRIMARY KEY,
  name      VARCHAR(50) NOT NULL,
  age       INT CHECK (age >= 17),
  email     VARCHAR(50) UNIQUE,
  city      VARCHAR(30) DEFAULT 'Delhi',
  dept_id   INT,
  FOREIGN KEY (dept_id) REFERENCES Dept(dept_id) ON DELETE SET NULL
);

ALTER TABLE Student ADD  COLUMN cgpa DECIMAL(3,2);
ALTER TABLE Student DROP COLUMN cgpa;
ALTER TABLE Student MODIFY name VARCHAR(80);        -- Oracle/MySQL
ALTER TABLE Student ALTER COLUMN name VARCHAR(80);  -- SQL Server
ALTER TABLE Student RENAME COLUMN city TO town;
ALTER TABLE Student ADD CONSTRAINT chk_age CHECK (age < 100);
ALTER TABLE Student DROP CONSTRAINT chk_age;

DROP TABLE Student;
```

**DROP vs TRUNCATE vs DELETE** — classic MCQ:

| | DELETE | TRUNCATE | DROP |
|---|---|---|---|
| Type | DML | DDL | DDL |
| Removes | Selected rows (WHERE) | All rows | Rows **+ structure** |
| WHERE allowed | Yes | No | No |
| Rollback | Yes | No (auto-commit) | No |
| Speed | Slow (row-by-row, logged) | Fast (deallocates pages) | Fast |
| Fires triggers | Yes | No | No |
| Resets identity | No | Yes | — |

Constraints available: `NOT NULL`, `UNIQUE`, `PRIMARY KEY`, `FOREIGN KEY`, `CHECK`, `DEFAULT`.
- `UNIQUE` **allows** NULLs (one in most DBs); `PRIMARY KEY` does not.

---

## 11. DML

```sql
INSERT INTO Student (roll_no, name, age) VALUES (1, 'Asha', 19);
INSERT INTO Student VALUES (2, 'Bilal', 20, 'b@x.com', 'Pune', 3);   -- all cols, in order
INSERT INTO Student VALUES (3, 'Cara', 21), (4, 'Dev', 22);          -- multi-row
INSERT INTO Alumni SELECT * FROM Student WHERE year = 2024;          -- from query

UPDATE Student SET age = age + 1 WHERE city = 'Pune';
UPDATE Student SET city = 'Delhi', age = 20 WHERE roll_no = 3;

DELETE FROM Student WHERE age < 18;
DELETE FROM Student;          -- all rows, structure stays
```

**Forgetting `WHERE` in UPDATE/DELETE affects every row** — common trick question.

---

## 12. DQL: SELECT, WHERE, ORDER BY

```sql
SELECT DISTINCT dept, name AS student_name
FROM   Student
WHERE  age > 18
ORDER  BY dept ASC, age DESC
LIMIT  10;                    -- MySQL/Postgres; Oracle: FETCH FIRST 10 ROWS ONLY
```

**Logical order of evaluation** (very common MCQ — note SELECT is *not* first):

```
FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT
```

Consequence: a column **alias** defined in SELECT cannot be used in WHERE (it isn't computed yet), but **can** be used in ORDER BY.

### WHERE operators
- Comparison: `= <> != < <= > >=`
- `BETWEEN a AND b` — **inclusive** of both ends
- `IN (v1, v2, …)` / `NOT IN`
- `LIKE` — `%` = zero or more chars, `_` = exactly one char. `ESCAPE` clause for literal % or _.
- `IS NULL` / `IS NOT NULL` — **never** `= NULL`
- `AND`, `OR`, `NOT`; precedence: `NOT` > `AND` > `OR`

### NULL behaviour (high-yield)
- Any arithmetic with NULL → NULL (`5 + NULL = NULL`)
- Any comparison with NULL → **UNKNOWN**, so the row is not returned
- `NOT IN` with a NULL in the subquery list → returns **no rows** (trap!)
- Aggregates **ignore NULLs**, except `COUNT(*)`
- `ORDER BY`: NULLs sort together (first or last depending on DBMS; `NULLS FIRST/LAST` in Oracle/Postgres)
- Three-valued logic: TRUE / FALSE / UNKNOWN

### ORDER BY
- Default is **ASC**
- Can order by column name, alias, expression, or **column position** (`ORDER BY 2`)
- Multiple keys sort left-to-right
- Always the **last** clause executed

---

## 13. Aggregate Functions & Grouping

| Function | NULLs | Notes |
|---|---|---|
| `COUNT(*)` | counted | counts all rows |
| `COUNT(col)` | **ignored** | non-NULL values only |
| `COUNT(DISTINCT col)` | ignored | distinct non-NULL |
| `SUM(col)` | ignored | numeric only |
| `AVG(col)` | ignored | = SUM/COUNT of **non-NULL** — so AVG ≠ SUM/COUNT(*) when NULLs exist |
| `MIN` / `MAX` | ignored | works on numbers, strings, dates |

Aggregates return **one row** when there's no GROUP BY. They cannot be nested directly (`MAX(AVG(x))` needs a subquery/GROUP BY inside).

### GROUP BY
```sql
SELECT   dept, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM     Employee
WHERE    salary > 10000          -- filters ROWS first
GROUP BY dept
HAVING   COUNT(*) > 5            -- filters GROUPS after aggregation
ORDER BY avg_sal DESC;
```

**Rule**: every column in SELECT must be either in GROUP BY or inside an aggregate function. (MySQL is lenient by default; standard SQL and most others reject it.)

- `GROUP BY` puts rows with equal values into one group; one output row per group.
- `GROUP BY a, b` groups on the **combination**.
- NULLs are grouped together as a single group.

### WHERE vs HAVING — classic MCQ

| | WHERE | HAVING |
|---|---|---|
| Filters | individual rows | groups |
| Runs | **before** GROUP BY | **after** GROUP BY |
| Aggregates allowed | **No** | **Yes** |
| Needs GROUP BY | No | Practically yes (without it, whole table = one group) |

---

## 14. Joins

```sql
SELECT s.name, d.dept_name
FROM   Student s
JOIN   Dept d ON s.dept_id = d.dept_id;
```

| Join | Returns |
|---|---|
| **INNER JOIN** | Only matching rows from both tables |
| **LEFT (OUTER) JOIN** | All left rows + matches; NULLs where no right match |
| **RIGHT (OUTER) JOIN** | All right rows + matches; NULLs where no left match |
| **FULL (OUTER) JOIN** | All rows from both; NULLs on either side where unmatched |
| **CROSS JOIN** | Cartesian product, m×n rows, no ON clause |
| **NATURAL JOIN** | Auto-joins on all same-named columns; common column appears once |
| **SELF JOIN** | Table joined to itself using aliases (e.g. employee → manager) |

Key facts:
- `A LEFT JOIN B` ≡ `B RIGHT JOIN A`
- INNER JOIN is **commutative**; outer joins are **not**
- Rows returned by INNER JOIN on a FK: ≤ rows in the many-side table
- `ON` vs `WHERE` in an outer join: a condition on the right table in `WHERE` filters out the NULL-padded rows and silently turns it into an inner join — put it in `ON` instead.
- `USING (col)` — shorthand for equality on a shared column name
- MySQL has no `FULL OUTER JOIN`; emulate with `LEFT UNION RIGHT`

Find unmatched rows (anti-join):
```sql
SELECT s.* FROM Student s
LEFT JOIN Dept d ON s.dept_id = d.dept_id
WHERE d.dept_id IS NULL;
```

---

## 15. Nested Queries / Subqueries

**Scalar subquery** — returns one value:
```sql
SELECT name FROM Emp WHERE salary > (SELECT AVG(salary) FROM Emp);
```

**Multi-row subquery** — needs `IN`, `ANY`/`SOME`, `ALL`:
```sql
SELECT name FROM Emp WHERE dept_id IN (SELECT dept_id FROM Dept WHERE loc='Pune');
SELECT name FROM Emp WHERE salary > ALL (SELECT salary FROM Emp WHERE dept='HR');
SELECT name FROM Emp WHERE salary > ANY (SELECT salary FROM Emp WHERE dept='HR');
```
- `> ALL` ≡ greater than the **maximum**
- `> ANY` ≡ greater than the **minimum**
- `= ANY` ≡ `IN`; `<> ALL` ≡ `NOT IN`

**Correlated subquery** — inner query references the outer query; re-evaluated **per outer row** (slower):
```sql
SELECT e.name FROM Emp e
WHERE e.salary > (SELECT AVG(salary) FROM Emp WHERE dept_id = e.dept_id);
```

**EXISTS / NOT EXISTS** — returns TRUE/FALSE, stops at the first match; safe with NULLs (unlike `NOT IN`):
```sql
SELECT d.dept_name FROM Dept d
WHERE EXISTS (SELECT 1 FROM Emp e WHERE e.dept_id = d.dept_id);
```

**Subquery placement**: SELECT list (scalar), FROM (**derived table / inline view** — must be aliased), WHERE, HAVING, and inside INSERT/UPDATE/DELETE.

Nth highest salary:
```sql
SELECT MAX(salary) FROM Emp
WHERE salary < (SELECT MAX(salary) FROM Emp);     -- 2nd highest
```

Comparison: non-correlated subquery runs **once**; correlated runs **once per outer row**. `NOT EXISTS` is the standard way to express relational **division** / "for all".

---

## 16. Set Operations in SQL

Require the operands to have the **same number of columns** with **compatible types** (union compatibility). Column names come from the **first** SELECT.

| Operator | Meaning | Duplicates |
|---|---|---|
| `UNION` | All rows from both | **Removed** (implicit DISTINCT → sorts, slower) |
| `UNION ALL` | All rows from both | **Kept** (fastest) |
| `INTERSECT` | Rows in both | Removed |
| `MINUS` (Oracle) / `EXCEPT` (SQL Server, Postgres, standard) | Rows in first but not second | Removed |

```sql
SELECT name FROM Student
UNION
SELECT name FROM Alumni
ORDER BY name;        -- ORDER BY only once, at the very end
```

- `ORDER BY` can appear only at the end, applying to the whole result.
- `UNION`/`INTERSECT` are commutative; `MINUS`/`EXCEPT` is **not**.
- Precedence: `INTERSECT` binds tighter than `UNION`/`EXCEPT` in the standard — use parentheses.
- MySQL 8.0.31+ natively supports `INTERSECT` and `EXCEPT` (still does **not** support Oracle's `MINUS` keyword); older MySQL versions emulate them with joins / `NOT EXISTS`.
- These are **set** operations (dedupe); joins combine columns, set ops stack rows.

---

## 17. DCL: GRANT and REVOKE

```sql
GRANT SELECT, INSERT ON Student TO user1;
GRANT ALL PRIVILEGES ON Student TO user1 WITH GRANT OPTION;
GRANT UPDATE (name, city) ON Student TO user2;    -- column-level

REVOKE INSERT ON Student FROM user1;
REVOKE ALL PRIVILEGES ON Student FROM user1;
```

- Privileges: `SELECT, INSERT, UPDATE, DELETE, REFERENCES, EXECUTE, ALL PRIVILEGES`
- `WITH GRANT OPTION` — lets the grantee pass the privilege on to others.
- `PUBLIC` — grants to all users.
- **Cascading revoke**: revoking a privilege that was granted onward also removes it from those downstream grantees (Oracle: `REVOKE ... CASCADE CONSTRAINTS`; SQL Server: `CASCADE`).
- The **owner** of an object has all privileges on it automatically; the **DBA** grants/revokes at system level.
- **Roles** — named bundles of privileges: `CREATE ROLE`, `GRANT role TO user`.
- **Views** are also an authorization mechanism: grant SELECT on a view instead of the base table to restrict rows/columns.

---

---

## 18. Views and Operations on Views

A **view** is a **virtual table** defined by a stored `SELECT` query. It does **not** store rows physically on disk; every time you query a view, MySQL runs its underlying `SELECT` against the base table(s).

### Why use views?
- **Query simplification** — hide complex joins, filters, or calculations (`quantity * unit_price AS total_amount`) behind a simple table name.
- **Security & access control** — expose only selected columns/rows (e.g., hide `salary`) and `GRANT SELECT` on the view instead of the base table.
- **Logical data independence** — if base tables are split/normalized, a view can still present the old combined shape to apps.

### Core View Operations in MySQL

```sql
-- 1. Create a simple filtered view
CREATE VIEW IT_HighSalary AS
SELECT emp_id, emp_name, salary
FROM Employee
WHERE department = 'IT' AND salary > 60000;

-- 2. Create an aggregate or joined view
CREATE VIEW DeptAvg AS
SELECT department, AVG(salary) AS avg_salary
FROM Employee
GROUP BY department;

-- 3. Query a view (just like a regular table)
SELECT * FROM IT_HighSalary ORDER BY salary DESC;
DESC IT_HighSalary;

-- 4. Modify an existing view definition
CREATE OR REPLACE VIEW IT_HighSalary AS
SELECT emp_id, emp_name, salary
FROM Employee
WHERE department = 'IT' AND salary > 50000;
-- (ALTER VIEW IT_HighSalary AS SELECT ...; also works)

-- 5. Remove a view (does NOT delete base table rows!)
DROP VIEW IF EXISTS IT_HighSalary;
```

### Live Synchronization & Updatable Views
- **Base table updates reflect immediately:** Updating `Employee.salary` is immediately visible when querying the view.
- **Updating through a view:** Allowed only for *simple* views mapping 1-to-1 to a single base table. A view is **NOT updatable** if it uses aggregates (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`), `GROUP BY`, `HAVING`, `DISTINCT`, `UNION`, or certain joins/subqueries.

### `WITH CHECK OPTION` (High-Yield Exam Concept)
```sql
CREATE VIEW HighSalary AS
SELECT emp_id, emp_name, salary
FROM Employee
WHERE salary > 50000
WITH CHECK OPTION;
```
- Ensures any `INSERT` or `UPDATE` done *through the view* must satisfy the view's `WHERE` condition (`salary > 50000`); otherwise MySQL **rejects** the write.

---

## 19. Functional Dependencies, Closure & Candidate Keys

### What is a Functional Dependency (FD)?
An FD `X → Y` holds on relation `R` if **whenever two tuples agree on `X`, they must also agree on `Y`**:
> `t1[X] = t2[X]  ⇒  t1[Y] = t2[Y]`

- `X` is the **determinant**; `Y` is the **dependent**.
- `X → Y` does *not* require `X` to be unique across all rows (e.g., `DeptID → DeptName` holds even when 50 employees share one `DeptID`).
- **Trivial FD:** `Y ⊆ X` (e.g., `AB → A`, `A → A`) — always holds automatically.
- **Non-trivial FD:** `Y ⊈ X` (e.g., `AB → C`). **Completely non-trivial:** `X ∩ Y = ∅`.

### Armstrong's Axioms (Sound & Complete Inference Rules)
| Rule | Type | Statement |
|---|---|---|
| **Reflexivity** | Primary | If `Y ⊆ X`, then `X → Y` |
| **Augmentation** | Primary | If `X → Y`, then `XZ → YZ` |
| **Transitivity** | Primary | If `X → Y` and `Y → Z`, then `X → Z` |
| **Union** | Derived | If `X → Y` and `X → Z`, then `X → YZ` |
| **Decomposition** | Derived | If `X → YZ`, then `X → Y` and `X → Z` |
| **Pseudotransitivity** | Derived | If `X → Y` and `WY → Z`, then `WX → Z` |

*(Warning: You **can** split the RHS via Decomposition (`A → BC ⇒ A → B, A → C`), but you can **NEVER** split the LHS (`AB → C` does NOT imply `A → C`)!)*

### Attribute Closure `X+` (Step-by-Step)
1. Start with `result = X`.
2. For every FD `A → B` in `F`: if `A ⊆ result`, add `B` to `result`.
3. Repeat until a full pass adds no new attributes.

**Worked Example:** `R(A, B, C, D, E)`, `F = {A → B, B → C, CD → E}`. Find `(AD)+`:
- Start: `{A, D}` → `A → B` adds `B` (`{A, B, D}`) → `B → C` adds `C` (`{A, B, C, D}`) → `CD → E` adds `E` → **`(AD)+ = {A, B, C, D, E}`** (so `AD` is a **superkey**).

### How to Find ALL Candidate Keys (Fast Exam Method)
1. Find attributes that **never appear on any RHS** of `F` → these **must** be inside *every* candidate key.
2. Compute closure of those must-have attributes. If it covers all of `R`, that's the **only** candidate key!
3. Otherwise, add 1 remaining attribute at a time and test closures; stop expanding any set once it becomes a superkey (minimality).

**Worked Example:** `R(A, B, C, D)`, `F = {AB → C, C → D, D → A}`.
- RHS attributes = `{C, D, A}` → **`B` never appears on RHS** → every key must contain `B`.
- `B+ = {B}` (not enough). Add 1 attribute:
  - `(AB)+ = {A, B, C, D}` ✅
  - `(BC)+ = {B, C, D, A}` ✅
  - `(BD)+ = {B, D, A, C}` ✅
- **All Candidate Keys:** `AB`, `BC`, `BD`. **Prime attributes:** `{A, B, C, D}`; **Non-prime:** `∅`.

---

## 20. Decomposition: Lossless Join & Dependency Preservation

| Property | What it guarantees | Why it matters |
|---|---|---|
| **Lossless Join** | `R1 ⋈ R2 ⋈ ... ⋈ Rn = R` (exact original rows, **zero spurious tuples**) | **Mandatory** — avoids corrupted/fake rows on rejoin |
| **Dependency Preservation** | `(F1 ∪ F2 ∪ ... ∪ Fn)+ = F+` (every FD checked inside individual tables without joining) | **Highly desirable** — enforces constraints cheaply on writes |

### 1. Lossless Join Test (Binary Split `R → R1, R2`)
Lossless **iff** the common attribute(s) `R1 ∩ R2` form a **superkey** of at least one table:
> `(R1 ∩ R2) → R1`   **OR**   `(R1 ∩ R2) → R2`

- **Lossy Example:** `R(A, B, C)`, `F = {A → B}` split into `R1(A, B)` and `R2(B, C)`. Common attr `{B}`, `B+ = {B}` (neither `R1` nor `R2`) → **Lossy**!
- **Lossless Example:** `R(A, B, C)`, `F = {A → B, B → C}` split into `R1(A, B)` and `R2(A, C)`. Common attr `{A}`, `A+ = {A, B, C} ⊇ R1` → **Lossless**!

### 2. Dependency Preservation Test
- In `R(A, B, C)` with `F = {A → B, B → C}` split into `R1(A, B)` (`F1 = {A → B}`) and `R2(A, C)` (`F2 = {A → C}`):
  - Computing `B+` under `F1 ∪ F2` gives `{B}` (cannot derive `B → C`!).
  - Verdict: **Lossless, but NOT Dependency Preserving**.
- Better split `R1(A, B)` and `R2(B, C)`: common attr `B → R2` (**Lossless**) AND `F1 = {A → B}`, `F2 = {B → C}` (**Dependency Preserving**)!

---

## 21. Normalization: 1NF, 2NF, 3NF, BCNF

Normalization eliminates **redundancy** and **anomalies**:
- **Insertion anomaly:** Can't add a new department until an employee joins it.
- **Update anomaly:** Renaming `'CSE'` requires updating every CSE employee row; missing one causes inconsistency.
- **Deletion anomaly:** Deleting the last employee in a department wipes out the department's info.

### Normal Forms Comparison (`1NF ⊂ 2NF ⊂ 3NF ⊂ BCNF`)
| Normal Form | Formal Condition | Eliminates | Lossless? | Dep-Preserving? |
|---|---|---|---|---|
| **1NF** | All values are **atomic** (no multi-valued cells or repeating groups) | Multivalued / composite cells | Yes | Yes |
| **2NF** | In 1NF + **No Partial Dependency** (no non-prime attr depends on a proper subset of a candidate key) | Partial dependencies *(requires a composite key)* | Yes | Yes |
| **3NF** | In 2NF + **No Transitive Dependency**. For every non-trivial `X → Y`: **`X` is a superkey OR `Y` is a prime attribute** | Transitive dependencies (non-key → non-key) | Yes | **Always Yes** |
| **BCNF** | For every non-trivial `X → Y`: **`X` MUST be a superkey** (removes 3NF's prime-attribute loophole) | All FD-driven redundancy | Yes | **Not always** |

> **Fast Shortcut:** If a relation has **no composite candidate keys**, partial dependencies are impossible → being in 1NF automatically means it is in **2NF**!

### BCNF Decomposition Recipe
For any violating non-trivial FD `X → Y` (where `X` is not a superkey):
- Split `R` into `R1(X ∪ Y)` (PK = `X`) and `R2(R − (Y − X))` (FK = `X → R1`).
- Repeat until every table is in BCNF. *(Always lossless since `R1 ∩ R2 = X` and `X → R1`.)*

---

## 22. Mini Exercises: Step-by-Step Normalization

### Exercise 1: 1NF → 2NF (Partial Dependencies)
**Table:** `Student_Course(student_id, course_id, student_name, course_name, marks)`
- **Candidate Key:** `(student_id, course_id)`
- **FDs:** `(student_id, course_id) → marks` (Full) | `student_id → student_name` (Partial) | `course_id → course_name` (Partial)
- **2NF Tables:** `Student(student_id [PK], student_name)`, `Course(course_id [PK], course_name)`, `Student_Course(student_id [PK, FK], course_id [PK, FK], marks)`

```sql
CREATE TABLE Student (
    student_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50) NOT NULL
);
CREATE TABLE Course (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(50) NOT NULL
);
CREATE TABLE Student_Course (
    student_id VARCHAR(10),
    course_id VARCHAR(10),
    marks INT,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (course_id) REFERENCES Course(course_id)
);
```

### Exercise 2: 2NF → 3NF (Transitive Dependencies)
**Table:** `Room_Booking(booking_id, guest_name, room_id, room_type, branch_id, branch_name, city)`
- **Candidate Key:** `booking_id` (already in 2NF)
- **FDs:** `booking_id → guest_name, room_id` | `room_id → room_type, branch_id` (Transitive) | `branch_id → branch_name, city` (Transitive)
- **3NF Tables (create parent tables before child tables for FKs):**
  1. `Branch(branch_id [PK], branch_name, city)`
  2. `Room(room_id [PK], room_type, branch_id [FK → Branch])`
  3. `Room_Booking(booking_id [PK], guest_name, room_id [FK → Room])`

```sql
CREATE TABLE Branch (
    branch_id VARCHAR(10) PRIMARY KEY,
    branch_name VARCHAR(50),
    city VARCHAR(50)
);
CREATE TABLE Room (
    room_id VARCHAR(10) PRIMARY KEY,
    room_type VARCHAR(50),
    branch_id VARCHAR(10),
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
);
CREATE TABLE Room_Booking (
    booking_id VARCHAR(10) PRIMARY KEY,
    guest_name VARCHAR(50),
    room_id VARCHAR(10),
    FOREIGN KEY (room_id) REFERENCES Room(room_id)
);
```

### Exercise 3: 3NF → BCNF (Non-Superkey Determining a Prime Attribute)
**Table:** `R(Student_ID, Course_ID, Instructor_ID)`
- **FDs:** `(Student_ID, Course_ID) → Instructor_ID` and `Instructor_ID → Course_ID`
- **Candidate Keys:** `(Student_ID, Course_ID)` and `(Student_ID, Instructor_ID)` → all 3 attributes are **prime**.
- **Status:** In **3NF** (since `Course_ID` is prime), but **NOT BCNF** (`Instructor_ID+ = {Instructor_ID, Course_ID}` is not a superkey).
- **BCNF Split (using `Instructor_ID → Course_ID`):**
  - `R1(Instructor_ID [PK], Course_ID)`
  - `R2(Student_ID, Instructor_ID)` with PK `(Student_ID, Instructor_ID)` and FK `Instructor_ID → R1`
- *(Lossless on `Instructor_ID`, both tables in BCNF, but `(Student_ID, Course_ID) → Instructor_ID` is no longer preserved without joining.)*

---

## 23. File Structures & Record Formats

### Physical Storage Hierarchy
`Database → Files → Blocks (Pages, e.g., 4 KB / 8 KB) → Records (Rows) → Fields (Columns)`

Disk I/O transfers **one full block at a time** — minimizing block accesses is the main goal of storage & indexing.

### Record Formats
| Format | How it works | Pros | Cons |
|---|---|---|---|
| **Fixed-length** | Every record uses the exact same byte size `R` | Direct offset addressing (`i × R`); fast random access | Wastes space on short strings/NULLs |
| **Variable-length** | Records/fields vary in size (`VARCHAR`, repeating fields) via length prefixes or slotted pages | Saves storage space; flexible | Slower updates if a record grows and must relocate |

### Spanned vs Unspanned Records & Blocking Factor
- **Unspanned:** Each complete record must fit inside a single block (leftover bytes `< R` remain unused).
- **Spanned:** A record may span across two blocks with a continuation pointer (needed when `R > B`).

**Blocking Factor (`bfr`)** = max complete records per block (unspanned):
- `bfr = ⌊Block Size (B) / Record Size (R)⌋`
- `Number of Blocks (b) = ⌈Total Records (r) / bfr⌉`

**Worked Examples:**
1. `B = 1000` bytes, `R = 100` bytes → `bfr = ⌊1000 / 100⌋ = 10` records/block.
2. `B = 4096` bytes, `R = 200` bytes → `bfr = ⌊4096 / 200⌋ = ⌊20.48⌋ = 20` complete records/block (96 bytes unused).

### File Organizations
| File Organization | Physical Layout | Insert | Equality Search | Range Search |
|---|---|---|---|---|
| **Heap (Unordered)** | Appended wherever space exists (no order) | Very fast `O(1)` | Linear scan `O(b)` | Slow `O(b)` |
| **Sequential (Ordered)** | Physically sorted by an ordering key | Slow (maintain order / overflow) | Binary search `O(log₂ b)` | Fast (contiguous blocks) |
| **Hash File** | Bucket chosen by hash function `h(K)` | Very fast `O(1)` | Very fast `O(1)` | **Poor** (keys scattered) |
| **Indexed File** | Data file + separate index structure | Moderate (update index too) | Fast `O(log b)` | Fast (with B+ Tree) |

---

## 24. Indexing Concepts: Primary, Secondary, Clustered & Multilevel

An **index** stores `(search_key, pointer)` entries to locate records without scanning every block.
- **Trade-off:** Speeds up `SELECT` / `WHERE` / `JOIN` / `ORDER BY`, but slows down `INSERT` / `UPDATE` / `DELETE` and uses extra disk space.

### Dense vs Sparse Index
| Property | Dense Index | Sparse Index |
|---|---|---|
| **Entries** | One entry for **every** search-key value in the file | One entry per **data block** (block anchor = 1st key of block) |
| **Ordering needed?** | Works on ordered or unordered files | Data file **must be physically ordered** on the index key |
| **Size** | Larger | Much smaller (fewer index blocks to scan) |

### Primary vs Clustering vs Secondary Index (Must-Know Exam Table!)
| Index Type | Built on which field? | Key Unique? | Dense or Sparse? | Max per Table |
|---|---|---|---|---|
| **Primary Index** | Physically **ordering key** field | Yes | **Sparse** (1 entry/block) | At most **1** |
| **Clustering Index** | Physically **ordering non-key** field (duplicates allowed, e.g., `dept_id`) | No | **Sparse** (1 entry per distinct value → 1st block) | At most **1** |
| **Secondary Index** | **Non-ordering** field | Yes or No | **Always Dense** | **Many** |

*(A file can be physically sorted in only ONE order, so max 1 primary/clustering index per table, but many secondary indexes.)*

### Multilevel Indexes & SQL Index Commands
- **Multilevel Index:** When the index itself is large, build a sparse index on top of the index repeatedly until the root fits in 1 block → lookup drops to `O(log_fo b)` block reads.
```sql
CREATE INDEX idx_emp_dept ON Employee(dept_id);
CREATE UNIQUE INDEX idx_emp_email ON Employee(email);
DROP INDEX idx_emp_dept ON Employee;
```
- **MySQL `UNIQUE` Trap:** `UNIQUE KEY (email)` rejects duplicate non-NULL emails, but **multiple rows may have `email = NULL`** (since `NULL ≠ NULL`).

---

## 25. Hashing & B-Tree / B+ Tree Basics

### Hashing
Maps key `K` directly to a bucket via hash function `h(K)`:
- **Example:** 7 buckets (`0..6`), `h(K) = K mod 7`. For `K = 50`: `50 mod 7 = 1` → **Bucket 1**.
- **Collision:** Two distinct keys produce the same bucket (`h(K1) = h(K2)`).
  - Resolved via **Overflow Chaining** (linked overflow buckets) or **Open Addressing** (linear probing).
- **Static vs Dynamic Hashing:** Static hashing has fixed `M` buckets (overflow chains grow as data grows); Dynamic hashing (**Extendible / Linear hashing**) grows/shrinks buckets dynamically.
- **Strength / Weakness:** `O(1)` equality search (`WHERE id = 50`), **terrible** for range queries (`BETWEEN`, `<`, `>`).

### B-Tree vs B+ Tree (Balanced Multiway Search Trees)
All leaf nodes sit at the **same depth**, guaranteeing `O(log_p N)` disk reads.

| Feature | B-Tree | B+ Tree *(Used by MySQL InnoDB!)* |
|---|---|---|
| **Data pointers / rows** | Stored in **both** internal & leaf nodes | Stored **only in leaf nodes** |
| **Fan-out (keys/node)** | Smaller | **Higher** → shorter tree → fewer disk I/Os |
| **Key duplication** | Each key appears once | Routing keys in internal nodes are repeated in leaves |
| **Leaf links** | Not linked | Leaves form a **linked list** in sorted order |
| **Range queries** | Slow (up & down tree) | **Very fast** (locate start leaf once, scan leaves linearly) |

---

## 26. Introduction to MySQL & Stored Program Block Structure

**Stored Programs** (Stored Procedures, Functions, Triggers) execute procedural SQL directly inside the MySQL server → less network round-trips, centralized validation/auditing, reusable logic.

### Why `DELIMITER $$` Is Needed
In the `mysql` client, `;` normally ends a command immediately. Changing `DELIMITER $$` (or `//`) tells the client not to split on inner `;` semicolons until it sees `END$$`, then restore `DELIMITER ;`.

### Compound Block & Strict `DECLARE` Order
```sql
DELIMITER $$
CREATE PROCEDURE sample_proc()
BEGIN
    -- 1. Variables & Conditions FIRST
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_amt  DECIMAL(10,2);
    -- 2. Cursors SECOND
    DECLARE cur CURSOR FOR SELECT amount FROM orders;
    -- 3. Handlers THIRD
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;
    -- 4. Executable statements LAST
    OPEN cur;
    ...
    CLOSE cur;
END$$
DELIMITER ;
```
> **Exam Trap:** Strict order inside `BEGIN ... END` is **Variables/Conditions → Cursors → Handlers → Statements**. Putting them out of order fails to compile!

---

## 27. Variables, Scope & Data Types in MySQL

| Variable Type | Syntax | Uninitialized Default | Scope & Lifetime |
|---|---|---|---|
| **Local Variable** | `DECLARE v INT;` or `DECLARE v INT DEFAULT 0;` | **`NULL`** *(NOT `0`!)* | Exists **only** inside `BEGIN ... END`; gone after `CALL` ends |
| **Session (User) Variable** | `SET @total = 7;` | `NULL` | Survives across statements for the **entire client session** |
| **System Variable** | `@@autocommit`, `@@sql_mode` | Server config | Global or session settings |

- **Assignment:** `SET x = 10;` or `SELECT IFNULL(SUM(amount), 0) INTO v_sum FROM orders WHERE customer_id = p_id;`
- **`DECIMAL(M, D)` Trap:** `M` = **total digits**, `D` = digits after decimal (`M − D` digits before decimal).
  - `DECIMAL(5, 2)` holds max **`999.99`** (3 before `.`, 2 after — NOT `99999.99`!).
- **Integer arithmetic:** `v_num DIV 10` (integer division), `v_num MOD 10` (remainder), `ABS(x)`, `ROUND(x, 2)`.

---

## 28. Control Flow Structures in MySQL

### `IF ... ELSEIF ... ELSE ... END IF`
```sql
IF p_marks < 0 OR p_marks > 100 THEN SET p_grade = 'Invalid';
ELSEIF p_marks >= 90 THEN SET p_grade = 'A';
ELSEIF p_marks >= 75 THEN SET p_grade = 'B';
ELSE SET p_grade = 'F';
END IF;
```
*(Spell `ELSEIF` as one word!)*

### `CASE` Statement
```sql
CASE p_day
    WHEN 1 THEN SET p_name = 'Monday';
    WHEN 7 THEN SET p_name = 'Sunday';
    ELSE SET p_name = 'Invalid day';
END CASE;
```
> **Exam Trap:** A stored-program `CASE` **statement** with no `ELSE` branch raises **Error 1339 (`Case not found for CASE statement`)** when no `WHEN` matches!

### Loops (`WHILE`, `REPEAT`, `LOOP`) + `LEAVE` / `ITERATE`
| Loop | Condition Checked | Runs at least once? | Note |
|---|---|---|---|
| `WHILE cond DO ... END WHILE;` | **Top** (pre-test) | No (0+) | Repeats while `cond` is TRUE |
| `REPEAT ... UNTIL cond END REPEAT;` | **Bottom** (post-test) | **Yes (1+)** | Stops when `cond` is TRUE (no `;` after `UNTIL cond`!) |
| `lbl: LOOP ... END LOOP lbl;` | Manual | Depends | Must exit with `LEAVE lbl;` |

- **`LEAVE lbl;`** = `break` (exits loop `lbl`).
- **`ITERATE lbl;`** = `continue` (skips rest of body and jumps to next iteration of `lbl`).

---

## 29. Cursors & Error Handling in MySQL

### Explicit Cursors — Mandatory 4-Step Order: `DECLARE → OPEN → FETCH → CLOSE`
```sql
CREATE PROCEDURE fee_total()
BEGIN
    DECLARE done INT DEFAULT 0;
    DECLARE v_amt INT;
    DECLARE total INT DEFAULT 0;
    DECLARE c CURSOR FOR SELECT amount FROM fees;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

    OPEN c;
    read_loop: LOOP
        FETCH c INTO v_amt;
        IF done = 1 THEN LEAVE read_loop; END IF;   -- MUST come right after FETCH!
        SET total = total + v_amt;
    END LOOP;
    CLOSE c;
    SELECT total;
END$$
```
> **Classic Bug:** Putting `SET total = total + v_amt;` **before** `IF done = 1 THEN LEAVE` adds the last row **twice** (on EOF `FETCH`, `NOT FOUND` sets `done = 1` while `v_amt` keeps its previous value: `10+20+30+30 = 90` instead of `60`!).

### Error / Exception Handling
```sql
DECLARE CONTINUE|EXIT HANDLER FOR condition_value BEGIN ... END;
```
- **`CONTINUE`:** Runs handler, then continues with the next statement (used for cursors).
- **`EXIT`:** Runs handler, then exits the current `BEGIN ... END` block immediately (used to abort on errors).
- **Key Conditions:**
  - `NOT FOUND` — empty `SELECT ... INTO` or cursor end (SQLSTATE `'02000'`)
  - `SQLEXCEPTION` — any SQL error
  - `1062` — MySQL duplicate Primary Key / Unique Key error
- **Custom Error (`SIGNAL`) & Error Info (`GET DIAGNOSTICS`):**
```sql
IF age < 18 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Age must be 18 or above';
END IF;

-- Inside a handler:
GET DIAGNOSTICS CONDITION 1 @state = RETURNED_SQLSTATE, @msg = MESSAGE_TEXT;
```

---

## 30. Stored Procedures, Functions & Triggers in MySQL

### Stored Procedures (`IN`, `OUT`, `INOUT`)
- **`IN`** *(default)*: Read-only input passed into procedure.
- **`OUT`**: Starts as `NULL` inside procedure; returns a value to caller via `@var`.
- **`INOUT`**: Carries caller's `@var` value in, modifies it, and returns updated value back out.

### Stored Procedures vs Stored Functions
| Feature | Stored Procedure | Stored Function |
|---|---|---|
| **How called** | `CALL proc(arg, @out);` | Inside SQL (`SELECT func(arg);`, `WHERE ...`) |
| **Returns** | 0, 1, or many values (`OUT`/`INOUT` or `SELECT`) | Exactly **1 scalar value** (`RETURNS type` + `RETURN val;`) |
| **Parameters** | `IN`, `OUT`, `INOUT` | `IN` only |
| **Characteristics** | Not required | `DETERMINISTIC` or `READS SQL DATA` |

### Triggers (`BEFORE`/`AFTER` × `INSERT`/`UPDATE`/`DELETE`, `FOR EACH ROW`)
| Event | `OLD.col` | `NEW.col` | `SET NEW.col = ...` allowed? |
|---|---|---|---|
| `INSERT` | ❌ | ✅ | Only in **`BEFORE INSERT`** |
| `UPDATE` | ✅ | ✅ | Only in **`BEFORE UPDATE`** |
| `DELETE` | ✅ | ❌ | ❌ |

- **`BEFORE INSERT`:** Normalize (`SET NEW.name = UPPER(NEW.name);`) or reject invalid rows (`SIGNAL SQLSTATE '45000'`).
- **`AFTER INSERT`:** Audit log or update inventory (`UPDATE products SET stock = stock - NEW.qty WHERE product_id = NEW.product_id;`).
- **`AFTER UPDATE`:** Log changes (`IF OLD.salary <> NEW.salary THEN INSERT INTO salary_audit ...`).
- **`AFTER DELETE`:** Archive deleted row (`INSERT INTO deleted_students VALUES (OLD.roll_no, OLD.name, OLD.marks);`).

---

## 31. Transactions, ACID Properties & Isolation Levels

A **transaction** is a single logical unit of work (e.g., bank transfer = debit A + credit B) moving the database from one consistent state to another.

### ACID Properties
| Property | Meaning | Example (Transfer ₹500 A → B) | Enforced By |
|---|---|---|---|
| **Atomicity** | All operations succeed, or **none** do | Crash after debiting A rolls back the debit | Recovery Manager (UNDO log) |
| **Consistency** | Preserves all constraints & invariants | Total `A + B` unchanged before & after | Integrity Constraints + App |
| **Isolation** | Concurrent txns don't see partial uncommitted states | Reader never sees ₹500 temporarily missing | Concurrency Control (Locks / MVCC) |
| **Durability** | Committed writes survive crashes permanently | Power loss right after `COMMIT` keeps transfer | Recovery Manager (REDO / WAL) |

### Transaction States
`Active → Partially Committed → Committed → Terminated`  
`Active / Partially Committed → Failed → Aborted (Rolled Back) → Terminated`

### SQL Isolation Levels
| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Default In |
|---|---|---|---|---|
| `READ UNCOMMITTED` | Possible | Possible | Possible | — |
| `READ COMMITTED` | Prevented | Possible | Possible | PostgreSQL, Oracle |
| `REPEATABLE READ` | Prevented | Prevented | Prevented in InnoDB | **MySQL (InnoDB)** |
| `SERIALIZABLE` | Prevented | Prevented | Prevented | — |

```sql
START TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
SAVEPOINT sp1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
ROLLBACK TO sp1;   -- undo only back to sp1 (or ROLLBACK; to undo all)
COMMIT;            -- make permanent (note: DDL auto-commits!)
```

---

## 32. Concurrency Problems & Serializability Concepts

When multiple transactions interleave concurrently without proper control, schedules can violate consistency.

### Classic Concurrency Problems (Know the Operation Pair!)

| Problem | Conflict Pattern | Concrete Trace | Why It's Broken |
|---|---|---|---|
| **Dirty Read (Uncommitted Dependency)** | **W–R** (`T1` writes, `T2` reads, `T1` rolls back) | `T1: W(A=500)` → `T2: R(A=500)` → `T1: ROLLBACK` | `T2` used phantom/rolled-back data that never legally existed |
| **Lost Update** | **R–W / W–W** (both read stale value, then write) | `T1: R(A=5000)` → `T2: R(A=5000), W(A=7000), COMMIT` → `T1: W(A=5500), COMMIT` | `T2`'s committed update (`7000`) is silently overwritten & lost |
| **Unrepeatable / Non-Repeatable Read** | **R–W–R** (same row read twice differs) | `T1: R(A=500)` → `T2: W(A=800), COMMIT` → `T1: R(A=800)` | Within one transaction, the same row changes value mid-flight |
| **Phantom Read** | Range query re-run sees new/deleted rows | `T1: SELECT COUNT(*) WHERE dept='IT'` (5) → `T2: INSERT IT row, COMMIT` → `T1` re-runs (6) | New "phantom" rows appear inside `T1`'s range predicate |
| **Incorrect Summary** | Aggregate reads mix pre- and post-update rows | `T2` sums `A + B` after `T1` debited `A` but before `T1` credited `B` | Total sum is off by the transfer amount |

### Schedules: Serial vs Non-Serial
- **Serial Schedule:** Transactions run strictly one after another (zero interleaving). Always consistent, but poor CPU/I/O throughput.
- **Non-Serial (Concurrent) Schedule:** Operations of `T1, T2, ...` interleave. Valid if it is **serializable** (produces the same result as *some* serial order).

### Conflict Serializability (Most Tested!)
Two operations from **different** transactions **conflict** iff they access the **same data item** and **at least one is a Write**:
- `R(X)` & `R(X)` → **No conflict** (swappable)
- `R(X)` & `W(X)` → **Conflict**
- `W(X)` & `R(X)` → **Conflict**
- `W(X)` & `W(X)` → **Conflict**

- **Conflict Equivalent:** Schedule `S1` can be transformed into `S2` by swapping adjacent non-conflicting operations.
- **Conflict Serializable:** Conflict-equivalent to some serial schedule.

#### Precedence (Serialization) Graph Test (Step-by-Step)
1. Create one node per transaction (`T1, T2, ...`).
2. Add a directed edge **`Ti → Tj`** whenever an operation of `Ti` appears **before** a **conflicting** operation of `Tj` on the same item (`R_i(X)→W_j(X)`, `W_i(X)→R_j(X)`, or `W_i(X)→W_j(X)`).
3. **Result:**
   - **No cycle (DAG)** ⇒ **Conflict Serializable!** Topological sort gives the equivalent serial order(s).
   - **Has a cycle** ⇒ **NOT Conflict Serializable.**

**Worked Example:**
- `S1`: `R1(A), W1(A), R2(A), W2(A), R1(B), W1(B), R2(B), W2(B)`
  - On `A`: `W1(A)` before `R2(A)` → `T1 → T2`.
  - On `B`: `W1(B)` before `R2(B)` → `T1 → T2`.
  - Graph has only `T1 → T2` (acyclic!) ⇒ **Conflict Serializable**, equivalent to serial order **`T1 → T2`**.
- `S2`: `R1(A), W2(A), W1(A)`
  - `R1(A)` before `W2(A)` → `T1 → T2`; `W2(A)` before `W1(A)` → `T2 → T1`.
  - Cycle `T1 ⇄ T2` ⇒ **NOT Conflict Serializable**.

### View Serializability (Broader than Conflict Serializability)
Two schedules `S1` and `S2` are **view equivalent** if for every data item `X`:
1. **Initial Read:** Same transaction reads the initial value of `X`.
2. **Updated Read (Read-From):** If `Tj` reads `X` written by `Ti` in `S1`, it must also read `X` written by `Ti` in `S2`.
3. **Final Write:** Same transaction performs the final `W(X)`.

- Every **Conflict Serializable** schedule is **View Serializable**, **not** vice versa.
- **Exam Shortcut:** A schedule that is **View Serializable but NOT Conflict Serializable** always contains a **Blind Write** (writing `W(X)` without ever reading `R(X)` first).

### Schedule Recoverability Hierarchy
`Strict ⊂ Cascadeless (ACA) ⊂ Recoverable ⊂ All Schedules`

| Schedule Class | Rule | Prevents |
|---|---|---|
| **Recoverable** | If `Tj` reads `X` written by `Ti`, then `Ti` must `COMMIT` **before** `Tj` commits | Unrecoverable committed dirty reads |
| **Cascadeless (ACA — Avoids Cascading Aborts)** | `Tj` can read `X` written by `Ti` **only after** `Ti` commits | Dirty reads & cascading rollbacks |
| **Strict** | `Tj` can neither **read** nor **write** `X` until `Ti` commits or aborts | Dirty reads, cascading rollbacks, and dirty overwrites *(easiest recovery)* |

---

## 33. Lock-Based Protocols & Deadlocks

### Lock Types & Compatibility Matrix
- **Shared Lock (`S-Lock` / `lock-S(X)`):** Read-only. Multiple transactions may hold `S`-locks on `X` simultaneously.
- **Exclusive Lock (`X-Lock` / `lock-X(X)`):** Read + Write. Only ONE transaction can hold an `X`-lock on `X`; blocks all other `S` and `X` locks.

| Currently Held \ Requested | `S` (Shared) | `X` (Exclusive) |
|---|---|---|
| **`S` (Shared)** | ✅ **Compatible** | ❌ Wait |
| **`X` (Exclusive)** | ❌ Wait | ❌ Wait |

- **Lock Upgrade:** `S → X` (allowed during growing phase). **Lock Downgrade:** `X → S` (allowed during shrinking phase).

### Two-Phase Locking Protocol (2PL)
Every transaction's lock lifecycle is split into **two strict phases**:
1. **Growing Phase:** Transaction may **acquire** locks (`S` or `X`), but may **NOT release** any lock.
2. **Shrinking Phase:** Transaction may **release** locks, but may **NOT acquire** any new lock.
- The instant a transaction acquires its **last lock** is called its **Lock Point** (equivalent serial order = order of lock points).
- **Guarantee:** Basic 2PL guarantees **Conflict Serializability**, but **does NOT prevent deadlocks or cascading rollbacks**!

### Variants of 2PL (High-Yield Exam Table)
| 2PL Variant | Extra Rule | Conflict Serializable? | Cascadeless / Strict? | Deadlock-Free? |
|---|---|---|---|---|
| **Basic 2PL** | Growing phase then shrinking phase | ✅ Yes | ❌ No | ❌ No |
| **Conservative (Static) 2PL** | Acquire **all** required locks upfront before starting (wait if any unavailable) | ✅ Yes | ❌ No | ✅ **Yes (Deadlock-free!)** |
| **Strict 2PL** | Hold all **`X`-locks** until `COMMIT` or `ROLLBACK` | ✅ Yes | ✅ **Strict** | ❌ No |
| **Rigorous 2PL** | Hold **both `S` and `X` locks** until `COMMIT` or `ROLLBACK` | ✅ Yes | ✅ **Strict** | ❌ No |

*(Note: **Timestamp Ordering** and **Thomas Write Rule** are lock-free alternatives — Timestamp Ordering is deadlock-free but can cause starvation/cascading rollbacks.)*

### Deadlocks
A **deadlock** occurs when two or more transactions wait indefinitely for locks held by each other:
- **Example:** `T1` holds `X(A)` and requests `X(B)`; `T2` holds `X(B)` and requests `X(A)` → circular wait.
- **4 Necessary Conditions:** Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.

#### 1. Deadlock Prevention (Using Transaction Timestamps `TS(T)`)
Smaller timestamp = **Older** transaction; larger timestamp = **Younger** transaction.

| Scheme | Type | If **Older `Ti`** requests lock held by **Younger `Tj`** | If **Younger `Ti`** requests lock held by **Older `Tj`** |
|---|---|---|---|
| **Wait-Die** | **Non-preemptive** | `Ti` **Waits** | `Ti` **Dies** (aborts & restarts with *same* timestamp) |
| **Wound-Wait** | **Preemptive** | `Ti` **Wounds** `Tj` (`Tj` aborts & restarts) | `Ti` **Waits** |

> **Mnemonic:** Both schemes always favor the **older** transaction! Restarting with the **original timestamp** prevents **starvation** (eventually every aborted transaction becomes the oldest).

- **Lock Timeouts:** Abort a transaction if it waits longer than a timeout threshold (simple, used in MySQL `innodb_lock_wait_timeout`, can occasionally cause unnecessary aborts).

#### 2. Deadlock Detection & Recovery
- Maintain a **Wait-For Graph (WFG):** directed edge **`Ti → Tj`** means `Ti` is waiting for a lock held by `Tj`.
- **Deadlock exists iff the Wait-For Graph contains a cycle!**
- **Recovery Steps:**
  1. **Victim Selection:** Choose the cheapest transaction to roll back (fewest updates, youngest, fewest locks held).
  2. **Rollback:** Total rollback (abort & restart) or partial rollback to a savepoint.
  3. **Prevent Starvation:** Limit how many times the same transaction can be picked as victim (factor rollback count into cost).

### Starvation (Livelock)
A transaction waits indefinitely for an `X`-lock while an endless stream of incoming `S`-lock requests keeps jumping ahead. **Fix:** FIFO lock request queue — grant an `S`-lock only if no `X`-lock request is already waiting ahead of it.

---

## 34. Database Recovery

Ensures **Atomicity** and **Durability** despite failures.

### Types of Database Failures
1. **Transaction Failure:** Logical error (constraint violation, division by zero) or system error (deadlock abort).
2. **System Crash (Fail-Stop):** Power failure or OS/DBMS crash — volatile RAM/buffer pool is lost, non-volatile disk remains intact.
3. **Disk / Media Failure:** Head crash or disk corruption destroys non-volatile storage — requires **archival backups** + archived logs.

### Log-Based Recovery & Write-Ahead Logging (WAL)
Every database modification is recorded in an **append-only log** on stable storage:
- `<Ti, START>` — transaction `Ti` started
- `<Ti, X, old_val, new_val>` — `Ti` changed item `X` from `old_val` (for **UNDO**) to `new_val` (for **REDO**)
- `<Ti, COMMIT>` — `Ti` committed
- `<Ti, ABORT>` — `Ti` aborted

> **WAL (Write-Ahead Logging) Rule (Must-Know MCQ!):** Before any modified data page is flushed from RAM to disk, its corresponding **log record MUST be flushed to stable storage first**.

- Both **UNDO** and **REDO** must be **idempotent** (`UNDO(UNDO(X)) = UNDO(X)`, `REDO(REDO(X)) = REDO(X)`) so crashing mid-recovery and restarting recovery still yields the exact same state.

### Deferred vs Immediate Database Modification
| Technique | When do writes hit disk? | Log values stored | On Crash: Committed Txns | On Crash: Uncommitted Txns | Alias |
|---|---|---|---|---|---|
| **Deferred Modification** | Only **after** `<Ti, COMMIT>` | `<Ti, X, new_val>` only | **REDO** (forward) | **Nothing** (disk untouched) | **NO-UNDO / REDO** |
| **Immediate Modification** | Allowed **before** `COMMIT` | `<Ti, X, old_val, new_val>` | **REDO** (forward, `new_val`) | **UNDO** (reverse, `old_val`) | **UNDO / REDO** |

### Checkpoints & Worked Crash Recovery Trace
Scanning the entire log from day 1 is slow. Periodically, the DBMS writes a **`<CHECKPOINT L>`** record:
1. Flush all log records from memory to stable storage.
2. Flush all modified (dirty) buffer blocks to disk.
3. Write `<CHECKPOINT L>` to the log (where `L` = list of currently active transactions).

**Crash Recovery Rule with Checkpoints:**
- Ignore transactions that committed **before** the last `<CHECKPOINT>` (already safely on disk!).
- **REDO** transactions that have `<Ti, COMMIT>` **after** the last `<CHECKPOINT>` (apply `new_val` in **forward** log order).
- **UNDO** transactions that started (or were in `L`) with **no `<Ti, COMMIT>`** (restore `old_val` in **reverse** log order).

**Worked Example:**
```text
<T1, START>
<T1, A, 100, 200>
<T1, COMMIT>
<T2, START>
<T2, B, 50, 75>
<CHECKPOINT {T2}>
<T3, START>
<T3, C, 10, 20>
<T2, COMMIT>
<T4, START>
<T4, D, 5, 9>
--- SYSTEM CRASH ---
```
- **`T1`:** Committed before checkpoint → **Ignore** (already on disk).
- **`T2`:** Active at checkpoint & committed after → **REDO** (`B = 75`).
- **`T3`, `T4`:** Never committed → **UNDO** in reverse order (`D = 5`, then `C = 10`).

### Shadow Paging (Non-Log Recovery Alternative)
Maintains **two page tables** pointing to disk pages:
- **Shadow Page Table:** Never modified during transaction execution (saved on disk).
- **Current Page Table:** Copy-on-write — any modified page is written to a fresh disk block and updated only in the current table.
- **Commit:** Atomically switch the single disk pointer to the current page table (`O(1)` commit).
- **Crash / Abort:** Discard current page table — database is instantaneously restored to the shadow page table (**no UNDO/REDO logs needed!**).
- **Drawbacks:** High disk fragmentation (breaks sequential locality), garbage collection overhead, and very hard to support concurrent multi-user transactions.

### ARIES Recovery Algorithm (Quick Overview — Used in Modern RDBMS)
Uses **Steal / No-Force** buffer management + **WAL** + **LSN (Log Sequence Numbers)** + **CLRs (Compensation Log Records)** in **3 phases**:
1. **Analysis:** Scan forward from last checkpoint to identify dirty pages and active (loser) transactions at crash time.
2. **Redo ("Repeating History"):** Replay all logged updates from the earliest dirty-page LSN forward (including uncommitted ones) to reconstruct exact pre-crash state.
3. **Undo:** Scan backward to roll back all loser (uncommitted) transactions, writing CLRs so already-undone work isn't repeated if another crash happens.

---

## Quick Exam Traps Checklist (All Units)

1. `SELECT` runs **after** `WHERE`/`GROUP BY`/`HAVING` — aliases unusable in `WHERE`, usable in `ORDER BY`.
2. `COUNT(*)` counts `NULL` rows; `COUNT(col)` ignores `NULL`s.
3. `π` removes duplicates in relational algebra; SQL `SELECT` keeps duplicates unless `DISTINCT` is used.
4. `BETWEEN a AND b` is **inclusive**; `= NULL` never matches (use `IS NULL`); `NOT IN` with `NULL` returns empty (use `NOT EXISTS`).
5. `TRUNCATE` (DDL) auto-commits and can't be rolled back; `DELETE` (DML) can be rolled back and fires triggers.
6. `PRIMARY KEY` ⇒ `NOT NULL` + unique (max 1/table); `UNIQUE` allows multiple `NULL`s in MySQL (many/table).
7. ER conversion: `1:N` → FK on the **many** side; `M:N` → **new table**; weak entity → PK = (owner PK + partial key).
8. Degree = columns, Cardinality = rows; Schema = design (intension), Instance = current data (extension).
9. `MINUS`/`EXCEPT` and outer joins are **not** commutative; `UNION` dedupes & sorts, `UNION ALL` is faster.
10. `HAVING` filters groups after `GROUP BY` (allows aggregates); `WHERE` filters rows before `GROUP BY` (no aggregates).
11. Views store **only a query** and reflect base-table updates immediately; `WITH CHECK OPTION` rejects writes violating the view's `WHERE`.
12. Binary decomposition `(R1, R2)` is **lossless** iff `(R1 ∩ R2) → R1` OR `(R1 ∩ R2) → R2`.
13. **3NF** always guarantees lossless join + dependency preservation; **BCNF** guarantees lossless join, but *not* always dependency preservation.
14. **3NF but not BCNF** happens when a **non-superkey determines a prime attribute**.
15. Blocking factor `bfr = ⌊Block Size / Record Size⌋` (always **floor** for complete unspanned records).
16. Primary/Clustering index = **sparse** (max 1/table, ordered file); Secondary index = **dense** (many/table).
17. **B+ Trees** store all data pointers in **linked leaves** (fast range queries); **Hashing** gives `O(1)` equality (`h(K) = K mod M`) but poor range scans.
18. MySQL `DECLARE` without `DEFAULT` = **`NULL`**; strict order: **Variables/Conditions → Cursors → Handlers**.
19. `DECIMAL(5, 2)` holds max **`999.99`** (5 total digits, 2 after decimal).
20. Local `DECLARE x` dies after `CALL`; session `@x` persists for the whole session.
21. Stored-program `CASE` without `ELSE` throws **Error 1339**; `REPEAT ... UNTIL` always runs **at least once**.
22. Explicit cursor order: **`DECLARE → OPEN → FETCH → CLOSE`** — check `IF done = 1 THEN LEAVE` **right after `FETCH`** (before summing) to avoid double-counting the last row.
23. Error handling: `NOT FOUND` (no rows), `1062` (duplicate key), `SQLEXCEPTION` (any error), `SIGNAL SQLSTATE '45000'` (custom error).
24. Triggers: `SET NEW.col = ...` works **only in `BEFORE`** triggers; `INSERT` has only `NEW`, `DELETE` has only `OLD`, `UPDATE` has both.
25. **ACID**: Atomicity & Durability = Recovery Manager; Isolation = Concurrency Control; Consistency = Integrity Constraints.
26. **Conflict Serializability:** Acyclic precedence graph (`Ti → Tj` on `R-W`, `W-R`, `W-W`). Every conflict-serializable schedule is view-serializable, not vice versa (view-only requires a **blind write**).
27. **2PL:** Growing (lock only) → Shrinking (unlock only) guarantees **conflict serializability**, NOT deadlock freedom. **Conservative 2PL** = deadlock-free; **Strict 2PL** = holds `X`-locks till commit (prevents cascading aborts).
28. **Deadlock Prevention:** **Wait-Die** = older waits, younger dies (non-preemptive); **Wound-Wait** = older wounds younger, younger waits (preemptive). **Wait-For Graph** cycle = deadlock.
29. **WAL Rule:** Flush log record to stable storage **before** flushing modified data block to disk.
30. **Deferred Modification** = `NO-UNDO / REDO` (writes only after commit); **Immediate Modification** = `UNDO / REDO` (UNDO uncommitted in **reverse**, REDO committed in **forward** order).
31. **Checkpoints:** Ignore txns committed *before* the last checkpoint; only REDO txns committed *after* it and UNDO uncommitted ones.
32. **Shadow Paging:** Atomic page-table swap on commit (no logs/UNDO/REDO needed), but suffers from data fragmentation & poor concurrency.
