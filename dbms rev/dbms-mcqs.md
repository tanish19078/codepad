# DBMS Complete MCQ Bank (Topic-Wise)

> **Total:** 94 deduplicated MCQs (ETE Set 1 + ST2) organized topic-wise with verified answers and explanations.

---

## 01. DDL, Constraints & DML (2 MCQs)

### Q1. Practice MCQ 1: TRUNCATE vs DELETE vs DROP
*Source: ETE Set 1 · DDL vs DML (TRUNCATE)*

Which MySQL statement removes ALL rows of a table quickly, resets its AUTO_INCREMENT counter and keeps the table structure?

- **A.** DELETE FROM emp;
- **B.** TRUNCATE TABLE emp;
- **C.** DROP TABLE emp;
- **D.** ALTER TABLE emp DROP ROWS;

**Answer:** **B**

**Explanation:** TRUNCATE TABLE is a DDL command that deallocates data pages to quickly remove all rows, resets the AUTO_INCREMENT counter back to its start value, and keeps the table structure intact. DELETE removes rows one by one without resetting AUTO_INCREMENT, and DROP deletes the table definition itself.

---

### Q2. Practice MCQ 2: Insert or Update on Duplicate Key
*Source: ETE Set 1 · Upsert (ON DUPLICATE KEY UPDATE)*

In MySQL, which statement inserts a row, but updates the existing row if the PRIMARY KEY already exists?

- **A.** REPLACE ONLY INTO ...
- **B.** INSERT IGNORE INTO ...
- **C.** INSERT INTO ... ON DUPLICATE KEY UPDATE ...
- **D.** UPSERT INTO ...

**Answer:** **C**

**Explanation:** MySQL supports upsert semantics through INSERT INTO ... ON DUPLICATE KEY UPDATE .... INSERT IGNORE silently skips conflicting rows, while UPSERT and REPLACE ONLY are not valid MySQL syntax.

---

## 02. DQL, Filtering, Aggregates & Grouping (2 MCQs)

### Q3. Practice MCQ 3: Top-N Rows in MySQL
*Source: ETE Set 1 · ORDER BY & LIMIT*

Which query returns the 3 highest paid employees in MySQL?

- **A.** SELECT TOP 3 * FROM emp ORDER BY salary DESC;
- **B.** SELECT * FROM emp FETCH 3 ROWS ORDER BY salary;
- **C.** SELECT * FROM emp WHERE ROWNUM <= 3 ORDER BY salary DESC;
- **D.** SELECT * FROM emp ORDER BY salary DESC LIMIT 3;

**Answer:** **D**

**Explanation:** MySQL uses ORDER BY column DESC LIMIT N to return the top N rows. TOP is SQL Server syntax and ROWNUM is Oracle syntax.

---

### Q4. Practice MCQ 4: NULL Behavior in COUNT
*Source: ETE Set 1 · COUNT(*) vs COUNT(column)*

A table has 5 rows and the column commission has 2 NULL values. What do COUNT(*) and COUNT(commission) return?

- **A.** 3 and 3
- **B.** 3 and 5
- **C.** 5 and 5
- **D.** 5 and 3

**Answer:** **D**

**Explanation:** COUNT(*) counts every row regardless of NULLs (5 rows), whereas COUNT(commission) counts only non-NULL values in commission (5 - 2 = 3).

---

## 03. Joins (1 MCQs)

### Q5. Practice MCQ 5: Simulating FULL OUTER JOIN in MySQL
*Source: ETE Set 1 · Simulating FULL OUTER JOIN*

MySQL does not support FULL OUTER JOIN. How can it be simulated?

- **A.** LEFT JOIN UNION RIGHT JOIN
- **B.** LEFT JOIN INTERSECT RIGHT JOIN
- **C.** INNER JOIN combined with UNION
- **D.** CROSS JOIN with WHERE

**Answer:** **A**

**Explanation:** MySQL lacks a native FULL OUTER JOIN keyword. Combining LEFT JOIN and RIGHT JOIN with UNION yields all matched rows (deduplicated) plus unmatched rows from both tables.

---

## 04. Subqueries & Set Operations (1 MCQs)

### Q6. Practice MCQ 6: How EXISTS Works
*Source: ETE Set 1 · EXISTS Predicate*

Which statement about EXISTS is correct?

- **A.** It returns TRUE only if the subquery returns exactly one row
- **B.** It returns TRUE if the subquery returns at least one row
- **C.** It can only be used with a non-correlated subquery
- **D.** It returns the rows of the subquery

**Answer:** **B**

**Explanation:** EXISTS is a boolean predicate that short-circuits and evaluates to TRUE as soon as the subquery produces at least one row (regardless of column values or whether the subquery is correlated).

---

## 05. Views & Access Control (DCL) (17 MCQs)

### Q7. Practice MCQ 7: Granting Read Access Across a Database
*Source: ETE Set 1 · GRANT Privileges*

Which command gives user amit read access to all tables of database school in MySQL?

- **A.** GRANT READ ON school TO amit;
- **B.** GRANT SELECT ON school.* TO 'amit'@'localhost';
- **C.** ALLOW SELECT ON school.* TO 'amit'@'localhost';
- **D.** GIVE SELECT ON school TO amit;

**Answer:** **B**

**Explanation:** In MySQL DCL, read access is the SELECT privilege, database-wide table scope is written db_name.*, and user accounts include host: GRANT SELECT ON school.* TO 'amit'@'localhost';.

---

### Q8. Practice MCQ 8: Purpose of WITH CHECK OPTION
*Source: ETE Set 1 · WITH CHECK OPTION*

What does WITH CHECK OPTION do in a view definition?

- **A.** It stops INSERT or UPDATE through the view that creates rows the view cannot see
- **B.** It copies the data of the view into a table
- **C.** It makes the view read only
- **D.** It speeds up the view

**Answer:** **A**

**Explanation:** WITH CHECK OPTION validates every INSERT or UPDATE performed through an updatable view against the view's WHERE condition, rejecting modifications that would make the row disappear from the view.

---

### Q9. ST2 Q11 — Views
*Source: ST2 Theory · Views*

What is a view in MySQL?

- **A.** A physical copy of a table
- **B.** A virtual table based on a SQL query
- **C.** A backup of a database
- **D.** A stored procedure

**Answer:** **B**

**Explanation:** A view does not store physical rows; it stores a `SELECT` query definition and acts as a virtual table computed dynamically when queried.

---

### Q10. ST2 Q12 — Views
*Source: ST2 Theory · Views*

What is the purpose of WITH CHECK OPTION when creating a view?

- **A.** To prevent the view from being queried
- **B.** To ensure that inserted or updated rows satisfy the view's WHERE condition
- **C.** To make the view read-only in every situation
- **D.** To automatically create a primary key

**Answer:** **B**

**Explanation:** `WITH CHECK OPTION` enforces that any `INSERT` or `UPDATE` done through the view still satisfies the view's `WHERE` predicate (otherwise the change is rejected).

---

### Q11. ST2 Q13 — Views
*Source: ST2 Theory · Views*

Which statement can be used in MySQL to modify the definition of an existing view?

