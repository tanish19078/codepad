/**
 * Curated standout unique questions from Chitkara Testpad DBMS
 * Practice Assignment Set 5 (5 Coding + 7 MCQs = 12 Qs).
 *
 * Selection criterion: Every question adds a genuinely distinct SQL/MySQL 8.0
 * construct, exam trap, or previously uncovered theory trace:
 *   - Coding:
 *     * UPDATE ... JOIN derived dept-average (MySQL Error 1093 trap, set5-q02)
 *     * Combined INSERT + UPDATE + DELETE DML lifecycle (set5-q31)
 *     * Self-join manager report count with HAVING >= 2 (set5-q43)
 *     * Filtered anti-join with NOT EXISTS (set5-q42)
 *     * Per-department 2nd-highest distinct salary with ties via DENSE_RANK() (set5-q46)
 *   - MCQs:
 *     * SAVEPOINT & ROLLBACK TO SAVEPOINT balance trace (set5-mcq-03)
 *     * COUNT(column) NULL handling (set5-mcq-07)
 *     * RIGHT JOIN semantics (set5-mcq-13)
 *     * WHILE loop accumulator code trace (set5-mcq-15)
 *     * Cursor operation lifecycle order (set5-mcq-17)
 *     * Nested BEGIN...END variable shadowing trace (set5-mcq-33)
 *     * ER-to-Relational M:N junction relation conversion (set5-mcq-44)
 */

