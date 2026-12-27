/**
 * Curated high-value, standout unique questions from Chitkara Testpad DBMS
 * Practice Assignments Set 2, Set 3, and Set 6 (28 Coding + 17 MCQs = 45 Qs).
 *
 * Selection criterion: Every question adds a genuinely distinct SQL function,
 * MySQL 8.0 construct, analytical pattern, or previously uncovered MCQ topic
 * (e.g., LIMIT/OFFSET pagination, WHILE accumulator, 3-arg DECIMAL functions,
 * native MySQL 8.0.31+ INTERSECT/EXCEPT, live REVOKE DCL, SHOW CREATE VIEW +
 * DROP VIEW, BCNF & lossy-join SQL demos, self-joins, SUM(CASE WHEN) pivots,
 * DATEDIFF, TIMESTAMPDIFF, COALESCE LEFT JOIN, window functions, and MCQs
 * filling Triggers, Functions, Transactions/ACID/Deadlock/Lost Update, and
 * Relational Algebra).
 */

const SET2_EMPLOYEE_HEAD = `DROP TABLE IF EXISTS employee;
CREATE TABLE employee (
  id INT PRIMARY KEY,
  name VARCHAR(60),
  age INT,
  gender VARCHAR(15),
  salary INT,
  department VARCHAR(40),
  city VARCHAR(40),
  country VARCHAR(40)
);
INSERT INTO employee VALUES
  (1, 'Amit', 32, 'Male', 65000, 'IT', 'Chandigarh', 'India'),
  (2, 'Kajal', 30, 'Female', 45000, 'HR', 'Indore', 'India'),
  (3, 'Ashish', 40, 'Male', 56000, 'Accounts', 'Bhopal', 'India'),
  (4, 'Radhika', 24, 'Female', 76000, 'Marketing', 'Surat', 'India'),
  (5, 'Kiran', 25, 'Female', 40000, 'Banking', 'Mumbai', 'India'),
  (6, 'Raman', 40, 'Male', 56000, 'IT', 'Delhi', 'India'),
  (7, 'Badal', 41, 'Male', 78000, 'HR', 'Chennai', 'India'),
  (8, 'Rakesh', 32, 'Male', 56000, 'Accounts', 'Bangalore', 'India'),
  (9, 'Himani', 29, 'Female', 60000, 'Marketing', 'Chennai', 'India'),
  (10, 'Radha', 27, 'Female', 56000, 'Banking', 'Bhopal', 'India'),
  (11, 'Madhav', 23, 'Male', 76000, 'IT', 'Jaipur', 'India'),
  (12, 'Tanuj', 39, 'Male', 65000, 'HR', 'Dehradun', 'India'),
  (13, 'Riya', 28, 'Female', 54000, 'Accounts', 'Ajmer', 'India'),
  (14, 'Priya', 27, 'Female', 60000, 'Marketing', 'Kolkata', 'India'),
  (15, 'Anupum', 23, 'Male', 45000, 'Banking', 'Chennai', 'India');`;

const SET3_EMP_DEPT_HEAD = `DROP TABLE IF EXISTS employee_project;
DROP TABLE IF EXISTS project;
DROP TABLE IF EXISTS employee;
DROP TABLE IF EXISTS department;

CREATE TABLE department (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(40),
  location VARCHAR(40)
);
INSERT INTO department VALUES
  (10, 'Engineering', 'Mohali'),
  (20, 'Quality', 'Chandigarh'),
  (30, 'Human Resources', 'Mohali'),
  (40, 'Research', 'Panchkula'),
  (50, 'Finance', 'Chandigarh');

CREATE TABLE employee (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(60),
  email VARCHAR(100),
  job_title VARCHAR(50),
  dept_id INT,
  manager_id INT,
  salary DECIMAL(10,2),
  hire_date DATE,
  status VARCHAR(15)
);
INSERT INTO employee VALUES
  (101, 'Aarav', 'aarav@demo.test', 'Developer', 10, 104, 62000, '2021-04-12', 'ACTIVE'),
  (102, 'Diya', 'diya@demo.test', 'Tester', 20, 105, 54000, '2022-08-01', 'ACTIVE'),
  (103, 'Kabir', 'kabir@demo.test', 'Developer', 10, 104, 71000, '2020-02-17', 'ACTIVE'),
  (104, 'Meera', 'meera@demo.test', 'Engineering Lead', 10, NULL, 98000, '2018-06-04', 'ACTIVE'),
  (105, 'Ishaan', 'ishaan@demo.test', 'QA Lead', 20, NULL, 86000, '2019-11-19', 'ACTIVE'),
  (106, 'Anaya', 'anaya@demo.test', 'HR Executive', 30, 108, 50000, '2023-01-09', 'ACTIVE'),
  (107, 'Rehan', 'rehan@demo.test', 'HR Executive', 30, 108, 52000, '2022-05-23', 'ON_LEAVE'),
  (108, 'Sara', 'sara@demo.test', 'HR Manager', 30, NULL, 90000, '2017-09-15', 'ACTIVE'),
  (109, 'Vihaan', 'vihaan@demo.test', 'Intern', 40, 104, 32000, '2024-01-08', 'ACTIVE'),
  (110, 'Myra', 'myra@demo.test', 'Analyst', 20, 105, 58000, '2021-12-02', 'INACTIVE');`;

const SET3_FULL_HEAD = `${SET3_EMP_DEPT_HEAD}

CREATE TABLE project (
  project_id INT PRIMARY KEY,
  project_name VARCHAR(60),
  dept_id INT
);
INSERT INTO project VALUES
  (201, 'Cloud Migration', 10),
  (202, 'Automation Suite', 20),
  (203, 'AI Prototype', 40),
  (204, 'Audit Portal', 50);

CREATE TABLE employee_project (
  emp_id INT,
  project_id INT,
  assigned_on DATE,
  weekly_hours INT,
  PRIMARY KEY (emp_id, project_id)
);
INSERT INTO employee_project VALUES
  (101, 201, '2024-02-01', 25),
  (103, 201, '2024-02-01', 30),
  (104, 201, '2024-02-01', 15),
  (102, 202, '2024-03-10', 35),
  (105, 202, '2024-03-10', 20),
  (109, 203, '2024-04-05', 20);`;