- **A.** UPDATE VIEW
- **B.** CREATE OR REPLACE VIEW
- **C.** CHANGE VIEW
- **D.** DROP AND MODIFY VIEW

**Answer:** **B**

**Explanation:** `CREATE OR REPLACE VIEW view_name AS ...` modifies an existing view's query (or creates it if it doesn't exist). `UPDATE VIEW` and `CHANGE VIEW` are not valid SQL.

---

### Q12. ST2 Q14 — Views
*Source: ST2 Theory · Views*

Consider a view created using SELECT emp_id, emp_name, salary FROM Employee. If the salary of an employee is updated through the underlying Employee table, what happens when the view is queried?

- **A.** The view continues showing the old salary
- **B.** The view reflects the updated salary
- **C.** The view is automatically deleted
- **D.** The view becomes a physical table

**Answer:** **B**

**Explanation:** Because a view evaluates its underlying `SELECT` against the base table dynamically, any update to `Employee` is immediately reflected when querying the view.

---

### Q13. ST2 Q15 — Views
*Source: ST2 Theory · Views*

Which query correctly creates a view showing the average salary of employees in each department?

- **A.** CREATE VIEW DeptAvg AS SELECT department, AVG(salary) AS avg_salary FROM Employee GROUP BY department;
- **B.** CREATE VIEW DeptAvg AS SELECT AVG(salary) FROM Employee;
- **C.** CREATE VIEW DeptAvg FROM Employee GROUP department;
- **D.** CREATE TABLE DeptAvg AS SELECT department, AVG(salary) FROM Employee;

**Answer:** **A**

**Explanation:** Valid syntax is `CREATE VIEW name AS SELECT ...`; `GROUP BY department` is required to compute a separate `AVG(salary)` per department.

---

### Q14. ST2 Q16 — Views
*Source: ST2 Theory · Views*

Which statement creates a view containing employees whose salary is greater than 50000?

- **A.** CREATE VIEW HighSalary AS SELECT * FROM Employee WHERE salary > 50000;
- **B.** CREATE VIEW HighSalary FROM Employee WHERE salary > 50000;
- **C.** CREATE HighSalary AS SELECT * FROM Employee WHERE salary > 50000;
- **D.** ALTER VIEW HighSalary WHERE salary > 50000;

**Answer:** **A**

**Explanation:** Uses the required `CREATE VIEW <name> AS SELECT ...` syntax along with `WHERE salary > 50000` to filter rows.

---

### Q15. ST2 Q17 — Views
*Source: ST2 Theory · Views*

Which is a common purpose of using a view?

- **A.** To permanently duplicate all table data
- **B.** To simplify complex queries and restrict access to selected data
- **C.** To increase the number of physical tables
- **D.** To replace the database server

**Answer:** **B**

**Explanation:** Views simplify complex joins/aggregations into a reusable name and improve security by exposing only selected rows/columns.

---

### Q16. ST2 Q18 — Views
*Source: ST2 Theory · Views*

Which query creates a view containing only emp_id and emp_name from the Employee table?

- **A.** CREATE VIEW EmployeeView AS SELECT emp_id, emp_name FROM Employee;
- **B.** CREATE VIEW EmployeeView SELECT emp_id, emp_name FROM Employee;
- **C.** CREATE TABLE EmployeeView AS SELECT emp_id, emp_name FROM Employee;
- **D.** MAKE VIEW EmployeeView(emp_id, emp_name);

**Answer:** **A**

**Explanation:** Projects only `emp_id` and `emp_name` using valid `CREATE VIEW EmployeeView AS SELECT ...` syntax (the `AS` keyword is mandatory).

---

### Q17. ST2 Q19 — Views
*Source: ST2 Theory · Views*

How can data stored in a view named EmployeeView be retrieved?

- **A.** SELECT EmployeeView;
- **B.** GET FROM EmployeeView;
- **C.** SELECT * FROM EmployeeView;
- **D.** SHOW DATA EmployeeView;

**Answer:** **C**

**Explanation:** A view is queried just like a base table using `SELECT * FROM EmployeeView;`.

---

### Q18. ST2 Q20 — Views
*Source: ST2 Theory · Views*

Which statement correctly creates a view named EmployeeView that displays all columns from Employee?

- **A.** CREATE VIEW EmployeeView AS SELECT * FROM Employee;
- **B.** CREATE EmployeeView AS SELECT * FROM Employee;
- **C.** MAKE VIEW EmployeeView FROM Employee;
- **D.** ALTER VIEW EmployeeView SELECT * FROM Employee;

**Answer:** **A**

**Explanation:** Follows the exact MySQL syntax `CREATE VIEW <view_name> AS <select_query>;`.

---

### Q19. ST2 Q21 — Views
*Source: ST2 Theory · Views*

Which statement is used to create a view in MySQL?

- **A.** CREATE TABLE
- **B.** CREATE VIEW
- **C.** MAKE VIEW
- **D.** NEW VIEW

**Answer:** **B**

**Explanation:** `CREATE VIEW` is the standard SQL DDL command to create a view in MySQL.

---

### Q20. ST2 Q22 — Views
*Source: ST2 Theory · Views*

Department and Employee tables contain department details and employee details respectively. Which query correctly creates a view showing employee names along with their department names?

- **A.** CREATE VIEW EmployeeDepartment AS SELECT e.emp_name, d.dept_name FROM Employee e INNER JOIN Department d ON e.dept_id = d.dept_id;
- **B.** CREATE VIEW EmployeeDepartment FROM Employee e JOIN Department d;
- **C.** CREATE TABLE EmployeeDepartment AS SELECT e.emp_name, d.dept_name FROM Employee e;
- **D.** CREATE VIEW EmployeeDepartment AS SELECT emp_name, dept_name FROM Employee;

**Answer:** **A**

**Explanation:** To combine columns from `Employee` and `Department`, join them on `dept_id` inside `CREATE VIEW EmployeeDepartment AS SELECT ...`.

---

### Q21. ST2 Q23 — Views
*Source: ST2 Theory · Views*

A manager needs a reusable view showing each department and the maximum salary in that department. Which query satisfies this requirement?

- **A.** CREATE VIEW DeptMax AS SELECT department, MAX(salary) AS max_salary FROM Employee GROUP BY department;
- **B.** CREATE VIEW DeptMax AS SELECT MAX(salary) FROM Employee;
- **C.** CREATE VIEW DeptMax AS SELECT department, salary FROM Employee;
- **D.** CREATE TABLE DeptMax AS SELECT department, MAX(salary) FROM Employee;

**Answer:** **A**

**Explanation:** `GROUP BY department` with `MAX(salary)` inside `CREATE VIEW DeptMax AS ...` returns the maximum salary per department.

---

### Q22. ST2 Q24 — Views
*Source: ST2 Theory · Views*

A company wants a view that displays only employees from the IT department with salary greater than 60000. Which query correctly creates the view?

- **A.** CREATE VIEW IT_Employees AS SELECT emp_id, emp_name, salary FROM Employee WHERE department = 'IT' AND salary > 60000;
- **B.** CREATE VIEW IT_Employees FROM Employee WHERE department = 'IT' AND salary > 60000;
- **C.** CREATE IT_Employees AS SELECT * FROM Employee WHERE department = 'IT';
- **D.** ALTER VIEW IT_Employees SELECT emp_id, emp_name, salary FROM Employee;