const SET5_CODING = [
  {
    id: 'set5-q02',
    source: 'SET5',
    sourceOrder: 2,
    topicId: 'ddl-dml',
    subTopic: 'UPDATE ... JOIN Derived Aggregate (Error 1093 Trap)',
    title: 'Set 5 Q02: Update Salary Below Department Average (UPDATE JOIN)',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS Employees;
CREATE TABLE Employees (
  Employee_ID INT PRIMARY KEY,
  Employee_Name VARCHAR(50),
  Department VARCHAR(50),
  Salary DECIMAL(10,2)
);

INSERT INTO Employees (Employee_ID, Employee_Name, Department, Salary) VALUES
  (101, 'Amit Sharma', 'IT', 50000),
  (102, 'Neha Verma', 'HR', 40000),
  (103, 'Rahul Singh', 'IT', 70000),
  (104, 'Priya Gupta', 'HR', 60000),
  (105, 'Karan Mehta', 'IT', 40000),
  (106, 'Simran Kaur', 'Finance', 45000),
  (107, 'Rohit Jain', 'Finance', 55000);`,
    statementMarkdown: `A company maintains employee details in the \`Employees\` table.

### Task
Write a MySQL \`UPDATE\` statement to **increase the salary by 10%** for employees whose current \`Salary\` is **strictly below the average salary of their respective department**.

> **MySQL Tip:** Updating a table while directly querying the same table in a \`WHERE\` subquery throws **Error 1093**. Use \`UPDATE Employees e JOIN (SELECT Department, AVG(Salary) AS avg_sal FROM Employees GROUP BY Department) d ON ...\` instead.`,
    hint: 'Use UPDATE Employees e JOIN (SELECT Department, AVG(Salary) AS avg_sal FROM Employees GROUP BY Department) d ON e.Department = d.Department SET e.Salary = ROUND(e.Salary * 1.10, 2) WHERE e.Salary < d.avg_sal;',
    solution: `UPDATE Employees e
JOIN (
  SELECT Department, AVG(Salary) AS avg_sal
  FROM Employees
  GROUP BY Department
) d ON e.Department = d.Department
SET e.Salary = ROUND(e.Salary * 1.10, 2)
WHERE e.Salary < d.avg_sal;`,
    cases: [
      {
        label: 'Verify Updated Salaries Ordered by Employee_ID',
        check: `SELECT Employee_ID, Employee_Name, Department, Salary
FROM Employees
ORDER BY Employee_ID;`,
      },
    ],
  },

  {
    id: 'set5-q31',
    source: 'SET5',
    sourceOrder: 31,
    topicId: 'ddl-dml',
    subTopic: 'Combined INSERT, UPDATE & DELETE Lifecycle',
    title: 'Set 5 Q31: Product Table Modification (INSERT, UPDATE, DELETE)',
    evalMode: 'each',
    headCode: `DROP TABLE IF EXISTS PRODUCT;
CREATE TABLE PRODUCT (
  Product_ID VARCHAR(20) PRIMARY KEY,
  Product_Name VARCHAR(100),
  Category VARCHAR(100),
  Price DECIMAL(12,2),
  Stock INT
);

INSERT INTO PRODUCT (Product_ID, Product_Name, Category, Price, Stock) VALUES
  ('P101', 'Laptop', 'Electronics', 55000, 10),
  ('P102', 'Mouse', 'Accessories', 500, 50),
  ('P103', 'Keyboard', 'Accessories', 1200, 30),
  ('P104', 'Study Desk', 'Furniture', 8000, 15),
  ('P106', 'Printer', 'Electronics', 12000, 0);`,
    statementMarkdown: `Perform the following DML operations on the \`PRODUCT\` table in order:

1. **Insert** a new product: \`Product_ID = 'P105'\`, \`Product_Name = 'Monitor'\`, \`Category = 'Electronics'\`, \`Price = 18000\`, \`Stock = 12\`.
2. **Update** the \`Price\` of product \`'P105'\` from \`18000\` to \`20000\`.
3. **Delete** all products whose \`Stock\` quantity is \`0\`.

*(The grader automatically verifies the remaining rows ordered by \`Product_ID\` ascending.)*`,
    hint: 'Write three semicolon-separated DML statements: INSERT INTO PRODUCT VALUES (...); UPDATE PRODUCT SET Price = 20000 WHERE Product_ID = \'P105\'; DELETE FROM PRODUCT WHERE Stock = 0;',
    solution: `INSERT INTO PRODUCT (Product_ID, Product_Name, Category, Price, Stock)
VALUES ('P105', 'Monitor', 'Electronics', 18000, 12);

UPDATE PRODUCT
SET Price = 20000
WHERE Product_ID = 'P105';

DELETE FROM PRODUCT
WHERE Stock = 0;`,
    cases: [
      {
        label: 'Remaining Products Ordered by Product_ID ASC',
        check: `SELECT Product_ID, Product_Name, Category, Price, Stock
FROM PRODUCT
ORDER BY Product_ID ASC;`,
      },
    ],
  },

  {
    id: 'set5-q43',
    source: 'SET5',
    sourceOrder: 43,
    topicId: 'joins',
    subTopic: 'Self-Join Aggregation & HAVING',
    title: 'Set 5 Q43: Manager-Wise Employee Count (Self-Join & HAVING)',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS Employees;
CREATE TABLE Employees (
  Employee_ID INT PRIMARY KEY,
  Employee_Name VARCHAR(50),
  Designation VARCHAR(50),
  Manager_ID INT
);

INSERT INTO Employees (Employee_ID, Employee_Name, Designation, Manager_ID) VALUES
  (101, 'Amit Sharma', 'CEO', NULL),
  (102, 'Neha Verma', 'HR Manager', 101),
  (103, 'Rahul Singh', 'IT Manager', 101),
  (104, 'Priya Gupta', 'HR Executive', 102),
  (105, 'Karan Mehta', 'Developer', 103),
  (106, 'Simran Kaur', 'Tester', 103),
  (107, 'Rohit Jain', 'Recruiter', 102),
  (108, 'Pooja Sharma', 'Developer', 103);`,
    statementMarkdown: `A company stores both employees and their managers in a single \`Employees\` table.

### Task
Write an SQL query using a **self-join** to display:
- \`Manager_ID\` (the manager's \`Employee_ID\`)
- \`Manager_Name\` (the manager's \`Employee_Name\`)
- \`Total_Employees\` (number of direct reports working under that manager)

### Rules
- Include **only** managers who have **at least 2** direct reports (\`HAVING COUNT(*) >= 2\`).
- Sort by \`Total_Employees\` descending, then \`Manager_ID\` ascending.`,
    hint: 'Join Employees m JOIN Employees e ON m.Employee_ID = e.Manager_ID, GROUP BY m.Employee_ID, m.Employee_Name, filter with HAVING COUNT(e.Employee_ID) >= 2, and ORDER BY Total_Employees DESC, Manager_ID ASC.',
    solution: `SELECT
  m.Employee_ID AS Manager_ID,
  m.Employee_Name AS Manager_Name,
  COUNT(e.Employee_ID) AS Total_Employees
FROM Employees m
JOIN Employees e ON m.Employee_ID = e.Manager_ID
GROUP BY m.Employee_ID, m.Employee_Name
HAVING COUNT(e.Employee_ID) >= 2
ORDER BY Total_Employees DESC, Manager_ID ASC;`,
    cases: [{ label: 'Sample Case 1' }],
  },

  {
    id: 'set5-q42',
    source: 'SET5',
    sourceOrder: 42,
    topicId: 'subqueries-sets',
    subTopic: 'Filtered Anti-Join with NOT EXISTS',
    title: 'Set 5 Q42: Hospital — Doctors Without Completed Appointments (NOT EXISTS)',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS Appointments;
DROP TABLE IF EXISTS Doctors;

CREATE TABLE Doctors (
  Doctor_ID INT PRIMARY KEY,
  Doctor_Name VARCHAR(50),
  Specialization VARCHAR(50),
  Consultation_Fee DECIMAL(10,2)
);

CREATE TABLE Appointments (
  Appointment_ID INT PRIMARY KEY,
  Doctor_ID INT,
  Patient_Name VARCHAR(50),
  Appointment_Status VARCHAR(20),
  FOREIGN KEY (Doctor_ID) REFERENCES Doctors(Doctor_ID)
);

INSERT INTO Doctors (Doctor_ID, Doctor_Name, Specialization, Consultation_Fee) VALUES
  (101, 'Amit Sharma', 'Cardiology', 1000),
  (102, 'Neha Verma', 'Dermatology', 800),
  (103, 'Rahul Singh', 'Neurology', 1200),
  (104, 'Priya Gupta', 'Orthopedics', 900),
  (105, 'Karan Mehta', 'Cardiology', 1000),
  (106, 'Simran Kaur', 'Pediatrics', 700);

INSERT INTO Appointments (Appointment_ID, Doctor_ID, Patient_Name, Appointment_Status) VALUES
  (201, 101, 'Rohit', 'Completed'),
  (202, 102, 'Anjali', 'Scheduled'),
  (203, 103, 'Vikas', 'Completed'),
  (204, 104, 'Pooja', 'Cancelled'),
  (205, 102, 'Mohit', 'Completed'),
  (206, 105, 'Kavita', 'Scheduled'),
  (207, 106, 'Ramesh', 'Cancelled');`,
    statementMarkdown: `A hospital tracks \`Doctors\` and their \`Appointments\`. Note that a doctor can have multiple appointments with different statuses (for example, Doctor 102 has both a \`'Scheduled'\` and a \`'Completed'\` appointment).

### Task
Write an SQL query using **\`NOT EXISTS\`** to display \`Doctor_ID\`, \`Doctor_Name\`, \`Specialization\`, and \`Consultation_Fee\` of doctors who have **never** received any appointment with \`Appointment_Status = 'Completed'\`.
- Order results by \`Doctor_ID\` ascending.`,
    hint: 'Use WHERE NOT EXISTS (SELECT 1 FROM Appointments a WHERE a.Doctor_ID = d.Doctor_ID AND a.Appointment_Status = \'Completed\'). Avoid filtering Appointment_Status <> \'Completed\' in a JOIN, which would wrongly include Doctor 102!',
    solution: `SELECT
  d.Doctor_ID,
  d.Doctor_Name,
  d.Specialization,
  d.Consultation_Fee
FROM Doctors d
WHERE NOT EXISTS (
  SELECT 1
  FROM Appointments a
  WHERE a.Doctor_ID = d.Doctor_ID
    AND a.Appointment_Status = 'Completed'
)
ORDER BY d.Doctor_ID;`,
    cases: [{ label: 'Sample Case 1' }],
  },

  {
    id: 'set5-q46',
    source: 'SET5',
    sourceOrder: 46,
    topicId: 'subqueries-sets',
    subTopic: 'Window Function DENSE_RANK() Per Group',
    title: 'Set 5 Q46: Department-Wise Second-Highest Distinct Salary (DENSE_RANK)',
    evalMode: 'query',
    headCode: `DROP TABLE IF EXISTS Employees;
CREATE TABLE Employees (
  Employee_ID INT PRIMARY KEY,
  Employee_Name VARCHAR(50),
  Department VARCHAR(30),
  Salary INT
);

INSERT INTO Employees (Employee_ID, Employee_Name, Department, Salary) VALUES
  (101, 'Amit Sharma', 'IT', 70000),
  (102, 'Priya Gupta', 'IT', 65000),
  (103, 'Karan Mehta', 'IT', 65000),
  (104, 'Rohit Jain', 'IT', 50000),
  (105, 'Neha Verma', 'HR', 60000),
  (106, 'Simran Kaur', 'HR', 55000),
  (107, 'Pooja Sharma', 'HR', 45000),
  (108, 'Rahul Singh', 'Finance', 80000),
  (109, 'Arjun Patel', 'Finance', 70000),
  (110, 'Meera Joshi', 'Finance', 70000);`,
    statementMarkdown: `A company wants to identify employees receiving the **second-highest distinct salary** in each department.

### Task
Write a MySQL query to display \`Employee_ID\`, \`Employee_Name\`, \`Department\`, and \`Salary\` for employees whose salary is the **second-highest distinct salary** in their respective department.
- If multiple employees tie for the second-highest salary in a department, **display all of them**.
- Order results by \`Employee_ID\` ascending.`,
    hint: 'Use a CTE or derived table with DENSE_RANK() OVER (PARTITION BY Department ORDER BY Salary DESC) AS rnk and filter WHERE rnk = 2. (ROW_NUMBER() drops ties, and RANK() skips rank 2 if top salaries tie!)',
    solution: `WITH ranked AS (
  SELECT
    Employee_ID,
    Employee_Name,
    Department,
    Salary,
    DENSE_RANK() OVER (PARTITION BY Department ORDER BY Salary DESC) AS rnk
  FROM Employees
)
SELECT Employee_ID, Employee_Name, Department, Salary
FROM ranked
WHERE rnk = 2
ORDER BY Employee_ID;`,
    cases: [{ label: 'Sample Case 1' }],
  },
];

