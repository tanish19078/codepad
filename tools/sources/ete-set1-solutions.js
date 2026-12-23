/**
 * Canonical DBMS topic taxonomy + verified MySQL 8.0 solutions, hints,
 * test cases, and MCQ answers/explanations for Chitkara Testpad ETE Set 1
 * (45 Coding: ETE PQ1–PQ45 + 10 MCQs: Practice MCQ 1–10).
 */

const TOPICS = [
  {
    id: 'ddl-dml',
    order: 1,
    title: 'DDL, Constraints & DML',
    shortTitle: 'DDL & DML',
    description: 'CREATE TABLE, PRIMARY/FOREIGN KEY constraints, ALTER TABLE, INSERT, UPDATE, and DELETE with referential integrity.',
  },
  {
    id: 'dql-filtering',
    order: 2,
    title: 'DQL, Filtering, Aggregates & Grouping',
    shortTitle: 'DQL & Grouping',
    description: 'WHERE, BETWEEN, IN, ORDER BY, LIMIT, DATE_FORMAT, aggregate functions, GROUP BY, and HAVING.',
  },
  {
    id: 'joins',
    order: 3,
    title: 'Joins',
    shortTitle: 'Joins',
    description: 'INNER JOIN, LEFT/RIGHT OUTER JOIN, self joins, multi-table joins, and FULL OUTER JOIN simulation via UNION.',
  },
  {
    id: 'subqueries-sets',
    order: 4,
    title: 'Subqueries & Set Operations',
    shortTitle: 'Subqueries & Sets',
    description: 'Scalar, multi-row IN/ANY/ALL, correlated subqueries, EXISTS, UNION, and INTERSECT/MINUS simulation.',
  },
  {
    id: 'views-dcl',
    order: 5,
    title: 'Views & Access Control (DCL)',
    shortTitle: 'Views & DCL',
    description: 'CREATE VIEW, updatable views, WITH CHECK OPTION, CREATE USER, GRANT, and column-level privileges.',
  },
  {
    id: 'normalization',
    order: 6,
    title: 'Functional Dependencies, Normalization & Decomposition',
    shortTitle: 'Normalization',
    description: '1NF, 2NF, 3NF, BCNF decomposition, functional dependencies, lossless join, and dependency preservation.',
  },
  {
    id: 'stored-procedures',
    order: 7,
    title: 'Stored Procedures, Scope & Control Flow',
    shortTitle: 'Stored Procedures',
    description: 'DELIMITER, IN/OUT/INOUT parameters, DECLARE variables, block scope, IF/ELSEIF, CASE, and WHILE loops.',
  },
  {
    id: 'cursors-exceptions',
    order: 8,
    title: 'Cursors & Exception Handling',
    shortTitle: 'Cursors & Exceptions',
    description: 'DECLARE CURSOR, CONTINUE/EXIT HANDLER for NOT FOUND/SQLSTATE/1062, SIGNAL SQLSTATE, and GET DIAGNOSTICS.',
  },
  {
    id: 'functions',
    order: 9,
    title: 'Stored Functions',
    shortTitle: 'Functions',
    description: 'CREATE FUNCTION with deterministic calculations, conditional logic, and SQL data reads.',
  },
  {
    id: 'triggers',
    order: 10,
    title: 'Triggers',
    shortTitle: 'Triggers',
    description: 'BEFORE/AFTER INSERT, UPDATE, and DELETE triggers using NEW/OLD row values and audit logging.',
  },
  {
    id: 'transactions',
    order: 11,
    title: 'Transactions & ACID',
    shortTitle: 'Transactions',
    description: 'START TRANSACTION, COMMIT, ROLLBACK, atomicity, and safe multi-statement balance transfers.',
  },
  {
    id: 'storage-indexing',
    order: 12,
    title: 'File Structures, Indexing, Hashing & B-Trees',
    shortTitle: 'Storage & Indexing',
    description: 'Primary/secondary/clustered indexes, B-Trees vs B+ Trees, static/dynamic hashing, and file organization.',
  },
];