**Answer:** **A**

**Explanation:** Uses valid `CREATE VIEW ... AS SELECT ...` syntax and combines both filters with `WHERE department = 'IT' AND salary > 60000`.

---

### Q23. ST2 Q25 — Views
*Source: ST2 Theory · Views*

Which statement removes a view named EmployeeView from the database?

- **A.** DELETE VIEW EmployeeView;
- **B.** REMOVE VIEW EmployeeView;
- **C.** DROP VIEW EmployeeView;
- **D.** DELETE FROM EmployeeView;

**Answer:** **C**

**Explanation:** A view is a schema object removed with DDL `DROP VIEW EmployeeView;` (`DELETE` only removes rows, not view definitions).

---

## 06. Functional Dependencies, Normalization & Decomposition (48 MCQs)

### Q24. Practice MCQ 9: Partial Dependency Violation
*Source: ETE Set 1 · Second Normal Form (2NF)*

A table has the composite key (student_id, course_id) and the column student_name depends only on student_id. Which normal form is violated?

- **A.** 2NF
- **B.** 3NF
- **C.** 1NF
- **D.** BCNF is fine and no form is violated

**Answer:** **A**

**Explanation:** A non-prime attribute (student_name) depending on only part of a composite candidate key (student_id, course_id) is a partial dependency, which directly violates Second Normal Form (2NF).

---

### Q25. ST2 Q1 — Lossless Join and Dependency Preservation
*Source: ST2 Theory · Lossless Join and Dependency Preservation*

Which statement correctly distinguishes lossless join from dependency preservation?

- **A.** Lossless join deals with reconstruction of data, while dependency preservation deals with enforcing functional dependencies
- **B.** Lossless join and dependency preservation have exactly the same meaning
- **C.** Dependency preservation ensures that no joins are possible
- **D.** Lossless join removes all functional dependencies

**Answer:** **A**

**Explanation:** Lossless join ensures natural join reconstructs the exact original rows without spurious tuples, whereas dependency preservation ensures all functional dependencies (FDs) can be checked on individual decomposed tables without joining.

---

### Q26. ST2 Q2 — Lossless Join and Dependency Preservation
*Source: ST2 Theory · Lossless Join and Dependency Preservation*

Which combination of properties is generally desirable when decomposing a relation during normalization?

- **A.** Lossy join and no dependency preservation
- **B.** Lossless join and dependency preservation
- **C.** Lossy join and dependency preservation
- **D.** Lossless join and removal of all functional dependencies

**Answer:** **B**

**Explanation:** Good normalization decomposition aims for both lossless join (no corrupted/spurious data) and dependency preservation (enforcing FDs cheaply without cross-table joins).

---

### Q27. ST2 Q3 — Lossless Join
*Source: ST2 Theory · Lossless Join*

What is the main purpose of a lossless decomposition?

- **A.** To remove all functional dependencies
- **B.** To ensure that the original relation can be reconstructed without spurious tuples
- **C.** To eliminate all candidate keys
- **D.** To avoid using primary keys

**Answer:** **B**

**Explanation:** A lossless decomposition guarantees that joining the decomposed relations (`R1 ⋈ R2`) produces the exact original relation `R` with zero extra (spurious) tuples.

---

### Q28. ST2 Q4 — Dependency Preservation
*Source: ST2 Theory · Dependency Preservation*

A relation has functional dependencies A → B and B → C. After decomposition, A → B can be checked in one relation and B → C can be checked in another relation. Which property is satisfied?

- **A.** Lossy Join
- **B.** Dependency Preservation
- **C.** Partial Dependency
- **D.** Transitive Closure

**Answer:** **B**

**Explanation:** Each original FD (`A → B` and `B → C`) is wholly contained inside one decomposed relation, so every dependency can be enforced without joining—that is dependency preservation.

---

### Q29. ST2 Q5 — Dependency Preservation
*Source: ST2 Theory · Dependency Preservation*

A decomposition is dependency preserving if which condition is satisfied?

- **A.** Every functional dependency is removed
- **B.** Functional dependencies can be checked using the individual decomposed relations without requiring a join
- **C.** All decomposed relations have identical attributes
- **D.** Only primary key constraints can be enforced

**Answer:** **B**

**Explanation:** Dependency preservation holds when `(F1 ∪ F2 ∪ ... ∪ Fn)+ = F+`, meaning every FD can be verified locally within the decomposed relations without performing a join.

---

### Q30. ST2 Q6 — Dependency Preservation
*Source: ST2 Theory · Dependency Preservation*

What is the main purpose of dependency preservation in decomposition?

- **A.** To ensure that all functional dependencies can be enforced without joining the decomposed relations
- **B.** To ensure that all relations have the same number of attributes
- **C.** To remove all candidate keys
- **D.** To prevent all join operations

**Answer:** **A**

**Explanation:** Checking FDs within single tables avoids costly join operations every time a row is inserted or updated.

---

### Q31. ST2 Q7 — Lossless Join
*Source: ST2 Theory · Lossless Join*

Consider a decomposition where joining the decomposed relations produces tuples that were not present in the original relation. What does this indicate?

- **A.** Dependency preservation
- **B.** Lossless decomposition
- **C.** Lossy decomposition
- **D.** Normalization to 3NF

**Answer:** **C**

**Explanation:** Extra tuples not present in the original relation are called spurious tuples, which is the defining symptom of a lossy decomposition.

---

### Q32. ST2 Q8 — Lossless Join
*Source: ST2 Theory · Lossless Join*

A relation Student(StudentID, StudentName, Course) is decomposed into R1(StudentID, StudentName) and R2(StudentID, Course). Which attribute can be used to join R1 and R2?

- **A.** StudentName
- **B.** Course
- **C.** StudentID
- **D.** None of these

**Answer:** **C**

**Explanation:** `StudentID` is the common attribute (`R1 ∩ R2 = {StudentID}`) and uniquely identifies rows in `R1`, so joining on `StudentID` reconstructs `Student` losslessly.

---

### Q33. ST2 Q9 — Lossless Join
*Source: ST2 Theory · Lossless Join*

What can occur when a decomposition is lossy?

- **A.** All functional dependencies are automatically preserved
- **B.** Additional spurious tuples may be generated after joining the decomposed relations
- **C.** The number of attributes always increases
- **D.** The primary key is automatically removed

**Answer:** **B**

**Explanation:** In a lossy decomposition, the common join attribute is not a key of either table, causing natural join to match unrelated rows and generate spurious tuples.

---

### Q34. ST2 Q10 — Lossless Join
*Source: ST2 Theory · Lossless Join*

A decomposition of a relation is considered lossless when joining the decomposed relations produces what?

- **A.** Only a subset of the original relation
- **B.** Exactly the original relation without spurious tuples
- **C.** A relation containing additional tuples
- **D.** An empty relation

**Answer:** **B**

**Explanation:** By definition, lossless decomposition means `R1 ⋈ R2 = R`—exact reconstruction of the original relation without spurious tuples.