const SET5_MCQS = [
  {
    id: 'set5-mcq-03',
    source: 'SET5',
    sourceOrder: 3,
    topicId: 'transactions',
    subTopic: 'SAVEPOINT & ROLLBACK TO SAVEPOINT',
    title: 'Set 5 MCQ: Final Balance After SAVEPOINT & ROLLBACK TO sp1',
    statementMarkdown: `The initial balance of \`Acc_ID = 1\` is \`2000\`. Consider the following transaction:

\`\`\`sql
START TRANSACTION;

UPDATE Accounts
SET Balance = Balance - 500
WHERE Acc_ID = 1;

SAVEPOINT sp1;

UPDATE Accounts
SET Balance = Balance - 300
WHERE Acc_ID = 1;

ROLLBACK TO sp1;

COMMIT;
\`\`\`

What is the final balance of \`Acc_ID = 1\`?`,
    options: [
      { label: 'A', markdown: '1500' },
      { label: 'B', markdown: '1200' },
      { label: 'C', markdown: '2000' },
      { label: 'D', markdown: '1700' },
    ],
    answer: 'A',
    explanation: 'The first UPDATE lowers Balance from 2000 to 1500 before SAVEPOINT sp1. The second UPDATE (-300 -> 1200) is undone by ROLLBACK TO sp1, restoring 1500, which COMMIT makes permanent.',
  },
  {
    id: 'set5-mcq-07',
    source: 'SET5',
    sourceOrder: 7,
    topicId: 'dql-filtering',
    subTopic: 'COUNT(column) & NULL Handling',
    title: 'Set 5 MCQ: COUNT(Marks) When Column Contains NULL Values',
    statementMarkdown: `The \`Student\` table has **5 rows**. The \`Marks\` column contains \`NULL\` in **2** of these rows.

What will \`SELECT COUNT(Marks) FROM Student;\` return?`,
    options: [
      { label: 'A', markdown: '3' },
      { label: 'B', markdown: '5' },
      { label: 'C', markdown: '2' },
      { label: 'D', markdown: '0' },
    ],
    answer: 'A',
    explanation: 'COUNT(column) counts only non-NULL values in that column (5 - 2 = 3), whereas COUNT(*) counts all rows regardless of NULLs (5).',
  },
  {
    id: 'set5-mcq-13',
    source: 'SET5',
    sourceOrder: 13,
    topicId: 'joins',
    subTopic: 'Outer Join Semantics',
    title: 'Set 5 MCQ: Join Returning All Right-Table Rows',
    statementMarkdown: 'Which join returns **all rows from the right table** and only the matching rows from the left table, with `NULL` for unmatched left-table columns?',
    options: [
      { label: 'A', markdown: 'INNER JOIN' },
      { label: 'B', markdown: 'RIGHT JOIN' },
      { label: 'C', markdown: 'LEFT JOIN' },
      { label: 'D', markdown: 'CROSS JOIN' },
    ],
    answer: 'B',
    explanation: 'RIGHT JOIN (RIGHT OUTER JOIN) preserves every row of the right-hand table and pads left-table columns with NULL whenever no join match exists.',
  },
  {
    id: 'set5-mcq-15',
    source: 'SET5',
    sourceOrder: 15,
    topicId: 'stored-procedures',
    subTopic: 'WHILE Loop Code Trace',
    title: 'Set 5 MCQ: Output of MySQL WHILE Loop Accumulator (LoopDemo)',
    statementMarkdown: `Consider the following MySQL code:

\`\`\`sql
DELIMITER //
CREATE PROCEDURE LoopDemo()
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE total INT DEFAULT 0;

  WHILE i <= 4 DO
    SET total = total + i;
    SET i = i + 1;
  END WHILE;

  SELECT total;
END //
DELIMITER ;
\`\`\`

What will be the output of \`CALL LoopDemo();\`?`,
    options: [
      { label: 'A', markdown: '6' },
      { label: 'B', markdown: '4' },
      { label: 'C', markdown: '10' },
      { label: 'D', markdown: '15' },
    ],
    answer: 'C',
    explanation: 'The WHILE loop iterates for i = 1, 2, 3, and 4, accumulating total = 0 + 1 + 2 + 3 + 4 = 10, then terminates when i becomes 5.',
  },
  {
    id: 'set5-mcq-17',
    source: 'SET5',
    sourceOrder: 17,
    topicId: 'cursors-exceptions',
    subTopic: 'Cursor Lifecycle Order',
    title: 'Set 5 MCQ: Correct Order of MySQL Cursor Operations',
    statementMarkdown: 'Which of the following shows the **correct order of cursor operations** in a MySQL stored program?',
    options: [
      { label: 'A', markdown: 'DECLARE, OPEN, FETCH, CLOSE' },
      { label: 'B', markdown: 'OPEN, DECLARE, FETCH, CLOSE' },
      { label: 'C', markdown: 'DECLARE, FETCH, OPEN, CLOSE' },
      { label: 'D', markdown: 'FETCH, OPEN, DECLARE, CLOSE' },
    ],
    answer: 'A',
    explanation: 'In MySQL stored routines, a cursor must first be DECLAREd (after local variables and before handlers), then OPENed to execute its query, FETCHed row-by-row inside a loop, and finally CLOSEd to release resources.',
  },
  {
    id: 'set5-mcq-33',
    source: 'SET5',
    sourceOrder: 33,
    topicId: 'stored-procedures',
    subTopic: 'Nested Block Variable Shadowing',
    title: 'Set 5 MCQ: Output of Nested BEGIN...END Variable Scope (ScopeDemo)',
    statementMarkdown: `Consider the following MySQL code:

\`\`\`sql
DELIMITER //
CREATE PROCEDURE ScopeDemo()
BEGIN
  DECLARE x INT DEFAULT 5;
  BEGIN
    DECLARE x INT DEFAULT 10;
    SELECT x;
  END;
  SELECT x;
END //
DELIMITER ;
\`\`\`

What values are displayed, in order, by \`CALL ScopeDemo();\`?`,
    options: [
      { label: 'A', markdown: '5 then 10' },
      { label: 'B', markdown: '10 then 5' },
      { label: 'C', markdown: '10 then 10' },
      { label: 'D', markdown: '5 then 5' },
    ],
    answer: 'B',
    explanation: 'The inner DECLARE x INT DEFAULT 10 shadows the outer x inside the inner block, so the first SELECT prints 10. Once the inner block ends, the inner x goes out of scope and the outer SELECT prints 5.',
  },
  {
    id: 'set5-mcq-44',
    source: 'SET5',
    sourceOrder: 44,
    topicId: 'ddl-dml',
    subTopic: 'ER-to-Relational M:N Mapping',
    title: 'Set 5 MCQ: Converting an M:N Relationship (Enrolls) to Tables',
    statementMarkdown: '`STUDENT` and `COURSE` have an **M:N** relationship called `Enrolls`. Which is the correct way to convert it into relational tables?',
    options: [
      { label: 'A', markdown: 'Add Course_ID as a foreign key in STUDENT only' },
      { label: 'B', markdown: 'Add Student_ID as a foreign key in COURSE only' },
      { label: 'C', markdown: 'Merge STUDENT and COURSE into a single table' },
      { label: 'D', markdown: 'Create a new relation ENROLLS containing Student_ID and Course_ID as foreign keys' },
    ],
    answer: 'D',
    explanation: 'An M:N relationship cannot be represented by a single FK on either side without violating 1NF; it is mapped to a separate junction/associative table (ENROLLS) whose composite primary key combines the FKs Student_ID and Course_ID.',
  },
];

module.exports = {
  SET5_CODING,
  SET5_MCQS,
};