const CURATED_CODING = [
  // ==================== SET 2 (5 standout coding gems) ====================
  {
    id: 'set2-q13',
    source: 'SET2',
    sourceOrder: 13,
    topicId: 'dql-filtering',
    subTopic: 'DISTINCT + ORDER BY + LIMIT/OFFSET',
    title: 'Set 2 Q13: Second Lowest Distinct Salary (OFFSET)',
    evalMode: 'query',
    statementMarkdown: `Find the **second lowest distinct salary** from the **\`employee\`** table.

#### Requirements
- Ignore duplicate salaries when ranking (note that multiple employees share the same salary).
- Use \`DISTINCT\`, \`ORDER BY salary ASC\`, and \`LIMIT 1 OFFSET 1\`.

#### Output Column
\`second_lowest_salary\``,
    headCode: SET2_EMPLOYEE_HEAD,
    hint: 'Use SELECT DISTINCT salary AS second_lowest_salary FROM employee ORDER BY salary ASC LIMIT 1 OFFSET 1;',
    solution: `SELECT DISTINCT salary AS second_lowest_salary
FROM employee
ORDER BY salary ASC
LIMIT 1 OFFSET 1;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set2-q14',
    source: 'SET2',
    sourceOrder: 14,
    topicId: 'dql-filtering',
    subTopic: 'Pagination with LIMIT & OFFSET',
    title: 'Set 2 Q14: Paginate Employees — Select 3rd and 4th Rows',
    evalMode: 'query',
    statementMarkdown: `Retrieve exactly the **3rd and 4th rows** from the **\`employee\`** table ordered by \`id\` ascending.

#### Requirements
- Sort rows by \`id ASC\`.
- Skip the first \`2\` rows and return the next \`2\` rows using \`LIMIT 2 OFFSET 2\` (or \`LIMIT 2, 2\`).

#### Output Columns
\`id\`, \`name\`, \`department\`, \`salary\``,
    headCode: SET2_EMPLOYEE_HEAD,
    hint: 'Use ORDER BY id ASC LIMIT 2 OFFSET 2;',
    solution: `SELECT id, name, department, salary
FROM employee
ORDER BY id ASC
LIMIT 2 OFFSET 2;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set2-q09',
    source: 'SET2',
    sourceOrder: 9,
    topicId: 'stored-procedures',
    subTopic: 'WHILE Loop Accumulator',
    title: 'Set 2 Q09: Sum 1 to 5 Using WHILE Loop (sumnumber)',
    evalMode: 'object',
    statementMarkdown: `Create a stored procedure named **\`sumnumber\`** that computes the sum \`1 + 2 + 3 + 4 + 5 = 15\` using a MySQL **\`WHILE\`** loop.

#### Requirements
- Procedure signature: \`CREATE PROCEDURE sumnumber()\`
- Declare loop counter \`i\` (starting at \`1\`) and accumulator \`total\` (starting at \`0\`).
- Loop while \`i <= 5\`, adding \`i\` into \`total\` and incrementing \`i\`.
- Return the result via \`SELECT total AS total_sum;\`.`,
    headCode: 'DROP PROCEDURE IF EXISTS sumnumber;',
    hint: 'Use DECLARE i INT DEFAULT 1; DECLARE total INT DEFAULT 0; WHILE i <= 5 DO SET total = total + i; SET i = i + 1; END WHILE; SELECT total AS total_sum;',
    solution: `DELIMITER //
CREATE PROCEDURE sumnumber()
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE total INT DEFAULT 0;
  WHILE i <= 5 DO
    SET total = total + i;
    SET i = i + 1;
  END WHILE;
  SELECT total AS total_sum;
END //
DELIMITER ;`,
    cases: [
      {
        label: 'CALL sumnumber()',
        check: 'CALL sumnumber();',
      },
    ],
  },
  {
    id: 'set2-q10',
    source: 'SET2',
    sourceOrder: 10,
    topicId: 'functions',
    subTopic: 'Multi-Parameter DECIMAL Function',
    title: 'Set 2 Q10: Simple Interest Function — SI(P, R, T)',
    evalMode: 'object',
    statementMarkdown: `Create a deterministic stored function named **\`SI\`** that calculates Simple Interest using the formula \`SI = (P * R * T) / 100\`.

#### Requirements
- Function signature: \`CREATE FUNCTION SI(p DECIMAL(12,2), r DECIMAL(5,2), t DECIMAL(5,2)) RETURNS DECIMAL(12,2) DETERMINISTIC\`
- Return \`(p * r * t) / 100\`.
- Must work for calls like \`SELECT SI(70000, 5.4, 3.2);\`.`,
    headCode: 'DROP FUNCTION IF EXISTS SI;',
    hint: 'Declare three DECIMAL parameters (p, r, t), mark DETERMINISTIC, and RETURN (p * r * t) / 100;',
    solution: `DELIMITER //
CREATE FUNCTION SI(p DECIMAL(12,2), r DECIMAL(5,2), t DECIMAL(5,2))
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
  RETURN (p * r * t) / 100;
END //
DELIMITER ;`,
    cases: [
      {
        label: 'SI(70000, 5.4, 3.2)',
        check: 'SELECT ROUND(SI(70000, 5.4, 3.2), 2) AS simple_interest;',
      },
      {
        label: 'SI(50000, 6.0, 2.5)',
        check: 'SELECT ROUND(SI(50000, 6.0, 2.5), 2) AS simple_interest;',
        hidden: true,
      },
    ],
  },
  {
    id: 'set2-q15',
    source: 'SET2',
    sourceOrder: 15,
    topicId: 'functions',
    subTopic: 'Modulo Condition Function',
    title: 'Set 2 Q15: Even or Odd Checker Function (Check_num)',
    evalMode: 'object',
    statementMarkdown: `Create a deterministic stored function named **\`Check_num\`** that determines whether an integer is **\`Even\`** or **\`Odd\`**.

#### Requirements
- Function signature: \`CREATE FUNCTION Check_num(n INT) RETURNS VARCHAR(10) DETERMINISTIC\`
- Return \`'Even'\` when \`n % 2 = 0\` (or \`MOD(n, 2) = 0\`), otherwise return \`'Odd'\`.
- Tested on \`Check_num(6)\`, \`Check_num(7)\`, and \`Check_num(0)\`.`,
    headCode: 'DROP FUNCTION IF EXISTS Check_num;',
    hint: 'Use IF MOD(n, 2) = 0 THEN RETURN \'Even\'; ELSE RETURN \'Odd\'; END IF;',
    solution: `DELIMITER //
CREATE FUNCTION Check_num(n INT)
RETURNS VARCHAR(10)
DETERMINISTIC
BEGIN
  IF MOD(n, 2) = 0 THEN
    RETURN 'Even';
  ELSE
    RETURN 'Odd';
  END IF;
END //
DELIMITER ;`,
    cases: [
      {
        label: 'Check_num(6) -> Even',
        check: 'SELECT Check_num(6) AS parity;',
      },
      {
        label: 'Check_num(7) -> Odd',
        check: 'SELECT Check_num(7) AS parity;',
        hidden: true,
      },
      {
        label: 'Check_num(0) -> Even',
        check: 'SELECT Check_num(0) AS parity;',
        hidden: true,
      },
    ],
  },

  // ==================== SET 3 (13 standout coding gems) ====================
  {
    id: 'set3-q01',
    source: 'SET3',
    sourceOrder: 1,
    topicId: 'subqueries-sets',
    subTopic: 'Nth Distinct Date Subquery',
    title: 'Set 3 Q01: Employee with Second Earliest Distinct Joining Date',
    evalMode: 'query',
    statementMarkdown: `The HR team wants to identify the employee(s) who joined the organization on the **second earliest distinct joining date**.

#### Requirements
- Find the 2nd earliest distinct \`hire_date\` in **\`employee\`** (skipping the earliest date).
- Return matching employee(s) sorted by \`emp_id ASC\`.

#### Output Columns
\`emp_id\`, \`emp_name\`, \`hire_date\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Compare hire_date = (SELECT DISTINCT hire_date FROM employee ORDER BY hire_date ASC LIMIT 1 OFFSET 1).',
    solution: `SELECT emp_id, emp_name, hire_date
FROM employee
WHERE hire_date = (
  SELECT DISTINCT hire_date
  FROM employee
  ORDER BY hire_date ASC
  LIMIT 1 OFFSET 1
)
ORDER BY emp_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q06',
    source: 'SET3',
    sourceOrder: 6,
    topicId: 'subqueries-sets',
    subTopic: 'Correlated MIN(DATE) Subquery',
    title: 'Set 3 Q06: Earliest-Hired Employee in Each Department',
    evalMode: 'query',
    statementMarkdown: `The HR team wants to identify the employee who **joined first in every department**.

#### Requirements
- Use a **correlated subquery** comparing each employee's \`hire_date\` to the minimum \`hire_date\` within their own \`dept_id\`.
- Order the output by \`dept_id ASC, emp_id ASC\`.

#### Output Columns
\`dept_id\`, \`emp_id\`, \`emp_name\`, \`hire_date\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Use WHERE e.hire_date = (SELECT MIN(e2.hire_date) FROM employee e2 WHERE e2.dept_id = e.dept_id).',
    solution: `SELECT e.dept_id, e.emp_id, e.emp_name, e.hire_date
FROM employee e
WHERE e.hire_date = (
  SELECT MIN(e2.hire_date)
  FROM employee e2
  WHERE e2.dept_id = e.dept_id
)
ORDER BY e.dept_id ASC, e.emp_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q10',
    source: 'SET3',
    sourceOrder: 10,
    topicId: 'subqueries-sets',
    subTopic: 'MySQL 8.0.31+ EXCEPT / NOT EXISTS',
    title: 'Set 3 Q10: Departments Having Employees but No Projects (EXCEPT)',
    evalMode: 'query',
    statementMarkdown: `Identify departments where **employees exist** in **\`employee\`**, but **no projects are registered** in **\`project\`**.

#### Requirements
- Use MySQL 8.0's native **\`EXCEPT\`** set operator (or an equivalent \`NOT EXISTS\` anti-join).
- Return unique \`dept_id\` values ordered by \`dept_id ASC\`.

#### Output Column
\`dept_id\``,
    headCode: SET3_FULL_HEAD,
    hint: 'In MySQL 8.0.31+, write SELECT dept_id FROM employee EXCEPT SELECT dept_id FROM project ORDER BY dept_id ASC;',
    solution: `SELECT dept_id FROM employee
EXCEPT
SELECT dept_id FROM project
ORDER BY dept_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q17',
    source: 'SET3',
    sourceOrder: 17,
    topicId: 'subqueries-sets',
    subTopic: 'MySQL 8.0.31+ INTERSECT',
    title: 'Set 3 Q17: Department IDs Common to Employees and Projects (INTERSECT)',
    evalMode: 'query',
    statementMarkdown: `Management wants to identify departments that have **both employees and registered projects**.

#### Requirements
- Use MySQL 8.0's native **\`INTERSECT\`** set operator across **\`employee\`** and **\`project\`**.
- Order the distinct matching \`dept_id\` values by \`dept_id ASC\`.

#### Output Column
\`dept_id\``,
    headCode: SET3_FULL_HEAD,
    hint: 'In MySQL 8.0.31+, write SELECT dept_id FROM employee INTERSECT SELECT dept_id FROM project ORDER BY dept_id ASC;',
    solution: `SELECT dept_id FROM employee
INTERSECT
SELECT dept_id FROM project
ORDER BY dept_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q11',
    source: 'SET3',
    sourceOrder: 11,
    topicId: 'views-dcl',
    subTopic: 'REVOKE Privileges & Verification',
    title: 'Set 3 Q11: Revoke SELECT Permission from report_user (DCL)',
    evalMode: 'each',
    pre: 'SET default_storage_engine = InnoDB;\nSET sql_safe_updates = 0;\nFLUSH PRIVILEGES;',
    statementMarkdown: `The organization has changed its access policy. User **\`'report_user'@'localhost'\`** currently has \`SELECT\` permission on the **\`employee\`** table and must no longer be allowed to read employee records.

#### Requirements
- Execute a **\`REVOKE\`** statement removing \`SELECT\` privilege on \`employee\` from \`'report_user'@'localhost'\`.
- The grader verifies the updated grants live via \`SHOW GRANTS FOR 'report_user'@'localhost'\`.`,
    headCode: `${SET3_EMP_DEPT_HEAD}

DROP USER IF EXISTS 'report_user'@'localhost';
CREATE USER 'report_user'@'localhost' IDENTIFIED BY 'Report@123';
GRANT SELECT ON employee TO 'report_user'@'localhost';`,
    hint: "Use REVOKE SELECT ON employee FROM 'report_user'@'localhost';",
    solution: `REVOKE SELECT ON employee FROM 'report_user'@'localhost';`,
    cases: [
      {
        label: 'Verify Revoked Grants via SHOW GRANTS',
        check: `SHOW GRANTS FOR 'report_user'@'localhost';`,
      },
    ],
  },
  {
    id: 'set3-q12',
    source: 'SET3',
    sourceOrder: 12,
    topicId: 'normalization',
    subTopic: 'Lossy Decomposition & Spurious Tuples',
    title: 'Set 3 Q12: Demonstrate Spurious Tuples in a Lossy Decomposition',
    evalMode: 'query',
    statementMarkdown: `Consider the original relation \`STUDENT_SUBJECT(student_id, student_name, subject_id, subject_name)\` containing 3 valid enrollments:

| \`student_id\` | \`student_name\` | \`subject_id\` | \`subject_name\` |
|---:|---|---:|---|
| 1 | Aarav | 101 | MySQL |
| 1 | Aarav | 102 | Linux |
| 2 | Diya | 101 | MySQL |

A developer **incorrectly** decomposes it into two tables with **no common join key**:
- \`student(student_id, student_name)\`
- \`subject(subject_id, subject_name)\`

#### Requirements
- Write a query joining \`student\` and \`subject\` (via \`CROSS JOIN\`) to produce all reconstructed combinations — exposing the **spurious tuple** \`(2, 'Diya', 102, 'Linux')\` that never existed in the original relation.
- Sort by \`student_id ASC, subject_id ASC\`.

#### Output Columns
\`student_id\`, \`student_name\`, \`subject_id\`, \`subject_name\``,
    headCode: `DROP TABLE IF EXISTS student;
DROP TABLE IF EXISTS subject;

CREATE TABLE student (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(50)
);
INSERT INTO student VALUES
  (1, 'Aarav'),
  (2, 'Diya');

CREATE TABLE subject (
  subject_id INT PRIMARY KEY,
  subject_name VARCHAR(50)
);
INSERT INTO subject VALUES
  (101, 'MySQL'),
  (102, 'Linux');`,
    hint: 'Without a shared attribute or enrollment bridge table, joining student and subject degenerates into a CROSS JOIN (Cartesian product) generating 4 rows instead of the original 3.',
    solution: `SELECT s.student_id, s.student_name, sub.subject_id, sub.subject_name
FROM student s
CROSS JOIN subject sub
ORDER BY s.student_id ASC, sub.subject_id ASC;`,
    cases: [{ label: 'Demonstrate 4 Rows (Including Spurious Tuple)' }],
  },
  {
    id: 'set3-q19',
    source: 'SET3',
    sourceOrder: 19,
    topicId: 'joins',
    subTopic: 'Self-Join on Same Department',
    title: 'Set 3 Q19: Employees Under Managers from the Same Department (Self-Join)',
    evalMode: 'query',
    statementMarkdown: `The HR department wants to identify employees whose **manager belongs to the same department** as them.

#### Requirements
- Perform a **self-join** on the **\`employee\`** table (\`e\` joined to manager \`m\` on \`e.manager_id = m.emp_id\`).
- Filter to pairs where \`e.dept_id = m.dept_id\` (notice Intern Vihaan in dept \`40\` reports to Meera in dept \`10\`, so he must be excluded!).
- Order results by \`e.emp_id ASC\`.

#### Output Columns (exact aliases)
\`emp_id\`, \`emp_name\`, \`manager_name\`, \`dept_id\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Join employee e INNER JOIN employee m ON e.manager_id = m.emp_id AND e.dept_id = m.dept_id.',
    solution: `SELECT e.emp_id, e.emp_name, m.emp_name AS manager_name, e.dept_id
FROM employee e
INNER JOIN employee m
  ON e.manager_id = m.emp_id
 AND e.dept_id = m.dept_id
ORDER BY e.emp_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q20',
    source: 'SET3',
    sourceOrder: 20,
    topicId: 'normalization',
    subTopic: 'BCNF Violation & Decomposition',
    title: 'Set 3 Q20: Identify and Remove a BCNF Violation (COURSE_INSTRUCTOR)',
    evalMode: 'each',
    statementMarkdown: `A university stores course scheduling data in \`course_instructor_raw(course_id, instructor, room)\` with functional dependencies:
- \`(course_id, instructor) -> room\`
- \`instructor -> room\` *(each instructor always teaches in one room, while multiple instructors may teach the same course)*

Because \`instructor\` determines \`room\` but is **not a superkey**, this relation violates **BCNF**.

#### Requirements
Decompose \`course_instructor_raw\` into two **BCNF** tables and populate them from \`course_instructor_raw\`:
1. **\`instructor_room\`** — columns \`instructor VARCHAR(50) PRIMARY KEY\`, \`room VARCHAR(20)\`
2. **\`course_instructor\`** — columns \`course_id VARCHAR(20)\`, \`instructor VARCHAR(50)\`, composite \`PRIMARY KEY (course_id, instructor)\`, and \`FOREIGN KEY (instructor) REFERENCES instructor_room(instructor)\`.`,
    headCode: `DROP TABLE IF EXISTS course_instructor;
DROP TABLE IF EXISTS instructor_room;
DROP TABLE IF EXISTS course_instructor_raw;

CREATE TABLE course_instructor_raw (
  course_id VARCHAR(20),
  instructor VARCHAR(50),
  room VARCHAR(20)
);
INSERT INTO course_instructor_raw VALUES
  ('CS101', 'Dr. Rao', 'R-201'),
  ('CS102', 'Dr. Rao', 'R-201'),
  ('CS101', 'Prof. Mehta', 'R-305'),
  ('CS201', 'Prof. Nair', 'R-110');`,
    hint: 'Create instructor_room(instructor PRIMARY KEY, room) first and populate with SELECT DISTINCT instructor, room; then create course_instructor(course_id, instructor, PRIMARY KEY(course_id, instructor), FOREIGN KEY(instructor) REFERENCES instructor_room(instructor)) and populate from course_instructor_raw.',
    solution: `CREATE TABLE instructor_room (
  instructor VARCHAR(50) PRIMARY KEY,
  room VARCHAR(20)
);

CREATE TABLE course_instructor (
  course_id VARCHAR(20),
  instructor VARCHAR(50),
  PRIMARY KEY (course_id, instructor),
  FOREIGN KEY (instructor) REFERENCES instructor_room(instructor)
);

INSERT INTO instructor_room (instructor, room)
SELECT DISTINCT instructor, room
FROM course_instructor_raw;

INSERT INTO course_instructor (course_id, instructor)
SELECT course_id, instructor
FROM course_instructor_raw;`,
    cases: [
      {
        label: 'Verify BCNF Tables & Lossless Join Reconstruction',
        check: `SELECT instructor, room FROM instructor_room ORDER BY instructor;
SELECT ci.course_id, ci.instructor, ir.room
FROM course_instructor ci
JOIN instructor_room ir ON ci.instructor = ir.instructor
ORDER BY ci.course_id, ci.instructor;`,
      },
    ],
  },
  {
    id: 'set3-q22',
    source: 'SET3',
    sourceOrder: 22,
    topicId: 'views-dcl',
    subTopic: 'SHOW CREATE VIEW & DROP VIEW',
    title: 'Set 3 Q22: Inspect SQL Definition of a View and Delete It',
    evalMode: 'each',
    statementMarkdown: `The database administrator wants to **inspect the SQL definition** of the existing view **\`active_employee_view\`** and then **remove it** from the database.

#### Requirements
1. Display the view's SQL definition using \`SHOW CREATE VIEW active_employee_view;\`.
2. Permanently delete the view using \`DROP VIEW active_employee_view;\`.`,
    headCode: `${SET3_EMP_DEPT_HEAD}

DROP VIEW IF EXISTS active_employee_view;
CREATE VIEW active_employee_view AS
SELECT emp_id, emp_name, job_title, dept_id, salary
FROM employee
WHERE status = 'ACTIVE';`,
    hint: 'Run SHOW CREATE VIEW active_employee_view; followed by DROP VIEW active_employee_view;',
    solution: `SHOW CREATE VIEW active_employee_view;
DROP VIEW active_employee_view;`,
    cases: [
      {
        label: 'Verify View Dropped Cleanly',
        check: `SELECT COUNT(*) AS remaining_views
FROM INFORMATION_SCHEMA.VIEWS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'active_employee_view';`,
      },
    ],
  },
  {
    id: 'set3-q23',
    source: 'SET3',
    sourceOrder: 23,
    topicId: 'dql-filtering',
    subTopic: 'MAX - MIN Range Aggregation',
    title: 'Set 3 Q23: Calculate Salary Spread Within Each Department',
    evalMode: 'query',
    statementMarkdown: `The finance team wants to measure the **salary spread** (difference between the highest and lowest salary) inside every department in **\`employee\`**.

#### Requirements
- Group employees by \`dept_id\`.
- Compute \`MAX(salary)\`, \`MIN(salary)\`, and \`MAX(salary) - MIN(salary)\`.
- Sort by \`dept_id ASC\`.

#### Output Columns (exact aliases)
\`dept_id\`, \`highest_salary\`, \`lowest_salary\`, \`salary_difference\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Use GROUP BY dept_id with MAX(salary) - MIN(salary) AS salary_difference.',
    solution: `SELECT dept_id,
       MAX(salary) AS highest_salary,
       MIN(salary) AS lowest_salary,
       MAX(salary) - MIN(salary) AS salary_difference
FROM employee
GROUP BY dept_id
ORDER BY dept_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q29',
    source: 'SET3',
    sourceOrder: 29,
    topicId: 'subqueries-sets',
    subTopic: 'HAVING Aggregate vs Scalar Subquery',
    title: 'Set 3 Q29: Departments Whose Total Payroll Exceeds Department 40',
    evalMode: 'query',
    statementMarkdown: `Management wants to identify departments whose **total salary expenditure** is strictly greater than the total payroll of **department \`40\`**.

#### Requirements
- Group **\`employee\`** by \`dept_id\`.
- Use a \`HAVING\` clause comparing \`SUM(salary)\` against a scalar subquery computing \`SUM(salary)\` for \`dept_id = 40\`.
- Order by \`dept_id ASC\`.

#### Output Columns (exact aliases)
\`dept_id\`, \`total_payroll\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Use HAVING SUM(salary) > (SELECT SUM(salary) FROM employee WHERE dept_id = 40).',
    solution: `SELECT dept_id, SUM(salary) AS total_payroll
FROM employee
GROUP BY dept_id
HAVING SUM(salary) > (
  SELECT SUM(salary)
  FROM employee
  WHERE dept_id = 40
)
ORDER BY dept_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q31',
    source: 'SET3',
    sourceOrder: 31,
    topicId: 'subqueries-sets',
    subTopic: 'Correlated Subquery vs Manager Salary',
    title: 'Set 3 Q31: Employees Earning More Than Their Manager',
    evalMode: 'query',
    statementMarkdown: `The organization wants to identify employees whose **salary is strictly greater than the salary of their own manager**.

#### Requirements
- Query **\`employee\`** using a correlated nested query (or self-join) comparing \`e.salary\` against the manager referenced by \`e.manager_id\`.
- Order results by \`emp_id ASC\`.

#### Output Columns
\`emp_id\`, \`emp_name\`, \`salary\`, \`manager_id\``,
    headCode: `${SET3_EMP_DEPT_HEAD}
INSERT INTO employee VALUES
  (111, 'Rohan', 'rohan@demo.test', 'Principal Architect', 10, 104, 105000, '2019-03-10', 'ACTIVE'),
  (112, 'Naina', 'naina@demo.test', 'Staff QA Engineer', 20, 105, 92000, '2020-07-22', 'ACTIVE');`,
    hint: 'Use WHERE e.salary > (SELECT m.salary FROM employee m WHERE m.emp_id = e.manager_id).',
    solution: `SELECT e.emp_id, e.emp_name, e.salary, e.manager_id
FROM employee e
WHERE e.salary > (
  SELECT m.salary
  FROM employee m
  WHERE m.emp_id = e.manager_id
)
ORDER BY e.emp_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set3-q35',
    source: 'SET3',
    sourceOrder: 35,
    topicId: 'dql-filtering',
    subTopic: 'COUNT(DISTINCT column)',
    title: 'Set 3 Q35: Count Unique Job Roles in Every Department',
    evalMode: 'query',
    statementMarkdown: `Generate a department-wise report showing how many **different (distinct) job titles** exist in each department of **\`employee\`**.

#### Requirements
- Do **not** count duplicate job titles in the same department more than once (use \`COUNT(DISTINCT job_title)\`).
- Sort results by \`dept_id ASC\`.

#### Output Columns (exact aliases)
\`dept_id\`, \`unique_roles\``,
    headCode: SET3_EMP_DEPT_HEAD,
    hint: 'Use SELECT dept_id, COUNT(DISTINCT job_title) AS unique_roles FROM employee GROUP BY dept_id ORDER BY dept_id ASC;',
    solution: `SELECT dept_id, COUNT(DISTINCT job_title) AS unique_roles
FROM employee
GROUP BY dept_id
ORDER BY dept_id ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },

  // ==================== SET 6 (10 standout real-world analytical coding gems) ====================
  {
    id: 'set6-q01',
    source: 'SET6',
    sourceOrder: 1,
    topicId: 'dql-filtering',
    subTopic: 'Conditional Aggregation Pivot & CASE',
    title: 'Set 6 Q01: Department-wise Attendance Pivot & Status Report',
    evalMode: 'query',
    statementMarkdown: `A company maintains employee attendance records in the **\`Attendance\`** table. Write a MySQL query to generate a department-wise attendance report.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`Department_Name\` | Department name |
| \`Total_Records\` | Total attendance records in the department |
| \`Total_Present\` | Count of \`'Present'\` rows via \`SUM(CASE WHEN ...)\` |
| \`Total_Absent\` | Count of \`'Absent'\` rows via \`SUM(CASE WHEN ...)\` |
| \`Attendance_Status\` | \`'Excellent'\` if \`0\` absents, \`'Average'\` if \`1–2\` absents, \`'Poor'\` if \`> 2\` absents |

#### Ordering
Sort by \`Total_Absent DESC\`, then \`Department_Name ASC\`.`,
    headCode: `DROP TABLE IF EXISTS Attendance;
CREATE TABLE Attendance (
  Attendance_ID INT PRIMARY KEY,
  Department_Name VARCHAR(50),
  Employee_Name VARCHAR(50),
  Attendance_Status VARCHAR(20)
);
INSERT INTO Attendance VALUES
  (1, 'IT', 'Amit', 'Present'),
  (2, 'IT', 'Ravi', 'Absent'),
  (3, 'IT', 'Neha', 'Present'),
  (4, 'IT', 'Karan', 'Absent'),
  (5, 'HR', 'Priya', 'Present'),
  (6, 'HR', 'Rahul', 'Present'),
  (7, 'HR', 'Sneha', 'Present'),
  (8, 'Sales', 'Aman', 'Absent'),
  (9, 'Sales', 'Rohit', 'Absent'),
  (10, 'Sales', 'Pooja', 'Absent'),
  (11, 'Sales', 'Nisha', 'Present'),
  (12, 'Finance', 'Ankit', 'Present'),
  (13, 'Finance', 'Meera', 'Present');`,
    hint: "Use SUM(CASE WHEN Attendance_Status = 'Present' THEN 1 ELSE 0 END) and a CASE expression on the absent sum.",
    solution: `SELECT Department_Name,
       COUNT(Attendance_ID) AS Total_Records,
       SUM(CASE WHEN Attendance_Status = 'Present' THEN 1 ELSE 0 END) AS Total_Present,
       SUM(CASE WHEN Attendance_Status = 'Absent' THEN 1 ELSE 0 END) AS Total_Absent,
       CASE
         WHEN SUM(CASE WHEN Attendance_Status = 'Absent' THEN 1 ELSE 0 END) = 0 THEN 'Excellent'
         WHEN SUM(CASE WHEN Attendance_Status = 'Absent' THEN 1 ELSE 0 END) BETWEEN 1 AND 2 THEN 'Average'
         ELSE 'Poor'
       END AS Attendance_Status
FROM Attendance
GROUP BY Department_Name
ORDER BY Total_Absent DESC, Department_Name ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q03',
    source: 'SET6',
    sourceOrder: 3,
    topicId: 'subqueries-sets',
    subTopic: 'Tagged Multi-Set Operations (UNION ALL)',
    title: 'Set 6 Q03: Combining Result Sets — Common, Unique & Online-Only',
    evalMode: 'query',
    statementMarkdown: `Perform three set operations across **\`ONLINE_CUSTOMERS\`** and **\`STORE_CUSTOMERS\`** and combine them into one tagged report using **\`UNION ALL\`**:

1. **\`'Common'\`**: \`Customer_ID\` values present in **both** tables (\`INTERSECT\`).
2. **\`'All_Unique'\`**: All unique \`Customer_ID\` values from **both** tables without duplicates (\`UNION\`).
3. **\`'Online_Only'\`**: \`Customer_ID\` values present **only** in \`ONLINE_CUSTOMERS\` (\`EXCEPT\`).

#### Output Columns & Ordering
- Output columns: \`Result_Type\`, \`Customer_ID\`
- Sort by \`Result_Type ASC, Customer_ID ASC\`.`,
    headCode: `DROP TABLE IF EXISTS ONLINE_CUSTOMERS;
DROP TABLE IF EXISTS STORE_CUSTOMERS;

CREATE TABLE ONLINE_CUSTOMERS (
  Customer_ID VARCHAR(20) PRIMARY KEY
);
INSERT INTO ONLINE_CUSTOMERS (Customer_ID) VALUES
  ('C101'), ('C102'), ('C103');

CREATE TABLE STORE_CUSTOMERS (
  Customer_ID VARCHAR(20) PRIMARY KEY
);
INSERT INTO STORE_CUSTOMERS (Customer_ID) VALUES
  ('C102'), ('C103'), ('C104');`,
    hint: 'Wrap each set operation (INTERSECT, UNION, EXCEPT) in a derived table with a literal Result_Type label, then combine all three with UNION ALL.',
    solution: `SELECT 'Common' AS Result_Type, Customer_ID
FROM (
  SELECT Customer_ID FROM ONLINE_CUSTOMERS
  INTERSECT
  SELECT Customer_ID FROM STORE_CUSTOMERS
) c
UNION ALL
SELECT 'All_Unique' AS Result_Type, Customer_ID
FROM (
  SELECT Customer_ID FROM ONLINE_CUSTOMERS
  UNION
  SELECT Customer_ID FROM STORE_CUSTOMERS
) u
UNION ALL
SELECT 'Online_Only' AS Result_Type, Customer_ID
FROM (
  SELECT Customer_ID FROM ONLINE_CUSTOMERS
  EXCEPT
  SELECT Customer_ID FROM STORE_CUSTOMERS
) o
ORDER BY Result_Type ASC, Customer_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q06',
    source: 'SET6',
    sourceOrder: 6,
    topicId: 'joins',
    subTopic: 'Multi-Table Join + Dual HAVING + Tiebreaker',
    title: 'Set 6 Q06: Training Institute — Course Performance & Revenue Analysis',
    evalMode: 'query',
    statementMarkdown: `A training institute wants a **Course Performance Report** across **\`Students\`**, **\`Courses\`**, and **\`Enrollments\`**.

#### Required Output Columns (exact aliases)
- \`Course_ID\`, \`Course_Name\`
- \`Enrolled_Students\` — total enrolled students in the course
- \`Average_Score\` — \`ROUND(AVG(Exam_Score), 2)\`
- \`Total_Fees\` — \`SUM(Fee_Paid)\`

#### Filtering & Ordering
- Include only courses having **at least \`2\` enrolled students** AND an **average examination score of \`70\` or above**.
- Sort by \`Average_Score DESC\`, then \`Course_ID ASC\` as tiebreaker.`,
    headCode: `DROP TABLE IF EXISTS Enrollments;
DROP TABLE IF EXISTS Courses;
DROP TABLE IF EXISTS Students;

CREATE TABLE Students (
  Student_ID INT PRIMARY KEY,
  Student_Name VARCHAR(50)
);
CREATE TABLE Courses (
  Course_ID INT PRIMARY KEY,
  Course_Name VARCHAR(50)
);
CREATE TABLE Enrollments (
  Enrollment_ID INT PRIMARY KEY,
  Student_ID INT,
  Course_ID INT,
  Exam_Score INT,
  Fee_Paid DECIMAL(10,2),
  FOREIGN KEY (Student_ID) REFERENCES Students(Student_ID),
  FOREIGN KEY (Course_ID) REFERENCES Courses(Course_ID)
);

INSERT INTO Students VALUES
  (1, 'Amit'), (2, 'Neha'), (3, 'Rahul'), (4, 'Priya'), (5, 'Karan');
INSERT INTO Courses VALUES
  (101, 'MySQL Mastery'),
  (102, 'Python Analytics'),
  (103, 'Cloud Basics'),
  (104, 'Linux Admin');
INSERT INTO Enrollments VALUES
  (1, 1, 101, 85, 5000),
  (2, 2, 101, 75, 5000),
  (3, 3, 101, 80, 5000),
  (4, 1, 102, 90, 6000),
  (5, 4, 102, 70, 6000),
  (6, 2, 103, 65, 4000),
  (7, 5, 103, 60, 4000),
  (8, 3, 104, 95, 4500);`,
    hint: 'Join Courses and Enrollments, GROUP BY Course_ID, Course_Name, filter with HAVING COUNT(*) >= 2 AND AVG(Exam_Score) >= 70, and sort by Average_Score DESC, Course_ID ASC.',
    solution: `SELECT c.Course_ID,
       c.Course_Name,
       COUNT(e.Student_ID) AS Enrolled_Students,
       ROUND(AVG(e.Exam_Score), 2) AS Average_Score,
       SUM(e.Fee_Paid) AS Total_Fees
FROM Courses c
JOIN Enrollments e ON c.Course_ID = e.Course_ID
GROUP BY c.Course_ID, c.Course_Name
HAVING COUNT(e.Student_ID) >= 2
   AND AVG(e.Exam_Score) >= 70
ORDER BY Average_Score DESC, c.Course_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q08',
    source: 'SET6',
    sourceOrder: 8,
    topicId: 'subqueries-sets',
    subTopic: 'CTE / Nested Aggregate over GROUP BY',
    title: 'Set 6 Q08: Logistics — Partners Above Active-Partner Completed Average',
    evalMode: 'query',
    statementMarkdown: `A logistics company tracks delivery partners in **\`DELIVERY_PARTNER\`** and shipments in **\`SHIPMENT\`**.

#### Requirements
- Identify delivery partners whose total **\`'Completed'\`** shipments are **strictly greater than the average number of completed shipments handled by all \`'Active'\` delivery partners**.
- Notice partner \`P105\` (\`Karan\`) is \`'Inactive'\` and must **not** be included in the Active-partner average calculation.
- Sort results by \`Partner_ID ASC\`.

#### Output Columns (exact aliases)
\`Partner_ID\`, \`Partner_Name\`, \`Total_Completed_Shipments\``,
    headCode: `DROP TABLE IF EXISTS SHIPMENT;
DROP TABLE IF EXISTS DELIVERY_PARTNER;

CREATE TABLE DELIVERY_PARTNER (
  Partner_ID VARCHAR(10) PRIMARY KEY,
  Partner_Name VARCHAR(50),
  Region VARCHAR(30),
  Status VARCHAR(20)
);
CREATE TABLE SHIPMENT (
  Shipment_ID VARCHAR(10) PRIMARY KEY,
  Partner_ID VARCHAR(10),
  Shipment_Status VARCHAR(20),
  FOREIGN KEY (Partner_ID) REFERENCES DELIVERY_PARTNER(Partner_ID)
);

INSERT INTO DELIVERY_PARTNER VALUES
  ('P101', 'Aman', 'North', 'Active'),
  ('P102', 'Priya', 'West', 'Active'),
  ('P103', 'Rahul', 'South', 'Active'),
  ('P104', 'Sneha', 'East', 'Active'),
  ('P105', 'Karan', 'North', 'Inactive');

INSERT INTO SHIPMENT VALUES
  ('SH01', 'P101', 'Completed'),
  ('SH02', 'P101', 'Completed'),
  ('SH03', 'P101', 'Completed'),
  ('SH04', 'P102', 'Completed'),
  ('SH05', 'P102', 'Completed'),
  ('SH06', 'P103', 'Completed'),
  ('SH07', 'P103', 'Pending'),
  ('SH08', 'P104', 'Completed'),
  ('SH09', 'P104', 'Completed'),
  ('SH10', 'P105', 'Completed');`,
    hint: "Compute each partner's completed count in a CTE (or derived table), then filter WHERE Total_Completed_Shipments > (SELECT AVG(cnt) FROM ... WHERE Status = 'Active').",
    solution: `WITH partner_stats AS (
  SELECT dp.Partner_ID,
         dp.Partner_Name,
         dp.Status,
         COUNT(s.Shipment_ID) AS Total_Completed_Shipments
  FROM DELIVERY_PARTNER dp
  LEFT JOIN SHIPMENT s
    ON dp.Partner_ID = s.Partner_ID
   AND s.Shipment_Status = 'Completed'
  GROUP BY dp.Partner_ID, dp.Partner_Name, dp.Status
)
SELECT Partner_ID, Partner_Name, Total_Completed_Shipments
FROM partner_stats
WHERE Total_Completed_Shipments > (
  SELECT AVG(Total_Completed_Shipments)
  FROM partner_stats
  WHERE Status = 'Active'
)
ORDER BY Partner_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q09',
    source: 'SET6',
    sourceOrder: 9,
    topicId: 'dql-filtering',
    subTopic: 'DATEDIFF & Overdue Fine Calculation',
    title: 'Set 6 Q09: Library — Overdue Book Fine Report (DATEDIFF)',
    evalMode: 'query',
    statementMarkdown: `A library tracks members in **\`Members\`** and issued books in **\`BookLoans\`**. Identify members who have **not returned** their books even after the due date.

#### Requirements
- Treat **\`'2026-12-17'\`** as the current date.
- Include only books where \`Return_Date IS NULL\` **and** \`Due_Date < '2026-12-17'\`.
- Compute \`Overdue_Days = DATEDIFF('2026-12-17', Due_Date)\` and \`Fine_Amount = Overdue_Days * 5\` (₹5 per overdue day).
- Sort by \`Overdue_Days DESC, Book_Title ASC\`.

#### Output Columns (exact aliases)
\`Member_Name\`, \`Book_Title\`, \`Issue_Date\`, \`Due_Date\`, \`Overdue_Days\`, \`Fine_Amount\``,
    headCode: `DROP TABLE IF EXISTS BookLoans;
DROP TABLE IF EXISTS Members;

CREATE TABLE Members (
  Member_ID INT PRIMARY KEY,
  Member_Name VARCHAR(50)
);
CREATE TABLE BookLoans (
  Loan_ID INT PRIMARY KEY,
  Member_ID INT,
  Book_Title VARCHAR(100),
  Issue_Date DATE,
  Due_Date DATE,
  Return_Date DATE,
  FOREIGN KEY (Member_ID) REFERENCES Members(Member_ID)
);

INSERT INTO Members VALUES
  (101, 'Amit'), (102, 'Neha'), (103, 'Rahul'), (104, 'Priya'), (105, 'Karan');

INSERT INTO BookLoans VALUES
  (1, 101, 'Database System Concepts', '2026-11-15', '2026-12-01', NULL),
  (2, 102, 'Operating Systems', '2026-11-20', '2026-12-05', '2026-12-04'),
  (3, 103, 'Computer Networks', '2026-11-25', '2026-12-10', NULL),
  (4, 104, 'Clean Code', '2026-12-05', '2026-12-20', NULL),
  (5, 105, 'Algorithms Unlocked', '2026-11-10', '2026-11-27', NULL);`,
    hint: "Filter WHERE b.Return_Date IS NULL AND b.Due_Date < '2026-12-17' and calculate DATEDIFF('2026-12-17', b.Due_Date) * 5.",
    solution: `SELECT m.Member_Name,
       b.Book_Title,
       b.Issue_Date,
       b.Due_Date,
       DATEDIFF('2026-12-17', b.Due_Date) AS Overdue_Days,
       DATEDIFF('2026-12-17', b.Due_Date) * 5 AS Fine_Amount
FROM Members m
JOIN BookLoans b ON m.Member_ID = b.Member_ID
WHERE b.Return_Date IS NULL
  AND b.Due_Date < '2026-12-17'
ORDER BY Overdue_Days DESC, b.Book_Title ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q28',
    source: 'SET6',
    sourceOrder: 28,
    topicId: 'joins',
    subTopic: 'Self LEFT JOIN + COALESCE',
    title: 'Set 6 Q28: Employee & Manager Hierarchy with COALESCE',
    evalMode: 'query',
    statementMarkdown: `A company stores its reporting hierarchy in a single **\`Employees\`** table where \`Manager_ID\` references another employee's \`Employee_ID\`.

#### Requirements
- Display every employee along with their manager's name and designation using a **self \`LEFT JOIN\`**.
- Include top-level employees who have no manager, displaying **\`'No Manager'\`** for both \`Manager_Name\` and \`Manager_Designation\` via \`COALESCE()\` / \`IFNULL()\`.
- Sort by \`Employee_ID ASC\`.

#### Output Columns (exact aliases)
\`Employee_ID\`, \`Employee_Name\`, \`Employee_Designation\`, \`Manager_Name\`, \`Manager_Designation\``,
    headCode: `DROP TABLE IF EXISTS Employees;
CREATE TABLE Employees (
  Employee_ID INT PRIMARY KEY,
  Employee_Name VARCHAR(50),
  Designation VARCHAR(50),
  Manager_ID INT
);
INSERT INTO Employees VALUES
  (101, 'Amit Sharma', 'CEO', NULL),
  (102, 'Neha Verma', 'HR Manager', 101),
  (103, 'Rahul Singh', 'IT Manager', 101),
  (104, 'Priya Gupta', 'HR Executive', 102),
  (105, 'Karan Mehta', 'Software Developer', 103),
  (106, 'Simran Kaur', 'Software Tester', 103),
  (107, 'Rohit Jain', 'Recruiter', 102);`,
    hint: "LEFT JOIN Employees m ON e.Manager_ID = m.Employee_ID and wrap m.Employee_Name / m.Designation in COALESCE(..., 'No Manager').",
    solution: `SELECT e.Employee_ID,
       e.Employee_Name,
       e.Designation AS Employee_Designation,
       COALESCE(m.Employee_Name, 'No Manager') AS Manager_Name,
       COALESCE(m.Designation, 'No Manager') AS Manager_Designation
FROM Employees e
LEFT JOIN Employees m ON e.Manager_ID = m.Employee_ID
ORDER BY e.Employee_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q29',
    source: 'SET6',
    sourceOrder: 29,
    topicId: 'joins',
    subTopic: 'LEFT JOIN + COUNT(col) + COALESCE + CASE Tiers',
    title: 'Set 6 Q29: Online Shopping — Customer Purchase Summary',
    evalMode: 'query',
    statementMarkdown: `Generate a **Customer Purchase Summary Report** across **\`Customers\`** and **\`Orders\`** including customers who have placed **zero orders**.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`Customer_ID\`, \`Customer_Name\`, \`City\` | Customer details |
| \`Total_Orders\` | \`COUNT(o.Order_ID)\` (must be \`0\` for customers with no orders — watch the \`COUNT(*)\` trap!) |
| \`Total_Purchase\` | \`COALESCE(SUM(o.Order_Amount), 0)\` |
| \`Average_Order_Value\` | \`COALESCE(ROUND(AVG(o.Order_Amount), 2), 0)\` |
| \`Customer_Category\` | \`>= 20000\` → \`'Premium'\`, \`>= 10000\` → \`'Regular'\`, otherwise → \`'Basic'\` |

#### Ordering
Sort by \`Total_Purchase DESC, Customer_ID ASC\`.`,
    headCode: `DROP TABLE IF EXISTS Orders;
DROP TABLE IF EXISTS Customers;

CREATE TABLE Customers (
  Customer_ID INT PRIMARY KEY,
  Customer_Name VARCHAR(50),
  City VARCHAR(30)
);
CREATE TABLE Orders (
  Order_ID INT PRIMARY KEY,
  Customer_ID INT,
  Order_Amount DECIMAL(10,2),
  Order_Date DATE,
  FOREIGN KEY (Customer_ID) REFERENCES Customers(Customer_ID)
);

INSERT INTO Customers VALUES
  (101, 'Amit Sharma', 'Delhi'),
  (102, 'Neha Verma', 'Mumbai'),
  (103, 'Rahul Singh', 'Pune'),
  (104, 'Priya Gupta', 'Jaipur'),
  (105, 'Karan Mehta', 'Chennai');

INSERT INTO Orders VALUES
  (201, 101, 12000, '2026-11-10'),
  (202, 101, 9000, '2026-11-15'),
  (203, 102, 7000, '2026-11-12'),
  (204, 102, 5000, '2026-11-20'),
  (205, 103, 4000, '2026-11-18'),
  (206, 105, 15000, '2026-11-22'),
  (207, 105, 8000, '2026-11-25');`,
    hint: 'Use LEFT JOIN Customers -> Orders, COUNT(o.Order_ID) instead of COUNT(*), and COALESCE(..., 0) for SUM and AVG.',
    solution: `SELECT c.Customer_ID,
       c.Customer_Name,
       c.City,
       COUNT(o.Order_ID) AS Total_Orders,
       COALESCE(SUM(o.Order_Amount), 0) AS Total_Purchase,
       COALESCE(ROUND(AVG(o.Order_Amount), 2), 0) AS Average_Order_Value,
       CASE
         WHEN COALESCE(SUM(o.Order_Amount), 0) >= 20000 THEN 'Premium'
         WHEN COALESCE(SUM(o.Order_Amount), 0) >= 10000 THEN 'Regular'
         ELSE 'Basic'
       END AS Customer_Category
FROM Customers c
LEFT JOIN Orders o ON c.Customer_ID = o.Customer_ID
GROUP BY c.Customer_ID, c.Customer_Name, c.City
ORDER BY Total_Purchase DESC, c.Customer_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q35',
    source: 'SET6',
    sourceOrder: 35,
    topicId: 'dql-filtering',
    subTopic: 'TIMESTAMPDIFF(YEAR) & Multi-Tier CASE',
    title: 'Set 6 Q35: Experience-Based Annual Bonus Calculation (TIMESTAMPDIFF)',
    evalMode: 'query',
    statementMarkdown: `Generate an **Employee Bonus Report** from **\`Employees\`** evaluating completed years of experience as of **\`'2026-12-17'\`**.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`Employee_ID\`, \`Employee_Name\`, \`Department\`, \`Joining_Date\` | Employee details |
| \`Experience_Years\` | Completed years as of \`'2026-12-17'\` via \`TIMESTAMPDIFF(YEAR, Joining_Date, '2026-12-17')\` |
| \`Annual_Salary\` | \`Monthly_Salary * 12\` |
| \`Annual_Bonus\` | \`10%\` of \`Annual_Salary\` if \`Experience_Years >= 5\`, else \`5%\`, rounded to \`2\` decimals |
| \`Salary_Category\` | \`Monthly_Salary >= 55000\` → \`'High'\`, \`>= 40000\` → \`'Medium'\`, else \`'Entry Level'\` |

#### Ordering
Sort by \`Experience_Years DESC, Employee_ID ASC\`.`,
    headCode: `DROP TABLE IF EXISTS Employees;
CREATE TABLE Employees (
  Employee_ID INT PRIMARY KEY,
  Employee_Name VARCHAR(50),
  Department VARCHAR(30),
  Joining_Date DATE,
  Monthly_Salary DECIMAL(10,2)
);
INSERT INTO Employees VALUES
  (101, 'Amit Sharma', 'IT', '2019-04-10', 50000),
  (102, 'Neha Verma', 'HR', '2022-08-15', 42000),
  (103, 'Rahul Singh', 'Finance', '2024-01-20', 60000),
  (104, 'Priya Gupta', 'Marketing', '2021-12-17', 55000),
  (105, 'Karan Mehta', 'IT', '2025-06-01', 35000);`,
    hint: "Use TIMESTAMPDIFF(YEAR, Joining_Date, '2026-12-17') — notice Priya Gupta joined on '2021-12-17', making her exact 5th anniversary eligible for the 10% bonus!",
    solution: `SELECT Employee_ID,
       Employee_Name,
       Department,
       Joining_Date,
       TIMESTAMPDIFF(YEAR, Joining_Date, '2026-12-17') AS Experience_Years,
       Monthly_Salary * 12 AS Annual_Salary,
       ROUND(
         CASE
           WHEN TIMESTAMPDIFF(YEAR, Joining_Date, '2026-12-17') >= 5 THEN Monthly_Salary * 12 * 0.10
           ELSE Monthly_Salary * 12 * 0.05
         END,
         2
       ) AS Annual_Bonus,
       CASE
         WHEN Monthly_Salary >= 55000 THEN 'High'
         WHEN Monthly_Salary >= 40000 THEN 'Medium'
         ELSE 'Entry Level'
       END AS Salary_Category
FROM Employees
ORDER BY Experience_Years DESC, Employee_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q40',
    source: 'SET6',
    sourceOrder: 40,
    topicId: 'dql-filtering',
    subTopic: 'Conditional SUM Net Balance & HAVING',
    title: 'Set 6 Q40: Banking System — Monthly Transaction Summary',
    evalMode: 'query',
    statementMarkdown: `A bank records deposits and withdrawals in **\`Transactions\`** linked to **\`Accounts\`**. Generate a transaction summary per account.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`Account_No\` | Account number |
| \`Total_Deposited\` | Sum of \`Amount\` where \`Transaction_Type = 'Deposit'\` (\`0.00\` if none) |
| \`Total_Withdrawn\` | Sum of \`Amount\` where \`Transaction_Type = 'Withdrawal'\` (\`0.00\` if none) |
| \`Net_Balance\` | \`Total_Deposited - Total_Withdrawn\` |
| \`Transaction_Count\` | Total number of transactions on the account |

#### Filtering & Ordering
- Include only accounts having **at least \`2\` transactions**.
- Sort by \`Net_Balance DESC, Account_No ASC\`.`,
    headCode: `DROP TABLE IF EXISTS Transactions;
DROP TABLE IF EXISTS Accounts;

CREATE TABLE Accounts (
  Account_No VARCHAR(10) PRIMARY KEY,
  Customer_Name VARCHAR(50),
  Account_Type VARCHAR(20)
);
CREATE TABLE Transactions (
  Transaction_ID INT PRIMARY KEY,
  Account_No VARCHAR(10),
  Transaction_Type VARCHAR(20),
  Amount DECIMAL(10,2),
  Transaction_Date DATE,
  FOREIGN KEY (Account_No) REFERENCES Accounts(Account_No)
);

INSERT INTO Accounts VALUES
  ('A101', 'Amit Sharma', 'Savings'),
  ('A102', 'Neha Verma', 'Current'),
  ('A103', 'Rahul Singh', 'Savings'),
  ('A104', 'Priya Gupta', 'Current'),
  ('A105', 'Karan Mehta', 'Savings');

INSERT INTO Transactions VALUES
  (1, 'A101', 'Deposit', 20000, '2026-11-01'),
  (2, 'A101', 'Withdrawal', 5000, '2026-11-05'),
  (3, 'A101', 'Deposit', 10000, '2026-11-12'),
  (4, 'A102', 'Deposit', 15000, '2026-11-02'),
  (5, 'A102', 'Withdrawal', 12000, '2026-11-09'),
  (6, 'A103', 'Deposit', 8000, '2026-11-04'),
  (7, 'A104', 'Deposit', 30000, '2026-11-03'),
  (8, 'A104', 'Withdrawal', 10000, '2026-11-14');`,
    hint: "Use SUM(CASE WHEN Transaction_Type = 'Deposit' THEN Amount ELSE 0 END) and HAVING COUNT(*) >= 2.",
    solution: `SELECT Account_No,
       SUM(CASE WHEN Transaction_Type = 'Deposit' THEN Amount ELSE 0 END) AS Total_Deposited,
       SUM(CASE WHEN Transaction_Type = 'Withdrawal' THEN Amount ELSE 0 END) AS Total_Withdrawn,
       SUM(CASE WHEN Transaction_Type = 'Deposit' THEN Amount ELSE -Amount END) AS Net_Balance,
       COUNT(*) AS Transaction_Count
FROM Transactions
GROUP BY Account_No
HAVING COUNT(*) >= 2
ORDER BY Net_Balance DESC, Account_No ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
  {
    id: 'set6-q41',
    source: 'SET6',
    sourceOrder: 41,
    topicId: 'subqueries-sets',
    subTopic: 'Window Function AVG() OVER (PARTITION BY)',
    title: 'Set 6 Q41: Stock Replenishment Analysis (Window Function & Thresholds)',
    evalMode: 'query',
    statementMarkdown: `An e-commerce warehouse wants to flag products whose stock has fallen below their **category average** in **\`Products\`**.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`Product_ID\`, \`Product_Name\`, \`Category\`, \`Current_Stock\` | Product details |
| \`Category_Avg_Stock\` | \`ROUND(AVG(Current_Stock) OVER (PARTITION BY Category), 2)\` (or equivalent grouped join) |
| \`Stock_Status\` | \`'Critical'\` if \`Current_Stock < 0.5 * Category_Avg_Stock\`, \`'Low'\` if below category average, \`'Sufficient'\` otherwise |

#### Filtering & Ordering
- Display **only** products with \`Current_Stock < Category_Avg_Stock\`.
- Sort by \`Current_Stock ASC, Product_ID ASC\`.`,
    headCode: `DROP TABLE IF EXISTS Products;
CREATE TABLE Products (
  Product_ID INT PRIMARY KEY,
  Product_Name VARCHAR(100),
  Category VARCHAR(50),
  Current_Stock INT
);
INSERT INTO Products VALUES
  (101, 'Laptop', 'Electronics', 20),
  (102, 'Keyboard', 'Electronics', 80),
  (103, 'Mouse', 'Electronics', 40),
  (104, 'Monitor', 'Electronics', 60),
  (105, 'Office Chair', 'Furniture', 15),
  (106, 'Study Table', 'Furniture', 50),
  (107, 'Bookshelf', 'Furniture', 30),
  (108, 'Sofa', 'Furniture', 80),
  (109, 'Notebook', 'Stationery', 100),
  (110, 'Pen', 'Stationery', 40),
  (111, 'Marker', 'Stationery', 60),
  (112, 'File', 'Stationery', 20);`,
    hint: 'Compute AVG(Current_Stock) OVER (PARTITION BY Category) inside a CTE, then filter WHERE Current_Stock < cat_avg and classify Critical (< 0.5 * cat_avg) vs Low.',
    solution: `WITH stock_stats AS (
  SELECT Product_ID,
         Product_Name,
         Category,
         Current_Stock,
         AVG(Current_Stock) OVER (PARTITION BY Category) AS cat_avg
  FROM Products
)
SELECT Product_ID,
       Product_Name,
       Category,
       Current_Stock,
       ROUND(cat_avg, 2) AS Category_Avg_Stock,
       CASE
         WHEN Current_Stock < 0.5 * cat_avg THEN 'Critical'
         WHEN Current_Stock < cat_avg THEN 'Low'
         ELSE 'Sufficient'
       END AS Stock_Status
FROM stock_stats
WHERE Current_Stock < cat_avg
ORDER BY Current_Stock ASC, Product_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },
];

const CURATED_MCQS = [
  // ==================== Filling 0-MCQ Topics: Triggers, Functions, Transactions ====================
  {
    id: 'set6-mcq-14',
    source: 'SET6',
    sourceOrder: 14,
    topicId: 'triggers',
    subTopic: 'BEFORE INSERT Trigger & NEW Row',
    title: 'Set 6 MCQ: BEFORE INSERT Trigger Modifying NEW.Name',
    statementMarkdown: `Consider the following MySQL trigger:

\`\`\`sql
DELIMITER //
CREATE TRIGGER BeforeInsert
BEFORE INSERT ON Employee
FOR EACH ROW
BEGIN
  SET NEW.Name = UPPER(NEW.Name);
END //
DELIMITER ;
\`\`\`

What will happen when a record with \`Name = 'rahul'\` is inserted?`,
    options: [
      { label: 'A', markdown: "Name will be stored as `'rahul'`." },
      { label: 'B', markdown: "Name will automatically be stored as `'RAHUL'`." },
      { label: 'C', markdown: 'The INSERT statement will be cancelled.' },
      { label: 'D', markdown: 'The trigger will delete the existing records.' },
    ],
    answer: 'B',
    explanation: 'A BEFORE INSERT trigger can modify column values on the incoming NEW row before MySQL writes it to disk, so UPPER(NEW.Name) stores \'RAHUL\'.',
  },
  {
    id: 'set2-mcq-38',
    source: 'SET2',
    sourceOrder: 38,
    topicId: 'triggers',
    subTopic: 'Trigger Timing in MySQL',
    title: 'Set 2 MCQ: Supported MySQL Trigger Timings',
    statementMarkdown: 'Which trigger timings are supported by MySQL?',
    options: [
      { label: 'A', markdown: 'ONLY BEFORE' },
      { label: 'B', markdown: 'ONLY AFTER' },
      { label: 'C', markdown: 'BEFORE and AFTER' },
      { label: 'D', markdown: 'INSTEAD OF only' },
    ],
    answer: 'C',
    explanation: 'MySQL supports BEFORE and AFTER row-level triggers for INSERT, UPDATE, and DELETE events (it does not support INSTEAD OF triggers).',
  },
  {
    id: 'set6-mcq-39',
    source: 'SET6',
    sourceOrder: 39,
    topicId: 'functions',
    subTopic: 'Stored Function vs Stored Procedure',
    title: 'Set 6 MCQ: Stored Function vs Stored Procedure in MySQL',
    statementMarkdown: 'Which statement correctly differentiates a **stored function** from a **stored procedure** in MySQL?',
    options: [
      { label: 'A', markdown: 'A stored function must return a value using RETURN, whereas a procedure does not require a RETURN value.' },
      { label: 'B', markdown: 'A function cannot accept input parameters.' },
      { label: 'C', markdown: 'A procedure must always return exactly one scalar value.' },
      { label: 'D', markdown: 'Functions cannot contain SQL statements.' },
    ],
    answer: 'A',
    explanation: 'A stored function must specify a RETURNS type and return a single scalar value via RETURN (allowing use inside SELECT expressions), whereas a stored procedure is invoked with CALL and uses OUT/INOUT parameters or result sets.',
  },
  {
    id: 'set2-mcq-27',
    source: 'SET2',
    sourceOrder: 27,
    topicId: 'functions',
    subTopic: 'Stored Function Invocation Rules',
    title: 'Set 2 MCQ: MySQL Stored Function Rules',
    statementMarkdown: 'Which statement about MySQL stored functions is correct?',
    options: [
      { label: 'A', markdown: 'Stored functions cannot return any value' },
      { label: 'B', markdown: 'Stored functions must return a single value and can be called inside SQL expressions' },
      { label: 'C', markdown: 'Stored functions are always executed using CALL' },
      { label: 'D', markdown: 'Stored functions cannot accept parameters' },
    ],
    answer: 'B',
    explanation: 'Stored functions always return one scalar value and can be embedded directly inside SELECT, WHERE, or SET expressions (procedures use CALL).',
  },
  {
    id: 'set6-mcq-37',
    source: 'SET6',
    sourceOrder: 37,
    topicId: 'transactions',
    subTopic: 'ACID — Atomicity',
    title: 'Set 6 MCQ: ACID Property for Multi-Step Fund Transfer',
    statementMarkdown: `Consider the following transaction:

\`\`\`sql
START TRANSACTION;
UPDATE Accounts SET Balance = Balance - 1000 WHERE Account_ID = 101;
UPDATE Accounts SET Balance = Balance + 1000 WHERE Account_ID = 102;
COMMIT;
\`\`\`

Which **ACID** property primarily ensures that the two operations are treated as **one complete all-or-nothing unit**?`,
    options: [
      { label: 'A', markdown: 'Consistency' },
      { label: 'B', markdown: 'Atomicity' },
      { label: 'C', markdown: 'Isolation' },
      { label: 'D', markdown: 'Durability' },
    ],
    answer: 'B',
    explanation: 'Atomicity guarantees "all or nothing" execution: either both the debit and credit succeed and commit together, or the entire transaction is rolled back.',
  },
  {
    id: 'set2-mcq-26',
    source: 'SET2',
    sourceOrder: 26,
    topicId: 'transactions',
    subTopic: 'ACID — Durability',
    title: 'Set 2 MCQ: ACID Property for Crash Survival',
    statementMarkdown: 'Which **ACID** property ensures that committed transaction changes **survive a system failure**?',
    options: [
      { label: 'A', markdown: 'Atomicity' },
      { label: 'B', markdown: 'Consistency' },
      { label: 'C', markdown: 'Isolation' },
      { label: 'D', markdown: 'Durability' },
    ],
    answer: 'D',
    explanation: 'Durability ensures that once a transaction commits, its changes are persisted to non-volatile storage (e.g., redo logs) and survive power loss or crashes.',
  },
  {
    id: 'set6-mcq-27',
    source: 'SET6',
    sourceOrder: 27,
    topicId: 'transactions',
    subTopic: 'Concurrency Anomalies — Lost Update',
    title: 'Set 6 MCQ: Concurrency Problem — Lost Update',
    statementMarkdown: `Transaction \`T1\` reads a balance of \`₹5,000\`. Before \`T1\` updates it, Transaction \`T2\` updates the balance to \`₹7,000\` and commits. \`T1\` then updates the balance using its previously read value.

Which concurrency problem can occur?`,
    options: [
      { label: 'A', markdown: 'Dirty Read' },
      { label: 'B', markdown: 'Lost Update' },
      { label: 'C', markdown: 'Phantom Read' },
      { label: 'D', markdown: 'Cascading Rollback' },
    ],
    answer: 'B',
    explanation: 'When T1 overwrites the row based on its stale read of ₹5,000, T2\'s committed update to ₹7,000 is silently wiped out — the classic Lost Update anomaly.',
  },
  {
    id: 'set6-mcq-20',
    source: 'SET6',
    sourceOrder: 20,
    topicId: 'transactions',
    subTopic: 'Lock-Based Protocols & Deadlocks',
    title: 'Set 6 MCQ: Exclusive Lock Circular Wait (Deadlock)',
    statementMarkdown: `Consider the following situation:
- \`T1\` holds an exclusive lock on **Resource A** and requests **Resource B**.
- \`T2\` holds an exclusive lock on **Resource B** and requests **Resource A**.

Which statement correctly describes the situation?`,
    options: [
      { label: 'A', markdown: 'Both transactions can proceed without waiting.' },
      { label: 'B', markdown: 'A deadlock can occur because each transaction is waiting for a resource held by the other.' },
      { label: 'C', markdown: 'Shared locks automatically resolve the situation.' },
      { label: 'D', markdown: 'Both transactions must commit immediately.' },
    ],
    answer: 'B',
    explanation: 'T1 and T2 form a circular wait on exclusive locks (T1 -> B held by T2 -> A held by T1), creating a classic deadlock that InnoDB resolves by rolling back one victim transaction.',
  },

  // ==================== Filling Thin Topics & Brand-New Concepts ====================
  {
    id: 'set6-mcq-32',
    source: 'SET6',
    sourceOrder: 32,
    topicId: 'subqueries-sets',
    subTopic: 'MySQL 8.0.31+ Set Operators & FULL OUTER JOIN',
    title: 'Set 6 MCQ: MySQL 8.0.31+ Set Operations & FULL OUTER JOIN',
    statementMarkdown: `Consider the following statements about **MySQL 8.0**:
1. \`UNION\` combines results and removes duplicates by default.
2. \`INTERSECT\` returns common rows.
3. \`MINUS\` is directly supported as a MySQL set operator.
4. MySQL can simulate \`FULL OUTER JOIN\` using \`LEFT JOIN\`, \`RIGHT JOIN\` and \`UNION\`.

Which option is correct for **MySQL 8.0.31 and later**?`,
    options: [
      { label: 'A', markdown: 'Only statements 1 and 2' },
      { label: 'B', markdown: 'Statements 1, 2 and 4' },
      { label: 'C', markdown: 'Statements 1, 3 and 4' },
      { label: 'D', markdown: 'All four statements' },
    ],
    answer: 'B',
    explanation: 'MySQL 8.0.31 added standard SQL INTERSECT and EXCEPT (not Oracle\'s MINUS keyword). UNION removes duplicates by default, and FULL OUTER JOIN is simulated with LEFT JOIN UNION RIGHT JOIN.',
  },
  {
    id: 'set6-mcq-15',
    source: 'SET6',
    sourceOrder: 15,
    topicId: 'dql-filtering',
    subTopic: 'Relational Algebra (Projection & Selection)',
    title: 'Set 6 MCQ: Relational Algebra — π Name (σ City=\'Delhi\' (STUDENT))',
    statementMarkdown: `Consider the following relational algebra expression:

\`π Name ( σ City='Delhi' ( STUDENT ) )\`

What does this expression return?`,
    options: [
      { label: 'A', markdown: 'All student records from Delhi' },
      { label: 'B', markdown: 'Names of students belonging to Delhi' },
      { label: 'C', markdown: 'All cities of students' },
      { label: 'D', markdown: 'Student names from every city' },
    ],
    answer: 'B',
    explanation: 'Selection (σ) filters rows where City = \'Delhi\', and Projection (π) then extracts only the Name column — equivalent to SELECT Name FROM STUDENT WHERE City = \'Delhi\'.',
  },
  {
    id: 'set2-mcq-31',
    source: 'SET2',
    sourceOrder: 31,
    topicId: 'dql-filtering',
    subTopic: 'COUNT(column) vs NULL Handling',
    title: 'Set 2 MCQ: Behavior of COUNT(column_name) with NULLs',
    statementMarkdown: 'Which statement about `COUNT(column_name)` is correct?',
    options: [
      { label: 'A', markdown: 'It counts NULL values as well' },
      { label: 'B', markdown: 'It ignores NULL values in that column' },
      { label: 'C', markdown: 'It counts only distinct values' },
      { label: 'D', markdown: 'It works only on numeric columns' },
    ],
    answer: 'B',
    explanation: 'COUNT(column_name) counts only non-NULL values in that column, whereas COUNT(*) counts all rows including rows with NULLs.',
  },
  {
    id: 'set6-mcq-04',
    source: 'SET6',
    sourceOrder: 4,
    topicId: 'dql-filtering',
    subTopic: 'GROUP BY vs WHERE vs HAVING',
    title: 'Set 6 MCQ: Filtering Grouped Aggregates with HAVING',
    statementMarkdown: 'Which SQL query displays departments having **more than five employees**?',
    options: [
      { label: 'A', markdown: '`SELECT Department, COUNT(*) FROM Employee WHERE COUNT(*) > 5 GROUP BY Department;`' },
      { label: 'B', markdown: '`SELECT Department, COUNT(*) FROM Employee GROUP BY Department HAVING COUNT(*) > 5;`' },
      { label: 'C', markdown: '`SELECT Department FROM Employee HAVING COUNT(*) > 5;`' },
      { label: 'D', markdown: '`SELECT Department, COUNT(*) FROM Employee ORDER BY COUNT(*) > 5;`' },
    ],
    answer: 'B',
    explanation: 'Aggregate conditions like COUNT(*) > 5 cannot appear in WHERE (which runs before grouping); they must be placed in HAVING after GROUP BY Department.',
  },
  {
    id: 'set6-mcq-19',
    source: 'SET6',
    sourceOrder: 19,
    topicId: 'ddl-dml',
    subTopic: 'ER-to-Relational 1:N Mapping',
    title: 'Set 6 MCQ: Foreign Key Placement in 1:N ER-to-Relational Conversion',
    statementMarkdown: 'A department can have many employees, but each employee belongs to only one department. While converting this **1:N relationship** into relational tables, where should the **foreign key** be placed?',
    options: [
      { label: 'A', markdown: 'Department table' },
      { label: 'B', markdown: 'Employee table' },
      { label: 'C', markdown: 'Both tables' },
      { label: 'D', markdown: 'A separate table is always mandatory' },
    ],
    answer: 'B',
    explanation: 'In a 1:N relationship, the primary key of the 1-side (Department) is placed as a foreign key on the N-side (Employee) to avoid multivalued attributes.',
  },
  {
    id: 'set6-mcq-18',
    source: 'SET6',
    sourceOrder: 18,
    topicId: 'ddl-dml',
    subTopic: 'Keys & Candidate Keys',
    title: 'Set 6 MCQ: Identifying Candidate Keys in STUDENT',
    statementMarkdown: `Consider the relation:

\`STUDENT(Student_ID, Name, Email, Department_ID)\`

If **both** \`Student_ID\` and \`Email\` uniquely identify every student, which statement is correct?`,
    options: [
      { label: 'A', markdown: 'Both are candidate keys.' },
      { label: 'B', markdown: 'Both are foreign keys.' },
      { label: 'C', markdown: 'Name is necessarily a primary key.' },
      { label: 'D', markdown: 'Department_ID must be a candidate key.' },
    ],
    answer: 'A',
    explanation: 'Every minimal attribute (or attribute set) that uniquely identifies each tuple is a candidate key; one is chosen as the primary key and the rest become alternate keys.',
  },
  {
    id: 'set6-mcq-33',
    source: 'SET6',
    sourceOrder: 33,
    topicId: 'cursors-exceptions',
    subTopic: 'Cursor NOT FOUND Handler',
    title: 'Set 6 MCQ: Cursor End-of-Result-Set Handler',
    statementMarkdown: `Consider the following MySQL code:

\`\`\`sql
DECLARE student_cursor CURSOR FOR
SELECT Student_ID FROM Students;
\`\`\`

Which statement is commonly used with a cursor to handle the situation when **no more rows are available**?`,
    options: [
      { label: 'A', markdown: '`DECLARE CONTINUE HANDLER FOR NOT FOUND`' },
      { label: 'B', markdown: '`DECLARE PRIMARY KEY HANDLER`' },
      { label: 'C', markdown: '`DECLARE EXIT CURSOR`' },
      { label: 'D', markdown: '`DECLARE END HANDLER FOR FOUND`' },
    ],
    answer: 'A',
    explanation: 'MySQL raises the NOT FOUND condition (SQLSTATE 02000) when FETCH reaches the end of a cursor; DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1; lets the loop exit cleanly.',
  },
  {
    id: 'set6-mcq-38',
    source: 'SET6',
    sourceOrder: 38,
    topicId: 'stored-procedures',
    subTopic: 'IN vs OUT Parameters',
    title: 'Set 6 MCQ: IN and OUT Procedure Parameters (GetSquare)',
    statementMarkdown: `Consider the following procedure:

\`\`\`sql
DELIMITER //
CREATE PROCEDURE GetSquare(
  IN num INT,
  OUT result INT
)
BEGIN
  SET result = num * num;
END //
DELIMITER ;
\`\`\`

Which statement correctly describes the parameters?`,
    options: [
      { label: 'A', markdown: 'IN returns values to the caller, and OUT accepts values from the caller.' },
      { label: 'B', markdown: 'IN accepts input from the caller, and OUT sends the calculated result to the caller.' },
      { label: 'C', markdown: 'Both IN and OUT are used only for declaring local variables.' },
      { label: 'D', markdown: 'OUT parameters cannot be modified inside procedures.' },
    ],
    answer: 'B',
    explanation: 'IN passes a value into the stored procedure; OUT starts as NULL inside the procedure and passes the assigned value back to the caller\'s session variable (e.g., CALL GetSquare(5, @sq);).',
  },
  {
    id: 'set6-mcq-23',
    source: 'SET6',
    sourceOrder: 23,
    topicId: 'storage-indexing',
    subTopic: 'B-Tree vs Hash Indexing',
    title: 'Set 6 MCQ: B-Tree Indexing vs Hash Indexing',
    statementMarkdown: 'Which statement correctly differentiates **B-tree indexing** from **Hash indexing**?',
    options: [
      { label: 'A', markdown: 'B-tree supports efficient range searches, while Hash indexing is generally efficient for equality searches.' },
      { label: 'B', markdown: 'Hash indexing is always better for range searches.' },
      { label: 'C', markdown: 'B-tree cannot support ordered searching.' },
      { label: 'D', markdown: 'Both indexing techniques are used only for duplicate removal.' },
    ],
    answer: 'A',
    explanation: 'B-trees maintain keys in sorted order, enabling fast range queries (<, >, BETWEEN, ORDER BY), while hash indexes map keys to buckets for O(1) equality (=) lookups only.',
  },
];

module.exports = {
  CURATED_CODING,
  CURATED_MCQS,
};