---

### Q35. ST2 Q33 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

Which of the following functional dependencies is trivial?

- **A.** A → B
- **B.** AB → C
- **C.** AB → A
- **D.** A → BC

**Answer:** **C**

**Explanation:** An FD `X → Y` is trivial iff `Y ⊆ X`. Here `{A} ⊆ {A, B}`, so `AB → A` is always true and therefore trivial.

---

### Q36. ST2 Q34 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

A functional dependency X → Y holds on relation R. What does this mean?

- **A.** Every value of X appears only once in R
- **B.** Any two tuples of R that agree on X must also agree on Y
- **C.** Any two tuples of R that agree on Y must also agree on X
- **D.** X and Y have no attribute in common

**Answer:** **B**

**Explanation:** `X → Y` means `X` uniquely determines `Y`: whenever two tuples have the same `X` value, they must also have the same `Y` value (`X` itself need not be unique).

---

### Q37. ST2 Q35 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

Employee(EmpID, EmpName, DeptID, DeptName) has FDs EmpID → EmpName, EmpID → DeptID and DeptID → DeptName. When the CSE department is renamed, the name has to be changed in every CSE employee's row. Which dependency causes this, and what is the correct fix?

- **A.** Partial dependency; decompose into Employee(EmpID, EmpName) and Department(DeptID, DeptName)
- **B.** Partial dependency of DeptName on EmpID; make {EmpID, DeptID} the primary key
- **C.** Transitive dependency EmpID → DeptID → DeptName; decompose into Employee(EmpID, EmpName, DeptID) and Department(DeptID, DeptName)
- **D.** Trivial dependency EmpID → EmpName; remove EmpName from the table

**Answer:** **C**

**Explanation:** `EmpID → DeptID → DeptName` is a transitive dependency (non-key `DeptID` determines `DeptName`), causing update anomalies; extract `Department(DeptID, DeptName)` and keep `DeptID` as a foreign key in `Employee`.

---

### Q38. ST2 Q36 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

A college stores results in one table, Student_Course(RollNo, Name, CourseID, CourseName, Grade), with FDs RollNo → Name, CourseID → CourseName and {RollNo, CourseID} → Grade. Which decomposition is both lossless and dependency preserving?

- **A.** Student(RollNo, Name, Grade), Course(CourseID, CourseName)
- **B.** Student(RollNo, Name), Course(CourseID, CourseName), Enrollment(RollNo, CourseID, Grade)
- **C.** Student(RollNo, Name, CourseID), Course(CourseID, CourseName, Grade)
- **D.** Enrollment(RollNo, CourseID), Details(Name, CourseName, Grade)

**Answer:** **B**

**Explanation:** Decomposing into `Student(RollNo, Name)`, `Course(CourseID, CourseName)`, and `Enrollment(RollNo, CourseID, Grade)` eliminates both partial dependencies, preserves all 3 FDs, and joins losslessly via `RollNo` and `CourseID`.

---

### Q39. ST2 Q37 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

R(A, B, C) with F = {A → B, B → C} is decomposed into R1(A, B) and R2(A, C). This decomposition is:

- **A.** Lossless but not dependency preserving
- **B.** Lossless and dependency preserving
- **C.** Lossy but dependency preserving
- **D.** Lossy and not dependency preserving

**Answer:** **A**

**Explanation:** `R1 ∩ R2 = {A}` and `A → B` (`A` is a key of `R1`), so the join is **lossless**. However, `B → C` cannot be derived from `{A → B, A → C}`, so it is **not dependency preserving**.

---

### Q40. ST2 Q38 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

R(A, B, C) with F = {A → B} is decomposed into R1(A, B) and R2(B, C). Which statement is correct?

- **A.** Lossless, because B is common to R1 and R2
- **B.** Lossless, because A → B holds
- **C.** It cannot be decided without the actual data
- **D.** Lossy, because the common attribute B is not a key of R1 or R2

**Answer:** **D**

**Explanation:** A binary decomposition is lossless iff `R1 ∩ R2` is a key of `R1` or `R2`. Here `R1 ∩ R2 = {B}` and `B+ = {B}`, so `B` determines neither `R1` nor `R2` → **lossy**.

---

### Q41. ST2 Q39 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

Given R(A, B, C, D) with F = {AB → C, C → D, D → A}, which of the following lists all the candidate keys?

- **A.** AB only
- **B.** AB, BC and BD
- **C.** B only
- **D.** AB and CD

**Answer:** **B**

**Explanation:** `B` never appears on the RHS of any FD, so every candidate key must include `B`. Checking closures: `(AB)+ = ABCD`, `(BC)+ = BCDA`, `(BD)+ = BDAC` (while `B+ = {B}`). Thus all candidate keys are `AB`, `BC`, and `BD`.

---

### Q42. ST2 Q40 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

Given R(A, B, C, D, E) with F = {A → B, B → C, CD → E}, what is the attribute closure (AD)+?

- **A.** {A, B, C, D}
- **B.** {A, D, E}
- **C.** {A, B, C, D, E}
- **D.** {A, B, D}

**Answer:** **C**

**Explanation:** Start with `{A, D}` → `A → B` adds `B` (`{A, B, D}`) → `B → C` adds `C` (`{A, B, C, D}`) → `CD → E` adds `E` → `(AD)+ = {A, B, C, D, E}`.

---

### Q43. ST2 Q41 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

A decomposition of R into R1 and R2 is called lossless when:

- **A.** R1 and R2 have the same number of tuples as R
- **B.** No attribute appears in both R1 and R2
- **C.** Both R1 and R2 are in BCNF
- **D.** The natural join R1 ⋈ R2 gives back exactly the original relation R

**Answer:** **D**

**Explanation:** Lossless decomposition guarantees that the natural join `R1 ⋈ R2` reconstructs the exact original relation `R` with no spurious tuples.

---

### Q44. ST2 Q42 — Functional Dependencies & Decomposition
*Source: ST2 Theory · Functional Dependencies & Decomposition*

"If X → Y and Y → Z, then X → Z." Which Armstrong's axiom is this?

- **A.** Transitivity
- **B.** Augmentation
- **C.** Reflexivity
- **D.** Union

**Answer:** **A**

**Explanation:** `X → Y` and `Y → Z ⇒ X → Z` is Armstrong's **Transitivity** axiom (Reflexivity is `Y ⊆ X ⇒ X → Y`; Augmentation is `X → Y ⇒ XZ → YZ`).

---

### Q45. ST2 Q58 — Normalization
*Source: ST2 Theory · Normalization*

What is the main purpose of converting a relation from 1NF to 2NF?

- **A.** Remove all duplicate rows
- **B.** Remove partial dependencies
- **C.** Remove all foreign keys
- **D.** Remove all candidate keys

**Answer:** **B**

**Explanation:** Converting from 1NF to 2NF eliminates **partial dependencies** (non-prime attributes depending on only part of a composite key).

---

### Q46. ST2 Q59 — Normalization
*Source: ST2 Theory · Normalization*

Which type of key is generally involved when identifying a partial dependency?