// Keyed by normalized uppercase title (e.g. 'ETE PQ22' matches raw 'ETE pQ22')
const ETE_CODING = {
  'ETE PQ1': {
    topicId: 'ddl-dml',
    subTopic: 'CREATE TABLE & Constraints',
    displayTitle: 'ETE PQ1: Create Suppliers Table with Constraints',
    evalMode: 'each',
    hint: 'Use AUTO_INCREMENT on supplier_id, NOT NULL on supplier_name, CHAR(10) UNIQUE on phone, DEFAULT \'Mohali\' on city, and DECIMAL(2,1) or DECIMAL(3,1) on rating.',
    solution: `CREATE TABLE suppliers (
  supplier_id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_name VARCHAR(50) NOT NULL,
  phone CHAR(10) UNIQUE,
  city VARCHAR(20) DEFAULT 'Mohali',
  rating DECIMAL(3,1)
);`,
    cases: [
      {
        label: 'Schema & Default Value Check',
        mut: '',
        check: `INSERT INTO suppliers (supplier_name, phone, rating) VALUES ('Apex Supply', '9876543210', 4.5);
INSERT INTO suppliers (supplier_name, phone, city, rating) VALUES ('North Star', '9123456789', 'Delhi', 4.8);
SELECT supplier_id, supplier_name, phone, city, rating FROM suppliers ORDER BY supplier_id;
SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_KEY, COLUMN_DEFAULT, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'suppliers'
ORDER BY ORDINAL_POSITION;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ2': {
    topicId: 'ddl-dml',
    subTopic: 'ALTER TABLE ADD COLUMN',
    displayTitle: 'ETE PQ2: Alter Customers Table (Email & Loyalty Points)',
    evalMode: 'each',
    hint: 'Use ALTER TABLE customers ADD COLUMN email VARCHAR(60), ADD COLUMN loyalty_points INT DEFAULT 0;',
    solution: `ALTER TABLE customers
  ADD COLUMN email VARCHAR(60),
  ADD COLUMN loyalty_points INT DEFAULT 0;`,
    cases: [
      {
        label: 'Altered Table Columns & Default Values',
        mut: '',
        check: `SELECT customer_id, customer_name, city, email, loyalty_points
FROM customers
ORDER BY customer_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ3': {
    topicId: 'ddl-dml',
    subTopic: 'ALTER TABLE Primary & Foreign Keys',
    displayTitle: 'ETE PQ3: Create Feedback Table & Add Named Keys',
    evalMode: 'each',
    hint: 'First CREATE TABLE feedback without constraints, then ALTER TABLE feedback ADD PRIMARY KEY (feedback_id), ADD CONSTRAINT fk_fb_cust FOREIGN KEY ..., ADD CONSTRAINT fk_fb_prod FOREIGN KEY ...',
    solution: `CREATE TABLE feedback (
  feedback_id INT,
  customer_id INT,
  product_id INT,
  comments VARCHAR(200)
);

ALTER TABLE feedback
  ADD PRIMARY KEY (feedback_id),
  ADD CONSTRAINT fk_fb_cust FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  ADD CONSTRAINT fk_fb_prod FOREIGN KEY (product_id) REFERENCES products(product_id);`,
    cases: [
      {
        label: 'Verify PK & Named Foreign Keys',
        mut: '',
        check: `SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'feedback'
ORDER BY CONSTRAINT_NAME;
SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'feedback'
ORDER BY CONSTRAINT_NAME, ORDINAL_POSITION;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ4': {
    topicId: 'ddl-dml',
    subTopic: 'Multi-Row INSERT',
    displayTitle: 'ETE PQ4: Multi-Row Product Insertion',
    evalMode: 'each',
    hint: 'Insert all three tuples in a single INSERT INTO products VALUES (...), (...), (...); statement.',
    solution: `INSERT INTO products (product_id, product_name, category, price, stock) VALUES
  (7, 'Headphones', 'Accessories', 1500, 40),
  (8, 'Router', 'Networking', 2200, 25),
  (9, 'Printer', 'Computers', 8000, 6);`,
    cases: [
      {
        label: 'Verify Products Table',
        mut: '',
        check: `SELECT product_id, product_name, category, price, stock
FROM products
ORDER BY product_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ5': {
    topicId: 'ddl-dml',
    subTopic: 'Conditional UPDATE',
    displayTitle: 'ETE PQ5: Conditional 10% Salary Raise for IT',
    evalMode: 'each',
    hint: 'UPDATE employees SET salary = salary * 1.10 WHERE dept_id = 20 AND salary < 80000;',
    solution: `UPDATE employees
SET salary = salary * 1.10
WHERE dept_id = 20 AND salary < 80000;`,
    cases: [
      {
        label: 'Verify Updated Salaries',
        mut: '',
        check: `SELECT emp_id, emp_name, dept_id, salary
FROM employees
ORDER BY emp_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ6': {
    topicId: 'ddl-dml',
    subTopic: 'Referential-Safe DELETE',
    displayTitle: 'ETE PQ6: Delete Cancelled Orders & Order Items',
    evalMode: 'each',
    hint: 'Delete child rows from order_items first (matching Cancelled orders), then delete from orders WHERE status = \'Cancelled\'.',
    solution: `DELETE FROM order_items
WHERE order_id IN (
  SELECT order_id FROM orders WHERE status = 'Cancelled'
);

DELETE FROM orders
WHERE status = 'Cancelled';`,
    cases: [
      {
        label: 'Verify Remaining Orders & Items',
        mut: '',
        check: `SELECT order_id, customer_id, status
FROM orders
ORDER BY order_id;
SELECT order_id, product_id, qty
FROM order_items
ORDER BY order_id, product_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ7': {
    topicId: 'dql-filtering',
    subTopic: 'WHERE, IN & BETWEEN',
    displayTitle: 'ETE PQ7: Employees in Delhi/Pune within Salary Band',
    evalMode: 'query',
    hint: 'Filter using city IN (\'Delhi\', \'Pune\') AND salary BETWEEN 45000 AND 70000, ordered by salary DESC.',
    solution: `SELECT emp_name, city, salary
FROM employees
WHERE city IN ('Delhi', 'Pune')
  AND salary BETWEEN 45000 AND 70000
ORDER BY salary DESC;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ8': {
    topicId: 'dql-filtering',
    subTopic: 'ORDER BY & LIMIT',
    displayTitle: 'ETE PQ8: Top 3 Most Expensive Products',
    evalMode: 'query',
    hint: 'Use ORDER BY price DESC LIMIT 3.',
    solution: `SELECT product_name, price
FROM products
ORDER BY price DESC
LIMIT 3;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ9': {
    topicId: 'dql-filtering',
    subTopic: 'Date Filtering & DATE_FORMAT',
    displayTitle: 'ETE PQ9: Delivered Orders with Formatted Dates',
    evalMode: 'query',
    hint: 'Use DATE_FORMAT(order_date, \'%d-%b-%Y\') AS formatted_date and filter status = \'Delivered\' with BETWEEN.',
    solution: `SELECT
  order_id,
  order_date,
  DATE_FORMAT(order_date, '%d-%b-%Y') AS formatted_date
FROM orders
WHERE status = 'Delivered'
  AND order_date BETWEEN '2026-10-03' AND '2026-10-12'
ORDER BY order_date ASC;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ10': {
    topicId: 'dql-filtering',
    subTopic: 'Aggregate Functions',
    displayTitle: 'ETE PQ10: Company-Wide Payroll Summary',
    evalMode: 'query',
    hint: 'Use COUNT(*), SUM(salary), ROUND(AVG(salary), 2), MIN(salary), and MAX(salary) with the exact aliases requested.',
    solution: `SELECT
  COUNT(*) AS emp_count,
  SUM(salary) AS total_salary,
  ROUND(AVG(salary), 2) AS avg_salary,
  MIN(salary) AS min_salary,
  MAX(salary) AS max_salary
FROM employees;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ11': {
    topicId: 'dql-filtering',
    subTopic: 'GROUP BY & HAVING',
    displayTitle: 'ETE PQ11: High-Average Departments (GROUP BY & HAVING)',
    evalMode: 'query',
    hint: 'Filter dept_id IS NOT NULL in WHERE, group by dept_id, filter AVG(salary) > 55000 in HAVING, and order by avg_salary DESC.',
    solution: `SELECT
  dept_id,
  COUNT(*) AS emp_count,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING AVG(salary) > 55000
ORDER BY avg_salary DESC;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ12': {
    topicId: 'dql-filtering',
    subTopic: 'Multi-Table Aggregation & HAVING',
    displayTitle: 'ETE PQ12: High-Spending Delivered Customers',
    evalMode: 'query',
    hint: 'Join customers, orders, order_items, and products; filter status = \'Delivered\', group by customer, and use HAVING SUM(oi.qty * p.price) > 10000.',
    solution: `SELECT
  c.customer_name,
  SUM(oi.qty * p.price) AS total_spent
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE o.status = 'Delivered'
GROUP BY c.customer_id, c.customer_name
HAVING SUM(oi.qty * p.price) > 10000
ORDER BY total_spent DESC;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ13': {
    topicId: 'joins',
    subTopic: 'INNER JOIN',
    displayTitle: 'ETE PQ13: Orders with Customer Names (INNER JOIN)',
    evalMode: 'query',
    hint: 'Join orders and customers on customer_id and order by order_id.',
    solution: `SELECT o.order_id, c.customer_name, o.order_date, o.status
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id
ORDER BY o.order_id;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ14': {
    topicId: 'joins',
    subTopic: 'LEFT JOIN Anti-Join',
    displayTitle: 'ETE PQ14: Customers Without Any Orders (LEFT JOIN)',
    evalMode: 'query',
    hint: 'Use LEFT JOIN orders ON c.customer_id = o.customer_id and filter WHERE o.order_id IS NULL.',
    solution: `SELECT c.customer_id, c.customer_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ15': {
    topicId: 'joins',
    subTopic: 'Simulated FULL OUTER JOIN',
    displayTitle: 'ETE PQ15: Full Outer Join of Employees & Departments',
    evalMode: 'query',
    hint: 'Combine a LEFT JOIN and a RIGHT JOIN with UNION, then apply ORDER BY dept_name, emp_name at the end.',
    solution: `SELECT e.emp_name, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
UNION
SELECT e.emp_name, d.dept_name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY dept_name, emp_name;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ16': {
    topicId: 'subqueries-sets',
    subTopic: 'Scalar Subquery',
    displayTitle: 'ETE PQ16: Employees Earning Above Company Average',
    evalMode: 'query',
    hint: 'Compare salary > (SELECT AVG(salary) FROM employees) and sort by salary DESC.',
    solution: `SELECT emp_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ17': {
    topicId: 'subqueries-sets',
    subTopic: 'Nested IN Subqueries',
    displayTitle: 'ETE PQ17: Customers Who Ordered a Monitor (IN Subqueries)',
    evalMode: 'query',
    hint: 'Chain IN subqueries from customers -> orders -> order_items -> products where product_name = \'Monitor\'.',
    solution: `SELECT customer_name
FROM customers
WHERE customer_id IN (
  SELECT customer_id
  FROM orders
  WHERE order_id IN (
    SELECT order_id
    FROM order_items
    WHERE product_id IN (
      SELECT product_id
      FROM products
      WHERE product_name = 'Monitor'
    )
  )
)
ORDER BY customer_name;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ18': {
    topicId: 'subqueries-sets',
    subTopic: 'Correlated Subquery',
    displayTitle: 'ETE PQ18: Employees Above Their Own Department Average',
    evalMode: 'query',
    hint: 'Reference the outer alias e.dept_id inside the subquery: WHERE e.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id).',
    solution: `SELECT e.emp_name, e.dept_id, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees e2
  WHERE e2.dept_id = e.dept_id
)
ORDER BY e.emp_id;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ19': {
    topicId: 'subqueries-sets',
    subTopic: 'UNION',
    displayTitle: 'ETE PQ19: Combined Unique Cities (UNION)',
    evalMode: 'query',
    hint: 'UNION automatically removes duplicate cities; add ORDER BY city at the end.',
    solution: `SELECT city FROM employees
UNION
SELECT city FROM customers
ORDER BY city;`,
    cases: [
      { label: 'Sample Case 1', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ20': {
    topicId: 'subqueries-sets',
    subTopic: 'Simulated INTERSECT & MINUS',
    displayTitle: 'ETE PQ20: Product Order Set Intersection & Difference',
    evalMode: 'query',
    hint: 'Write two SELECT queries: (a) customer_id IN (Keyboard buyers) AND customer_id IN (Mouse buyers); (b) customer_id IN (Monitor buyers) AND customer_id NOT IN (Webcam buyers).',
    solution: `SELECT customer_name
FROM customers
WHERE customer_id IN (
  SELECT o.customer_id
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.order_id
  JOIN products p ON oi.product_id = p.product_id
  WHERE p.product_name = 'Keyboard'
)
AND customer_id IN (
  SELECT o.customer_id
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.order_id
  JOIN products p ON oi.product_id = p.product_id
  WHERE p.product_name = 'Mouse'
)
ORDER BY customer_name;

SELECT customer_name
FROM customers
WHERE customer_id IN (
  SELECT o.customer_id
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.order_id
  JOIN products p ON oi.product_id = p.product_id
  WHERE p.product_name = 'Monitor'
)
AND customer_id NOT IN (
  SELECT o.customer_id
  FROM orders o
  JOIN order_items oi ON o.order_id = oi.order_id
  JOIN products p ON oi.product_id = p.product_id
  WHERE p.product_name = 'Webcam'
)
ORDER BY customer_name;`,
    cases: [
      { label: 'Sample Case 1 (Part a then Part b)', mut: '', check: '', hidden: false },
    ],
  },

  'ETE PQ21': {
    topicId: 'views-dcl',
    subTopic: 'CREATE USER & Column-Level GRANT',
    displayTitle: 'ETE PQ21: Create Analyst User & Grant Table/Column Privileges',
    evalMode: 'dcl',
    norun: true,
    hint: 'Use CREATE USER IF NOT EXISTS \'analyst\'@\'localhost\' IDENTIFIED BY \'Analyst#123\'; followed by GRANT SELECT, UPDATE (price) ON products TO \'analyst\'@\'localhost\'; (or two separate GRANT statements).',
    solution: `CREATE USER IF NOT EXISTS 'analyst'@'localhost' IDENTIFIED BY 'Analyst#123';
GRANT SELECT, UPDATE (price) ON products TO 'analyst'@'localhost';`,
    dclChecks: [
      {
        label: 'CREATE USER IF NOT EXISTS for analyst@localhost',
        pattern: "CREATE\\s+USER\\s+IF\\s+NOT\\s+EXISTS\\s+['\"`]?analyst['\"`]?\\s*@\\s*['\"`]?localhost['\"`]?",
        expectText: "CREATE USER IF NOT EXISTS 'analyst'@'localhost'",
      },
      {
        label: 'Password set to Analyst#123',
        pattern: "IDENTIFIED\\s+BY\\s+['\"]Analyst#123['\"]",
        expectText: "IDENTIFIED BY 'Analyst#123'",
      },
      {
        label: 'GRANT SELECT on products',
        pattern: "GRANT\\s+[\\s\\S]*?\\bSELECT\\b[\\s\\S]*?\\bON\\s+(?:\\w+\\.)?products\\b[\\s\\S]*?\\bTO\\s+['\"`]?analyst['\"`]?\\s*@\\s*['\"`]?localhost['\"`]?",
        expectText: "GRANT SELECT ... ON products TO 'analyst'@'localhost'",
      },
      {
        label: 'GRANT UPDATE (price) column-level privilege on products',
        pattern: "GRANT\\s+[\\s\\S]*?\\bUPDATE\\s*\\(\\s*`?price`?\\s*\\)[\\s\\S]*?\\bON\\s+(?:\\w+\\.)?products\\b[\\s\\S]*?\\bTO\\s+['\"`]?analyst['\"`]?\\s*@\\s*['\"`]?localhost['\"`]?",
        expectText: "GRANT ... UPDATE (price) ON products TO 'analyst'@'localhost'",
      },
    ],
    cases: [],
  },

  'ETE PQ22': {
    topicId: 'views-dcl',
    subTopic: 'CREATE VIEW (Row & Column Restriction)',
    displayTitle: 'ETE PQ22: Create Delhi Staff View',
    evalMode: 'each',
    hint: 'CREATE VIEW v_delhi_staff AS SELECT emp_id, emp_name, dept_id FROM employees WHERE city = \'Delhi\';',
    solution: `CREATE VIEW v_delhi_staff AS
SELECT emp_id, emp_name, dept_id
FROM employees
WHERE city = 'Delhi';

SELECT * FROM v_delhi_staff ORDER BY emp_id;`,
    cases: [
      {
        label: 'Query View v_delhi_staff',
        mut: '',
        check: `SELECT * FROM v_delhi_staff ORDER BY emp_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ23': {
    topicId: 'views-dcl',
    subTopic: 'Aggregated View',
    displayTitle: 'ETE PQ23: Department Payroll Summary View',
    evalMode: 'each',
    hint: 'Join departments and employees (INNER JOIN excludes empty departments), group by d.dept_id, d.dept_name, and create view v_dept_payroll.',
    solution: `CREATE VIEW v_dept_payroll AS
SELECT
  d.dept_name,
  COUNT(e.emp_id) AS emp_count,
  SUM(e.salary) AS total_salary
FROM departments d
JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name;

SELECT dept_name, emp_count, total_salary
FROM v_dept_payroll
WHERE total_salary > 100000
ORDER BY total_salary DESC;`,
    cases: [
      {
        label: 'Verify View & Filter total_salary > 100000',
        mut: '',
        check: `SELECT dept_name, emp_count, total_salary
FROM v_dept_payroll
WHERE total_salary > 100000
ORDER BY total_salary DESC;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ24': {
    topicId: 'views-dcl',
    subTopic: 'Updatable View WITH CHECK OPTION',
    displayTitle: 'ETE PQ24: Sales Staff View with Check Option & Update',
    evalMode: 'each',
    hint: 'Create view v_sales_staff ... WHERE dept_id = 10 WITH CHECK OPTION; then UPDATE v_sales_staff SET salary = salary + 2000 WHERE emp_id = 102;',
    solution: `CREATE VIEW v_sales_staff AS
SELECT emp_id, emp_name, salary, dept_id
FROM employees
WHERE dept_id = 10
WITH CHECK OPTION;

UPDATE v_sales_staff
SET salary = salary + 2000
WHERE emp_id = 102;

SELECT emp_id, salary
FROM employees
WHERE dept_id = 10
ORDER BY emp_id;`,
    cases: [
      {
        label: 'Verify WITH CHECK OPTION & Base Table Update',
        mut: '',
        check: `SELECT CHECK_OPTION
FROM INFORMATION_SCHEMA.VIEWS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'v_sales_staff';
SELECT emp_id, salary
FROM employees
WHERE dept_id = 10
ORDER BY emp_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ25': {
    topicId: 'normalization',
    subTopic: '1NF Decomposition',
    displayTitle: 'ETE PQ25: Decompose Repeating Phone Columns to 1NF',
    evalMode: 'each',
    hint: 'Create customer_phone(customer_id INT, phone VARCHAR(10), PRIMARY KEY (customer_id, phone)) and populate via INSERT INTO ... SELECT with UNION ALL filtering IS NOT NULL.',
    solution: `CREATE TABLE customer_phone (
  customer_id INT,
  phone VARCHAR(10),
  PRIMARY KEY (customer_id, phone)
);

INSERT INTO customer_phone (customer_id, phone)
SELECT customer_id, phone1 FROM customer_phone_raw WHERE phone1 IS NOT NULL
UNION ALL
SELECT customer_id, phone2 FROM customer_phone_raw WHERE phone2 IS NOT NULL
UNION ALL
SELECT customer_id, phone3 FROM customer_phone_raw WHERE phone3 IS NOT NULL;`,
    cases: [
      {
        label: 'Verify 1NF customer_phone Rows',
        mut: '',
        check: `SELECT customer_id, phone
FROM customer_phone
ORDER BY customer_id, phone;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ26': {
    topicId: 'normalization',
    subTopic: '2NF Decomposition',
    displayTitle: 'ETE PQ26: Remove Partial Dependencies to 2NF',
    evalMode: 'each',
    hint: 'Create emp_n, project_n, and assignment (with composite PK + 2 FKs), then fill them using SELECT DISTINCT from project_assign_flat.',
    solution: `CREATE TABLE emp_n (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(30)
);

CREATE TABLE project_n (
  project_id INT PRIMARY KEY,
  project_title VARCHAR(30)
);

CREATE TABLE assignment (
  emp_id INT,
  project_id INT,
  hours INT,
  PRIMARY KEY (emp_id, project_id),
  FOREIGN KEY (emp_id) REFERENCES emp_n(emp_id),
  FOREIGN KEY (project_id) REFERENCES project_n(project_id)
);

INSERT INTO emp_n (emp_id, emp_name)
SELECT DISTINCT emp_id, emp_name FROM project_assign_flat;

INSERT INTO project_n (project_id, project_title)
SELECT DISTINCT project_id, project_title FROM project_assign_flat;

INSERT INTO assignment (emp_id, project_id, hours)
SELECT emp_id, project_id, hours FROM project_assign_flat;`,
    cases: [
      {
        label: 'Verify 2NF Decomposed Tables & Reconstructed Join',
        mut: '',
        check: `SELECT emp_id, emp_name FROM emp_n ORDER BY emp_id;
SELECT project_id, project_title FROM project_n ORDER BY project_id;
SELECT a.emp_id, e.emp_name, a.project_id, p.project_title, a.hours
FROM assignment a
JOIN emp_n e ON a.emp_id = e.emp_id
JOIN project_n p ON a.project_id = p.project_id
ORDER BY a.emp_id, a.project_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ27': {
    topicId: 'normalization',
    subTopic: '3NF Decomposition',
    displayTitle: 'ETE PQ27: Remove Transitive Dependency to 3NF',
    evalMode: 'each',
    hint: 'Create dept_n(dept_id PK, dept_name, dept_location) first, then emp_n3(emp_id PK, emp_name, dept_id FK), and load both via INSERT ... SELECT DISTINCT.',
    solution: `CREATE TABLE dept_n (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30),
  dept_location VARCHAR(20)
);

CREATE TABLE emp_n3 (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(30),
  dept_id INT,
  FOREIGN KEY (dept_id) REFERENCES dept_n(dept_id)
);

INSERT INTO dept_n (dept_id, dept_name, dept_location)
SELECT DISTINCT dept_id, dept_name, dept_location FROM emp_dept_flat;

INSERT INTO emp_n3 (emp_id, emp_name, dept_id)
SELECT emp_id, emp_name, dept_id FROM emp_dept_flat;`,
    cases: [
      {
        label: 'Verify 3NF Decomposed Tables & Lossless Join',
        mut: '',
        check: `SELECT dept_id, dept_name, dept_location FROM dept_n ORDER BY dept_id;
SELECT e.emp_id, e.emp_name, e.dept_id, d.dept_name, d.dept_location
FROM emp_n3 e
JOIN dept_n d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ28': {
    topicId: 'stored-procedures',
    subTopic: 'Parameterless Stored Procedure',
    displayTitle: 'ETE PQ28: Company Summary Stored Procedure',
    evalMode: 'each',
    hint: 'Use scalar subqueries inside SELECT (SELECT COUNT(*) FROM employees) AS employees_cnt, ... inside CREATE PROCEDURE sp_company_summary().',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_company_summary()
BEGIN
  SELECT
    (SELECT COUNT(*) FROM employees) AS employees_cnt,
    (SELECT COUNT(*) FROM customers) AS customers_cnt,
    (SELECT COUNT(*) FROM products)  AS products_cnt;
END$$
DELIMITER ;

CALL sp_company_summary();`,
    cases: [
      {
        label: 'Call sp_company_summary()',
        mut: '',
        check: `CALL sp_company_summary();`,
        hidden: false,
      },
    ],
  },

  'ETE PQ29': {
    topicId: 'stored-procedures',
    subTopic: 'Local Variables & SELECT INTO',
    displayTitle: 'ETE PQ29: Product Price with GST Procedure',
    evalMode: 'each',
    hint: 'Declare v_name, v_price, v_gst, v_total; use SELECT product_name, price INTO v_name, v_price FROM products WHERE product_id = p_product; compute 18% GST and SELECT the 4 columns.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_price_with_gst(IN p_product INT)
BEGIN
  DECLARE v_name VARCHAR(30);
  DECLARE v_price DECIMAL(10,2);
  DECLARE v_gst DECIMAL(10,2);
  DECLARE v_total DECIMAL(10,2);

  SELECT product_name, price
  INTO v_name, v_price
  FROM products
  WHERE product_id = p_product;

  SET v_gst = ROUND(v_price * 0.18, 2);
  SET v_total = v_price + v_gst;

  SELECT
    v_name  AS product_name,
    v_price AS price,
    v_gst   AS gst,
    v_total AS total_price;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Call sp_price_with_gst for Products 1 & 3',
        mut: '',
        check: `CALL sp_price_with_gst(1);
CALL sp_price_with_gst(3);`,
        hidden: false,
      },
    ],
  },

  'ETE PQ30': {
    topicId: 'stored-procedures',
    subTopic: 'Variable Block Scope',
    displayTitle: 'ETE PQ30: Nested BEGIN...END Variable Scope Demo',
    evalMode: 'each',
    hint: 'Declare x INT DEFAULT 10 in the outer block, then open an inner BEGIN ... END declaring x INT DEFAULT 20 and assigning @inner_x = x; after inner END, assign @outer_x = x.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_scope_demo()
BEGIN
  DECLARE x INT DEFAULT 10;
  BEGIN
    DECLARE x INT DEFAULT 20;
    SET @inner_x = x;
  END;
  SET @outer_x = x;
END$$
DELIMITER ;

CALL sp_scope_demo();
SELECT @inner_x, @outer_x;`,
    cases: [
      {
        label: 'Verify @inner_x and @outer_x',
        mut: '',
        check: `SET @inner_x = NULL;
SET @outer_x = NULL;
CALL sp_scope_demo();
SELECT @inner_x AS inner_x, @outer_x AS outer_x;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ31': {
    topicId: 'stored-procedures',
    subTopic: 'IF / ELSEIF Control Flow',
    displayTitle: 'ETE PQ31: Employee Salary Band Procedure',
    evalMode: 'each',
    hint: 'SELECT salary INTO v_sal FROM employees WHERE emp_id = p_emp; then use IF v_sal >= 70000 THEN SET p_band = \'High\'; ELSEIF v_sal >= 50000 ...',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_salary_band(IN p_emp INT, OUT p_band VARCHAR(10))
BEGIN
  DECLARE v_salary DECIMAL(10,2);

  SELECT salary INTO v_salary
  FROM employees
  WHERE emp_id = p_emp;

  IF v_salary >= 70000 THEN
    SET p_band = 'High';
  ELSEIF v_salary >= 50000 THEN
    SET p_band = 'Medium';
  ELSE
    SET p_band = 'Low';
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test Employees 105, 108, and 106',
        mut: '',
        check: `CALL sp_salary_band(105, @b1);
CALL sp_salary_band(108, @b2);
CALL sp_salary_band(106, @b3);
SELECT @b1 AS emp_105, @b2 AS emp_108, @b3 AS emp_106;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ32': {
    topicId: 'stored-procedures',
    subTopic: 'CASE Statement',
    displayTitle: 'ETE PQ32: Order Tier Classification with CASE',
    evalMode: 'each',
    hint: 'Use a searched CASE statement: CASE WHEN p_total >= 20000 THEN SET p_tier = \'Platinum\'; ... END CASE;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_order_tier(IN p_total DECIMAL(10,2), OUT p_tier VARCHAR(10))
BEGIN
  CASE
    WHEN p_total >= 20000 THEN SET p_tier = 'Platinum';
    WHEN p_total >= 10000 THEN SET p_tier = 'Gold';
    WHEN p_total >= 5000  THEN SET p_tier = 'Silver';
    ELSE SET p_tier = 'Basic';
  END CASE;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test Tiers (25000, 12000, 5000, 800)',
        mut: '',
        check: `CALL sp_order_tier(25000, @t1);
CALL sp_order_tier(12000, @t2);
CALL sp_order_tier(5000, @t3);
CALL sp_order_tier(800, @t4);
SELECT @t1 AS t_25000, @t2 AS t_12000, @t3 AS t_5000, @t4 AS t_800;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ33': {
    topicId: 'stored-procedures',
    subTopic: 'WHILE Loop',
    displayTitle: 'ETE PQ33: Populate Squares Table Using WHILE Loop',
    evalMode: 'each',
    hint: 'DELETE FROM numbers; then loop WHILE i <= p_n DO INSERT INTO numbers VALUES (i, i * i); SET i = i + 1; END WHILE;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_fill_squares(IN p_n INT)
BEGIN
  DECLARE i INT DEFAULT 1;
  DELETE FROM numbers;
  WHILE i <= p_n DO
    INSERT INTO numbers (n, square) VALUES (i, i * i);
    SET i = i + 1;
  END WHILE;
END$$
DELIMITER ;

CALL sp_fill_squares(5);`,
    cases: [
      {
        label: 'Call sp_fill_squares(5) & Verify Table',
        mut: '',
        check: `CALL sp_fill_squares(5);
SELECT n, square FROM numbers ORDER BY n;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ34': {
    topicId: 'cursors-exceptions',
    subTopic: 'Cursor & NOT FOUND Handler',
    displayTitle: 'ETE PQ34: Department Payroll Total via Cursor',
    evalMode: 'each',
    hint: 'Declare v_done INT DEFAULT 0, v_sal DECIMAL(10,2), a CURSOR for department salaries, and DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1; then OPEN, LOOP/FETCH, CLOSE.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_payroll_total(IN p_dept INT, OUT p_total DECIMAL(12,2))
BEGIN
  DECLARE v_done INT DEFAULT 0;
  DECLARE v_sal DECIMAL(10,2);
  DECLARE cur_sal CURSOR FOR
    SELECT salary FROM employees WHERE dept_id = p_dept;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

  SET p_total = 0;
  OPEN cur_sal;
  read_loop: LOOP
    FETCH cur_sal INTO v_sal;
    IF v_done = 1 THEN
      LEAVE read_loop;
    END IF;
    SET p_total = p_total + v_sal;
  END LOOP;
  CLOSE cur_sal;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test Department 20 Payroll Total',
        mut: '',
        check: `CALL sp_payroll_total(20, @dept_total);
SELECT @dept_total AS dept_20_total;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ35': {
    topicId: 'cursors-exceptions',
    subTopic: 'Duplicate Key EXIT HANDLER (1062)',
    displayTitle: 'ETE PQ35: Safe Add Customer with Duplicate Key Handler',
    evalMode: 'each',
    hint: 'DECLARE EXIT HANDLER FOR 1062 SET p_msg = \'Customer id already exists\'; then INSERT INTO customers VALUES (p_id, p_name, p_city); SET p_msg = \'Customer added\';',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_add_customer(
  IN p_id INT,
  IN p_name VARCHAR(40),
  IN p_city VARCHAR(20),
  OUT p_msg VARCHAR(40)
)
BEGIN
  DECLARE EXIT HANDLER FOR 1062
  BEGIN
    SET p_msg = 'Customer id already exists';
  END;

  INSERT INTO customers (customer_id, customer_name, city)
  VALUES (p_id, p_name, p_city);
  SET p_msg = 'Customer added';
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test New Customer (id 6) & Duplicate (id 1)',
        mut: '',
        check: `DELETE FROM customers WHERE customer_id = 6;
CALL sp_add_customer(6, 'Verma Stores', 'Chandigarh', @m1);
CALL sp_add_customer(1, 'Duplicate Co', 'Delhi', @m2);
SELECT @m1 AS insert_new_msg, @m2 AS duplicate_msg;
SELECT customer_id, customer_name, city FROM customers WHERE customer_id = 6;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ36': {
    topicId: 'cursors-exceptions',
    subTopic: 'SIGNAL SQLSTATE & GET DIAGNOSTICS',
    displayTitle: 'ETE PQ36: Account Withdrawal with SIGNAL & Diagnostics',
    evalMode: 'each',
    hint: 'Use DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN GET DIAGNOSTICS CONDITION 1 p_msg = MESSAGE_TEXT; END; and SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = ...',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_withdraw(
  IN p_acc INT,
  IN p_amt DECIMAL(10,2),
  OUT p_msg VARCHAR(60)
)
BEGIN
  DECLARE v_bal DECIMAL(10,2);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 p_msg = MESSAGE_TEXT;
  END;

  IF p_amt <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid amount';
  END IF;

  SELECT balance INTO v_bal FROM accounts WHERE acc_id = p_acc;

  IF v_bal < p_amt THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient balance';
  END IF;

  UPDATE accounts SET balance = balance - p_amt WHERE acc_id = p_acc;
  SET p_msg = 'Withdrawn';
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test Account 1 with 2000, 9000, and -5',
        mut: '',
        check: `UPDATE accounts SET balance = 5000 WHERE acc_id = 1;
CALL sp_withdraw(1, 2000, @m1);
CALL sp_withdraw(1, 9000, @m2);
CALL sp_withdraw(1, -5, @m3);
SELECT @m1 AS msg_2000, @m2 AS msg_9000, @m3 AS msg_neg5;
SELECT acc_id, balance FROM accounts WHERE acc_id = 1;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ37': {
    topicId: 'stored-procedures',
    subTopic: 'IN & OUT Parameters',
    displayTitle: 'ETE PQ37: Customer Order Count Procedure',
    evalMode: 'each',
    hint: 'SELECT COUNT(*) INTO p_count FROM orders WHERE customer_id = p_customer;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_order_count(IN p_customer INT, OUT p_count INT)
BEGIN
  SELECT COUNT(*) INTO p_count
  FROM orders
  WHERE customer_id = p_customer;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Test Customers 1 and 5',
        mut: '',
        check: `CALL sp_order_count(1, @c1);
CALL sp_order_count(5, @c5);
SELECT @c1 AS cust_1_orders, @c5 AS cust_5_orders;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ38': {
    topicId: 'stored-procedures',
    subTopic: 'Multiple OUT Parameters',
    displayTitle: 'ETE PQ38: Category Pricing Statistics Procedure',
    evalMode: 'each',
    hint: 'Use a single SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 2) INTO p_count, p_min, p_max, p_avg FROM products WHERE category = p_category;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_category_stats(
  IN  p_category VARCHAR(20),
  OUT p_count INT,
  OUT p_min   DECIMAL(10,2),
  OUT p_max   DECIMAL(10,2),
  OUT p_avg   DECIMAL(10,2)
)
BEGIN
  SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 2)
  INTO p_count, p_min, p_max, p_avg
  FROM products
  WHERE category = p_category;
END$$
DELIMITER ;`,
    cases: [
      {
        label: "Call sp_category_stats for 'Accessories'",
        mut: '',
        check: `CALL sp_category_stats('Accessories', @cnt, @mn, @mx, @av);
SELECT @cnt AS prod_count, @mn AS min_price, @mx AS max_price, @av AS avg_price;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ39': {
    topicId: 'stored-procedures',
    subTopic: 'Transactional Multi-Table DML Procedure',
    displayTitle: 'ETE PQ39: Place Order & Deduct Stock Procedure',
    evalMode: 'each',
    hint: 'Compute SELECT COALESCE(MAX(order_id), 0) + 1 INTO p_order_id FROM orders; then INSERT into orders, INSERT into order_items, and UPDATE products SET stock = stock - p_qty.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_place_order(
  IN  p_customer INT,
  IN  p_product  INT,
  IN  p_qty      INT,
  OUT p_order_id INT
)
BEGIN
  SELECT COALESCE(MAX(order_id), 0) + 1 INTO p_order_id FROM orders;

  INSERT INTO orders (order_id, customer_id, order_date, status)
  VALUES (p_order_id, p_customer, '2026-11-01', 'Pending');

  INSERT INTO order_items (order_id, product_id, qty)
  VALUES (p_order_id, p_product, p_qty);

  UPDATE products
  SET stock = stock - p_qty
  WHERE product_id = p_product;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Place Order (Customer 5, Product 2, Qty 10)',
        mut: '',
        check: `DELETE FROM order_items WHERE order_id > 1006;
DELETE FROM orders WHERE order_id > 1006;
UPDATE products SET stock = 80 WHERE product_id = 2;
CALL sp_place_order(5, 2, 10, @new_oid);
SELECT @new_oid AS new_order_id;
SELECT product_id, stock FROM products WHERE product_id = 2;
SELECT order_id, customer_id, order_date, status FROM orders WHERE order_id = @new_oid;
SELECT order_id, product_id, qty FROM order_items WHERE order_id = @new_oid;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ40': {
    topicId: 'functions',
    subTopic: 'Deterministic Calculation Function',
    displayTitle: 'ETE PQ40: Calculate 18% GST Function (fn_gst)',
    evalMode: 'each',
    hint: 'CREATE FUNCTION fn_gst(p_price DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC RETURN ROUND(p_price * 0.18, 2);',
    solution: `DELIMITER $$
CREATE FUNCTION fn_gst(p_price DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  RETURN ROUND(p_price * 0.18, 2);
END$$
DELIMITER ;

SELECT product_name, price, fn_gst(price) AS gst
FROM products
ORDER BY product_id;`,
    cases: [
      {
        label: 'Apply fn_gst to All Products',
        mut: '',
        check: `SELECT product_name, price, fn_gst(price) AS gst
FROM products
ORDER BY product_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ41': {
    topicId: 'functions',
    subTopic: 'Conditional Function',
    displayTitle: 'ETE PQ41: Salary Band Function (fn_salary_band)',
    evalMode: 'each',
    hint: 'Use IF/ELSEIF inside fn_salary_band(p_salary DECIMAL(10,2)) RETURNS VARCHAR(10) DETERMINISTIC.',
    solution: `DELIMITER $$
CREATE FUNCTION fn_salary_band(p_salary DECIMAL(10,2))
RETURNS VARCHAR(10)
DETERMINISTIC
BEGIN
  IF p_salary >= 70000 THEN
    RETURN 'High';
  ELSEIF p_salary >= 50000 THEN
    RETURN 'Medium';
  ELSE
    RETURN 'Low';
  END IF;
END$$
DELIMITER ;

SELECT emp_name, salary, fn_salary_band(salary) AS band
FROM employees
ORDER BY emp_id;`,
    cases: [
      {
        label: 'Apply fn_salary_band to All Employees',
        mut: '',
        check: `SELECT emp_name, salary, fn_salary_band(salary) AS band
FROM employees
ORDER BY emp_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ42': {
    topicId: 'functions',
    subTopic: 'READS SQL DATA Function',
    displayTitle: 'ETE PQ42: Department Headcount Function',
    evalMode: 'each',
    hint: 'Declare v_cnt INT, mark the function READS SQL DATA, run SELECT COUNT(*) INTO v_cnt FROM employees WHERE dept_id = p_dept, and RETURN v_cnt.',
    solution: `DELIMITER $$
CREATE FUNCTION fn_dept_headcount(p_dept INT)
RETURNS INT
READS SQL DATA
BEGIN
  DECLARE v_cnt INT DEFAULT 0;
  SELECT COUNT(*) INTO v_cnt
  FROM employees
  WHERE dept_id = p_dept;
  RETURN v_cnt;
END$$
DELIMITER ;

SELECT dept_name, fn_dept_headcount(dept_id) AS headcount
FROM departments
ORDER BY dept_id;`,
    cases: [
      {
        label: 'Query Department Headcounts',
        mut: '',
        check: `SELECT dept_name, fn_dept_headcount(dept_id) AS headcount
FROM departments
ORDER BY dept_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ43': {
    topicId: 'triggers',
    subTopic: 'BEFORE INSERT Validation Trigger',
    displayTitle: 'ETE PQ43: Sanitize Product Name & Stock Trigger',
    evalMode: 'each',
    hint: 'In BEFORE INSERT ON products FOR EACH ROW, set NEW.product_name = TRIM(NEW.product_name) and IF NEW.stock < 0 THEN SET NEW.stock = 0; END IF;',
    solution: `DELIMITER $$
CREATE TRIGGER trg_products_bi
BEFORE INSERT ON products
FOR EACH ROW
BEGIN
  SET NEW.product_name = TRIM(NEW.product_name);
  IF NEW.stock < 0 THEN
    SET NEW.stock = 0;
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: "Insert (7, '  Tablet  ', 'Computers', 20000, -5)",
        mut: '',
        check: `DELETE FROM products WHERE product_id = 7;
INSERT INTO products VALUES (7, '  Tablet  ', 'Computers', 20000, -5);
SELECT product_id, product_name, category, price, stock
FROM products
WHERE product_id = 7;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ44': {
    topicId: 'triggers',
    subTopic: 'AFTER UPDATE Audit Trigger',
    displayTitle: 'ETE PQ44: Salary Change Audit Trigger',
    evalMode: 'each',
    hint: 'In AFTER UPDATE ON employees FOR EACH ROW, check IF OLD.salary <> NEW.salary THEN INSERT INTO salary_audit(emp_id, old_salary, new_salary) VALUES (NEW.emp_id, OLD.salary, NEW.salary); END IF;',
    solution: `DELIMITER $$
CREATE TRIGGER trg_emp_au
AFTER UPDATE ON employees
FOR EACH ROW
BEGIN
  IF OLD.salary <> NEW.salary THEN
    INSERT INTO salary_audit (emp_id, old_salary, new_salary)
    VALUES (NEW.emp_id, OLD.salary, NEW.salary);
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Update 101 Salary, 102 City Only, 103 Salary',
        mut: '',
        check: `UPDATE employees SET salary = 45000, city = 'Mohali' WHERE emp_id = 101;
UPDATE employees SET salary = 52000, city = 'Delhi'  WHERE emp_id = 102;
UPDATE employees SET salary = 75000, city = 'Mohali' WHERE emp_id = 103;
TRUNCATE TABLE salary_audit;
UPDATE employees SET salary = 47000 WHERE emp_id = 101;
UPDATE employees SET city = 'Pune'  WHERE emp_id = 102;
UPDATE employees SET salary = 80000 WHERE emp_id = 103;
SELECT audit_id, emp_id, old_salary, new_salary
FROM salary_audit
ORDER BY audit_id;`,
        hidden: false,
      },
    ],
  },

  'ETE PQ45': {
    topicId: 'transactions',
    subTopic: 'START TRANSACTION, COMMIT & ROLLBACK',
    displayTitle: 'ETE PQ45: Account Transfer (COMMIT) & Undo (ROLLBACK)',
    evalMode: 'each',
    hint: 'Wrap the transfer (acc 1 -500, acc 3 +500) in START TRANSACTION ... COMMIT; then wrap acc 2 -9999 in START TRANSACTION ... ROLLBACK;',
    solution: `START TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE acc_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE acc_id = 3;
COMMIT;

START TRANSACTION;
UPDATE accounts SET balance = balance - 9999 WHERE acc_id = 2;
ROLLBACK;`,
    cases: [
      {
        label: 'Verify Final Account Balances',
        mut: '',
        check: `SELECT acc_id, holder, balance
FROM accounts
ORDER BY acc_id;`,
        hidden: false,
      },
    ],
  },
};

// Keyed by normalized title (removing spaces after MCQ)
const ETE_MCQS = {
  'PRACTICE MCQ1': {
    topicId: 'ddl-dml',
    subTopic: 'DDL vs DML (TRUNCATE)',
    displayTitle: 'Practice MCQ 1: TRUNCATE vs DELETE vs DROP',
    answer: 'B',
    explanation: 'TRUNCATE TABLE is a DDL command that deallocates data pages to quickly remove all rows, resets the AUTO_INCREMENT counter back to its start value, and keeps the table structure intact. DELETE removes rows one by one without resetting AUTO_INCREMENT, and DROP deletes the table definition itself.',
  },
  'PRACTICE MCQ2': {
    topicId: 'ddl-dml',
    subTopic: 'Upsert (ON DUPLICATE KEY UPDATE)',
    displayTitle: 'Practice MCQ 2: Insert or Update on Duplicate Key',
    answer: 'C',
    explanation: 'MySQL supports upsert semantics through INSERT INTO ... ON DUPLICATE KEY UPDATE .... INSERT IGNORE silently skips conflicting rows, while UPSERT and REPLACE ONLY are not valid MySQL syntax.',
  },
  'PRACTICE MCQ3': {
    topicId: 'dql-filtering',
    subTopic: 'ORDER BY & LIMIT',
    displayTitle: 'Practice MCQ 3: Top-N Rows in MySQL',
    answer: 'D',
    explanation: 'MySQL uses ORDER BY column DESC LIMIT N to return the top N rows. TOP is SQL Server syntax and ROWNUM is Oracle syntax.',
  },
  'PRACTICE MCQ4': {
    topicId: 'dql-filtering',
    subTopic: 'COUNT(*) vs COUNT(column)',
    displayTitle: 'Practice MCQ 4: NULL Behavior in COUNT',
    answer: 'D',
    explanation: 'COUNT(*) counts every row regardless of NULLs (5 rows), whereas COUNT(commission) counts only non-NULL values in commission (5 - 2 = 3).',
  },
  'PRACTICE MCQ5': {
    topicId: 'joins',
    subTopic: 'Simulating FULL OUTER JOIN',
    displayTitle: 'Practice MCQ 5: Simulating FULL OUTER JOIN in MySQL',
    answer: 'A',
    explanation: 'MySQL lacks a native FULL OUTER JOIN keyword. Combining LEFT JOIN and RIGHT JOIN with UNION yields all matched rows (deduplicated) plus unmatched rows from both tables.',
  },
  'PRACTICE MCQ6': {
    topicId: 'subqueries-sets',
    subTopic: 'EXISTS Predicate',
    displayTitle: 'Practice MCQ 6: How EXISTS Works',
    answer: 'B',
    explanation: 'EXISTS is a boolean predicate that short-circuits and evaluates to TRUE as soon as the subquery produces at least one row (regardless of column values or whether the subquery is correlated).',
  },
  'PRACTICE MCQ7': {
    topicId: 'views-dcl',
    subTopic: 'GRANT Privileges',
    displayTitle: 'Practice MCQ 7: Granting Read Access Across a Database',
    answer: 'B',
    explanation: 'In MySQL DCL, read access is the SELECT privilege, database-wide table scope is written db_name.*, and user accounts include host: GRANT SELECT ON school.* TO \'amit\'@\'localhost\';.',
  },
  'PRACTICE MCQ8': {
    topicId: 'views-dcl',
    subTopic: 'WITH CHECK OPTION',
    displayTitle: 'Practice MCQ 8: Purpose of WITH CHECK OPTION',
    answer: 'A',
    explanation: 'WITH CHECK OPTION validates every INSERT or UPDATE performed through an updatable view against the view\'s WHERE condition, rejecting modifications that would make the row disappear from the view.',
  },
  'PRACTICE MCQ9': {
    topicId: 'normalization',
    subTopic: 'Second Normal Form (2NF)',
    displayTitle: 'Practice MCQ 9: Partial Dependency Violation',
    answer: 'A',
    explanation: 'A non-prime attribute (student_name) depending on only part of a composite candidate key (student_id, course_id) is a partial dependency, which directly violates Second Normal Form (2NF).',
  },
  'PRACTICE MCQ10': {
    topicId: 'stored-procedures',
    subTopic: 'DELIMITER Directive',
    displayTitle: 'Practice MCQ 10: Why DELIMITER $$ Is Needed',
    answer: 'D',
    explanation: 'MySQL clients treat ; as the end of a statement by default. Temporarily changing the delimiter (e.g. DELIMITER $$) lets internal semicolons inside BEGIN ... END pass through to the server as part of a single CREATE PROCEDURE statement.',
  },
};

module.exports = { TOPICS, ETE_CODING, ETE_MCQS };
