/**
 * Syntax Rev — one easy live-MySQL drill per essential exam command.
 * Intentionally simple: tiny tables, one construct per question, no exam traps.
 *
 * Order follows the syllabus: DDL/DML → DQL → Joins → Subqueries/Sets →
 * Views/DCL/Index → Normalization → Procedures/Control flow →
 * Cursors/Handlers → Functions → Triggers → Transactions.
 */

const STUDENTS_HEAD = `DROP TABLE IF EXISTS students;
CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  city VARCHAR(30),
  marks INT
);
INSERT INTO students VALUES
  (1, 'Asha', 'Delhi', 82),
  (2, 'Ravi', 'Mohali', 67),
  (3, 'Neha', 'Delhi', 91),
  (4, 'Kabir', 'Pune', 54);`;

const SYNTAX_CODING = [
  {
    id: 'syn-01',
    sourceOrder: 1,
    topicId: 'ddl-dml',
    subTopic: 'CREATE TABLE',
    title: 'Syntax Rev 01: CREATE TABLE',
    evalMode: 'each',
    headCode: 'DROP TABLE IF EXISTS students;',
    statementMarkdown: `Create a table named \`students\` with:

- \`id INT PRIMARY KEY\`
- \`name VARCHAR(40) NOT NULL\`
- \`city VARCHAR(30)\`
- \`marks INT\`

This is syntax practice only — keep it to one \`CREATE TABLE\` statement.`,
    hint: 'CREATE TABLE students (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL, city VARCHAR(30), marks INT);',
    solution: `CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  city VARCHAR(30),
  marks INT
);`,
    cases: [
      {
        label: 'Check students table columns',
        check: `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students'
ORDER BY ORDINAL_POSITION;`,
      },
    ],
  },
  {
    id: 'syn-02',
    sourceOrder: 2,
    topicId: 'ddl-dml',
    subTopic: 'ALTER TABLE ADD',
    title: 'Syntax Rev 02: ALTER TABLE ADD COLUMN',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `The \`students\` table already exists.

Add a new column \`email VARCHAR(60)\` using \`ALTER TABLE\`.`,
    hint: 'ALTER TABLE students ADD COLUMN email VARCHAR(60);',
    solution: 'ALTER TABLE students ADD COLUMN email VARCHAR(60);',
    cases: [
      {
        label: 'Check email column exists',
        check: `SELECT COLUMN_NAME, COLUMN_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students'
ORDER BY ORDINAL_POSITION;`,
      },
    ],
  },
  {
    id: 'syn-03',
    sourceOrder: 3,
    topicId: 'ddl-dml',
    subTopic: 'INSERT',
    title: 'Syntax Rev 03: INSERT',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Insert one new student:

- \`id = 5\`
- \`name = 'Meera'\`
- \`city = 'Jaipur'\`
- \`marks = 76\``,
    hint: "INSERT INTO students (id, name, city, marks) VALUES (5, 'Meera', 'Jaipur', 76);",
    solution: "INSERT INTO students (id, name, city, marks) VALUES (5, 'Meera', 'Jaipur', 76);",
    cases: [
      {
        label: 'List students after insert',
        check: 'SELECT id, name, city, marks FROM students ORDER BY id;',
      },
    ],
  },
  {
    id: 'syn-copy',
    sourceOrder: 4,
    topicId: 'ddl-dml',
    subTopic: 'COPY table data',
    title: 'Syntax Rev: COPY Table Data',
    evalMode: 'each',
    headCode: `${STUDENTS_HEAD}
DROP TABLE IF EXISTS students_copy;`,
    statementMarkdown: `Copy **all rows** from \`students\` into a new table named \`students_copy\`.

Use \`CREATE TABLE ... AS SELECT\` so the copy gets the same columns and data.`,
    hint: 'CREATE TABLE students_copy AS SELECT * FROM students;',
    solution: 'CREATE TABLE students_copy AS SELECT * FROM students;',
    cases: [
      {
        label: 'Check copied rows',
        check: 'SELECT id, name, city, marks FROM students_copy ORDER BY id;',
      },
    ],
  },
  {
    id: 'syn-04',
    sourceOrder: 4,
    topicId: 'ddl-dml',
    subTopic: 'UPDATE',
    title: 'Syntax Rev 04: UPDATE',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Update \`students\`: set \`marks = 70\` where \`id = 2\`.`,
    hint: 'UPDATE students SET marks = 70 WHERE id = 2;',
    solution: 'UPDATE students SET marks = 70 WHERE id = 2;',
    cases: [
      {
        label: 'List students after update',
        check: 'SELECT id, name, marks FROM students ORDER BY id;',
      },
    ],
  },
  {
    id: 'syn-05',
    sourceOrder: 5,
    topicId: 'ddl-dml',
    subTopic: 'DELETE',
    title: 'Syntax Rev 05: DELETE',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Delete the student whose \`id = 4\`.`,
    hint: 'DELETE FROM students WHERE id = 4;',
    solution: 'DELETE FROM students WHERE id = 4;',
    cases: [
      {
        label: 'List remaining students',
        check: 'SELECT id, name, city, marks FROM students ORDER BY id;',
      },
    ],
  },
  {
    id: 'syn-select',
    sourceOrder: 7,
    topicId: 'dql-filtering',
    subTopic: 'SELECT',
    title: 'Syntax Rev: SELECT All Columns',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`id\`, \`name\`, \`city\`, and \`marks\` for every student.

Order the result by \`id\` ascending.`,
    hint: 'SELECT id, name, city, marks FROM students ORDER BY id;',
    solution: 'SELECT id, name, city, marks FROM students ORDER BY id;',
    cases: [{ label: 'All students ordered by id' }],
  },
  {
    id: 'syn-06',
    sourceOrder: 6,
    topicId: 'dql-filtering',
    subTopic: 'SELECT WHERE',
    title: 'Syntax Rev 06: SELECT ... WHERE',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`id\`, \`name\`, and \`marks\` for students with \`marks >= 80\`.

Order the result by \`id\` ascending.`,
    hint: 'SELECT id, name, marks FROM students WHERE marks >= 80 ORDER BY id;',
    solution: 'SELECT id, name, marks FROM students WHERE marks >= 80 ORDER BY id;',
    cases: [{ label: 'Students with marks >= 80' }],
  },
  {
    id: 'syn-07',
    sourceOrder: 7,
    topicId: 'dql-filtering',
    subTopic: 'LIKE',
    title: 'Syntax Rev 07: LIKE',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`id\` and \`name\` for students whose \`name\` starts with \`A\`.

Use \`LIKE\` and order by \`id\`.`,
    hint: "SELECT id, name FROM students WHERE name LIKE 'A%' ORDER BY id;",
    solution: "SELECT id, name FROM students WHERE name LIKE 'A%' ORDER BY id;",
    cases: [{ label: 'Names starting with A' }],
  },
  {
    id: 'syn-08',
    sourceOrder: 8,
    topicId: 'dql-filtering',
    subTopic: 'ORDER BY LIMIT',
    title: 'Syntax Rev 08: ORDER BY ... LIMIT',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`name\` and \`marks\` for the **top 2** students by \`marks\` (highest first).

If marks tie, order by \`name\` ascending.`,
    hint: 'SELECT name, marks FROM students ORDER BY marks DESC, name ASC LIMIT 2;',
    solution: 'SELECT name, marks FROM students ORDER BY marks DESC, name ASC LIMIT 2;',
    cases: [{ label: 'Top 2 by marks' }],
  },
  {
    id: 'syn-09',
    sourceOrder: 9,
    topicId: 'dql-filtering',
    subTopic: 'DISTINCT',
    title: 'Syntax Rev 09: DISTINCT',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns each unique \`city\` from \`students\`.

Order the cities alphabetically.`,
    hint: 'SELECT DISTINCT city FROM students ORDER BY city;',
    solution: 'SELECT DISTINCT city FROM students ORDER BY city;',
    cases: [{ label: 'Unique cities' }],
  },
  {
    id: 'syn-10',
    sourceOrder: 10,
    topicId: 'dql-filtering',
    subTopic: 'COUNT AVG',
    title: 'Syntax Rev 10: COUNT and AVG',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns:

- \`total_students\` = number of rows
- \`avg_marks\` = average of \`marks\`, rounded to 2 decimals`,
    hint: 'SELECT COUNT(*) AS total_students, ROUND(AVG(marks), 2) AS avg_marks FROM students;',
    solution: 'SELECT COUNT(*) AS total_students, ROUND(AVG(marks), 2) AS avg_marks FROM students;',
    cases: [{ label: 'Count and average marks' }],
  },
  {
    id: 'syn-groupby',
    sourceOrder: 13,
    topicId: 'dql-filtering',
    subTopic: 'GROUP BY',
    title: 'Syntax Rev: GROUP BY',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`city\` and \`student_count\` for **every** city.

Use \`GROUP BY city\` and order by \`city\` ascending.`,
    hint: 'SELECT city, COUNT(*) AS student_count FROM students GROUP BY city ORDER BY city;',
    solution: 'SELECT city, COUNT(*) AS student_count FROM students GROUP BY city ORDER BY city;',
    cases: [{ label: 'Student count per city' }],
  },
  {
    id: 'syn-11',
    sourceOrder: 14,
    topicId: 'dql-filtering',
    subTopic: 'HAVING',
    title: 'Syntax Rev: GROUP BY ... HAVING',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`city\` and \`student_count\` for each city that has **at least 2** students.

Use \`GROUP BY\` with \`HAVING\`, and order by \`city\` ascending.`,
    hint: 'SELECT city, COUNT(*) AS student_count FROM students GROUP BY city HAVING COUNT(*) >= 2 ORDER BY city;',
    solution: 'SELECT city, COUNT(*) AS student_count FROM students GROUP BY city HAVING COUNT(*) >= 2 ORDER BY city;',
    cases: [{ label: 'Cities with at least 2 students' }],
  },
  {
    id: 'syn-12',
    sourceOrder: 12,
    topicId: 'joins',
    subTopic: 'INNER JOIN',
    title: 'Syntax Rev 12: INNER JOIN',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS pupils;
CREATE TABLE pupils (
  id INT PRIMARY KEY,
  name VARCHAR(40)
);
CREATE TABLE marks (
  pupil_id INT PRIMARY KEY,
  score INT
);
INSERT INTO pupils VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Neha');
INSERT INTO marks VALUES (1, 82), (2, 67), (3, 91);`,
    statementMarkdown: `Write an \`INNER JOIN\` that returns \`pupils.name\` and \`marks.score\`.

Join on \`pupils.id = marks.pupil_id\` and order by \`pupils.id\`.`,
    hint: 'SELECT p.name, m.score FROM pupils p INNER JOIN marks m ON p.id = m.pupil_id ORDER BY p.id;',
    solution: `SELECT p.name, m.score
FROM pupils p
INNER JOIN marks m ON p.id = m.pupil_id
ORDER BY p.id;`,
    cases: [{ label: 'Pupil names with scores' }],
  },
  {
    id: 'syn-13',
    sourceOrder: 13,
    topicId: 'joins',
    subTopic: 'LEFT JOIN',
    title: 'Syntax Rev 13: LEFT JOIN',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS clubs;
DROP TABLE IF EXISTS pupils;
CREATE TABLE pupils (
  id INT PRIMARY KEY,
  name VARCHAR(40)
);
CREATE TABLE clubs (
  pupil_id INT PRIMARY KEY,
  club_name VARCHAR(40)
);
INSERT INTO pupils VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Neha');
INSERT INTO clubs VALUES (1, 'Coding'), (3, 'Music');`,
    statementMarkdown: `Write a \`LEFT JOIN\` that returns every pupil \`name\` and their \`club_name\`.

Pupils with no club should still appear, with \`club_name\` as \`NULL\`. Order by \`pupils.id\`.`,
    hint: 'SELECT p.name, c.club_name FROM pupils p LEFT JOIN clubs c ON p.id = c.pupil_id ORDER BY p.id;',
    solution: `SELECT p.name, c.club_name
FROM pupils p
LEFT JOIN clubs c ON p.id = c.pupil_id
ORDER BY p.id;`,
    cases: [{ label: 'All pupils with optional club' }],
  },
  {
    id: 'syn-14',
    sourceOrder: 14,
    topicId: 'subqueries-sets',
    subTopic: 'IN subquery',
    title: 'Syntax Rev 14: IN Subquery',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS toppers;
CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(40),
  marks INT
);
CREATE TABLE toppers (
  student_id INT PRIMARY KEY
);
INSERT INTO students VALUES (1, 'Asha', 82), (2, 'Ravi', 67), (3, 'Neha', 91), (4, 'Kabir', 54);
INSERT INTO toppers VALUES (1), (3);`,
    statementMarkdown: `Write a \`SELECT\` that returns \`id\` and \`name\` of students whose \`id\` is in the \`toppers\` table.

Use an \`IN\` subquery and order by \`id\`.`,
    hint: 'SELECT id, name FROM students WHERE id IN (SELECT student_id FROM toppers) ORDER BY id;',
    solution: `SELECT id, name
FROM students
WHERE id IN (SELECT student_id FROM toppers)
ORDER BY id;`,
    cases: [{ label: 'Students listed in toppers' }],
  },
  {
    id: 'syn-subquery',
    sourceOrder: 15,
    topicId: 'subqueries-sets',
    subTopic: 'Scalar subquery',
    title: 'Syntax Rev: Scalar Subquery',
    evalMode: 'query',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Write a \`SELECT\` that returns \`id\`, \`name\`, and \`marks\` for students whose \`marks\` are **greater than the average** \`marks\` of all students.

Use a subquery in \`WHERE\`, and order by \`id\`.`,
    hint: 'SELECT id, name, marks FROM students WHERE marks > (SELECT AVG(marks) FROM students) ORDER BY id;',
    solution: `SELECT id, name, marks
FROM students
WHERE marks > (SELECT AVG(marks) FROM students)
ORDER BY id;`,
    cases: [{ label: 'Students above average marks' }],
  },
  {
    id: 'syn-15',
    sourceOrder: 15,
    topicId: 'subqueries-sets',
    subTopic: 'UNION',
    title: 'Syntax Rev 15: UNION',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS teachers;
DROP TABLE IF EXISTS students;
CREATE TABLE students (city VARCHAR(30));
CREATE TABLE teachers (city VARCHAR(30));
INSERT INTO students VALUES ('Delhi'), ('Mohali'), ('Delhi');
INSERT INTO teachers VALUES ('Delhi'), ('Pune');`,
    statementMarkdown: `Write a query that returns every unique \`city\` that appears in \`students\` **or** \`teachers\`.

Use \`UNION\` and order by \`city\`.`,
    hint: 'SELECT city FROM students UNION SELECT city FROM teachers ORDER BY city;',
    solution: `SELECT city FROM students
UNION
SELECT city FROM teachers
ORDER BY city;`,
    cases: [{ label: 'Unique cities from both tables' }],
  },
  {
    id: 'syn-16',
    sourceOrder: 16,
    topicId: 'views-dcl',
    subTopic: 'CREATE VIEW',
    title: 'Syntax Rev 16: CREATE VIEW',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Create a view named \`v_delhi\` that shows \`id\`, \`name\`, and \`marks\` of students whose \`city = 'Delhi'\`.`,
    hint: "CREATE VIEW v_delhi AS SELECT id, name, marks FROM students WHERE city = 'Delhi';",
    solution: `CREATE VIEW v_delhi AS
SELECT id, name, marks
FROM students
WHERE city = 'Delhi';`,
    cases: [
      {
        label: 'Query view v_delhi',
        check: 'SELECT id, name, marks FROM v_delhi ORDER BY id;',
      },
    ],
  },
  {
    id: 'syn-17',
    sourceOrder: 17,
    topicId: 'views-dcl',
    subTopic: 'GRANT',
    title: 'Syntax Rev 17: GRANT SELECT',
    evalMode: 'each',
    pre: 'SET default_storage_engine = InnoDB;\nSET sql_safe_updates = 0;\nFLUSH PRIVILEGES;',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Create user \`'reader'@'localhost'\` with password \`'Reader#123'\`, then \`GRANT SELECT\` on \`students\` to that user.

Use \`CREATE USER IF NOT EXISTS\` so the statement is safe to re-run.`,
    hint: "CREATE USER IF NOT EXISTS 'reader'@'localhost' IDENTIFIED BY 'Reader#123'; GRANT SELECT ON students TO 'reader'@'localhost';",
    solution: `CREATE USER IF NOT EXISTS 'reader'@'localhost' IDENTIFIED BY 'Reader#123';
GRANT SELECT ON students TO 'reader'@'localhost';`,
    cases: [
      {
        label: 'Show grants for reader',
        check: "SHOW GRANTS FOR 'reader'@'localhost';",
      },
    ],
  },
  {
    id: 'syn-18',
    sourceOrder: 18,
    topicId: 'storage-indexing',
    subTopic: 'CREATE INDEX',
    title: 'Syntax Rev 18: CREATE INDEX',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Create an index named \`idx_student_city\` on \`students(city)\`.`,
    hint: 'CREATE INDEX idx_student_city ON students(city);',
    solution: 'CREATE INDEX idx_student_city ON students(city);',
    cases: [
      {
        label: 'Check index idx_student_city',
        check: `SELECT INDEX_NAME, COLUMN_NAME
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'students'
  AND INDEX_NAME = 'idx_student_city';`,
      },
    ],
  },
  {
    id: 'syn-2nf',
    sourceOrder: 19,
    topicId: 'normalization',
    subTopic: '2NF decomposition',
    title: 'Syntax Rev: 2NF Tables',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS Student_Course;
DROP TABLE IF EXISTS Course;
DROP TABLE IF EXISTS Student;`,
    statementMarkdown: `Create these **2NF** tables:

1. \`Student(student_id INT PRIMARY KEY, student_name VARCHAR(40))\`
2. \`Course(course_id INT PRIMARY KEY, course_name VARCHAR(40))\`
3. \`Student_Course(student_id, course_id, marks INT)\` with:
   - composite \`PRIMARY KEY (student_id, course_id)\`
   - foreign keys to \`Student\` and \`Course\`

Create parent tables first, then the junction table.`,
    hint: 'CREATE TABLE Student (...); CREATE TABLE Course (...); CREATE TABLE Student_Course (..., PRIMARY KEY (student_id, course_id), FOREIGN KEY (student_id) REFERENCES Student(student_id), FOREIGN KEY (course_id) REFERENCES Course(course_id));',
    solution: `CREATE TABLE Student (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(40)
);

CREATE TABLE Course (
  course_id INT PRIMARY KEY,
  course_name VARCHAR(40)
);

CREATE TABLE Student_Course (
  student_id INT,
  course_id INT,
  marks INT,
  PRIMARY KEY (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES Student(student_id),
  FOREIGN KEY (course_id) REFERENCES Course(course_id)
);`,
    cases: [
      {
        label: 'Check 2NF tables, keys, and sample insert',
        check: `INSERT INTO Student VALUES (1, 'Asha');
INSERT INTO Course VALUES (10, 'DBMS');
INSERT INTO Student_Course VALUES (1, 10, 88);
SELECT student_id, student_name FROM Student;
SELECT course_id, course_name FROM Course;
SELECT student_id, course_id, marks FROM Student_Course;
SELECT TABLE_NAME, COLUMN_NAME, COLUMN_KEY
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('Student', 'Course', 'Student_Course')
ORDER BY TABLE_NAME, ORDINAL_POSITION;`,
      },
    ],
  },
  {
    id: 'syn-3nf',
    sourceOrder: 20,
    topicId: 'normalization',
    subTopic: '3NF decomposition',
    title: 'Syntax Rev: 3NF Decomposition',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS emp_n3;
DROP TABLE IF EXISTS dept_n;
DROP TABLE IF EXISTS emp_dept_flat;
CREATE TABLE emp_dept_flat (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40),
  dept_id INT,
  dept_name VARCHAR(40)
);
INSERT INTO emp_dept_flat VALUES
  (1, 'Asha', 10, 'CSE'),
  (2, 'Ravi', 20, 'ECE'),
  (3, 'Neha', 10, 'CSE');`,
    statementMarkdown: `The flat table \`emp_dept_flat\` repeats department names.

Decompose it into **3NF**:

1. Create \`dept_n(dept_id INT PRIMARY KEY, dept_name VARCHAR(40))\`
2. Create \`emp_n3(emp_id INT PRIMARY KEY, emp_name VARCHAR(40), dept_id INT)\` with a foreign key to \`dept_n\`
3. Copy distinct departments into \`dept_n\`
4. Copy employees into \`emp_n3\`

Use \`INSERT ... SELECT\`.`,
    hint: 'CREATE TABLE dept_n (...); CREATE TABLE emp_n3 (..., FOREIGN KEY (dept_id) REFERENCES dept_n(dept_id)); INSERT INTO dept_n SELECT DISTINCT dept_id, dept_name FROM emp_dept_flat; INSERT INTO emp_n3 SELECT emp_id, emp_name, dept_id FROM emp_dept_flat;',
    solution: `CREATE TABLE dept_n (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(40)
);

CREATE TABLE emp_n3 (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40),
  dept_id INT,
  FOREIGN KEY (dept_id) REFERENCES dept_n(dept_id)
);

INSERT INTO dept_n (dept_id, dept_name)
SELECT DISTINCT dept_id, dept_name
FROM emp_dept_flat;

INSERT INTO emp_n3 (emp_id, emp_name, dept_id)
SELECT emp_id, emp_name, dept_id
FROM emp_dept_flat;`,
    cases: [
      {
        label: 'Check 3NF tables and lossless join',
        check: `SELECT dept_id, dept_name FROM dept_n ORDER BY dept_id;
SELECT e.emp_id, e.emp_name, e.dept_id, d.dept_name
FROM emp_n3 e
JOIN dept_n d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;`,
      },
    ],
  },
  {
    id: 'syn-19',
    sourceOrder: 19,
    topicId: 'stored-procedures',
    subTopic: 'CREATE PROCEDURE IN',
    title: 'Syntax Rev 19: CREATE PROCEDURE (IN)',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Create a procedure \`sp_student_name(IN p_id INT)\` that selects the \`name\` of the student with that \`id\`.

The grader will \`CALL sp_student_name(1);\`.`,
    hint: 'DELIMITER $$ CREATE PROCEDURE sp_student_name(IN p_id INT) BEGIN SELECT name FROM students WHERE id = p_id; END$$ DELIMITER ;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_student_name(IN p_id INT)
BEGIN
  SELECT name FROM students WHERE id = p_id;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'CALL sp_student_name(1)',
        check: 'CALL sp_student_name(1);',
      },
    ],
  },
  {
    id: 'syn-20',
    sourceOrder: 20,
    topicId: 'stored-procedures',
    subTopic: 'IF ELSE',
    title: 'Syntax Rev 20: IF ... ELSE',
    evalMode: 'each',
    headCode: 'SELECT 1;',
    statementMarkdown: `Create a procedure \`sp_pass_fail(IN p_marks INT, OUT p_result VARCHAR(10))\` that sets:

- \`p_result = 'Pass'\` when \`p_marks >= 40\`
- otherwise \`p_result = 'Fail'\`

Use \`IF ... ELSE\`.`,
    hint: "IF p_marks >= 40 THEN SET p_result = 'Pass'; ELSE SET p_result = 'Fail'; END IF;",
    solution: `DELIMITER $$
CREATE PROCEDURE sp_pass_fail(IN p_marks INT, OUT p_result VARCHAR(10))
BEGIN
  IF p_marks >= 40 THEN
    SET p_result = 'Pass';
  ELSE
    SET p_result = 'Fail';
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Pass and Fail cases',
        check: `CALL sp_pass_fail(72, @r1);
CALL sp_pass_fail(28, @r2);
SELECT @r1 AS marks_72, @r2 AS marks_28;`,
      },
    ],
  },
  {
    id: 'syn-21',
    sourceOrder: 21,
    topicId: 'stored-procedures',
    subTopic: 'WHILE loop',
    title: 'Syntax Rev 21: WHILE Loop',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS nums;
CREATE TABLE nums (
  n INT PRIMARY KEY
);`,
    statementMarkdown: `Create a procedure \`sp_fill_nums(IN p_n INT)\` that inserts \`1\` through \`p_n\` into table \`nums(n)\` using a \`WHILE\` loop.

The grader will \`CALL sp_fill_nums(4);\`.`,
    hint: 'DECLARE i INT DEFAULT 1; WHILE i <= p_n DO INSERT INTO nums VALUES (i); SET i = i + 1; END WHILE;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_fill_nums(IN p_n INT)
BEGIN
  DECLARE i INT DEFAULT 1;
  WHILE i <= p_n DO
    INSERT INTO nums (n) VALUES (i);
    SET i = i + 1;
  END WHILE;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'CALL sp_fill_nums(4)',
        check: `CALL sp_fill_nums(4);
SELECT n FROM nums ORDER BY n;`,
      },
    ],
  },
  {
    id: 'syn-22',
    sourceOrder: 22,
    topicId: 'cursors-exceptions',
    subTopic: 'CURSOR',
    title: 'Syntax Rev 22: CURSOR',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS fees;
CREATE TABLE fees (
  id INT PRIMARY KEY,
  amount INT
);
INSERT INTO fees VALUES (1, 100), (2, 250), (3, 50);`,
    statementMarkdown: `Create a procedure \`sp_fee_total(OUT p_total INT)\` that adds every \`amount\` from \`fees\` using a cursor.

Use the usual order: \`DECLARE\` → \`OPEN\` → \`FETCH\` → \`CLOSE\`.`,
    hint: 'DECLARE done INT DEFAULT 0; DECLARE v_amt INT; DECLARE c CURSOR FOR SELECT amount FROM fees; DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_fee_total(OUT p_total INT)
BEGIN
  DECLARE done INT DEFAULT 0;
  DECLARE v_amt INT;
  DECLARE c CURSOR FOR SELECT amount FROM fees;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

  SET p_total = 0;
  OPEN c;
  read_loop: LOOP
    FETCH c INTO v_amt;
    IF done = 1 THEN
      LEAVE read_loop;
    END IF;
    SET p_total = p_total + v_amt;
  END LOOP;
  CLOSE c;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'CALL sp_fee_total',
        check: `CALL sp_fee_total(@total);
SELECT @total AS fee_total;`,
      },
    ],
  },
  {
    id: 'syn-23',
    sourceOrder: 23,
    topicId: 'cursors-exceptions',
    subTopic: 'NOT FOUND handler',
    title: 'Syntax Rev 23: NOT FOUND Handler',
    evalMode: 'each',
    headCode: STUDENTS_HEAD,
    statementMarkdown: `Create a procedure \`sp_find_student(IN p_id INT)\` that:

1. Selects \`name\` for that \`id\`
2. If no row is found, uses \`DECLARE EXIT HANDLER FOR NOT FOUND\` to \`SELECT 'Not found' AS message;\``,
    hint: "DECLARE EXIT HANDLER FOR NOT FOUND SELECT 'Not found' AS message;",
    solution: `DELIMITER $$
CREATE PROCEDURE sp_find_student(IN p_id INT)
BEGIN
  DECLARE EXIT HANDLER FOR NOT FOUND
    SELECT 'Not found' AS message;

  SELECT name FROM students WHERE id = p_id;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Existing id and missing id',
        check: `CALL sp_find_student(1);
CALL sp_find_student(99);`,
      },
    ],
  },
  {
    id: 'syn-24',
    sourceOrder: 24,
    topicId: 'functions',
    subTopic: 'CREATE FUNCTION',
    title: 'Syntax Rev 24: CREATE FUNCTION',
    evalMode: 'each',
    headCode: 'SELECT 1;',
    statementMarkdown: `Create a function \`fn_square(n INT)\` that returns \`n * n\`.

Mark it \`DETERMINISTIC\`. The grader will \`SELECT fn_square(6);\`.`,
    hint: 'CREATE FUNCTION fn_square(n INT) RETURNS INT DETERMINISTIC RETURN n * n;',
    solution: `DELIMITER $$
CREATE FUNCTION fn_square(n INT)
RETURNS INT
DETERMINISTIC
RETURN n * n$$
DELIMITER ;`,
    cases: [
      {
        label: 'SELECT fn_square(6)',
        check: 'SELECT fn_square(6) AS square_of_6;',
      },
    ],
  },
  {
    id: 'syn-25',
    sourceOrder: 25,
    topicId: 'triggers',
    subTopic: 'BEFORE INSERT trigger',
    title: 'Syntax Rev 25: BEFORE INSERT Trigger',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS students;
CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(40) NOT NULL
);`,
    statementMarkdown: `Create a trigger \`trg_upper_name\` that runs \`BEFORE INSERT\` on \`students\` and stores \`NEW.name\` in uppercase.

The grader will insert \`(1, 'asha')\` and then read the table.`,
    hint: 'CREATE TRIGGER trg_upper_name BEFORE INSERT ON students FOR EACH ROW SET NEW.name = UPPER(NEW.name);',
    solution: `CREATE TRIGGER trg_upper_name
BEFORE INSERT ON students
FOR EACH ROW
SET NEW.name = UPPER(NEW.name);`,
    cases: [
      {
        label: 'Insert lowercase name and read back',
        check: `INSERT INTO students (id, name) VALUES (1, 'asha');
SELECT id, name FROM students;`,
      },
    ],
  },
  {
    id: 'syn-26',
    sourceOrder: 26,
    topicId: 'transactions',
    subTopic: 'START TRANSACTION COMMIT',
    title: 'Syntax Rev 26: START TRANSACTION ... COMMIT',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS accounts;
CREATE TABLE accounts (
  id INT PRIMARY KEY,
  balance INT
);
INSERT INTO accounts VALUES (1, 500), (2, 200);`,
    statementMarkdown: `Transfer \`100\` from account \`1\` to account \`2\` inside a transaction:

1. \`START TRANSACTION;\`
2. Subtract \`100\` from account \`1\`
3. Add \`100\` to account \`2\`
4. \`COMMIT;\``,
    hint: 'START TRANSACTION; UPDATE accounts SET balance = balance - 100 WHERE id = 1; UPDATE accounts SET balance = balance + 100 WHERE id = 2; COMMIT;',
    solution: `START TRANSACTION;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;`,
    cases: [
      {
        label: 'Balances after transfer',
        check: 'SELECT id, balance FROM accounts ORDER BY id;',
      },
    ],
  },
];

SYNTAX_CODING.forEach((q, idx) => {
  q.sourceOrder = idx + 1;
});

const SYNTAX_REV_IDS = SYNTAX_CODING.map(q => q.id);

module.exports = {
  SYNTAX_CODING,
  SYNTAX_REV_IDS,
};