- **A.** Single-attribute key
- **B.** Composite key
- **C.** Foreign key only
- **D.** Alternate key only

**Answer:** **B**

**Explanation:** A partial dependency requires a proper subset of a candidate key to determine a non-prime attribute, which can only exist when the key is a **composite key**.

---

### Q47. ST2 Q60 — Normalization
*Source: ST2 Theory · Normalization*

Consider the functional dependency (Student_ID, Course_ID) → Marks. Which attribute is fully dependent on the complete key?

- **A.** Student_ID
- **B.** Course_ID
- **C.** Marks
- **D.** Student_Name

**Answer:** **C**

**Explanation:** `Marks` depends on the entire composite key `(Student_ID, Course_ID)`—neither `Student_ID` nor `Course_ID` alone determines `Marks`.

---

### Q48. ST2 Q61 — Normalization
*Source: ST2 Theory · Normalization*

Consider R(Student_ID, Student_Name, Course_ID, Marks) with candidate key (Student_ID, Course_ID) and FD Student_ID → Student_Name. What type of dependency is this?

- **A.** Full dependency
- **B.** Partial dependency
- **C.** Transitive dependency
- **D.** Multivalued dependency

**Answer:** **B**

**Explanation:** Non-prime `Student_Name` depends only on `Student_ID`, which is a proper subset of the composite key `(Student_ID, Course_ID)`—a **partial dependency**.

---

### Q49. ST2 Q62 — Normalization
*Source: ST2 Theory · Normalization*

A relation has candidate key (Emp_ID, Project_ID) and the dependencies Emp_ID → Emp_Name and (Emp_ID, Project_ID) → Hours. Which attribute causes a partial dependency?

- **A.** Emp_ID
- **B.** Project_ID
- **C.** Emp_Name
- **D.** Hours

**Answer:** **C**

**Explanation:** `Emp_Name` depends only on `Emp_ID` (part of `(Emp_ID, Project_ID)`), causing a partial dependency, whereas `Hours` depends on the full key.

---

### Q50. ST2 Q63 — Normalization
*Source: ST2 Theory · Normalization*

A relation has candidate key (Student_ID, Subject_ID). If Subject_ID → Subject_Name, what should be done to achieve 2NF?

- **A.** Delete Subject_Name
- **B.** Move Subject_ID and Subject_Name to a separate table
- **C.** Make Subject_Name the primary key
- **D.** Add another composite key

**Answer:** **B**

**Explanation:** Eliminate the partial dependency by extracting `(Subject_ID, Subject_Name)` into its own `Subject` table while keeping `Subject_ID` as a foreign key in the original table.

---

### Q51. ST2 Q64 — Normalization
*Source: ST2 Theory · Normalization*

Which statement correctly describes a full functional dependency?

- **A.** An attribute depends on only part of a composite key
- **B.** An attribute depends on the complete candidate key
- **C.** An attribute depends on a non-key attribute
- **D.** An attribute does not depend on any key

**Answer:** **B**

**Explanation:** A full functional dependency means an attribute depends on the **entire** candidate key and not on any proper subset of it.

---

### Q52. ST2 Q65 — Normalization
*Source: ST2 Theory · Normalization*

A table Enrollment(Student_ID, Student_Name, Course_ID, Course_Name, Marks) has candidate key (Student_ID, Course_ID). Given Student_ID → Student_Name and Course_ID → Course_Name, which decomposition correctly removes the partial dependencies?

- **A.** Student(Student_ID, Student_Name), Course(Course_ID, Course_Name), Enrollment(Student_ID, Course_ID, Marks)
- **B.** Student(Student_ID, Course_ID, Student_Name), Course(Course_ID, Course_Name, Marks)
- **C.** Enrollment(Student_ID, Student_Name, Course_ID, Course_Name, Marks) only
- **D.** Student(Student_Name), Course(Course_Name), Enrollment(Student_ID, Course_ID, Marks)

**Answer:** **A**

**Explanation:** Extracting `Student(Student_ID, Student_Name)` and `Course(Course_ID, Course_Name)` leaves `Enrollment(Student_ID, Course_ID, Marks)`, removing both partial dependencies losslessly.

---

### Q53. ST2 Q66 — Normalization
*Source: ST2 Theory · Normalization*

What is the main purpose of converting a relation from 2NF to 3NF?

- **A.** Remove all primary keys
- **B.** Remove transitive dependencies
- **C.** Remove all foreign keys
- **D.** Remove all candidate keys

**Answer:** **B**

**Explanation:** Converting from 2NF to 3NF eliminates **transitive dependencies** (non-prime attributes depending on other non-prime attributes).

---

### Q54. ST2 Q67 — Normalization
*Source: ST2 Theory · Normalization*

A relation Room_Booking(Booking_ID, Guest_Name, Room_ID, Room_Type, Branch_ID, Branch_Name) has primary key Booking_ID. Given Room_ID → Room_Type, Branch_ID and Branch_ID → Branch_Name, which table should contain Room_ID, Room_Type, and Branch_ID after decomposition into 3NF?

- **A.** Guest
- **B.** Branch
- **C.** Room
- **D.** Booking

**Answer:** **C**

**Explanation:** Because `Room_ID → Room_Type, Branch_ID`, `Room_ID` is the determinant, so `(Room_ID, Room_Type, Branch_ID)` belongs in the `Room` table (with `Branch_ID` referencing `Branch`).

---

### Q55. ST2 Q68 — Normalization
*Source: ST2 Theory · Normalization*

A relation is in 3NF if it is in 2NF and has no __________.

- **A.** Partial dependency
- **B.** Full dependency
- **C.** Transitive dependency
- **D.** Candidate key

**Answer:** **C**

**Explanation:** By definition, 3NF = 2NF + no **transitive dependency** of any non-prime attribute on a candidate key.

---

### Q56. ST2 Q69 — Normalization
*Source: ST2 Theory · Normalization*

A relation **R(Student_ID, Dept_ID, Dept_Name)** has primary key **Student_ID** and the following functional dependencies:

- Student_ID → Dept_ID
- Dept_ID → Dept_Name

Which dependency is the **transitive dependency** in this relation?

- **A.** Student_ID → Dept_ID
- **B.** Dept_ID → Dept_Name
- **C.** Student_ID → Dept_Name
- **D.** Dept_Name → Student_ID

**Answer:** **B**

**Explanation:** In `Student_ID → Dept_ID → Dept_Name`, `Dept_ID → Dept_Name` is the non-key → non-key dependency that causes the transitive dependency violation of 3NF.

---

### Q57. ST2 Q70 — Normalization
*Source: ST2 Theory · Normalization*

Consider R(Student_ID, Student_Name, Dept_ID, Dept_Name) with candidate key Student_ID. Given Student_ID → Student_Name, Dept_ID and Dept_ID → Dept_Name, which attribute is transitively dependent on Student_ID?

- **A.** Student_Name
- **B.** Dept_ID
- **C.** Dept_Name
- **D.** Student_ID

**Answer:** **C**

**Explanation:** `Student_ID → Dept_ID` and `Dept_ID → Dept_Name` (non-key → non-key), making `Dept_Name` transitively dependent on `Student_ID`.

---

### Q58. ST2 Q71 — Normalization
*Source: ST2 Theory · Normalization*

A relation **Employee(Emp_ID, Emp_Name, Dept_ID, Dept_Name)** has primary key **Emp_ID** and the following functional dependencies:

- Emp_ID → Emp_Name, Dept_ID
- Dept_ID → Dept_Name

What should be done to bring this relation into **3NF**?

- **A.** Create a table (Dept_ID, Dept_Name), and keep Dept_ID in the original table as a foreign key
- **B.** Create a table (Dept_ID, Dept_Name), and remove Dept_ID from the original table
- **C.** Create a table (Dept_Name), and remove Dept_Name from the original table
- **D.** Add Dept_ID to the primary key of the original table

**Answer:** **A**

**Explanation:** Move `(Dept_ID, Dept_Name)` into a new `Department` table and retain `Dept_ID` in `Employee` as a foreign key so the join stays lossless.

---

### Q59. ST2 Q72 — Normalization
*Source: ST2 Theory · Normalization*

Which statement correctly describes a transitive dependency?

- **A.** A non-key attribute depends directly on the primary key
- **B.** A key depends on another key
- **C.** A non-key attribute depends on another non-key attribute
- **D.** All attributes depend only on foreign keys

**Answer:** **C**

**Explanation:** A transitive dependency occurs when a non-key attribute depends on another non-key attribute (`Key → NonKey1 → NonKey2`).

---

### Q60. ST2 Q73 — Normalization
*Source: ST2 Theory · Normalization*

A relation Employee(Emp_ID, Emp_Name, Dept_ID, Dept_Name) has primary key Emp_ID and FD Dept_ID → Dept_Name. Which attribute should be stored in a separate Department table to remove the transitive dependency?

- **A.** Emp_ID
- **B.** Emp_Name
- **C.** Dept_ID and Dept_Name
- **D.** Emp_Name and Emp_ID

**Answer:** **C**

**Explanation:** Extract both the determinant (`Dept_ID`, as PK) and dependent (`Dept_Name`) into a separate `Department` table while keeping `Dept_ID` in `Employee` as FK.

---

### Q61. ST2 Q74 — Normalization
*Source: ST2 Theory · Normalization*

A relation Student_Department(Student_ID, Student_Name, Dept_ID, Dept_Name, Dept_Floor) has primary key Student_ID. Given Student_ID → Student_Name, Dept_ID and Dept_ID → Dept_Name, Dept_Floor, which decomposition correctly converts it to 3NF?

- **A.** Student(Student_ID, Student_Name, Dept_ID), Department(Dept_ID, Dept_Name, Dept_Floor)
- **B.** Student(Student_ID, Student_Name), Department(Dept_Name, Dept_Floor)
- **C.** Student(Student_ID, Dept_Name), Department(Dept_ID, Student_Name, Dept_Floor)
- **D.** Student(Student_Name, Dept_ID), Department(Student_ID, Dept_Name, Dept_Floor)

**Answer:** **A**

**Explanation:** Move `Dept_ID → Dept_Name, Dept_Floor` into `Department(Dept_ID, Dept_Name, Dept_Floor)` and keep `Dept_ID` as FK in `Student(Student_ID, Student_Name, Dept_ID)`.

---

### Q62. ST2 Q75 — Normalization
*Source: ST2 Theory · Normalization*

What is the main condition for a relation to be in BCNF?

- **A.** Every attribute must be a candidate key
- **B.** Every determinant of a non-trivial functional dependency must be a superkey
- **C.** Every relation must have two candidate keys
- **D.** Every attribute must depend directly on the primary key

**Answer:** **B**

**Explanation:** BCNF requires that for every non-trivial FD `X → Y`, the determinant `X` must be a **superkey**.

---

### Q63. ST2 Q76 — Normalization
*Source: ST2 Theory · Normalization*

A relation is in 3NF but not in BCNF. Which situation can cause this?

- **A.** A non-superkey determines a prime attribute
- **B.** A candidate key determines a non-prime attribute
- **C.** A superkey determines a non-prime attribute
- **D.** Every attribute depends on the candidate key

**Answer:** **A**

**Explanation:** 3NF allows a non-superkey `X` to determine a **prime** attribute `Y`, whereas BCNF forbids it—that is the exact case where a relation is in 3NF but not BCNF.

---

### Q64. ST2 Q77 — Normalization
*Source: ST2 Theory · Normalization*

Which normal form is stricter than 3NF?

- **A.** 1NF
- **B.** 2NF
- **C.** BCNF
- **D.** None of these

**Answer:** **C**

**Explanation:** Normal form strictness order is `1NF < 2NF < 3NF < BCNF`; BCNF removes 3NF's prime-attribute exception.

---

### Q65. ST2 Q78 — Normalization
*Source: ST2 Theory · Normalization*

Consider the functional dependency A → B. For this dependency to satisfy BCNF, what must be true about A?

- **A.** A must be a non-prime attribute
- **B.** A must be a foreign key
- **C.** A must be a superkey
- **D.** A must contain NULL values

**Answer:** **C**

**Explanation:** For a non-trivial FD `A → B` to satisfy BCNF, its LHS determinant `A` must be a **superkey**.

---

### Q66. ST2 Q79 — Normalization
*Source: ST2 Theory · Normalization*

A relation has the functional dependency Student_ID → Student_Name, and Student_ID is a candidate key. Does this dependency violate BCNF?

- **A.** Yes, because Student_Name is non-prime
- **B.** Yes, because every FD violates BCNF
- **C.** No, because Student_ID is a superkey
- **D.** No, because Student_Name is a candidate key

**Answer:** **C**

**Explanation:** Since `Student_ID` is a candidate key (and every candidate key is a superkey), `Student_ID → Student_Name` satisfies BCNF.

---

### Q67. ST2 Q80 — Normalization
*Source: ST2 Theory · Normalization*

Relation R(A, B, C) has functional dependencies AB → C and C → B. Candidate keys are AB and AC. Which dependency violates BCNF?

- **A.** AB → C
- **B.** C → B
- **C.** Both AB → C and C → B
- **D.** Neither dependency

**Answer:** **B**

**Explanation:** `AB` is a superkey so `AB → C` is valid, but `C+ = {C, B}` does not contain `A`, so `C` is not a superkey—`C → B` violates BCNF.

---

### Q68. ST2 Q81 — Normalization
*Source: ST2 Theory · Normalization*

Relation R(Student_ID, Course_ID, Instructor_ID) has FDs (Student_ID, Course_ID) → Instructor_ID and Instructor_ID → Course_ID. Candidate keys are (Student_ID, Course_ID) and (Student_ID, Instructor_ID). Why does Instructor_ID → Course_ID violate BCNF?

- **A.** Instructor_ID is a candidate key
- **B.** Instructor_ID is not a superkey
- **C.** Course_ID is not a prime attribute
- **D.** Student_ID is not a prime attribute

**Answer:** **B**

**Explanation:** `Instructor_ID+ = {Instructor_ID, Course_ID}` misses `Student_ID`, so `Instructor_ID` is not a superkey; thus `Instructor_ID → Course_ID` violates BCNF (even though `Course_ID` is prime).

---

### Q69. ST2 Q82 — Normalization
*Source: ST2 Theory · Normalization*

Which statement correctly describes the relationship between 3NF and BCNF?

- **A.** Every 3NF relation is always in BCNF
- **B.** Every BCNF relation is in 3NF
- **C.** 3NF and BCNF are exactly the same
- **D.** BCNF is weaker than 3NF

**Answer:** **B**

**Explanation:** BCNF is stricter than 3NF, so **every BCNF relation is in 3NF**, but not every 3NF relation is in BCNF.

---

### Q70. ST2 Q83 — Normalization
*Source: ST2 Theory · Normalization*

Consider R(A, B, C) with FDs AB → C and C → B. If the candidate keys are AB and AC, what is the appropriate BCNF decomposition based on C → B?

- **A.** R1(C, B) and R2(A, C)
- **B.** R1(A, B) and R2(B, C)
- **C.** R1(A, C) and R2(A, B)
- **D.** No decomposition is required

**Answer:** **A**

**Explanation:** To fix violating FD `X → Y` (`C → B`), BCNF decomposition splits into `R1(X ∪ Y) = R1(C, B)` and `R2(R − Y) = R2(A, C)` (lossless on common key `C`).

---

### Q71. ST2 Q84 — Normalization
*Source: ST2 Theory · Normalization*

A relation R(A, B, C, D) has FDs AB → C, C → D, and candidate key AB. Which dependency is a direct BCNF violation?

- **A.** AB → C
- **B.** C → D
- **C.** AB → D
- **D.** A → B

**Answer:** **B**

**Explanation:** Candidate key is `AB`, so `AB → C` and `AB → D` have superkey determinants. `C+ = {C, D}` is not a superkey, so `C → D` directly violates BCNF.

---

## 07. Stored Procedures, Scope & Control Flow (9 MCQs)

### Q72. Practice MCQ 10: Why DELIMITER $$ Is Needed
*Source: ETE Set 1 · DELIMITER Directive*

Why do we write DELIMITER $$ before creating a stored procedure in MySQL Workbench?

- **A.** To protect the procedure with a password
- **B.** To make the procedure run faster
- **C.** To declare a variable
- **D.** So that the semicolons inside the procedure body do not end the CREATE statement

**Answer:** **D**

**Explanation:** MySQL clients treat ; as the end of a statement by default. Temporarily changing the delimiter (e.g. DELIMITER $$) lets internal semicolons inside BEGIN ... END pass through to the server as part of a single CREATE PROCEDURE statement.

---

### Q73. ST2 Q43 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

Inside a procedure, a local variable is declared as DECLARE v INT; with no DEFAULT clause. What is its value before any SET?

- **A.** 0
- **B.** An empty string
- **C.** NULL
- **D.** The procedure fails to compile

**Answer:** **C**

**Explanation:** In MySQL stored programs, a local `DECLARE` variable with no `DEFAULT` clause is automatically initialized to `NULL`.

---

### Q74. ST2 Q44 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

Why do we run DELIMITER $$ before writing CREATE PROCEDURE in the mysql command-line client?

- **A.** It makes the procedure run faster
- **B.** So that the semicolons inside the procedure body do not end the CREATE PROCEDURE statement early
- **C.** It is required to declare local variables
- **D.** It tells MySQL which database the procedure belongs to

**Answer:** **B**

**Explanation:** The `mysql` CLI uses `;` to terminate statements; switching to `DELIMITER $$` prevents semicolons inside `BEGIN ... END` from ending `CREATE PROCEDURE` prematurely.

---

### Q75. ST2 Q45 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

A procedure runs DECLARE total INT DEFAULT 5; and SET @total = 7;. After the CALL finishes, which statement is true?

- **A.** Both total and @total can still be read in the session
- **B.** Neither can be read after the procedure ends
- **C.** total keeps 5, but @total is reset to NULL
- **D.** @total still holds 7, but total no longer exists

**Answer:** **D**

**Explanation:** `DECLARE total` is a local variable destroyed when the procedure ends, while `@total` is a session-level user variable that persists for the entire connection.

---

### Q76. ST2 Q46 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

A column is defined as price DECIMAL(5,2). What is the largest value it can store?

- **A.** 999.99
- **B.** 99999.99
- **C.** 99.99
- **D.** 12345.67

**Answer:** **A**

**Explanation:** `DECIMAL(5,2)` stores 5 total digits with 2 after the decimal point (3 digits before the decimal), so the maximum value is `999.99`.

---

### Q77. ST2 Q47 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

What does the following procedure print?

```sql
CREATE PROCEDURE p()
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE s INT DEFAULT 0;
    lbl: WHILE i < 5 DO
        SET i = i + 1;
        IF i = 3 THEN
            ITERATE lbl;
        END IF;
        SET s = s + i;
    END WHILE;
    SELECT s;
END
```

- **A.** 15
- **B.** 10
- **C.** 12
- **D.** 3

**Answer:** **C**

**Explanation:** `i` loops through `1, 2, 3, 4, 5`. When `i = 3`, `ITERATE lbl` skips `SET s = s + i`. Result: `s = 1 + 2 + 4 + 5 = 12`.

---

### Q78. ST2 Q48 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

Inside one BEGIN ... END block, in which order must the DECLARE statements appear?

- **A.** Cursors → variables → handlers
- **B.** Variables (and conditions) → cursors → handlers
- **C.** Handlers → cursors → variables
- **D.** Any order is allowed

**Answer:** **B**

**Explanation:** MySQL requires strict ordering inside a `BEGIN ... END` block: Variables & Conditions first → Cursors second → Handlers third.

---

### Q79. ST2 Q50 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

Which MySQL loop checks its exit condition at the end of each pass, so its body always runs at least once?

- **A.** REPEAT ... UNTIL ... END REPEAT
- **B.** WHILE ... DO ... END WHILE
- **C.** IF ... THEN ... END IF
- **D.** CASE ... END CASE

**Answer:** **A**

**Explanation:** `REPEAT ... UNTIL ... END REPEAT` evaluates its exit condition at the bottom of the loop, so the body always executes at least once (`WHILE` checks before entering).

---

### Q80. ST2 Q56 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

A grading procedure uses a CASE statement with no ELSE branch:

```sql
CREATE PROCEDURE get_grade(IN marks INT, OUT g CHAR(1))
BEGIN
    CASE
        WHEN marks >= 90 THEN SET g = 'A';
        WHEN marks >= 75 THEN SET g = 'B';
        WHEN marks >= 60 THEN SET g = 'C';
    END CASE;
END
```

What happens on CALL get_grade(50, @g);?

- **A.** @g is set to NULL and the call succeeds
- **B.** @g is set to 'F'
- **C.** The call fails with error 1339: Case not found for CASE statement
- **D.** @g is set to an empty string

**Answer:** **C**

**Explanation:** A MySQL stored-program `CASE` *statement* (unlike a `CASE` expression) without an `ELSE` branch throws **Error 1339 (`Case not found for CASE statement`)** when `marks = 50` matches no `WHEN`.

---

## 08. Cursors & Exception Handling (2 MCQs)

### Q81. ST2 Q49 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

What is the correct order of operations for an explicit cursor?

- **A.** OPEN → DECLARE → FETCH → CLOSE
- **B.** DECLARE → FETCH → OPEN → CLOSE
- **C.** FETCH → DECLARE → OPEN → CLOSE
- **D.** DECLARE → OPEN → FETCH → CLOSE

**Answer:** **D**

**Explanation:** Explicit cursor lifecycle is always: `DECLARE` (define query) → `OPEN` (execute) → `FETCH` (read rows) → `CLOSE` (free resources).

---

### Q82. ST2 Q57 — MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors
*Source: ST2 Theory · MySQL Stored Program Structure, Variables, Data Types, Control Flow and Cursors*

The table fees(amount INT) holds three rows: 10, 20 and 30. A student writes this procedure to add up all fees.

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
        SET total = total + v_amt;
        IF done = 1 THEN
            LEAVE read_loop;
        END IF;
    END LOOP;
    CLOSE c;
    SELECT total;
END

```

```sql
CALL fee_total();
```

What does CALL fee_total(); print?

- **A.** 60
- **B.** 90
- **C.** 30
- **D.** Error 1329: No data – zero rows fetched

**Answer:** **B**

**Explanation:** The `IF done = 1 THEN LEAVE` check is placed **after** `SET total = total + v_amt`. On the 4th `FETCH` (past the end), `NOT FOUND` sets `done = 1` without changing `v_amt` (`30`), so `30` is added twice: `10 + 20 + 30 + 30 = 90`.

---

## 12. File Structures, Indexing, Hashing & B-Trees (12 MCQs)

### Q83. ST2 Q26 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

A block has a size of 1000 bytes and each record occupies 100 bytes. What is the blocking factor?

- **A.** 5
- **B.** 10
- **C.** 20
- **D.** 100

**Answer:** **B**

**Explanation:** Blocking factor `bfr = ⌊Block Size / Record Size⌋ = ⌊1000 / 100⌋ = 10` records per block.

---

### Q84. ST2 Q27 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

Why are variable-length records useful?

- **A.** They allow records or fields to have different lengths
- **B.** They require every record to have exactly the same size
- **C.** They eliminate the need for pages
- **D.** They prevent all record updates

**Answer:** **A**

**Explanation:** Variable-length records allocate only as much space as each field/record actually needs (e.g., `VARCHAR`), avoiding wasted padding.

---

### Q85. ST2 Q28 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

Which type of record format uses the same amount of storage space for every record?

- **A.** Variable-length record
- **B.** Fixed-length record
- **C.** Spanned record
- **D.** Indexed record

**Answer:** **B**

**Explanation:** Fixed-length records reserve the exact same byte size for every record, allowing direct offset addressing (`i × record_size`).

---

### Q86. ST2 Q29 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

What does file organization describe in a DBMS?

- **A.** How records are physically arranged and accessed in a file
- **B.** How SQL queries are written
- **C.** How users are authenticated
- **D.** How tables are displayed on screen

**Answer:** **A**

**Explanation:** File organization specifies how records are physically laid out in disk blocks and accessed (e.g., heap, sequential, hash, indexed).

---

### Q87. ST2 Q30 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

What does a record generally represent in a database?

- **A.** A complete row of a table
- **B.** A complete database
- **C.** A database server
- **D.** A database index

**Answer:** **A**

**Explanation:** In relational databases, a record (tuple) represents one complete row of a table, made up of individual fields (columns).

---

### Q88. ST2 Q31 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

A database uses blocks of 4096 bytes and each fixed-length record occupies 200 bytes. What is the maximum number of complete records that can be stored in one block?

- **A.** 19
- **B.** 20
- **C.** 20.48
- **D.** 21

**Answer:** **B**

**Explanation:** Unspanned blocking factor `bfr = ⌊4096 / 200⌋ = ⌊20.48⌋ = 20` complete records per block (the remaining 96 bytes cannot fit a full 200-byte record).

---

### Q89. ST2 Q32 — File Structures and Record Formats
*Source: ST2 Theory · File Structures and Record Formats*

Which file organization stores records without maintaining a particular ordering among them?

- **A.** Heap file organization
- **B.** Sequential file organization
- **C.** Hash file organization
- **D.** Indexed file organization

**Answer:** **A**

**Explanation:** A heap (unordered) file places new records wherever free space exists without maintaining any key order.

---

### Q90. ST2 Q51 — Indexing, Hashing and B-Trees
*Source: ST2 Theory · Indexing, Hashing and B-Trees*

In hashing, what is it called when two different keys produce the same bucket address?

- **A.** Collision
- **B.** Rehashing
- **C.** Clustering
- **D.** Splitting

**Answer:** **A**

**Explanation:** When two distinct keys hash to the same bucket address (`h(K1) = h(K2)`), that event is called a **collision**.

---

### Q91. ST2 Q52 — Indexing, Hashing and B-Trees
*Source: ST2 Theory · Indexing, Hashing and B-Trees*

A static hash file has 7 buckets, numbered 0 to 6, and uses the hash function h(K) = K mod 7. In which bucket is the record with key K = 50 stored?

- **A.** 0
- **B.** 5
- **C.** 7
- **D.** 1

**Answer:** **D**

**Explanation:** Compute `h(50) = 50 mod 7`: `7 × 7 = 49`, remainder `50 - 49 = 1` → bucket `1`.

---

### Q92. ST2 Q53 — Indexing, Hashing and B-Trees
*Source: ST2 Theory · Indexing, Hashing and B-Trees*

A primary (clustering) index is built on which attribute of the file?

- **A.** The attribute on which the file's records are physically ordered
- **B.** Any attribute that is not used for ordering the file
- **C.** The output of a hash function
- **D.** Every attribute of the file

**Answer:** **A**

**Explanation:** A primary (clustering) index is built on the ordering key attribute according to which records are physically sorted on disk.

---

### Q93. ST2 Q54 — Indexing, Hashing and B-Trees
*Source: ST2 Theory · Indexing, Hashing and B-Trees*

Which statement correctly describes a dense index?

- **A.** It has an entry for only one record in each block
- **B.** It can be built only on non-key attributes
- **C.** It is always kept in main memory
- **D.** It has an index entry for every search-key value in the file

**Answer:** **D**

**Explanation:** A dense index stores an index entry for **every** search-key value in the file, whereas a sparse index stores one entry per disk block.

---

### Q94. ST2 Q55 — Indexing, Hashing and B-Trees
*Source: ST2 Theory · Indexing, Hashing and B-Trees*

A table has UNIQUE KEY (email) on a nullable email column. Which statement is correct in MySQL?

- **A.** It allows duplicate emails but makes searching faster
- **B.** It rejects a duplicate email, but several rows may have email = NULL
- **C.** A table can have only one UNIQUE index
- **D.** It is exactly the same as a PRIMARY KEY

**Answer:** **B**

**Explanation:** A `UNIQUE` index blocks duplicate non-NULL emails, but because `NULL ≠ NULL` in SQL/MySQL, multiple rows may have `email = NULL`.

---
