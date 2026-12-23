# DBMS & MySQL 8.0 Complete Coding Question Bank (Topic-Wise)

> **Total:** 98 deduplicated MySQL 8.0 coding problems (ETE Set 1 + DBSTA + ST2) organized topic-wise with schemas, hints, verified solutions, and expected outputs.

---

## 01. DDL, Constraints & DML (6 Problems)

### Q1. ETE PQ1: Create Suppliers Table with Constraints
*Source: ETE Set 1 · CREATE TABLE & Constraints*

ShopSmart wants to track its suppliers. Create a table suppliers with: supplier_id (integer, primary key, auto increment), supplier_name (up to 50 characters, must not be empty), phone (exactly 10 characters, no two suppliers may share a phone number), city (up to 20 characters, default 'Mohali') and rating (one decimal place, for example 4.5).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS suppliers;
```

**Hint:** Use AUTO_INCREMENT on supplier_id, NOT NULL on supplier_name, CHAR(10) UNIQUE on phone, DEFAULT 'Mohali' on city, and DECIMAL(2,1) or DECIMAL(3,1) on rating.

**Verified MySQL 8.0 Solution:**
```sql
CREATE TABLE suppliers (
  supplier_id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_name VARCHAR(50) NOT NULL,
  phone CHAR(10) UNIQUE,
  city VARCHAR(20) DEFAULT 'Mohali',
  rating DECIMAL(3,1)
);
```

**Verification Query:**
```sql
INSERT INTO suppliers (supplier_name, phone, rating) VALUES ('Apex Supply', '9876543210', 4.5);
INSERT INTO suppliers (supplier_name, phone, city, rating) VALUES ('North Star', '9123456789', 'Delhi', 4.8);
SELECT supplier_id, supplier_name, phone, city, rating FROM suppliers ORDER BY supplier_id;
SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_KEY, COLUMN_DEFAULT, EXTRA
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'suppliers'
ORDER BY ORDINAL_POSITION;
```

**Expected Output:**
```text
supplier_id	supplier_name	phone	city	rating
1	Apex Supply	9876543210	Mohali	4.5
2	North Star	9123456789	Delhi	4.8
COLUMN_NAME	IS_NULLABLE	COLUMN_KEY	COLUMN_DEFAULT	EXTRA
supplier_id	NO	PRI	NULL	auto_increment
supplier_name	NO		NULL
phone	YES	UNI	NULL
city	YES		Mohali
rating	YES		NULL
```

---

### Q2. ETE PQ2: Alter Customers Table (Email & Loyalty Points)
*Source: ETE Set 1 · ALTER TABLE ADD COLUMN*

The marketing team wants an email address and loyalty points for every customer. Alter the table customers: add email (VARCHAR(60)) and loyalty_points (integer, default 0). Existing customers must get 0 loyalty points.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');
```

**Hint:** Use ALTER TABLE customers ADD COLUMN email VARCHAR(60), ADD COLUMN loyalty_points INT DEFAULT 0;

**Verified MySQL 8.0 Solution:**
```sql
ALTER TABLE customers
  ADD COLUMN email VARCHAR(60),
  ADD COLUMN loyalty_points INT DEFAULT 0;
```

**Verification Query:**
```sql
SELECT customer_id, customer_name, city, email, loyalty_points
FROM customers
ORDER BY customer_id;
```

**Expected Output:**
```text
customer_id	customer_name	city	email	loyalty_points
1	Aman Traders	Mohali	NULL	0
2	Bhatia Stores	Delhi	NULL	0
3	Kapoor and Co	Pune	NULL	0
4	Dhillon Mart	Mohali	NULL	0
5	Singla Sons	Delhi	NULL	0
```

---

### Q3. ETE PQ3: Create Feedback Table & Add Named Keys
*Source: ETE Set 1 · ALTER TABLE Primary & Foreign Keys*

Create a table feedback(feedback_id INT, customer_id INT, product_id INT, comments VARCHAR(200)) without any constraint. Then use ALTER TABLE to make feedback_id the primary key and add two named foreign keys: fk_fb_cust (customer_id references customers) and fk_fb_prod (product_id references products).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** First CREATE TABLE feedback without constraints, then ALTER TABLE feedback ADD PRIMARY KEY (feedback_id), ADD CONSTRAINT fk_fb_cust FOREIGN KEY ..., ADD CONSTRAINT fk_fb_prod FOREIGN KEY ...

**Verified MySQL 8.0 Solution:**
```sql
CREATE TABLE feedback (
  feedback_id INT,
  customer_id INT,
  product_id INT,
  comments VARCHAR(200)
);

ALTER TABLE feedback
  ADD PRIMARY KEY (feedback_id),
  ADD CONSTRAINT fk_fb_cust FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  ADD CONSTRAINT fk_fb_prod FOREIGN KEY (product_id) REFERENCES products(product_id);
```

**Verification Query:**
```sql
SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'feedback'
ORDER BY CONSTRAINT_NAME;
SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'feedback'
ORDER BY CONSTRAINT_NAME, ORDINAL_POSITION;
```

**Expected Output:**
```text
CONSTRAINT_NAME	CONSTRAINT_TYPE
fk_fb_cust	FOREIGN KEY
fk_fb_prod	FOREIGN KEY
PRIMARY	PRIMARY KEY
CONSTRAINT_NAME	COLUMN_NAME	REFERENCED_TABLE_NAME	REFERENCED_COLUMN_NAME
fk_fb_cust	customer_id	customers	customer_id
fk_fb_prod	product_id	products	product_id
PRIMARY	feedback_id	NULL	NULL
```

---

### Q4. ETE PQ4: Multi-Row Product Insertion
*Source: ETE Set 1 · Multi-Row INSERT*

Three new products arrive: (7, 'Headphones', 'Accessories', 1500, 40), (8, 'Router', 'Networking', 2200, 25) and (9, 'Printer', 'Computers', 8000, 6). Insert all three with ONE INSERT statement.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Insert all three tuples in a single INSERT INTO products VALUES (...), (...), (...); statement.

**Verified MySQL 8.0 Solution:**
```sql
INSERT INTO products (product_id, product_name, category, price, stock) VALUES
  (7, 'Headphones', 'Accessories', 1500, 40),
  (8, 'Router', 'Networking', 2200, 25),
  (9, 'Printer', 'Computers', 8000, 6);
```

**Verification Query:**
```sql
SELECT product_id, product_name, category, price, stock
FROM products
ORDER BY product_id;
```

**Expected Output:**
```text
product_id	product_name	category	price	stock
1	Keyboard	Accessories	1200.00	50
2	Mouse	Accessories	600.00	80
3	Monitor	Display	9500.00	10
4	Webcam	Accessories	3000.00	5
5	Pen Drive	Storage	450.00	100
6	Laptop	Computers	55000.00	7
7	Headphones	Accessories	1500.00	40
8	Router	Networking	2200.00	25
9	Printer	Computers	8000.00	6
```

---

### Q5. ETE PQ5: Conditional 10% Salary Raise for IT
*Source: ETE Set 1 · Conditional UPDATE*

The IT department (dept_id 20) gets a 10 percent raise, but only employees who currently earn less than 80000. Write the UPDATE.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** UPDATE employees SET salary = salary * 1.10 WHERE dept_id = 20 AND salary < 80000;

**Verified MySQL 8.0 Solution:**
```sql
UPDATE employees
SET salary = salary * 1.10
WHERE dept_id = 20 AND salary < 80000;
```

**Verification Query:**
```sql
SELECT emp_id, emp_name, dept_id, salary
FROM employees
ORDER BY emp_id;
```

**Expected Output:**
```text
emp_id	emp_name	dept_id	salary
101	Aman	10	45000.00
102	Riya	10	52000.00
103	Karan	20	82500.00
104	Neha	20	74800.00
105	Vikas	20	82000.00
106	Simran	30	39000.00
107	Arjun	30	41000.00
108	Pooja	40	58000.00
109	Rohit	40	61000.00
110	Isha	NULL	48000.00
```

---

### Q6. ETE PQ6: Delete Cancelled Orders & Order Items
*Source: ETE Set 1 · Referential-Safe DELETE*

Cancelled orders must be removed from the system. Delete every Cancelled order together with its order_items rows. (Think about the order of the two DELETE statements because of the foreign key.)

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');

CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items VALUES
  (1001,1,2),
  (1001,2,5),
  (1002,3,2),
  (1003,4,1),
  (1003,5,4),
  (1004,3,1),
  (1004,1,3),
  (1004,2,2),
  (1005,2,10),
  (1006,3,1),
  (1006,4,2);
```

**Hint:** Delete child rows from order_items first (matching Cancelled orders), then delete from orders WHERE status = 'Cancelled'.

**Verified MySQL 8.0 Solution:**
```sql
DELETE FROM order_items
WHERE order_id IN (
  SELECT order_id FROM orders WHERE status = 'Cancelled'
);

DELETE FROM orders
WHERE status = 'Cancelled';
```

**Verification Query:**
```sql
SELECT order_id, customer_id, status
FROM orders
ORDER BY order_id;
SELECT order_id, product_id, qty
FROM order_items
ORDER BY order_id, product_id;
```

**Expected Output:**
```text
order_id	customer_id	status
1001	1	Delivered
1002	2	Delivered
1004	3	Delivered
1005	4	Pending
1006	2	Delivered
order_id	product_id	qty
1001	1	2
1001	2	5
1002	3	2
1004	1	3
1004	2	2
1004	3	1
1005	2	10
1006	3	1
1006	4	2
```

---

## 02. DQL, Filtering, Aggregates & Grouping (6 Problems)

### Q7. ETE PQ7: Employees in Delhi/Pune within Salary Band
*Source: ETE Set 1 · WHERE, IN & BETWEEN*

HR wants employees who live in Delhi or Pune and earn between 45000 and 70000 (both included). Show emp_name, city and salary, highest salary first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Filter using city IN ('Delhi', 'Pune') AND salary BETWEEN 45000 AND 70000, ordered by salary DESC.

**Verified MySQL 8.0 Solution:**
```sql
SELECT emp_name, city, salary
FROM employees
WHERE city IN ('Delhi', 'Pune')
  AND salary BETWEEN 45000 AND 70000
ORDER BY salary DESC;
```

**Expected Output:**
```text
emp_name	city	salary
Neha	Pune	68000.00
Pooja	Delhi	58000.00
Riya	Delhi	52000.00
Isha	Pune	48000.00
```

---

### Q8. ETE PQ8: Top 3 Most Expensive Products
*Source: ETE Set 1 · ORDER BY & LIMIT*

The manager wants a quick look at the three most expensive products. Show product_name and price, most expensive first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Use ORDER BY price DESC LIMIT 3.

**Verified MySQL 8.0 Solution:**
```sql
SELECT product_name, price
FROM products
ORDER BY price DESC
LIMIT 3;
```

**Expected Output:**
```text
product_name	price
Laptop	55000.00
Monitor	9500.00
Webcam	3000.00
```

---

### Q9. ETE PQ9: Delivered Orders with Formatted Dates
*Source: ETE Set 1 · Date Filtering & DATE_FORMAT*

List the Delivered orders placed from 2026-10-03 to 2026-10-12 (both dates included). Show order_id, order_date and the date written like 09-Oct-2026 as formatted_date. Oldest order first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');
```

**Hint:** Use DATE_FORMAT(order_date, '%d-%b-%Y') AS formatted_date and filter status = 'Delivered' with BETWEEN.

**Verified MySQL 8.0 Solution:**
```sql
SELECT
  order_id,
  order_date,
  DATE_FORMAT(order_date, '%d-%b-%Y') AS formatted_date
FROM orders
WHERE status = 'Delivered'
  AND order_date BETWEEN '2026-10-03' AND '2026-10-12'
ORDER BY order_date ASC;
```

**Expected Output:**
```text
order_id	order_date	formatted_date
1002	2026-10-03	03-Oct-2026
1004	2026-10-09	09-Oct-2026
```

---

### Q10. ETE PQ10: Company-Wide Payroll Summary
*Source: ETE Set 1 · Aggregate Functions*

The CFO wants one row with: total number of employees (emp_count), total salary (total_salary), average salary rounded to 2 decimals (avg_salary), lowest (min_salary) and highest salary (max_salary).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Use COUNT(*), SUM(salary), ROUND(AVG(salary), 2), MIN(salary), and MAX(salary) with the exact aliases requested.

**Verified MySQL 8.0 Solution:**
```sql
SELECT
  COUNT(*) AS emp_count,
  SUM(salary) AS total_salary,
  ROUND(AVG(salary), 2) AS avg_salary,
  MIN(salary) AS min_salary,
  MAX(salary) AS max_salary
FROM employees;
```

**Expected Output:**
```text
emp_count	total_salary	avg_salary	min_salary	max_salary
10	569000.00	56900.00	39000.00	82000.00
```

---

### Q11. ETE PQ11: High-Average Departments (GROUP BY & HAVING)
*Source: ETE Set 1 · GROUP BY & HAVING*

Show dept_id, number of employees (emp_count) and average salary (avg_salary, 2 decimals) for every department whose average salary is more than 55000. Employees without department must be ignored. Highest average first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Filter dept_id IS NOT NULL in WHERE, group by dept_id, filter AVG(salary) > 55000 in HAVING, and order by avg_salary DESC.

**Verified MySQL 8.0 Solution:**
```sql
SELECT
  dept_id,
  COUNT(*) AS emp_count,
  ROUND(AVG(salary), 2) AS avg_salary
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING AVG(salary) > 55000
ORDER BY avg_salary DESC;
```

**Expected Output:**
```text
dept_id	emp_count	avg_salary
20	3	75000.00
40	2	59500.00
```

---

### Q12. ETE PQ12: High-Spending Delivered Customers
*Source: ETE Set 1 · Multi-Table Aggregation & HAVING*

Value of an order line = qty * price. For Delivered orders only, show each customer_name with total_spent (sum of line values). Keep customers who spent more than 10000 and show the biggest spender first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');

CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items VALUES
  (1001,1,2),
  (1001,2,5),
  (1002,3,2),
  (1003,4,1),
  (1003,5,4),
  (1004,3,1),
  (1004,1,3),
  (1004,2,2),
  (1005,2,10),
  (1006,3,1),
  (1006,4,2);
```

**Hint:** Join customers, orders, order_items, and products; filter status = 'Delivered', group by customer, and use HAVING SUM(oi.qty * p.price) > 10000.

**Verified MySQL 8.0 Solution:**
```sql
SELECT
  c.customer_name,
  SUM(oi.qty * p.price) AS total_spent
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE o.status = 'Delivered'
GROUP BY c.customer_id, c.customer_name
HAVING SUM(oi.qty * p.price) > 10000
ORDER BY total_spent DESC;
```

**Expected Output:**
```text
customer_name	total_spent
Bhatia Stores	34500.00
Kapoor and Co	14300.00
```

---

## 03. Joins (8 Problems)

### Q13. ETE PQ13: Orders with Customer Names (INNER JOIN)
*Source: ETE Set 1 · INNER JOIN*

Show every order with the customer's name: order_id, customer_name, order_date and status, ordered by order_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');
```

**Hint:** Join orders and customers on customer_id and order by order_id.

**Verified MySQL 8.0 Solution:**
```sql
SELECT o.order_id, c.customer_name, o.order_date, o.status
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id
ORDER BY o.order_id;
```

**Expected Output:**
```text
order_id	customer_name	order_date	status
1001	Aman Traders	2026-10-01	Delivered
1002	Bhatia Stores	2026-10-03	Delivered
1003	Aman Traders	2026-10-05	Cancelled
1004	Kapoor and Co	2026-10-09	Delivered
1005	Dhillon Mart	2026-10-12	Pending
1006	Bhatia Stores	2026-10-15	Delivered
```

---

### Q14. ETE PQ14: Customers Without Any Orders (LEFT JOIN)
*Source: ETE Set 1 · LEFT JOIN Anti-Join*

Marketing wants to send a coupon to customers who have not placed a single order. Show customer_id and customer_name of such customers using a LEFT JOIN.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');
```

**Hint:** Use LEFT JOIN orders ON c.customer_id = o.customer_id and filter WHERE o.order_id IS NULL.

**Verified MySQL 8.0 Solution:**
```sql
SELECT c.customer_id, c.customer_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;
```

**Expected Output:**
```text
customer_id	customer_name
5	Singla Sons
```

---

### Q15. ETE PQ15: Full Outer Join of Employees & Departments
*Source: ETE Set 1 · Simulated FULL OUTER JOIN*

Show all employees with their department name AND all departments even if they have no employee, and employees even if they have no department. MySQL has no FULL JOIN, so combine a LEFT JOIN and a RIGHT JOIN with UNION. Columns: emp_name, dept_name. Order by dept_name, emp_name.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Combine a LEFT JOIN and a RIGHT JOIN with UNION, then apply ORDER BY dept_name, emp_name at the end.

**Verified MySQL 8.0 Solution:**
```sql
SELECT e.emp_name, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
UNION
SELECT e.emp_name, d.dept_name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY dept_name, emp_name;
```

**Expected Output:**
```text
emp_name	dept_name
Isha	NULL
Pooja	Finance
Rohit	Finance
Arjun	HR
Simran	HR
Karan	IT
Neha	IT
Vikas	IT
NULL	Legal
Aman	Sales
Riya	Sales
```

---

### Q16. DBSTA Q01: Employee & Department Details (Inner Join)
*Source: DBSTA Lab · Inner Join*

Write an SQL query to display the `emp_name`, `salary`, and `dept_name` by combining employees with their corresponding departments.

- Return only those employees who are assigned to a department that exists in the `department` table.
- Sort the result in ascending order of `emp_name`.
- Return columns in exact order: `emp_name`, `salary`, `dept_name`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE department (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(50)
);
CREATE TABLE employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(8,2),
    dept_id INT,
    FOREIGN KEY (dept_id) REFERENCES department(dept_id)
);
INSERT INTO department (dept_id, dept_name) VALUES
(101, 'HR'), (102, 'IT'), (103, 'Finance'), (104, 'Marketing'), (105, 'Sales');
INSERT INTO employee (emp_id, emp_name, salary, dept_id) VALUES
(1, 'Aman', 45000.00, 102),
(2, 'Riya', 65000.00, 101),
(3, 'Karan', 55000.00, 103),
(4, 'Neha', 75000.00, 104),
(5, 'Rahul', 48000.00, 105);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT e.emp_name, e.salary, d.dept_name
FROM employee e
INNER JOIN department d ON e.dept_id = d.dept_id
ORDER BY e.emp_name ASC;
```

**Expected Output:**
```text
emp_name	salary	dept_name
Aman	45000.00	IT
Karan	55000.00	Finance
Neha	75000.00	Marketing
Rahul	48000.00	Sales
Riya	65000.00	HR
```

---

### Q17. DBSTA Q02: High-Salary Employees with Department (Cross Join)
*Source: DBSTA Lab · Cross Join*

Write an SQL query to display the `emp_name`, `dept_name`, and `salary` by retrieving the employee details along with the corresponding department name from the `employee` and `department` tables using their related column.

- Display only those records where the `salary` is greater than `50000`.
- Return columns in exact order: `emp_name`, `dept_name`, `salary`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE department (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(50)
);
CREATE TABLE employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(8,2),
    dept_id INT
);
INSERT INTO department (dept_id, dept_name) VALUES
(101, 'HR'), (102, 'IT'), (103, 'Finance'), (104, 'Marketing'), (105, 'Sales');
INSERT INTO employee (emp_id, emp_name, salary, dept_id) VALUES
(1, 'Aman', 45000.00, 101),
(2, 'Riya', 65000.00, 102),
(3, 'Karan', 55000.00, 103),
(4, 'Neha', 75000.00, 104),
(5, 'Rahul', 48000.00, 105);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT e.emp_name, d.dept_name, e.salary
FROM employee e
CROSS JOIN department d
WHERE e.dept_id = d.dept_id
  AND e.salary > 50000;
```

**Expected Output:**
```text
emp_name	dept_name	salary
Riya	IT	65000.00
Karan	Finance	55000.00
Neha	Marketing	75000.00
```

---

### Q18. DBSTA Q03: All Departments with Employees (Outer Join)
*Source: DBSTA Lab · Outer Join*

Write an SQL query to display the `dept_name`, `emp_name`, and `salary` by combining the `department` and `employee` tables.

- Display **all** departments, including departments that currently have no employees.
- Sort the result in ascending order of `dept_name`.
- Return columns in exact order: `dept_name`, `emp_name`, `salary`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(8,2),
    dept_id INT
);
CREATE TABLE department (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(50)
);
INSERT INTO employee (emp_id, emp_name, salary, dept_id) VALUES
(1, 'Aman', 45000.00, 101),
(2, 'Riya', 65000.00, 102),
(3, 'Karan', 55000.00, 101),
(4, 'Neha', 75000.00, 104),
(5, 'Rahul', 48000.00, 102);
INSERT INTO department (dept_id, dept_name) VALUES
(101, 'HR'), (102, 'IT'), (103, 'Finance'), (104, 'Marketing'), (105, 'Sales');
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT d.dept_name, e.emp_name, e.salary
FROM department d
LEFT JOIN employee e ON d.dept_id = e.dept_id
ORDER BY d.dept_name ASC;
```

**Expected Output:**
```text
dept_name	emp_name	salary
Finance	NULL	NULL
HR	Karan	55000.00
HR	Aman	45000.00
IT	Rahul	48000.00
IT	Riya	65000.00
Marketing	Neha	75000.00
Sales	NULL	NULL
```

---

### Q19. DBSTA Q04: All Hospitals with Doctors (Outer Join)
*Source: DBSTA Lab · Outer Join*

Write an SQL query to display the `hospital_name`, `doctor_name`, and `salary` by combining the `hospital` and `doctor` tables.

- Display **all** hospitals, including hospitals that do not have any doctors.
- Sort the result in ascending order of `hospital_name`.
- Return columns in exact order: `hospital_name`, `doctor_name`, `salary`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE doctor (
    doctor_id INT PRIMARY KEY,
    doctor_name VARCHAR(50),
    salary DECIMAL(8,2),
    hospital_id INT
);
CREATE TABLE hospital (
    hospital_id INT PRIMARY KEY,
    hospital_name VARCHAR(50)
);
INSERT INTO doctor (doctor_id, doctor_name, salary, hospital_id) VALUES
(1, 'Dr. Aman', 85000.00, 101),
(2, 'Dr. Riya', 95000.00, 102),
(3, 'Dr. Karan', 75000.00, 101),
(4, 'Dr. Neha', 110000.00, 104),
(5, 'Dr. Rahul', 80000.00, 102);
INSERT INTO hospital (hospital_id, hospital_name) VALUES
(101, 'City Hospital'), (102, 'Sunrise Hospital'), (103, 'Fortis Hospital'), (104, 'Shanti Hospital'), (105, 'Silver Hospital');
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT h.hospital_name, d.doctor_name, d.salary
FROM hospital h
LEFT JOIN doctor d ON h.hospital_id = d.hospital_id
ORDER BY h.hospital_name ASC;
```

**Expected Output:**
```text
hospital_name	doctor_name	salary
City Hospital	Dr. Karan	75000.00
City Hospital	Dr. Aman	85000.00
Fortis Hospital	NULL	NULL
Shanti Hospital	Dr. Neha	110000.00
Silver Hospital	NULL	NULL
Sunrise Hospital	Dr. Rahul	80000.00
Sunrise Hospital	Dr. Riya	95000.00
```

---

### Q20. DBSTA Q05: High-Salary Doctors with Hospitals (Outer Join)
*Source: DBSTA Lab · Outer Join*

Write an SQL query to display the `hospital_name`, `doctor_name`, and `salary` by combining the `hospital` and `doctor` tables.

- Display only those records where the `salary` is greater than `90000.00`.
- Sort the result in descending order of `salary`.
- Return columns in exact order: `hospital_name`, `doctor_name`, `salary`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE doctor (
    doctor_id INT PRIMARY KEY,
    doctor_name VARCHAR(50),
    salary DECIMAL(8,2),
    hospital_id INT
);
CREATE TABLE hospital (
    hospital_id INT PRIMARY KEY,
    hospital_name VARCHAR(50)
);
INSERT INTO doctor (doctor_id, doctor_name, salary, hospital_id) VALUES
(1, 'Dr. Aman', 85000.00, 101),
(2, 'Dr. Riya', 95000.00, 102),
(3, 'Dr. Karan', 75000.00, 101),
(4, 'Dr. Neha', 110000.00, 104),
(5, 'Dr. Rahul', 80000.00, 102);
INSERT INTO hospital (hospital_id, hospital_name) VALUES
(101, 'City Hospital'), (102, 'Sunrise Hospital'), (103, 'Fortis Hospital'), (104, 'Shanti Hospital'), (105, 'Silver Hospital');
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT h.hospital_name, d.doctor_name, d.salary
FROM hospital h
LEFT JOIN doctor d ON h.hospital_id = d.hospital_id
WHERE d.salary > 90000.00
ORDER BY d.salary DESC;
```

**Expected Output:**
```text
hospital_name	doctor_name	salary
Shanti Hospital	Dr. Neha	110000.00
Sunrise Hospital	Dr. Riya	95000.00
```

---

## 04. Subqueries & Set Operations (15 Problems)

### Q21. ETE PQ16: Employees Earning Above Company Average
*Source: ETE Set 1 · Scalar Subquery*

Show emp_name and salary of the employees who earn more than the average salary of all employees. Highest salary first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Compare salary > (SELECT AVG(salary) FROM employees) and sort by salary DESC.

**Verified MySQL 8.0 Solution:**
```sql
SELECT emp_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
```

**Expected Output:**
```text
emp_name	salary
Vikas	82000.00
Karan	75000.00
Neha	68000.00
Rohit	61000.00
Pooja	58000.00
```

---

### Q22. ETE PQ17: Customers Who Ordered a Monitor (IN Subqueries)
*Source: ETE Set 1 · Nested IN Subqueries*

Show the customer_name of customers who have ordered the product 'Monitor' in any order. Use IN with subqueries. Alphabetical order, no duplicates.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');

CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items VALUES
  (1001,1,2),
  (1001,2,5),
  (1002,3,2),
  (1003,4,1),
  (1003,5,4),
  (1004,3,1),
  (1004,1,3),
  (1004,2,2),
  (1005,2,10),
  (1006,3,1),
  (1006,4,2);
```

**Hint:** Chain IN subqueries from customers -> orders -> order_items -> products where product_name = 'Monitor'.

**Verified MySQL 8.0 Solution:**
```sql
SELECT customer_name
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
ORDER BY customer_name;
```

**Expected Output:**
```text
customer_name
Bhatia Stores
Kapoor and Co
```

---

### Q23. ETE PQ18: Employees Above Their Own Department Average
*Source: ETE Set 1 · Correlated Subquery*

Show emp_name, dept_id and salary of employees who earn more than the average salary of their own department (correlated subquery). Order by emp_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Reference the outer alias e.dept_id inside the subquery: WHERE e.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id).

**Verified MySQL 8.0 Solution:**
```sql
SELECT e.emp_name, e.dept_id, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(e2.salary)
  FROM employees e2
  WHERE e2.dept_id = e.dept_id
)
ORDER BY e.emp_id;
```

**Expected Output:**
```text
emp_name	dept_id	salary
Riya	10	52000.00
Vikas	20	82000.00
Arjun	30	41000.00
Rohit	40	61000.00
```

---

### Q24. ETE PQ19: Combined Unique Cities (UNION)
*Source: ETE Set 1 · UNION*

Make one list of all cities where ShopSmart has either an employee or a customer. Each city must appear only once, in alphabetical order. Column name: city.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');
```

**Hint:** UNION automatically removes duplicate cities; add ORDER BY city at the end.

**Verified MySQL 8.0 Solution:**
```sql
SELECT city FROM employees
UNION
SELECT city FROM customers
ORDER BY city;
```

**Expected Output:**
```text
city
Delhi
Mohali
Pune
```

---

### Q25. ETE PQ20: Product Order Set Intersection & Difference
*Source: ETE Set 1 · Simulated INTERSECT & MINUS*

(a) Customers who ordered BOTH a Keyboard and a Mouse (INTERSECT idea). (b) Customers who ordered a Monitor but NOT a Webcam (MINUS idea). Older MySQL versions have no INTERSECT/MINUS, so write both with IN / NOT IN. Show customer_name only; expected output shows (a) then (b).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');

CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items VALUES
  (1001,1,2),
  (1001,2,5),
  (1002,3,2),
  (1003,4,1),
  (1003,5,4),
  (1004,3,1),
  (1004,1,3),
  (1004,2,2),
  (1005,2,10),
  (1006,3,1),
  (1006,4,2);
```

**Hint:** Write two SELECT queries: (a) customer_id IN (Keyboard buyers) AND customer_id IN (Mouse buyers); (b) customer_id IN (Monitor buyers) AND customer_id NOT IN (Webcam buyers).

**Verified MySQL 8.0 Solution:**
```sql
SELECT customer_name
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
ORDER BY customer_name;
```

**Expected Output:**
```text
customer_name
Aman Traders
Kapoor and Co
customer_name
Kapoor and Co
```

---

### Q26. DBSTA Q06: Accounts Above Overall Average Balance (Independent Subquery)
*Source: DBSTA Lab · Independent Subqueries*

Given table `account(acc_no, ifsc, branch, balance)`, display the `acc_no`, `branch`, and `balance` of accounts whose balance is greater than the average balance of **all** accounts.

- Order results by `balance` in descending order.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE account (
    acc_no BIGINT PRIMARY KEY,
    ifsc CHAR(11) NOT NULL,
    branch VARCHAR(30),
    balance DECIMAL(12,2)
);
INSERT INTO account VALUES
(1001,'SBIN0001234','Rajpura',5000),
(1002,'HDFC0002345','Delhi',8200),
(1003,'PUNB0003456','Rajpura',12000),
(1004,'ICIC0004567','Delhi',3500),
(1005,'UTIB0005678','Mumbai',15000),
(1006,'AXIS0006789','Rajpura',7000),
(1007,'SBIN0007890','Mumbai',6000),
(1008,'HDFC0008901','Delhi',9000);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT acc_no, branch, balance
FROM account
WHERE balance > (SELECT AVG(balance) FROM account)
ORDER BY balance DESC;
```

**Expected Output:**
```text
acc_no	branch	balance
1005	Mumbai	15000.00
1003	Rajpura	12000.00
1008	Delhi	9000.00
```

---

### Q27. DBSTA Q07: Employees Earning Above Department Average (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `employee(emp_id, name, salary, dept_id)`, display the `emp_id`, `name`, `salary`, and `dept_id` of employees whose salary is greater than the average salary of their respective department.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE employee (
    emp_id INT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    salary DECIMAL(10,2),
    dept_id INT
);
INSERT INTO employee VALUES
(101,'Amit',45000,10),
(102,'Neha',52000,20),
(103,'Rahul',28000,10),
(104,'Priya',60000,20),
(105,'Rohan',41000,10),
(106,'Simran',72000,30),
(107,'Karan',35000,20),
(108,'Pooja',48000,30);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT e1.emp_id, e1.name, e1.salary, e1.dept_id
FROM employee e1
WHERE e1.salary > (
    SELECT AVG(e2.salary)
    FROM employee e2
    WHERE e2.dept_id = e1.dept_id
);
```

**Expected Output:**
```text
emp_id	name	salary	dept_id
101	Amit	45000.00	10
102	Neha	52000.00	20
104	Priya	60000.00	20
105	Rohan	41000.00	10
106	Simran	72000.00	30
```

---

### Q28. DBSTA Q08: Accounts Above Branch Average Balance (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `account(acc_no, ifsc, branch, balance)`, display the `acc_no`, `branch`, and `balance` of accounts whose balance is greater than the average balance of accounts belonging to the **same branch**.

- Order results by `branch` ascending and `balance` descending.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE account (
    acc_no BIGINT PRIMARY KEY,
    ifsc CHAR(11) NOT NULL,
    branch VARCHAR(30),
    balance DECIMAL(12,2)
);
INSERT INTO account VALUES
(1001,'SBIN0001234','Rajpura',5000),
(1002,'HDFC0002345','Delhi',8200),
(1003,'PUNB0003456','Rajpura',12000),
(1004,'ICIC0004567','Delhi',3500),
(1005,'UTIB0005678','Mumbai',15000),
(1006,'AXIS0006789','Rajpura',7000),
(1007,'SBIN0007890','Mumbai',6000),
(1008,'HDFC0008901','Delhi',9000);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT a1.acc_no, a1.branch, a1.balance
FROM account a1
WHERE a1.balance > (
    SELECT AVG(a2.balance)
    FROM account a2
    WHERE a2.branch = a1.branch
)
ORDER BY a1.branch ASC, a1.balance DESC;
```

**Expected Output:**
```text
acc_no	branch	balance
1008	Delhi	9000.00
1002	Delhi	8200.00
1005	Mumbai	15000.00
1003	Rajpura	12000.00
```

---

### Q29. DBSTA Q09: Books Priced Above Korth's Average Price (Independent Subquery)
*Source: DBSTA Lab · Independent Subqueries*

Given table `books(book_id, title, author, price)`, display the `book_id`, `title`, `author`, and `price` of books whose price is greater than the average price of books written by the author `'Korth'`.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE books (
    book_id INT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    author VARCHAR(60),
    price DECIMAL(8,2)
);
INSERT INTO books VALUES
(101,'DBMS','Korth',650),
(102,'Java','Herbert Schildt',750),
(103,'Python','Mark Lutz',900),
(104,'Advanced DBMS','Korth',850),
(105,'Operating Systems','Silberschatz',800),
(106,'Computer Networks','Tanenbaum',550),
(107,'Java Programming','Herbert Schildt',700),
(108,'Database Management','Korth',950);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT book_id, title, author, price
FROM books
WHERE price > (
    SELECT AVG(price)
    FROM books
    WHERE author = 'Korth'
);
```

**Expected Output:**
```text
book_id	title	author	price
103	Python	Mark Lutz	900.00
104	Advanced DBMS	Korth	850.00
108	Database Management	Korth	950.00
```

---

### Q30. DBSTA Q10: Customers Above City Average Purchase (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `customers(customer_id, customer_name, email, city, purchase_amount)`, display the `customer_id`, `customer_name`, `city`, and `purchase_amount` of customers whose purchase amount is greater than the average purchase amount of customers from their respective city.

- Order results by `city` ascending and `purchase_amount` descending.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    customer_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    city VARCHAR(30),
    purchase_amount DECIMAL(10,2)
);
INSERT INTO customers VALUES
(1,'Harsh','harsh@gmail.com','Rajpura',2500),
(2,'Amit','amit@gmail.com','Delhi',1800),
(3,'Priya','priya@gmail.com','Mumbai',3200),
(4,'Rohan','rohan@gmail.com','Delhi',1200),
(5,'Simran','simran@gmail.com','Rajpura',4500),
(6,'Karan','karan@gmail.com','Pune',900),
(7,'Neha','neha@gmail.com','Mumbai',2100),
(8,'Pooja','pooja@gmail.com','Delhi',3500);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT c1.customer_id, c1.customer_name, c1.city, c1.purchase_amount
FROM customers c1
WHERE c1.purchase_amount > (
    SELECT AVG(c2.purchase_amount)
    FROM customers c2
    WHERE c2.city = c1.city
)
ORDER BY c1.city ASC, c1.purchase_amount DESC;
```

**Expected Output:**
```text
customer_id	customer_name	city	purchase_amount
8	Pooja	Delhi	3500.00
3	Priya	Mumbai	3200.00
5	Simran	Rajpura	4500.00
```

---

### Q31. DBSTA Q11: Books Priced Above Same Author Average (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `books(book_id, title, author, price)`, display the `book_id`, `title`, `author`, and `price` of books whose price is greater than the average price of books written by the **same author**.

- Order results alphabetically by `author` ascending and then by `price` descending.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE books (
    book_id INT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    author VARCHAR(60),
    price DECIMAL(8,2)
);
INSERT INTO books VALUES
(101,'DBMS','Korth',650),
(102,'Java','Herbert Schildt',750),
(103,'Python','Mark Lutz',900),
(104,'Advanced DBMS','Korth',850),
(105,'Operating Systems','Silberschatz',800),
(106,'Computer Networks','Tanenbaum',550),
(107,'Java Programming','Herbert Schildt',700),
(108,'Database Management','Korth',950);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT b1.book_id, b1.title, b1.author, b1.price
FROM books b1
WHERE b1.price > (
    SELECT AVG(b2.price)
    FROM books b2
    WHERE b2.author = b1.author
)
ORDER BY b1.author ASC, b1.price DESC;
```

**Expected Output:**
```text
book_id	title	author	price
102	Java	Herbert Schildt	750.00
108	Database Management	Korth	950.00
104	Advanced DBMS	Korth	850.00
```

---

### Q32. DBSTA Q12: Products Above Overall Average Price (Independent Subquery)
*Source: DBSTA Lab · Independent Subqueries*

Given table `product(product_id, pname, price, category)`, display the `product_id`, `pname`, and `price` of products whose price is greater than the average price of **all** products.

- Order results by `price` in descending order.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE product (
    product_id INT PRIMARY KEY,
    pname VARCHAR(50) NOT NULL,
    price DECIMAL(8,2),
    category VARCHAR(30)
);
INSERT INTO product VALUES
(1,'Laptop',55000,'Electronics'),
(2,'Rice',1200,'Grocery'),
(3,'Shirt',900,'Clothing'),
(4,'Television',42000,'Electronics'),
(5,'Mobile',25000,'Electronics'),
(6,'Milk',60,'Grocery'),
(7,'Headphones',3000,'Electronics'),
(8,'Jeans',1800,'Clothing');
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT product_id, pname, price
FROM product
WHERE price > (SELECT AVG(price) FROM product)
ORDER BY price DESC;
```

**Expected Output:**
```text
product_id	pname	price
1	Laptop	55000.00
4	Television	42000.00
5	Mobile	25000.00
```

---

### Q33. DBSTA Q13: Students Scoring Above City Average Marks (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `student(roll, name, email, city, marks)`, display the `roll`, `name`, `city`, and `marks` of students whose marks are greater than the average marks of students from their respective city.

- Order results by `city` ascending and `marks` descending.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE student (
    roll INT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    city VARCHAR(30),
    marks DECIMAL(5,2)
);
INSERT INTO student VALUES
(1,'Amit','amit@gmail.com','Delhi',78),
(2,'Neha','neha@gmail.com','Mumbai',85),
(3,'Rahul','rahul@gmail.com','Chandigarh',72),
(4,'Priya','priya@gmail.com','Delhi',92),
(5,'Karan','karan@gmail.com','Mumbai',68),
(6,'Simran','simran@gmail.com','Pune',88),
(7,'Rohan','rohan@gmail.com','Chandigarh',81),
(8,'Pooja','pooja@gmail.com','Delhi',84);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT s1.roll, s1.name, s1.city, s1.marks
FROM student s1
WHERE s1.marks > (
    SELECT AVG(s2.marks)
    FROM student s2
    WHERE s2.city = s1.city
)
ORDER BY s1.city ASC, s1.marks DESC;
```

**Expected Output:**
```text
roll	name	city	marks
7	Rohan	Chandigarh	81.00
4	Priya	Delhi	92.00
2	Neha	Mumbai	85.00
```

---

### Q34. DBSTA Q14: Products Above Category Average Price (Correlated Subquery)
*Source: DBSTA Lab · Correlated Subqueries*

Given table `product(product_id, pname, price, category)`, display the `product_id`, `pname`, `price`, and `category` of products whose price is greater than the average price of products in their respective category.

- Order results by `category` ascending and `price` descending.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE product (
    product_id INT PRIMARY KEY,
    pname VARCHAR(50) NOT NULL,
    price DECIMAL(8,2),
    category VARCHAR(30)
);
INSERT INTO product VALUES
(1,'Laptop',55000,'Electronics'),
(2,'Rice',1200,'Grocery'),
(3,'Shirt',900,'Clothing'),
(4,'Television',42000,'Electronics'),
(5,'Mobile',25000,'Electronics'),
(6,'Milk',60,'Grocery'),
(7,'Headphones',3000,'Electronics'),
(8,'Jeans',1800,'Clothing');
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT p1.product_id, p1.pname, p1.price, p1.category
FROM product p1
WHERE p1.price > (
    SELECT AVG(p2.price)
    FROM product p2
    WHERE p2.category = p1.category
)
ORDER BY p1.category ASC, p1.price DESC;
```

**Expected Output:**
```text
product_id	pname	price	category
8	Jeans	1800.00	Clothing
1	Laptop	55000.00	Electronics
4	Television	42000.00	Electronics
2	Rice	1200.00	Grocery
```

---

### Q35. DBSTA Q15: Customers Above Overall Average Purchase (Independent Subquery)
*Source: DBSTA Lab · Independent Subqueries*

Given table `customers(customer_id, customer_name, email, city, purchase_amount)`, display the `customer_id`, `customer_name`, and `purchase_amount` of customers whose purchase amount is greater than the average purchase amount of **all** customers.

- Order results by `purchase_amount` in descending order.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    customer_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    city VARCHAR(30),
    purchase_amount DECIMAL(10,2)
);
INSERT INTO customers VALUES
(1,'Harsh','harsh@gmail.com','Rajpura',2500),
(2,'Amit','amit@gmail.com','Delhi',1800),
(3,'Priya','priya@gmail.com','Mumbai',3200),
(4,'Rohan','rohan@gmail.com','Delhi',1200),
(5,'Simran','simran@gmail.com','Rajpura',4500),
(6,'Karan','karan@gmail.com','Pune',900),
(7,'Neha','neha@gmail.com','Mumbai',2100),
(8,'Pooja','pooja@gmail.com','Delhi',3500);
```

**Verified MySQL 8.0 Solution:**
```sql
SELECT customer_id, customer_name, purchase_amount
FROM customers
WHERE purchase_amount > (SELECT AVG(purchase_amount) FROM customers)
ORDER BY purchase_amount DESC;
```

**Expected Output:**
```text
customer_id	customer_name	purchase_amount
5	Simran	4500.00
8	Pooja	3500.00
3	Priya	3200.00
1	Harsh	2500.00
```

---

## 05. Views & Access Control (DCL) (6 Problems)

### Q36. ETE PQ21: Create Analyst User & Grant Table/Column Privileges
*Source: ETE Set 1 · CREATE USER & Column-Level GRANT*

A data analyst joins ShopSmart. Create the user 'analyst'@'localhost' with the password 'Analyst#123' (use CREATE USER IF NOT EXISTS). Give this user the SELECT privilege on the table products and, only on the column price of products, the UPDATE privilege.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP USER IF EXISTS 'analyst'@'localhost';
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Use CREATE USER IF NOT EXISTS 'analyst'@'localhost' IDENTIFIED BY 'Analyst#123'; followed by GRANT SELECT, UPDATE (price) ON products TO 'analyst'@'localhost'; (or two separate GRANT statements).

**Verified MySQL 8.0 Solution:**
```sql
CREATE USER IF NOT EXISTS 'analyst'@'localhost' IDENTIFIED BY 'Analyst#123';
GRANT SELECT, UPDATE (price) ON products TO 'analyst'@'localhost';
```

**Verification Query:**
```sql
SHOW GRANTS FOR 'analyst'@'localhost';
```

**Expected Output:**
```text
Grants for analyst@localhost
GRANT USAGE ON *.* TO `analyst`@`localhost`
GRANT SELECT, UPDATE (`price`) ON `test`.`products` TO `analyst`@`localhost`
```

---

### Q37. ETE PQ22: Create Delhi Staff View
*Source: ETE Set 1 · CREATE VIEW (Row & Column Restriction)*

The Delhi office manager may see only employees living in Delhi, and not their salary. Create a view v_delhi_staff with emp_id, emp_name and dept_id of employees whose city is Delhi. Then select all rows of the view ordered by emp_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP VIEW IF EXISTS v_delhi_staff;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** CREATE VIEW v_delhi_staff AS SELECT emp_id, emp_name, dept_id FROM employees WHERE city = 'Delhi';

**Verified MySQL 8.0 Solution:**
```sql
CREATE VIEW v_delhi_staff AS
SELECT emp_id, emp_name, dept_id
FROM employees
WHERE city = 'Delhi';

SELECT * FROM v_delhi_staff ORDER BY emp_id;
```

**Verification Query:**
```sql
SELECT * FROM v_delhi_staff ORDER BY emp_id;
```

**Expected Output:**
```text
emp_id	emp_name	dept_id
102	Riya	10
105	Vikas	20
108	Pooja	40
```

---

### Q38. ETE PQ23: Department Payroll Summary View
*Source: ETE Set 1 · Aggregated View*

Create a view v_dept_payroll with dept_name, emp_count (number of employees) and total_salary (sum of salaries) for every department that has at least one employee. Then show the departments whose total_salary is more than 100000, highest first.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP VIEW IF EXISTS v_dept_payroll;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Join departments and employees (INNER JOIN excludes empty departments), group by d.dept_id, d.dept_name, and create view v_dept_payroll.

**Verified MySQL 8.0 Solution:**
```sql
CREATE VIEW v_dept_payroll AS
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
ORDER BY total_salary DESC;
```

**Verification Query:**
```sql
SELECT dept_name, emp_count, total_salary
FROM v_dept_payroll
WHERE total_salary > 100000
ORDER BY total_salary DESC;
```

**Expected Output:**
```text
dept_name	emp_count	total_salary
IT	3	225000.00
Finance	2	119000.00
```

---

### Q39. ETE PQ24: Sales Staff View with Check Option & Update
*Source: ETE Set 1 · Updatable View WITH CHECK OPTION*

Create a view v_sales_staff with emp_id, emp_name, salary and dept_id of the Sales department (dept_id 10) WITH CHECK OPTION. Through the view, increase the salary of employee 102 by 2000. Then show the salaries of the Sales employees from the base table employees (emp_id, salary, ordered by emp_id).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP VIEW IF EXISTS v_sales_staff;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Create view v_sales_staff ... WHERE dept_id = 10 WITH CHECK OPTION; then UPDATE v_sales_staff SET salary = salary + 2000 WHERE emp_id = 102;

**Verified MySQL 8.0 Solution:**
```sql
CREATE VIEW v_sales_staff AS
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
ORDER BY emp_id;
```

**Verification Query:**
```sql
SELECT CHECK_OPTION
FROM INFORMATION_SCHEMA.VIEWS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'v_sales_staff';
SELECT emp_id, salary
FROM employees
WHERE dept_id = 10
ORDER BY emp_id;
```

**Expected Output:**
```text
CHECK_OPTION
CASCADED
emp_id	salary
101	45000.00
102	54000.00
```

---

### Q40. Q109: View-3
*Source: ST2 Practice · Views*

The following `OrderDetails` table already exists and contains order records:

```sql
| Column        | Data Type     | Description                |
|---------------|---------------|----------------------------|
| order_id      | INT           | Unique ID of the order     |
| customer_name | VARCHAR(60)   | Name of the customer       |
| product_name  | VARCHAR(60)   | Name of the product        |
| quantity      | INT           | Number of units ordered    |
| unit_price    | DECIMAL(10,2) | Price of one unit          |
```

**Tasks:**

1.Create a view named `OrderSummary` from the `OrderDetails` table. It must show the following columns in this exact order:

- `order_id`
- `customer_name`
- `product_name`
- `total_amount`, calculated as `quantity * unit_price`

2.After creating the view, retrieve all records from OrderSummary in ascending order of order_id.

**Note:** The table and its data are already loaded. Write your code below the given statements. Your solution will be tested on different sets of data, and the structure of your view will also be checked automatically.

**Expected Output Format:**

order_id

customer_name

product_name

total_amount

*Example:* if an order has `quantity = 3` and `unit_price = 400.00`, its `total_amount` will be `1200.00`.

**Constraints:**

1. Create the view using a single `CREATE VIEW` statement.
2. Do not modify, drop or re-create the `OrderDetails` table.
3. Use the alias `total_amount` exactly as given.
4. Do not apply `ROUND()`, `CAST()` or any other function to `total_amount`; use the plain expression `quantity * unit_price`.
5. Put `ORDER BY` in the `SELECT` query, not inside the view.
6. Do not insert, update or delete any records.

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE OrderDetails (
    order_id INT PRIMARY KEY,
    customer_name VARCHAR(60),
    product_name VARCHAR(60),
    quantity INT,
    unit_price DECIMAL(10,2)
);

INSERT INTO OrderDetails VALUES
(101, 'Arjun', 'Monitor', 2, 8500.00),
(102, 'Meera', 'USB Cable', 4, 350.00),
(103, 'Karan', 'Headphones', 3, 2200.00),
(104, 'Simran', 'Desk Lamp', 2, 950.00),
(105, 'Nitin', 'Keyboard', 1, 1250.00);
```

**Verified MySQL 8.0 Solution:**
```sql
CREATE VIEW OrderSummary AS
SELECT
    order_id,
    customer_name,
    product_name,
    quantity * unit_price AS total_amount
FROM OrderDetails;
SELECT *
FROM OrderSummary order by order_id;
```

**Verification Query:**
```sql
desc OrderSummary
```

**Expected Output:**
```text
order_id	customer_name	product_name	total_amount
101	Arjun	Monitor	17000.00
102	Meera	USB Cable	1400.00
103	Karan	Headphones	6600.00
104	Simran	Desk Lamp	1900.00
105	Nitin	Keyboard	1250.00
Field	Type	Null	Key	Default	Extra
order_id	int	NO		NULL
customer_name	varchar(60)	YES		NULL
product_name	varchar(60)	YES		NULL
total_amount	decimal(20,2)	YES		NULL
```

---

### Q41. Q110: Views
*Source: ST2 Practice · Views*

The `Employee` table already exists with the following structure:

```sql
| Column     | Data Type     | Description     |
|------------|---------------|-----------------|
| emp_id     | INT           | Employee ID     |
| emp_name   | VARCHAR(50)   | Employee name   |
| department | VARCHAR(50)   | Department name |
| salary     | DECIMAL(10,2) | Employee salary |
```

**Task:**

Create a view named `EmployeeView` from the `Employee` table. The view must show the following columns, in this exact order, for **all** employees:

1. `emp_id`
2. `emp_name`
3. `department`

**Instructions:**

- Write only the `CREATE VIEW` statement. Do not write a separate `SELECT` statement to display the view; it is displayed automatically.
- Write the view name exactly as `EmployeeView` (case-sensitive).
- Your view will be tested on **different data**, including records added after the view is created.

**Expected Output Format (when the view is queried):**

```sql
| emp_id | emp_name | department |
|--------|----------|------------|
| ...    | ...      | ...        |
```

**Constraints:**

1. Use a single `CREATE VIEW` statement.
2. The view must be based on the `Employee` table and must not filter out any records.
3. Do not modify the `Employee` table.

#### Constraints

```sql
1. The view must be named EmployeeView.
2. The view must be created using the existing Employee table.
3. The view must contain only emp_id, emp_name, and department.
4. The view must include all employee records.
5. Do not modify the Employee table.
6. Do not write a SELECT query to display records from EmployeeView.
```

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE Employee (
    emp_id INT,
    emp_name VARCHAR(50),
    department VARCHAR(50),
    salary DECIMAL(10,2)
);

INSERT INTO Employee VALUES
(101, 'Aarav', 'IT', 55000.00),
(102, 'Meera', 'HR', 48000.00),
(103, 'Rohan', 'Finance', 62000.00),
(104, 'Kavya', 'IT', 58000.00);
```

**Verified MySQL 8.0 Solution:**
```sql
CREATE VIEW EmployeeView AS
SELECT emp_id, emp_name, department
FROM Employee;
```

**Verification Query:**
```sql
SELECT * FROM EmployeeView ORDER BY emp_id;
```

**Expected Output:**
```text
emp_id	emp_name	department
101	Aarav	IT
102	Meera	HR
103	Rohan	Finance
104	Kavya	IT
```

---

## 06. Functional Dependencies, Normalization & Decomposition (15 Problems)

### Q42. ETE PQ25: Decompose Repeating Phone Columns to 1NF
*Source: ETE Set 1 · 1NF Decomposition*

customer_phone_raw keeps up to three phone numbers in the columns phone1, phone2, phone3 (a repeating group; NULL means no number). Create customer_phone(customer_id, phone) with the COMPOSITE PRIMARY KEY (customer_id, phone) and fill it so that every phone number is one row. Do not insert NULL numbers.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS customer_phone;
DROP TABLE IF EXISTS customer_phone_raw;

CREATE TABLE customer_phone_raw (
  customer_id INT PRIMARY KEY,
  phone1 VARCHAR(10),
  phone2 VARCHAR(10),
  phone3 VARCHAR(10)
);

INSERT INTO customer_phone_raw VALUES
  (1,'9811111111','9822222222',NULL),
  (2,'9833333333',NULL,NULL),
  (3,'9844444444','9855555555','9866666666');
```

**Hint:** Create customer_phone(customer_id INT, phone VARCHAR(10), PRIMARY KEY (customer_id, phone)) and populate via INSERT INTO ... SELECT with UNION ALL filtering IS NOT NULL.

**Verified MySQL 8.0 Solution:**
```sql
CREATE TABLE customer_phone (
  customer_id INT,
  phone VARCHAR(10),
  PRIMARY KEY (customer_id, phone)
);

INSERT INTO customer_phone (customer_id, phone)
SELECT customer_id, phone1 FROM customer_phone_raw WHERE phone1 IS NOT NULL
UNION ALL
SELECT customer_id, phone2 FROM customer_phone_raw WHERE phone2 IS NOT NULL
UNION ALL
SELECT customer_id, phone3 FROM customer_phone_raw WHERE phone3 IS NOT NULL;
```

**Verification Query:**
```sql
SELECT customer_id, phone
FROM customer_phone
ORDER BY customer_id, phone;
```

**Expected Output:**
```text
customer_id	phone
1	9811111111
1	9822222222
2	9833333333
3	9844444444
3	9855555555
3	9866666666
```

---

### Q43. ETE PQ26: Remove Partial Dependencies to 2NF
*Source: ETE Set 1 · 2NF Decomposition*

project_assign_flat has the composite key (emp_id, project_id). Dependencies: (emp_id, project_id) -> hours; emp_id -> emp_name; project_id -> project_title. The last two are partial dependencies. Decompose to 2NF into: emp_n(emp_id PRIMARY KEY, emp_name), project_n(project_id PRIMARY KEY, project_title) and assignment(emp_id, project_id, hours) with COMPOSITE PRIMARY KEY (emp_id, project_id) and two foreign keys. Fill them with INSERT ... SELECT.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS assignment;
DROP TABLE IF EXISTS project_n;
DROP TABLE IF EXISTS emp_n;
DROP TABLE IF EXISTS project_assign_flat;

CREATE TABLE project_assign_flat (
  emp_id INT,
  project_id INT,
  hours INT,
  emp_name VARCHAR(30),
  project_title VARCHAR(30),
  PRIMARY KEY (emp_id, project_id)
);

INSERT INTO project_assign_flat VALUES
  (101,1,20,'Aman','Website'),
  (101,2,10,'Aman','Mobile App'),
  (102,1,15,'Riya','Website'),
  (103,2,25,'Karan','Mobile App'),
  (103,3,5,'Karan','Data Lake');
```

**Hint:** Create emp_n, project_n, and assignment (with composite PK + 2 FKs), then fill them using SELECT DISTINCT from project_assign_flat.

**Verified MySQL 8.0 Solution:**
```sql
CREATE TABLE emp_n (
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
SELECT emp_id, project_id, hours FROM project_assign_flat;
```

**Verification Query:**
```sql
SELECT emp_id, emp_name FROM emp_n ORDER BY emp_id;
SELECT project_id, project_title FROM project_n ORDER BY project_id;
SELECT a.emp_id, e.emp_name, a.project_id, p.project_title, a.hours
FROM assignment a
JOIN emp_n e ON a.emp_id = e.emp_id
JOIN project_n p ON a.project_id = p.project_id
ORDER BY a.emp_id, a.project_id;
```

**Expected Output:**
```text
emp_id	emp_name
101	Aman
102	Riya
103	Karan
project_id	project_title
1	Website
2	Mobile App
3	Data Lake
emp_id	emp_name	project_id	project_title	hours
101	Aman	1	Website	20
101	Aman	2	Mobile App	10
102	Riya	1	Website	15
103	Karan	2	Mobile App	25
103	Karan	3	Data Lake	5
```

---

### Q44. ETE PQ27: Remove Transitive Dependency to 3NF
*Source: ETE Set 1 · 3NF Decomposition*

emp_dept_flat has the key emp_id. Dependencies: emp_id -> emp_name, dept_id and dept_id -> dept_name, dept_location (transitive). Decompose into 3NF: dept_n(dept_id PRIMARY KEY, dept_name, dept_location) and emp_n3(emp_id PRIMARY KEY, emp_name, dept_id) with a foreign key. Fill both with INSERT ... SELECT.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS emp_n3;
DROP TABLE IF EXISTS dept_n;
DROP TABLE IF EXISTS emp_dept_flat;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');

CREATE TABLE emp_dept_flat (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(30),
  dept_id INT,
  dept_name VARCHAR(30),
  dept_location VARCHAR(20)
);

INSERT INTO emp_dept_flat VALUES
  (1,'Aman',10,'Sales','Delhi'),
  (2,'Riya',10,'Sales','Delhi'),
  (3,'Karan',20,'IT','Mohali'),
  (4,'Neha',20,'IT','Mohali'),
  (5,'Simran',30,'HR','Pune');
```

**Hint:** Create dept_n(dept_id PK, dept_name, dept_location) first, then emp_n3(emp_id PK, emp_name, dept_id FK), and load both via INSERT ... SELECT DISTINCT.

**Verified MySQL 8.0 Solution:**
```sql
CREATE TABLE dept_n (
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
SELECT emp_id, emp_name, dept_id FROM emp_dept_flat;
```

**Verification Query:**
```sql
SELECT dept_id, dept_name, dept_location FROM dept_n ORDER BY dept_id;
SELECT e.emp_id, e.emp_name, e.dept_id, d.dept_name, d.dept_location
FROM emp_n3 e
JOIN dept_n d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;
```

**Expected Output:**
```text
dept_id	dept_name	dept_location
10	Sales	Delhi
20	IT	Mohali
30	HR	Pune
emp_id	emp_name	dept_id	dept_name	dept_location
1	Aman	10	Sales	Delhi
2	Riya	10	Sales	Delhi
3	Karan	20	IT	Mohali
4	Neha	20	IT	Mohali
5	Simran	30	HR	Pune
```

---

### Q45. Q111: 2 NF ques7
*Source: ST2 Practice · Normalization*

#### Scenario

A university manages student course registrations through a centralized record-keeping system. Each time a student enrolls in a course, a record is created that stores the student's identity, the course details, and the marks obtained by the student in that course. Currently, all of this information is stored in a single flat table called **Student_Course**.

#### Relation — Student_Course

The `Student_Course` relation contains **5 attributes**. The table below describes each attribute and its purpose in the system:

![Q111 Image 1](../public/images/st2/q111_2_NF_ques7_img1.png)

#### Identified Functional Dependencies

**Candidate Key:** `(student_id, course_id)`

**Full Key Dependencies:**

```sql
{student_id, course_id} → marks
```

**Partial Dependencies (depend on part of the key):**

```sql
student_id → student_name
course_id → course_name
```

#### Task

Normalize the `Student_Course` table from **1NF** to **2NF** by:

1. **Identify All Partial Dependencies and Decompose the Relation:** Remove the identified partial dependencies by decomposing the original table into multiple smaller tables, each of which is in 2NF.
2. **Write CREATE TABLE Statements:** For each new table, write the SQL CREATE TABLE statement with appropriate PRIMARY KEY and FOREIGN KEY constraints.
3. **Write INSERT Statements:** Populate the newly created tables with the sample data provided above. Ensure referential integrity is maintained.

**Verified MySQL 8.0 Solution:**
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

INSERT INTO Student (student_id, student_name)
VALUES
    ('S01', 'Aman'),
    ('S02', 'Neha');

INSERT INTO Course (course_id, course_name)
VALUES
    ('C01', 'DBMS'),
    ('C02', 'Python');

INSERT INTO Student_Course (student_id, course_id, marks)
VALUES
    ('S01', 'C01', 85),
    ('S02', 'C02', 90);
```

**Verification Query:**
```sql
SELECT
    s.student_id,
    s.student_name,
    c.course_id,
    c.course_name,
    sc.marks
FROM Student s
JOIN Student_Course sc
    ON s.student_id = sc.student_id
JOIN Course c
    ON sc.course_id = c.course_id order by s.student_id ;
```

**Expected Output:**
```text
student_id	student_name	course_id	course_name	marks
S01	Aman	C01	DBMS	85
S02	Neha	C02	Python	90
```

---

### Q46. Q112: 2NF que6
*Source: ST2 Practice*

#### Scenario

A hospital stores information about patients booking appointments with doctors. Currently, all information is stored in a single table called **Patient_Doctor**.

Each record represents a patient having an appointment with a particular doctor.

#### Relation — Patient_Doctor

The `Patient_Doctor` relation contains **5 attributes**:

![Q112 Image 1](../public/images/st2/q112_2NF_que6_img1.png)

![Q112 Image 2](../public/images/st2/q112_2NF_que6_img2.png)

#### Identified Functional Dependencies

#### Candidate Key

```sql
(patient_id, doctor_id)
```

#### Full Key Functional Dependency

```sql
{patient_id, doctor_id} → fee
```

#### Partial Dependencies

```sql
patient_id → patient_name
doctor_id → doctor_name
```

#### Task

Normalize the `Patient_Doctor` relation from **1NF to 2NF** by:

#### 1. Identify Partial Dependencies

Identify all attributes that depend on only part of the composite candidate key.

#### 2. Decompose the Relation

Remove the partial dependencies by creating separate tables.

The final tables should be:

- **Patient**
- **Doctor**
- **Appointment (This relation is depend on Patient and Doctor relations.)**

#### 3. Write CREATE TABLE Statements

Write SQL `CREATE TABLE` statements for all three tables with appropriate:

- Primary keys
- Foreign keys

#### 4. Write INSERT Statements

Insert the given **2 records** into the normalized tables while maintaining referential integrity.

**Note:** No need to create the raw/source table; simply perform the tasks as described using the given table structure. Also, the **output is handled; no need to print the tables.**

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Patient_Doctor from 1NF to 2NF

-- 1. Create Patient table
CREATE TABLE Patient (
    patient_id VARCHAR(10) PRIMARY KEY,
    patient_name VARCHAR(50)
);

-- 2. Create Doctor table
CREATE TABLE Doctor (
    doctor_id VARCHAR(10) PRIMARY KEY,
    doctor_name VARCHAR(50)
);

-- 3. Create Appointment table
CREATE TABLE Appointment (
    patient_id VARCHAR(10),
    doctor_id VARCHAR(10),
    fee INT,
    PRIMARY KEY (patient_id, doctor_id),
    FOREIGN KEY (patient_id) REFERENCES Patient(patient_id),
    FOREIGN KEY (doctor_id) REFERENCES Doctor(doctor_id)
);

-- 4. Insert data into Patient
INSERT INTO Patient (patient_id, patient_name)
VALUES
('P01', 'Aman'),
('P02', 'Neha');

-- 5. Insert data into Doctor
INSERT INTO Doctor (doctor_id, doctor_name)
VALUES
('D01', 'Dr. Sharma'),
('D02', 'Dr. Verma');

-- 6. Insert data into Appointment
INSERT INTO Appointment (patient_id, doctor_id, fee)
VALUES
('P01', 'D01', 500),
('P02', 'D02', 700);
```

**Verification Query:**
```sql
SELECT
    p.patient_id,
    p.patient_name,
    d.doctor_id,
    d.doctor_name,
    a.fee
FROM Patient p
JOIN Appointment a
    ON p.patient_id = a.patient_id
JOIN Doctor d
    ON a.doctor_id = d.doctor_id
order by patient_id;
```

**Expected Output:**
```text
patient_id	patient_name	doctor_id	doctor_name	fee
P01	Aman	D01	Dr. Sharma	500
P02	Neha	D02	Dr. Verma	700
```

---

### Q47. Q113: 2NF que5
*Source: ST2 Practice*

#### Scenario

A college stores information about students registering for different subjects. Currently, all information is stored in a single table called **Student_Subject**.

Each record represents a student registered for a particular subject.

#### Relation — Student_Subject

The `Student_Subject` relation contains **5 attributes**:

![Q113 Image 1](../public/images/st2/q113_2NF_que5_img1.png)

![Q113 Image 2](../public/images/st2/q113_2NF_que5_img2.png)

#### Identified Functional Dependencies

#### Candidate Key

```sql
(student_id, subject_id)
```

#### Full Key Functional Dependency

```sql
{student_id, subject_id} → grade
```

#### Partial Dependencies

```sql
student_id → student_name
subject_id → subject_name
```

#### Task

Normalize the `Student_Subject` relation from **1NF to 2NF** by:

#### 1. Identify Partial Dependencies

Identify all attributes that depend on only part of the composite candidate key.

#### 2. Decompose the Relation

Remove the partial dependencies by creating separate tables.

The final tables should be:

- **Student**
- **Subject**
- **Enrollment (This relation is depend on student and subject relations.)**

#### 3. Write CREATE TABLE Statements

Write SQL `CREATE TABLE` statements for all three tables with appropriate:

- Primary keys
- Foreign keys

#### 4. Write INSERT Statements

Insert the given **2 records** into the normalized tables while maintaining referential integrity.

**Note:** No need to create the raw/source table; simply perform the tasks as described using the given table structure. Also, the **output is handled; no need to print the tables.**

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Student_Subject from 1NF to 2NF

-- 1. Create Student table
CREATE TABLE Student (
    student_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50)
);

-- 2. Create Subject table
CREATE TABLE Subject (
    subject_id VARCHAR(10) PRIMARY KEY,
    subject_name VARCHAR(50)
);

-- 3. Create Enrollment table
CREATE TABLE Enrollment (
    student_id VARCHAR(10),
    subject_id VARCHAR(10),
    grade VARCHAR(5),
    PRIMARY KEY (student_id, subject_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (subject_id) REFERENCES Subject(subject_id)
);

-- 4. Insert data into Student
INSERT INTO Student (student_id, student_name)
VALUES
('S01', 'Karan'),
('S02', 'Pooja');

-- 5. Insert data into Subject
INSERT INTO Subject (subject_id, subject_name)
VALUES
('SUB01', 'DBMS'),
('SUB02', 'Python');

-- 6. Insert data into Enrollment
INSERT INTO Enrollment (student_id, subject_id, grade)
VALUES
('S01', 'SUB01', 'A'),
('S02', 'SUB02', 'B');
```

**Verification Query:**
```sql
SELECT
    s.student_id,
    s.student_name,
    sub.subject_id,
    sub.subject_name,
    e.grade
FROM Student s
JOIN Enrollment e
    ON s.student_id = e.student_id
JOIN Subject sub
    ON e.subject_id = sub.subject_id
order by student_id;
```

**Expected Output:**
```text
student_id	student_name	subject_id	subject_name	grade
S01	Karan	SUB01	DBMS	A
S02	Pooja	SUB02	Python	B
```

---

### Q48. Q114: 2NF que4
*Source: ST2 Practice*

#### Scenario

A school stores information about students participating in different sports. Currently, all information is stored in a single table called **Student_Sport**.

Each record represents a student participating in a particular sport.

#### Relation — Student_Sport

The `Student_Sport` relation contains **5 attributes**:

![Q114 Image 1](../public/images/st2/q114_2NF_que4_img1.png)

#### Identified Functional Dependencies

#### Candidate Key

```sql
(student_id, sport_id)
```

#### Full Key Dependency

```sql
{student_id, sport_id} → position
```

#### Partial Dependencies

```sql
student_id → student_name
sport_id → sport_name
```

#### Task

Normalize the `Student_Sport` relation from **1NF to 2NF** by:

#### 1. Identify Partial Dependencies

Identify all attributes that depend on only part of the composite candidate key.

#### 2. Decompose the Relation

Remove the partial dependencies by creating separate tables.

The final tables should be:

- **Student**
- **Sport**
- **Participation (This relation is depend on student and sport relations.)**

#### 3. Write CREATE TABLE Statements

Write SQL `CREATE TABLE` statements for all three tables with appropriate:

- Primary keys
- Foreign keys

#### 4. Write INSERT Statements

Insert the given **2 records** into the normalized tables while maintaining referential integrity.

**Note:** No need to create the raw/source table; simply perform the tasks as described using the given table structure. Also, the **output is handled; no need to print the tables.**

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Student_Sport from 1NF to 2NF

-- 1. Create Student table
CREATE TABLE Student (
    student_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50)
);

-- 2. Create Sport table
CREATE TABLE Sport (
    sport_id VARCHAR(10) PRIMARY KEY,
    sport_name VARCHAR(50)
);

-- 3. Create Participation table
CREATE TABLE Participation (
    student_id VARCHAR(10),
    sport_id VARCHAR(10),
    position VARCHAR(30),
    PRIMARY KEY (student_id, sport_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (sport_id) REFERENCES Sport(sport_id)
);

-- 4. Insert data into Student
INSERT INTO Student (student_id, student_name)
VALUES
('S01', 'Rahul'),
('S02', 'Simran');

-- 5. Insert data into Sport
INSERT INTO Sport (sport_id, sport_name)
VALUES
('SP01', 'Football'),
('SP02', 'Basketball');

-- 6. Insert data into Participation
INSERT INTO Participation (student_id, sport_id, position)
VALUES
('S01', 'SP01', 'Forward'),
('S02', 'SP02', 'Guard');
```

**Verification Query:**
```sql
SELECT
    s.student_id,
    s.student_name,
    sp.sport_id,
    sp.sport_name,
    p.position
FROM Student s
JOIN Participation p
    ON s.student_id = p.student_id
JOIN Sport sp
    ON p.sport_id = sp.sport_id order by s.student_id;
```

**Expected Output:**
```text
student_id	student_name	sport_id	sport_name	position
S01	Rahul	SP01	Football	Forward
S02	Simran	SP02	Basketball	Guard
```

---

### Q49. Q115: 2NF que3
*Source: ST2 Practice*

#### Scenario

A company stores information about employees working on different projects. Currently, all information is stored in a single table called **Employee_Project**.

Each record represents an employee assigned to a particular project.

#### Relation — Employee_Project

The `Employee_Project` relation contains **5 attributes**:

![Q115 Image 1](../public/images/st2/q115_2NF_que3_img1.png)

![Q115 Image 2](../public/images/st2/q115_2NF_que3_img2.png)

#### Identified Functional Dependencies

#### Candidate Key

```sql
(emp_id, project_id)
```

#### Full Key Dependency

```sql
{emp_id, project_id} → hours
```

#### Partial Dependencies

```sql
emp_id → emp_nameproject_id → project_name
```

#### Task

Normalize the `Employee_Project` relation from **1NF to 2NF** by:

#### 1. Identify Partial Dependencies

Identify all attributes that depend on only part of the composite candidate key.

#### 2. Decompose the Relation

Remove the partial dependencies by creating separate tables.

The final tables should be:

- **Employee**
- **Project**
- **Assignment (**This relation depends on the Employee and Project relations.)

#### 3. Write CREATE TABLE Statements

Write SQL `CREATE TABLE` statements for all three tables with appropriate:

- Primary keys
- Foreign keys

#### 4. Write INSERT Statements

Insert the given **2 records** into the normalized tables while maintaining referential integrity.

**Note:** No need to create the raw/source table; simply perform the tasks as described using the given table structure. Also, the **output is handled; no need to print the tables.**

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Employee_Project from 1NF to 2NF

-- 1. Create Employee table
CREATE TABLE Employee (
    emp_id VARCHAR(10) PRIMARY KEY,
    emp_name VARCHAR(50)
);

-- 2. Create Project table
CREATE TABLE Project (
    project_id VARCHAR(10) PRIMARY KEY,
    project_name VARCHAR(50)
);

-- 3. Create Assignment table
CREATE TABLE Assignment (
    emp_id VARCHAR(10),
    project_id VARCHAR(10),
    hours INT,
    PRIMARY KEY (emp_id, project_id),
    FOREIGN KEY (emp_id) REFERENCES Employee(emp_id),
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
);

-- 4. Insert data into Employee
INSERT INTO Employee (emp_id, emp_name)
VALUES
('E01', 'Amit'),
('E02', 'Neha');

-- 5. Insert data into Project
INSERT INTO Project (project_id, project_name)
VALUES
('P101', 'Website'),
('P102', 'Mobile App');

-- 6. Insert data into Assignment
INSERT INTO Assignment (emp_id, project_id, hours)
VALUES
('E01', 'P101', 20),
('E02', 'P102', 25);
```

**Verification Query:**
```sql
SELECT
    e.emp_id,
    e.emp_name,
    p.project_id,
    p.project_name,
    a.hours
FROM Employee e
JOIN Assignment a
    ON e.emp_id = a.emp_id
JOIN Project p
    ON a.project_id = p.project_id order by e.emp_id;
```

**Expected Output:**
```text
emp_id	emp_name	project_id	project_name	hours
E01	Amit	P101	Website	20
E02	Neha	P102	Mobile App	25
```

---

### Q50. Q116: 2NF que2
*Source: ST2 Practice*

#### Scenario

A training institute stores information about students registering for different workshops. Currently, all information is stored in a single table called **Student_Workshop**.

Each record represents a student registered for a particular workshop.

#### Relation — Student_Workshop

The `Student_Workshop` relation contains **5 attributes**:

![Q116 Image 1](../public/images/st2/q116_2NF_que2_img1.png)

![Q116 Image 2](../public/images/st2/q116_2NF_que2_img2.png)

#### Identified Functional Dependencies

#### Candidate Key

```sql
(student_id, workshop_id)
```

#### Full Key Dependency

```sql
{student_id, workshop_id} → score
```

#### Partial Dependencies

```sql
student_id → student_name
workshop_id → workshop_name
```

#### Task

Normalize the `Student_Workshop` relation from **1NF to 2NF** by:

#### 1. Identify Partial Dependencies

Identify all attributes that depend on only part of the composite candidate key.

#### 2. Decompose the Relation

Remove the partial dependencies.

The final tables should be:

- **Student**
- **Workshop**
- **Registration (It is depend on student and workshop relation)**

#### 3. Write CREATE TABLE Statements

Write SQL `CREATE TABLE` statements for all tables with appropriate:

- Primary keys
- Foreign keys

#### 4. Write INSERT Statements

Insert the given **2 records** into the normalized tables while maintaining referential integrity.

**Note:** No need to create the raw/source table; simply perform the tasks as described using the given table structure. Also, the **output is handled; no need to print the tables.**

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Student_Workshop from 1NF to 2NF

-- 1. Create Student table
CREATE TABLE Student (
    student_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50)
);

-- 2. Create Workshop table
CREATE TABLE Workshop (
    workshop_id VARCHAR(10) PRIMARY KEY,
    workshop_name VARCHAR(50)
);

-- 3. Create Registration table
CREATE TABLE Registration (
    student_id VARCHAR(10),
    workshop_id VARCHAR(10),
    score INT,
    PRIMARY KEY (student_id, workshop_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (workshop_id) REFERENCES Workshop(workshop_id)
);

-- 4. Insert data into Student
INSERT INTO Student (student_id, student_name)
VALUES
('S01', 'Ravi'),
('S02', 'Priya');

-- 5. Insert data into Workshop
INSERT INTO Workshop (workshop_id, workshop_name)
VALUES
('W101', 'Python'),
('W102', 'AI Basics');

-- 6. Insert data into Registration
INSERT INTO Registration (student_id, workshop_id, score)
VALUES
('S01', 'W101', 85),
('S02', 'W102', 90);
```

**Verification Query:**
```sql
SELECT
    s.student_id,
    s.student_name,
    w.workshop_id,
    w.workshop_name,
    r.score
FROM Student s
JOIN Registration r
    ON s.student_id = r.student_id
JOIN Workshop w
    ON r.workshop_id = w.workshop_id order by s.student_id;
```

**Expected Output:**
```text
student_id	student_name	workshop_id	workshop_name	score
S01	Ravi	W101	Python	85
S02	Priya	W102	AI Basics	90
```

---

### Q51. Q117: 3NF que1
*Source: ST2 Practice*

#### Scenario

A hospital maintains a centralized patient admission system. Each time a patient is admitted, the system records the patient's name, the attending doctor's details, and the department to which the doctor belongs, including the department name and floor location.

Each doctor is permanently assigned to one department.

Currently, all of this information is stored in a single table called **Patient_Admission**.

#### Relation — Patient_Admission

The `Patient_Admission` relation contains **7 attributes**:

![Q117 Image 1](../public/images/st2/q117_3NF_que1_img1.png)

![Q117 Image 2](../public/images/st2/q117_3NF_que1_img2.png)

#### Identified Functional Dependencies

#### Primary Key:

```sql
admission_id
```

#### Full Key Dependencies:

```sql
admission_id → patient_name, doctor_id, doctor_name, dept_id, dept_name, dept_floor
```

#### Transitive Dependencies:

```sql
doctor_id → doctor_name, dept_id
dept_id → dept_name, dept_floor
```

#### **Task**

Normalize the `Patient_Admission` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Patient_Admission from 2NF to 3NF

-- 1. Create Department table
CREATE TABLE Department (
    dept_id VARCHAR(10) PRIMARY KEY,
    dept_name VARCHAR(50),
    dept_floor INT
);

-- 2. Create Doctor table
CREATE TABLE Doctor (
    doctor_id VARCHAR(10) PRIMARY KEY,
    doctor_name VARCHAR(50),
    dept_id VARCHAR(10),
    FOREIGN KEY (dept_id) REFERENCES Department(dept_id)
);

-- 3. Create Patient_Admission table
CREATE TABLE Patient_Admission (
    admission_id VARCHAR(10) PRIMARY KEY,
    patient_name VARCHAR(50),
    doctor_id VARCHAR(10),
    FOREIGN KEY (doctor_id) REFERENCES Doctor(doctor_id)
);

-- 4. Insert data into Department
INSERT INTO Department (dept_id, dept_name, dept_floor)
VALUES
('DP01', 'Cardiology', 2),
('DP02', 'Neurology', 3);

-- 5. Insert data into Doctor
INSERT INTO Doctor (doctor_id, doctor_name, dept_id)
VALUES
('D01', 'Dr. Sharma', 'DP01'),
('D02', 'Dr. Verma', 'DP02');

-- 6. Insert data into Patient_Admission
INSERT INTO Patient_Admission (admission_id, patient_name, doctor_id)
VALUES
('A02', 'Neha', 'D02'),
('A01', 'Aman', 'D01');
```

**Verification Query:**
```sql
SELECT
    p.admission_id,
    p.patient_name,
    d.doctor_id,
    d.doctor_name,
    dept.dept_id,
    dept.dept_name,
    dept.dept_floor
FROM Patient_Admission p
JOIN Doctor d
    ON p.doctor_id = d.doctor_id
JOIN Department dept
    ON d.dept_id = dept.dept_id
ORDER BY admission_id asc;
```

**Expected Output:**
```text
admission_id	patient_name	doctor_id	doctor_name	dept_id	dept_name	dept_floor
A01	Aman	D01	Dr. Sharma	DP01	Cardiology	2
A02	Neha	D02	Dr. Verma	DP02	Neurology	3
```

---

### Q52. Q118: 3NF que2
*Source: ST2 Practice*

#### Scenario

A university maintains a centralized **student enrollment system**. Each time a student enrolls in a course, the system records the student's name, the course details, and the instructor who teaches that course, including the instructor's name and department.

Each instructor is permanently assigned to one department.

Currently, all of this information is stored in a single table called **Student_Enrollment**.

#### Relation — Student_Enrollment

The `Student_Enrollment` relation contains **7 attributes:**

![Q118 Image 1](../public/images/st2/q118_3NF_que2_img1.png)

#### Identified Functional Dependencies

#### **Primary Key:**

```sql
enrollment_id
```

#### **Full Key Dependencies:**

```sql
enrollment_id → student_name, course_id, course_name, instructor_id, instructor_name, dept_id
```

#### **Transitive Dependencies:**

```sql
course_id → course_name, instructor_id
instructor_id → instructor_name, dept_id
```

#### Task

Normalize the `Student_Enrollment` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- 1. Create Instructor table
CREATE TABLE Instructor (
    instructor_id VARCHAR(10) PRIMARY KEY,
    instructor_name VARCHAR(50),
    dept_id VARCHAR(10)
);

-- 2. Create Course table
CREATE TABLE Course (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(50),
    instructor_id VARCHAR(10),
    FOREIGN KEY (instructor_id) REFERENCES Instructor(instructor_id)
);

-- 3. Create Student_Enrollment table
CREATE TABLE Student_Enrollment (
    enrollment_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50),
    course_id VARCHAR(10),
    FOREIGN KEY (course_id) REFERENCES Course(course_id)
);

-- 4. Insert data into Instructor
INSERT INTO Instructor (instructor_id, instructor_name, dept_id)
VALUES
('I01', 'Dr. Sharma', 'DP01'),
('I02', 'Dr. Verma', 'DP02');

-- 5. Insert data into Course
INSERT INTO Course (course_id, course_name, instructor_id)
VALUES
('C01', 'DBMS', 'I01'),
('C02', 'Python', 'I02');

-- 6. Insert data into Student_Enrollment
INSERT INTO Student_Enrollment (enrollment_id, student_name, course_id)
VALUES
('E01', 'Aman', 'C01'),
('E02', 'Neha', 'C02');
```

**Verification Query:**
```sql
SELECT
    s.enrollment_id,
    s.student_name,
    c.course_id,
    c.course_name,
    i.instructor_id,
    i.instructor_name,
    i.dept_id
FROM Student_Enrollment s
JOIN Course c
    ON s.course_id = c.course_id
JOIN Instructor i
    ON c.instructor_id = i.instructor_id
order by s.enrollment_id asc;
```

**Expected Output:**
```text
enrollment_id	student_name	course_id	course_name	instructor_id	instructor_name	dept_id
E01	Aman	C01	DBMS	I01	Dr. Sharma	DP01
E02	Neha	C02	Python	I02	Dr. Verma	DP02
```

---

### Q53. Q119: 3NF que3
*Source: ST2 Practice*

#### Scenario

A company maintains a centralized **employee project assignment system**. Each time an employee is assigned to a project, the system records the employee's name, project details, and the manager responsible for the project, including the manager's name and department.

Each manager is permanently assigned to one department.

Currently, all of this information is stored in a single table called **Employee_Project**.

#### Relation — Employee_Project

![Q119 Image 1](../public/images/st2/q119_3NF_que3_img1.png)

#### Identified Functional Dependencies

#### **Primary Key:**

```sql
assignment_id
```

#### **Full Key Dependencies:**

```sql
assignment_id → employee_name, project_id, project_name, manager_id, manager_name, dept_id
```

#### **Transitive Dependencies:**

```sql
project_id → project_name, manager_id
manager_id → manager_name, dept_id
```

#### **Task**

Normalize the `Employee_Project` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Employee_Project from 2NF to 3NF

-- 1. Create Manager table
CREATE TABLE Manager (
    manager_id VARCHAR(10) PRIMARY KEY,
    manager_name VARCHAR(50),
    dept_id VARCHAR(10)
);

-- 2. Create Project table
CREATE TABLE Project (
    project_id VARCHAR(10) PRIMARY KEY,
    project_name VARCHAR(50),
    manager_id VARCHAR(10),
    FOREIGN KEY (manager_id) REFERENCES Manager(manager_id)
);

-- 3. Create Employee_Project table
CREATE TABLE Employee_Project (
    assignment_id VARCHAR(10) PRIMARY KEY,
    employee_name VARCHAR(50),
    project_id VARCHAR(10),
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
);

-- 4. Insert data into Manager
INSERT INTO Manager (manager_id, manager_name, dept_id)
VALUES
('M01', 'Raj Mehta', 'D01'),
('M02', 'Priya Sharma', 'D02');

-- 5. Insert data into Project
INSERT INTO Project (project_id, project_name, manager_id)
VALUES
('P01', 'Website', 'M01'),
('P02', 'Mobile App', 'M02');

-- 6. Insert data into Employee_Project
INSERT INTO Employee_Project (assignment_id, employee_name, project_id)
VALUES
('A01', 'Amit', 'P01'),
('A02', 'Neha', 'P02');
```

**Verification Query:**
```sql
SELECT
    e.assignment_id,
    e.employee_name,
    p.project_id,
    p.project_name,
    m.manager_id,
    m.manager_name,
    m.dept_id
FROM Employee_Project e
JOIN Project p
    ON e.project_id = p.project_id
JOIN Manager m
    ON p.manager_id = m.manager_id

order by e.assignment_id asc;
```

**Expected Output:**
```text
assignment_id	employee_name	project_id	project_name	manager_id	manager_name	dept_id
A01	Amit	P01	Website	M01	Raj Mehta	D01
A02	Neha	P02	Mobile App	M02	Priya Sharma	D02
```

---

### Q54. Q120: 3NF que4
*Source: ST2 Practice*

#### Scenario

A **library** maintains a centralized **book borrowing system**. Each time a member borrows a book, the system records the member's name, the book details, and the author who wrote the book, including the author's name and country.

Each author is associated with one country.

Currently, all of this information is stored in a single table called **Book_Borrowing**.

#### Relation — Book_Borrowing

The `Book_Borrowing` relation contains **7 attributes**:

![Q120 Image 1](../public/images/st2/q120_3NF_que4_img1.png)

#### Identified Functional Dependencies

**Primary Key:**

```sql
borrow_id
```

#### **Full Key Dependencies:**

```sql
borrow_id → member_name, book_id, book_name, author_id, author_name, country_id
```

#### **Transitive Dependencies:**

```sql
book_id → book_name, author_id
author_id → author_name, country_id
```

#### **Task**

Normalize the `Book_Borrowing` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Book_Borrowing from 2NF to 3NF

-- 1. Create Author table
CREATE TABLE Author (
    author_id VARCHAR(10) PRIMARY KEY,
    author_name VARCHAR(50),
    country_id VARCHAR(10)
);

-- 2. Create Book table
CREATE TABLE Book (
    book_id VARCHAR(10) PRIMARY KEY,
    book_name VARCHAR(50),
    author_id VARCHAR(10),
    FOREIGN KEY (author_id) REFERENCES Author(author_id)
);

-- 3. Create Book_Borrowing table
CREATE TABLE Book_Borrowing (
    borrow_id VARCHAR(10) PRIMARY KEY,
    member_name VARCHAR(50),
    book_id VARCHAR(10),
    FOREIGN KEY (book_id) REFERENCES Book(book_id)
);

-- 4. Insert data into Author
INSERT INTO Author (author_id, author_name, country_id)
VALUES
('AU01', 'R.K. Sharma', 'C01'),
('AU02', 'Neha Gupta', 'C02');

-- 5. Insert data into Book
INSERT INTO Book (book_id, book_name, author_id)
VALUES
('BK01', 'Database Systems', 'AU01'),
('BK02', 'Python Basics', 'AU02');

-- 6. Insert data into Book_Borrowing
INSERT INTO Book_Borrowing (borrow_id, member_name, book_id)
VALUES
('B01', 'Rahul', 'BK01'),
('B02', 'Priya', 'BK02');
```

**Verification Query:**
```sql
SELECT
    b.borrow_id,
    b.member_name,
    bk.book_id,
    bk.book_name,
    a.author_id,
    a.author_name,
    a.country_id
FROM Book_Borrowing b
JOIN Book bk
    ON b.book_id = bk.book_id
JOIN Author a
    ON bk.author_id = a.author_id ORDER BY b.borrow_id;
```

**Expected Output:**
```text
borrow_id	member_name	book_id	book_name	author_id	author_name	country_id
B01	Rahul	BK01	Database Systems	AU01	R.K. Sharma	C01
B02	Priya	BK02	Python Basics	AU02	Neha Gupta	C02
```

---

### Q55. Q121: 3NF que5
*Source: ST2 Practice*

#### Scenario

A **training institute** maintains a centralized **course registration system**. Each time a student registers for a course, the system records the student's name, the course details, and the trainer who teaches the course, including the trainer's name and the training center where the trainer works.

Each trainer is permanently assigned to one training center.

Currently, all of this information is stored in a single table called **Course_Registration**.

#### Relation — Course_Registration

![Q121 Image 1](../public/images/st2/q121_3NF_que5_img1.png)

#### Identified Functional Dependencies

#### **Primary Key:**

```sql
registration_id
```

#### **Full Key Dependencies:**

```sql
registration_id → student_name, course_id, course_name, trainer_id, trainer_name, center_id
```

#### **Transitive Dependencies:**

```sql
course_id → course_name, trainer_id
trainer_id → trainer_name, center_id
```

#### **Task**

Normalize the `Course_Registration` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Course_Registration from 2NF to 3NF

-- 1. Create Trainer table
CREATE TABLE Trainer (
    trainer_id VARCHAR(10) PRIMARY KEY,
    trainer_name VARCHAR(50),
    center_id VARCHAR(10)
);

-- 2. Create Course table
CREATE TABLE Course (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(50),
    trainer_id VARCHAR(10),
    FOREIGN KEY (trainer_id) REFERENCES Trainer(trainer_id)
);

-- 3. Create Course_Registration table
CREATE TABLE Course_Registration (
    registration_id VARCHAR(10) PRIMARY KEY,
    student_name VARCHAR(50),
    course_id VARCHAR(10),
    FOREIGN KEY (course_id) REFERENCES Course(course_id)
);

-- 4. Insert data into Trainer
INSERT INTO Trainer (trainer_id, trainer_name, center_id)
VALUES
('T01', 'Raj Kumar', 'CT01'),
('T02', 'Priya Singh', 'CT02');

-- 5. Insert data into Course
INSERT INTO Course (course_id, course_name, trainer_id)
VALUES
('C01', 'Java', 'T01'),
('C02', 'Python', 'T02');

-- 6. Insert data into Course_Registration
INSERT INTO Course_Registration (registration_id, student_name, course_id)
VALUES
('R01', 'Aman', 'C01'),
('R02', 'Neha', 'C02');
```

**Verification Query:**
```sql
SELECT
    r.registration_id,
    r.student_name,
    c.course_id,
    c.course_name,
    t.trainer_id,
    t.trainer_name,
    t.center_id
FROM Course_Registration r
JOIN Course c
    ON r.course_id = c.course_id
JOIN Trainer t
    ON c.trainer_id = t.trainer_id order by r.registration_id asc;
```

**Expected Output:**
```text
registration_id	student_name	course_id	course_name	trainer_id	trainer_name	center_id
R01	Aman	C01	Java	T01	Raj Kumar	CT01
R02	Neha	C02	Python	T02	Priya Singh	CT02
```

---

### Q56. Q122: 3NF que6
*Source: ST2 Practice*

#### Scenario

A **hotel** maintains a centralized **room booking system**. Each time a guest books a room, the system records the guest's name, the room details, and the hotel branch where the room is located, including the branch name and city.

Each room belongs to one hotel branch.

Currently, all of this information is stored in a single table called **Room_Booking**.

#### Relation — Room_Booking

![Q122 Image 1](../public/images/st2/q122_3NF_que6_img1.png)

#### Identified Functional Dependencies

#### **Primary Key:**

```sql
booking_id
```

#### **Full Key Dependencies:**

```sql
booking_id → guest_name, room_id, room_type, branch_id, branch_name, city
```

#### **Transitive Dependencies:**

```sql
room_id → room_type, branch_id
branch_id → branch_name, city
```

#### **Task**

Normalize the `Room_Booking` table from **2NF to 3NF** by:

1. **Identify All Transitive Dependencies:** Identify all non-key attributes that determine other non-key attributes. Note that there may be multiple levels of transitive dependencies in this relation.
2. **Remove All Transitive Dependencies and Decompose to 3NF:** Decompose the 2NF table into multiple 3NF-compliant relations by extracting each set of transitively dependent attributes into separate tables.
3. **Write CREATE TABLE Statements:** For each final 3NF table, write the SQL `CREATE TABLE` statement with appropriate `PRIMARY KEY` and `FOREIGN KEY` constraints.
4. **Write INSERT Statements:** Populate the newly created tables with the sample data provided. Ensure referential integrity is maintained and tables are populated in the correct order.

**Verified MySQL 8.0 Solution:**
```sql
-- Normalize Room_Booking from 2NF to 3NF

-- 1. Create Branch table
CREATE TABLE Branch (
    branch_id VARCHAR(10) PRIMARY KEY,
    branch_name VARCHAR(50),
    city VARCHAR(50)
);

-- 2. Create Room table
CREATE TABLE Room (
    room_id VARCHAR(10) PRIMARY KEY,
    room_type VARCHAR(50),
    branch_id VARCHAR(10),
    FOREIGN KEY (branch_id) REFERENCES Branch(branch_id)
);

-- 3. Create Room_Booking table
CREATE TABLE Room_Booking (
    booking_id VARCHAR(10) PRIMARY KEY,
    guest_name VARCHAR(50),
    room_id VARCHAR(10),
    FOREIGN KEY (room_id) REFERENCES Room(room_id)
);

-- 4. Insert data into Branch
INSERT INTO Branch (branch_id, branch_name, city)
VALUES
('BR01', 'Grand Stay', 'Delhi'),
('BR02', 'City View', 'Mumbai');

-- 5. Insert data into Room
INSERT INTO Room (room_id, room_type, branch_id)
VALUES
('RM01', 'Deluxe', 'BR01'),
('RM02', 'Suite', 'BR02');

-- 6. Insert data into Room_Booking
INSERT INTO Room_Booking (booking_id, guest_name, room_id)
VALUES
('B01', 'Rahul', 'RM01'),
('B02', 'Priya', 'RM02');
```

**Verification Query:**
```sql
SELECT
    rb.booking_id,
    rb.guest_name,
    r.room_id,
    r.room_type,
    b.branch_id,
    b.branch_name,
    b.city
FROM Room_Booking rb
JOIN Room r
    ON rb.room_id = r.room_id
JOIN Branch b
    ON r.branch_id = b.branch_id order by rb.booking_id asc;
```

**Expected Output:**
```text
booking_id	guest_name	room_id	room_type	branch_id	branch_name	city
B01	Rahul	RM01	Deluxe	BR01	Grand Stay	Delhi
B02	Priya	RM02	Suite	BR02	City View	Mumbai
```

---

## 07. Stored Procedures, Scope & Control Flow (18 Problems)

### Q57. ETE PQ28: Company Summary Stored Procedure
*Source: ETE Set 1 · Parameterless Stored Procedure*

Create a stored procedure sp_company_summary() without parameters. It must return ONE row with the number of employees (employees_cnt), customers (customers_cnt) and products (products_cnt). Call it.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_company_summary;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Use scalar subqueries inside SELECT (SELECT COUNT(*) FROM employees) AS employees_cnt, ... inside CREATE PROCEDURE sp_company_summary().

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE PROCEDURE sp_company_summary()
BEGIN
  SELECT
    (SELECT COUNT(*) FROM employees) AS employees_cnt,
    (SELECT COUNT(*) FROM customers) AS customers_cnt,
    (SELECT COUNT(*) FROM products)  AS products_cnt;
END$$
DELIMITER ;

CALL sp_company_summary();
```

**Verification Query:**
```sql
CALL sp_company_summary();
```

**Expected Output:**
```text
employees_cnt	customers_cnt	products_cnt
10	5	6
```

---

### Q58. ETE PQ29: Product Price with GST Procedure
*Source: ETE Set 1 · Local Variables & SELECT INTO*

Create sp_price_with_gst(IN p_product INT). Use local variables v_name VARCHAR(30), v_price DECIMAL(10,2), v_gst DECIMAL(10,2) and v_total DECIMAL(10,2). Read the name and price of the product with SELECT ... INTO, calculate GST at 18 percent of the price and the total price, and display product_name, price, gst and total_price in one row.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_price_with_gst;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Declare v_name, v_price, v_gst, v_total; use SELECT product_name, price INTO v_name, v_price FROM products WHERE product_id = p_product; compute 18% GST and SELECT the 4 columns.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_price_with_gst(1);
CALL sp_price_with_gst(3);
```

**Expected Output:**
```text
product_name	price	gst	total_price
Keyboard	1200.00	216.00	1416.00
product_name	price	gst	total_price
Monitor	9500.00	1710.00	11210.00
```

---

### Q59. ETE PQ30: Nested BEGIN...END Variable Scope Demo
*Source: ETE Set 1 · Variable Block Scope*

Create the procedure sp_scope_demo(). In the outer BEGIN ... END declare x INT DEFAULT 10. Inside it open an inner BEGIN ... END block that declares its own x INT DEFAULT 20 and stores that x in the session variable @inner_x. After the inner block ends, store x in @outer_x. Call the procedure and show both session variables.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_scope_demo;
```

**Hint:** Declare x INT DEFAULT 10 in the outer block, then open an inner BEGIN ... END declaring x INT DEFAULT 20 and assigning @inner_x = x; after inner END, assign @outer_x = x.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
SELECT @inner_x, @outer_x;
```

**Verification Query:**
```sql
SET @inner_x = NULL;
SET @outer_x = NULL;
CALL sp_scope_demo();
SELECT @inner_x AS inner_x, @outer_x AS outer_x;
```

**Expected Output:**
```text
inner_x	outer_x
20	10
```

---

### Q60. ETE PQ31: Employee Salary Band Procedure
*Source: ETE Set 1 · IF / ELSEIF Control Flow*

Create sp_salary_band(IN p_emp INT, OUT p_band VARCHAR(10)). Read the employee's salary and set p_band to 'High' if the salary is at least 70000, 'Medium' if at least 50000, otherwise 'Low'. Test with employees 105, 108 and 106.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_salary_band;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** SELECT salary INTO v_sal FROM employees WHERE emp_id = p_emp; then use IF v_sal >= 70000 THEN SET p_band = 'High'; ELSEIF v_sal >= 50000 ...

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_salary_band(105, @b1);
CALL sp_salary_band(108, @b2);
CALL sp_salary_band(106, @b3);
SELECT @b1 AS emp_105, @b2 AS emp_108, @b3 AS emp_106;
```

**Expected Output:**
```text
emp_105	emp_108	emp_106
High	Medium	Low
```

---

### Q61. ETE PQ32: Order Tier Classification with CASE
*Source: ETE Set 1 · CASE Statement*

Create sp_order_tier(IN p_total DECIMAL(10,2), OUT p_tier VARCHAR(10)) using a CASE statement: total >= 20000 gives 'Platinum', >= 10000 'Gold', >= 5000 'Silver', otherwise 'Basic'. Test with 25000, 12000, 5000 and 800.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_order_tier;
```

**Hint:** Use a searched CASE statement: CASE WHEN p_total >= 20000 THEN SET p_tier = 'Platinum'; ... END CASE;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE PROCEDURE sp_order_tier(IN p_total DECIMAL(10,2), OUT p_tier VARCHAR(10))
BEGIN
  CASE
    WHEN p_total >= 20000 THEN SET p_tier = 'Platinum';
    WHEN p_total >= 10000 THEN SET p_tier = 'Gold';
    WHEN p_total >= 5000  THEN SET p_tier = 'Silver';
    ELSE SET p_tier = 'Basic';
  END CASE;
END$$
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_order_tier(25000, @t1);
CALL sp_order_tier(12000, @t2);
CALL sp_order_tier(5000, @t3);
CALL sp_order_tier(800, @t4);
SELECT @t1 AS t_25000, @t2 AS t_12000, @t3 AS t_5000, @t4 AS t_800;
```

**Expected Output:**
```text
t_25000	t_12000	t_5000	t_800
Platinum	Gold	Silver	Basic
```

---

### Q62. ETE PQ33: Populate Squares Table Using WHILE Loop
*Source: ETE Set 1 · WHILE Loop*

Create sp_fill_squares(IN p_n INT). It must empty the table numbers (n, square) and then insert the rows (1,1), (2,4), ... up to p_n using a WHILE loop. Call it with 5.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_fill_squares;
DROP TABLE IF EXISTS numbers;

CREATE TABLE numbers (
  n INT PRIMARY KEY,
  square INT
);
```

**Hint:** DELETE FROM numbers; then loop WHILE i <= p_n DO INSERT INTO numbers VALUES (i, i * i); SET i = i + 1; END WHILE;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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

CALL sp_fill_squares(5);
```

**Verification Query:**
```sql
CALL sp_fill_squares(5);
SELECT n, square FROM numbers ORDER BY n;
```

**Expected Output:**
```text
n	square
1	1
2	4
3	9
4	16
5	25
```

---

### Q63. ETE PQ37: Customer Order Count Procedure
*Source: ETE Set 1 · IN & OUT Parameters*

Create sp_order_count(IN p_customer INT, OUT p_count INT) that returns how many orders (all statuses) the customer has placed. Call it for customer 1 and for customer 5 and display both results.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_order_count;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');
```

**Hint:** SELECT COUNT(*) INTO p_count FROM orders WHERE customer_id = p_customer;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE PROCEDURE sp_order_count(IN p_customer INT, OUT p_count INT)
BEGIN
  SELECT COUNT(*) INTO p_count
  FROM orders
  WHERE customer_id = p_customer;
END$$
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_order_count(1, @c1);
CALL sp_order_count(5, @c5);
SELECT @c1 AS cust_1_orders, @c5 AS cust_5_orders;
```

**Expected Output:**
```text
cust_1_orders	cust_5_orders
2	0
```

---

### Q64. ETE PQ38: Category Pricing Statistics Procedure
*Source: ETE Set 1 · Multiple OUT Parameters*

Create sp_category_stats(IN p_category VARCHAR(20), OUT p_count INT, OUT p_min DECIMAL(10,2), OUT p_max DECIMAL(10,2), OUT p_avg DECIMAL(10,2)) returning the number of products, the lowest, highest and average price of a category. Call it for 'Accessories'.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_category_stats;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** Use a single SELECT COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 2) INTO p_count, p_min, p_max, p_avg FROM products WHERE category = p_category;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_category_stats('Accessories', @cnt, @mn, @mx, @av);
SELECT @cnt AS prod_count, @mn AS min_price, @mx AS max_price, @av AS avg_price;
```

**Expected Output:**
```text
prod_count	min_price	max_price	avg_price
3	600.00	3000.00	1600.00
```

---

### Q65. ETE PQ39: Place Order & Deduct Stock Procedure
*Source: ETE Set 1 · Transactional Multi-Table DML Procedure*

Create sp_place_order(IN p_customer INT, IN p_product INT, IN p_qty INT, OUT p_order_id INT). The new order_id is the current maximum order_id plus 1. Insert the order (today's date is not needed: use the fixed date '2026-11-01' and status 'Pending'), insert the order item and reduce the product stock by p_qty. Call it for customer 5, product 2, quantity 10, then show the new order id, the new stock of the product and the new order row.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_place_order;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(12) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (1001,1,'2026-10-01','Delivered'),
  (1002,2,'2026-10-03','Delivered'),
  (1003,1,'2026-10-05','Cancelled'),
  (1004,3,'2026-10-09','Delivered'),
  (1005,4,'2026-10-12','Pending'),
  (1006,2,'2026-10-15','Delivered');

CREATE TABLE order_items (
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO order_items VALUES
  (1001,1,2),
  (1001,2,5),
  (1002,3,2),
  (1003,4,1),
  (1003,5,4),
  (1004,3,1),
  (1004,1,3),
  (1004,2,2),
  (1005,2,10),
  (1006,3,1),
  (1006,4,2);
```

**Hint:** Compute SELECT COALESCE(MAX(order_id), 0) + 1 INTO p_order_id FROM orders; then INSERT into orders, INSERT into order_items, and UPDATE products SET stock = stock - p_qty.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
DELETE FROM order_items WHERE order_id > 1006;
DELETE FROM orders WHERE order_id > 1006;
UPDATE products SET stock = 80 WHERE product_id = 2;
CALL sp_place_order(5, 2, 10, @new_oid);
SELECT @new_oid AS new_order_id;
SELECT product_id, stock FROM products WHERE product_id = 2;
SELECT order_id, customer_id, order_date, status FROM orders WHERE order_id = @new_oid;
SELECT order_id, product_id, qty FROM order_items WHERE order_id = @new_oid;
```

**Expected Output:**
```text
new_order_id
1007
product_id	stock
2	70
order_id	customer_id	order_date	status
1007	5	2026-11-01	Pending
order_id	product_id	qty
1007	2	10
```

---

### Q66. Q85: Customer Order Total Procedure
*Source: ST2 Practice*

Write a stored procedure **`add_customer_total`** that adds the sum of a customer's order amounts to a running total maintained by the caller and returns the number of orders for that customer.

```sql
add_customer_total(IN p_customer_id INT,
                   INOUT p_running_total DECIMAL(12,2),
                   OUT p_order_count INT)
```

Rules:

1. Find the sum of amount and the number of rows in orders for p_customer_id.
2. Add that sum to **`p_running_total`**, preserving its previous value and updating it by the calculated sum.
3. p_order_count = number of orders of that customer.
4. A customer with no orders adds 0 to the running total and gets p_order_count = 0.

#### Table schema

These tables already exist when your procedure runs. Your procedure must work for any data in them, because hidden test cases may add, change or delete rows.

![Q85 Image 1](../public/images/st2/q085_Customer_Order_Total_Procedure_img1.png)

**Instructions:**

- **The delimiter is already defined.** The editor runs `DELIMITER $$` before your code and `DELIMITER ;` after it.
- **End your procedure with `END$$`**, not `END;`. Inside the body, use `;` as usual after each statement.
- **Do not redefine the delimiter.** Do not write `DELIMITER $$`, `DELIMITER //` or `DELIMITER ;` anywhere in your code.
- Complete only the `CREATE PROCEDURE` with required logic. Do not write `CALL` or `SELECT` statements.
- Your procedure will be tested with **other data** as well.

#### Expected outcome

The grader sets a running-total variable, calls your procedure one or more times with it, and prints the running total and the last order count (columns running_total, order_count).

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
    order_id     INT PRIMARY KEY,
    customer_id  INT           NOT NULL,
    amount       DECIMAL(10,2) NOT NULL
);
INSERT INTO orders VALUES
 (1, 201, 1500.00),
 (2, 202,  899.99),
 (3, 201,  250.50),
 (4, 203, 4200.00),
 (5, 201,   49.50);

DROP PROCEDURE IF EXISTS add_customer_total;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE add_customer_total(IN p_customer_id INT,
                                    INOUT p_running_total DECIMAL(12,2),
                                    OUT p_order_count INT)
BEGIN
    DECLARE v_sum DECIMAL(12,2);

    SELECT IFNULL(SUM(amount), 0), COUNT(*)
      INTO v_sum, p_order_count
      FROM orders
     WHERE customer_id = p_customer_id;

    SET p_running_total = p_running_total + v_sum;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
SET @total = 0;
CALL add_customer_total(201, @total, @cnt);
SELECT @total AS running_total, @cnt AS order_count;
```

**Expected Output:**
```text
running_total	order_count
1800.00	3
```

---

### Q67. Q86: Stored Procedure 3
*Source: ST2 Practice*

An **INOUT** parameter carries a value into the procedure and carries the changed value back out. Write a stored procedure **apply_discount** that reduces a bill amount by a given percentage:

```sql
apply_discount(INOUT p_amount DECIMAL(10,2), IN p_percent DECIMAL(5,2))
```

Rules:

1. If p_percent is between 0 and 50 (both inclusive), set p_amount = ROUND(p_amount - p_amount * p_percent / 100, 2).
2. If p_percent is less than 0 or greater than 50, leave p_amount unchanged.
3. No table is used in this question.

#### Table schema

No table is used in this question.

#### Expected outcome

The grader stores the bill in a session variable, calls your procedure with that variable, and prints the variable afterwards.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS apply_discount;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE apply_discount(INOUT p_amount DECIMAL(10,2), IN p_percent DECIMAL(5,2))
BEGIN
    IF p_percent >= 0 AND p_percent <= 50 THEN
        SET p_amount = ROUND(p_amount - p_amount * p_percent / 100, 2);
    END IF;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
SET @bill = 1000.00;
CALL apply_discount(@bill, 10);
SELECT @bill AS final_amount;
```

**Expected Output:**
```text
final_amount
900.00
```

---

### Q68. Q87: Stored Procedure
*Source: ST2 Practice*

Write a stored procedure **count_students** that takes a branch name as input and returns, through an OUT parameter, how many students belong to that branch.

```sql
count_students(IN p_branch VARCHAR(20), OUT p_count INT)
```

Rules:

1. p_count = number of rows in students whose branch equals p_branch.
2. If no student belongs to the branch, p_count must be 0 (not NULL).

#### Table schema

These tables already exist when your procedure runs. Your procedure must work for any data in them, because hidden test cases may add, change or delete rows.

![Q87 Image 1](../public/images/st2/q087_Stored_Procedure_img1.png)

#### Expected outcome

After calling your procedure, the grader prints p_count in a column named student_count.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS students;
CREATE TABLE students (
    roll_no  INT PRIMARY KEY,
    name     VARCHAR(50) NOT NULL,
    branch   VARCHAR(20) NOT NULL
);
INSERT INTO students VALUES
 (1, 'Aarav',  'CSE'),
 (2, 'Priya',  'ECE'),
 (3, 'Rohan',  'CSE'),
 (4, 'Simran', 'ME'),
 (5, 'Karan',  'CSE');

DROP PROCEDURE IF EXISTS count_students;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE count_students(IN p_branch VARCHAR(20), OUT p_count INT)
BEGIN
    SELECT COUNT(*) INTO p_count
      FROM students
     WHERE branch = p_branch;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL count_students('CSE', @cnt);
SELECT @cnt AS student_count;
```

**Expected Output:**
```text
student_count
3
```

---

### Q69. Q88: Stored Procedure 2
*Source: ST2 Practice*

Write a stored procedure **salary_stats** that returns the highest, lowest and average salary of one department through three OUT parameters.

```sql
salary_stats(IN p_dept_id INT,
             OUT p_max DECIMAL(10,2),
             OUT p_min DECIMAL(10,2),
             OUT p_avg DECIMAL(10,2))
```

Rules:

1. Consider only employees whose dept_id equals p_dept_id.
2. Store the highest salary in `p_max`.
3. Store the lowest salary in `p_min`.
4. Store the average salary in `p_avg`, rounded to two decimal places using the `ROUND()` function (ROUND(number, decimal_places)) .
5. If the department has no employees, all three OUT parameters must be 0.00.

#### Table schema

These tables already exist when your procedure runs. Your procedure must work for any data in them, because hidden test cases may add, change or delete rows.

![Q88 Image 1](../public/images/st2/q088_Stored_Procedure_2_img1.png)

#### Expected outcome

After calling your procedure, the grader prints one row with columns max_salary, min_salary, avg_salary.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
CREATE TABLE employees (
    emp_id    INT PRIMARY KEY,
    emp_name  VARCHAR(50)   NOT NULL,
    dept_id   INT           NOT NULL,
    salary    DECIMAL(10,2) NOT NULL
);
INSERT INTO employees VALUES
 (101, 'Aarav Sharma', 10, 55000.00),
 (102, 'Priya Mehta',  10, 62000.00),
 (103, 'Rohan Verma',  10, 48500.00),
 (104, 'Simran Kaur',  20, 71000.00);

DROP PROCEDURE IF EXISTS salary_stats;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE salary_stats(IN p_dept_id INT,
                              OUT p_max DECIMAL(10,2),
                              OUT p_min DECIMAL(10,2),
                              OUT p_avg DECIMAL(10,2))
BEGIN
    SELECT IFNULL(MAX(salary), 0),
           IFNULL(MIN(salary), 0),
           IFNULL(ROUND(AVG(salary), 2), 0)
      INTO p_max, p_min, p_avg
      FROM employees
     WHERE dept_id = p_dept_id;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL salary_stats(10, @mx, @mn, @av);
SELECT @mx AS max_salary, @mn AS min_salary, @av AS avg_salary;
```

**Expected Output:**
```text
max_salary	min_salary	avg_salary
62000.00	48500.00	55166.67
```

---

### Q70. Q93: storedprogram5
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a procedure `reverse_number` that reverses the digits of a number.

```sql
reverse_number(IN p_num INT, OUT p_rev INT)
```

- `p_num` is between `0` and `99999999`.
- Use **`mod`** for modulus and **`div`** for integer division
- Trailing zeros disappear (1200 → 21), and `0` → `0`.

**Note:** the delimiter `$$` is already set. End your procedure with `END$$`, and don’t write `DELIMITER`, `CALL` or `SELECT` statements.

**Example:** `reverse_number(1234)` → `4321`; `reverse_number(1200)` → `21`

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS reverse_number;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE reverse_number(IN p_num INT, OUT p_rev INT)
BEGIN
    DECLARE v_num INT;
    SET v_num = p_num;
    SET p_rev = 0;

    WHILE v_num > 0 DO
        SET p_rev = p_rev * 10 + (v_num MOD 10);
        SET v_num = v_num DIV 10;
    END WHILE;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL reverse_number(1234, @r);   SELECT 1234 AS number, @r AS reversed;
CALL reverse_number(1200, @r);   SELECT 1200 AS number, @r AS reversed;
CALL reverse_number(7, @r);      SELECT 7 AS number, @r AS reversed;
CALL reverse_number(0, @r);      SELECT 0 AS number, @r AS reversed;
CALL reverse_number(10001, @r);  SELECT 10001 AS number, @r AS reversed;
CALL reverse_number(5678, @r);   SELECT 5678 AS number, @r AS reversed;
CALL reverse_number(908070, @r); SELECT 908070 AS number, @r AS reversed;
```

**Expected Output:**
```text
number	reversed
1234	4321
number	reversed
1200	21
number	reversed
7	7
number	reversed
0	0
number	reversed
10001	10001
number	reversed
5678	8765
number	reversed
908070	70809
```

---

### Q71. Q94: storedprogram4
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a procedure `count_digits` that returns the number of digits in a whole number.

```sql
count_digits(IN p_num INT, OUT p_count INT)
```

- Use `ABS()` to ignore the minus sign i.e. ABS(p_num).
- Each pass: add 1 to the count. Stop when the number is `0`.
- `0` has **1** digit. `REPEAT` runs its body at least once, so this works automatically.
- Use `DIV`, not `/`: `1234 DIV 10` = `123`, but `1234 / 10` = `123.4`.

**Note:** the delimiter `$$` is already set. End your procedure with `END$$`, and don’t write `DELIMITER`, `CALL` or `SELECT` statements.

**Example:** `count_digits(12345)` → `5`; `count_digits(0)` → `1`

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS count_digits;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE count_digits(IN p_num INT, OUT p_count INT)
BEGIN
    DECLARE v_num INT;
    SET v_num = ABS(p_num);
    SET p_count = 0;
    REPEAT
        SET p_count = p_count + 1;
        SET v_num = v_num DIV 10;
    UNTIL v_num = 0
    END REPEAT;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL count_digits(12345, @c);      SELECT 12345 AS number, @c AS digits;
CALL count_digits(7, @c);          SELECT 7 AS number, @c AS digits;
CALL count_digits(0, @c);          SELECT 0 AS number, @c AS digits;
CALL count_digits(-908, @c);       SELECT -908 AS number, @c AS digits;
CALL count_digits(1000, @c);       SELECT 1000 AS number, @c AS digits;
CALL count_digits(2147483647, @c); SELECT 2147483647 AS number, @c AS digits;
```

**Expected Output:**
```text
number	digits
12345	5
number	digits
7	1
number	digits
0	1
number	digits
-908	3
number	digits
1000	4
number	digits
2147483647	10
```

---

### Q72. Q95: storedprogram3
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a procedure `sum_to_n` that returns the sum 1 + 2 + … + n, using a `LOOP`.

```sql
sum_to_n(IN p_n INT, OUT p_sum INT)
```

- Use a labelled `LOOP`, and exit it with `LEAVE` when the counter is greater than `p_n`.
- If `p_n` ≤ 0, return `0`.

**Note:** the delimiter `$$` is already set. End your procedure with `END$$`, and don’t write `DELIMITER`, `CALL` or `SELECT` statements.

**Example:** `sum_to_n(5)` → `15`; `sum_to_n(-3)` → `0`

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sum_to_n;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE sum_to_n(IN p_n INT, OUT p_sum INT)
BEGIN
    DECLARE v_i INT DEFAULT 1;
    SET p_sum = 0;

    sum_loop: LOOP
        IF v_i > p_n THEN
            LEAVE sum_loop;
        END IF;
        SET p_sum = p_sum + v_i;
        SET v_i = v_i + 1;
    END LOOP sum_loop;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL sum_to_n(5, @s);   SELECT 5 AS n, @s AS total;
CALL sum_to_n(10, @s);  SELECT 10 AS n, @s AS total;
CALL sum_to_n(1, @s);   SELECT 1 AS n, @s AS total;
CALL sum_to_n(0, @s);   SELECT 0 AS n, @s AS total;
CALL sum_to_n(-3, @s);  SELECT -3 AS n, @s AS total;
CALL sum_to_n(100, @s); SELECT 100 AS n, @s AS total;
```

**Expected Output:**
```text
n	total
5	15
n	total
10	55
n	total
1	1
n	total
0	0
n	total
-3	0
n	total
100	5050
```

---

### Q73. Q96: storedprogram1
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a procedure `get_grade` that returns the grade for the given marks.

```sql
get_grade(IN p_marks INT, OUT p_grade VARCHAR(10))
```

![Q96 Image 1](../public/images/st2/q096_storedprogram1_img1.png)

**Note:** the delimiter `$$` is already set. End your procedure with `END$$`, and don’t write `DELIMITER`, `CALL` or `SELECT` statements.

**Example:** `get_grade(95)` → `A`; `get_grade(101)` → `Invalid`

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS get_grade;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE get_grade(IN p_marks INT, OUT p_grade VARCHAR(10))
BEGIN
    IF p_marks < 0 OR p_marks > 100 THEN
        SET p_grade = 'Invalid';
    ELSEIF p_marks >= 90 THEN
        SET p_grade = 'A';
    ELSEIF p_marks >= 75 THEN
        SET p_grade = 'B';
    ELSEIF p_marks >= 50 THEN
        SET p_grade = 'C';
    ELSE
        SET p_grade = 'F';
    END IF;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL get_grade(95, @g);  SELECT 95 AS marks, @g AS grade;
CALL get_grade(90, @g);  SELECT 90 AS marks, @g AS grade;
CALL get_grade(89, @g);  SELECT 89 AS marks, @g AS grade;
CALL get_grade(75, @g);  SELECT 75 AS marks, @g AS grade;
CALL get_grade(74, @g);  SELECT 74 AS marks, @g AS grade;
CALL get_grade(50, @g);  SELECT 50 AS marks, @g AS grade;
CALL get_grade(49, @g);  SELECT 49 AS marks, @g AS grade;
CALL get_grade(0, @g);   SELECT 0 AS marks, @g AS grade;
CALL get_grade(100, @g); SELECT 100 AS marks, @g AS grade;
CALL get_grade(101, @g); SELECT 101 AS marks, @g AS grade;
CALL get_grade(-5, @g);  SELECT -5 AS marks, @g AS grade;
```

**Expected Output:**
```text
marks	grade
95	A
marks	grade
90	A
marks	grade
89	B
marks	grade
75	B
marks	grade
74	C
marks	grade
50	C
marks	grade
49	F
marks	grade
0	F
marks	grade
100	A
marks	grade
101	Invalid
marks	grade
-5	Invalid
```

---

### Q74. Q97: storedprogram2
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a procedure `get_day_name` that returns the day name for a day number.

```sql
get_day_name(IN p_day INT, OUT p_day_name VARCHAR(20))
```

- 1 = `Monday`, 2 = `Tuesday`, 3 = `Wednesday`, 4 = `Thursday`, 5 = `Friday`, 6 = `Saturday`, 7 = `Sunday`
- Any other number = `Invalid day`

**Note:** the delimiter `$$` is already set. End your procedure with `END$$`, and don’t write `DELIMITER`, `CALL` or `SELECT` statements.

**Example:** `get_day_name(4)` → `Thursday`; `get_day_name(8)` → `Invalid day`

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS get_day_name;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE get_day_name(IN p_day INT, OUT p_day_name VARCHAR(20))
BEGIN
    CASE p_day
        WHEN 1 THEN SET p_day_name = 'Monday';
        WHEN 2 THEN SET p_day_name = 'Tuesday';
        WHEN 3 THEN SET p_day_name = 'Wednesday';
        WHEN 4 THEN SET p_day_name = 'Thursday';
        WHEN 5 THEN SET p_day_name = 'Friday';
        WHEN 6 THEN SET p_day_name = 'Saturday';
        WHEN 7 THEN SET p_day_name = 'Sunday';
        ELSE SET p_day_name = 'Invalid day';
    END CASE;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
CALL get_day_name(1, @d);  SELECT 1 AS day_number, @d AS day_name;
CALL get_day_name(4, @d);  SELECT 4 AS day_number, @d AS day_name;
CALL get_day_name(7, @d);  SELECT 7 AS day_number, @d AS day_name;
CALL get_day_name(0, @d);  SELECT 0 AS day_number, @d AS day_name;
CALL get_day_name(8, @d);  SELECT 8 AS day_number, @d AS day_name;
CALL get_day_name(-1, @d); SELECT -1 AS day_number, @d AS day_name;
```

**Expected Output:**
```text
day_number	day_name
1	Monday
day_number	day_name
4	Thursday
day_number	day_name
7	Sunday
day_number	day_name
0	Invalid day
day_number	day_name
8	Invalid day
day_number	day_name
-1	Invalid day
```

---

## 08. Cursors & Exception Handling (7 Problems)

### Q75. ETE PQ34: Department Payroll Total via Cursor
*Source: ETE Set 1 · Cursor & NOT FOUND Handler*

Create sp_payroll_total(IN p_dept INT, OUT p_total DECIMAL(12,2)). Use a cursor that reads the salaries of the department one by one and add them up in a loop (do not use SUM). End the loop with a CONTINUE HANDLER FOR NOT FOUND. Test with department 20.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_payroll_total;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Declare v_done INT DEFAULT 0, v_sal DECIMAL(10,2), a CURSOR for department salaries, and DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1; then OPEN, LOOP/FETCH, CLOSE.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
CALL sp_payroll_total(20, @dept_total);
SELECT @dept_total AS dept_20_total;
```

**Expected Output:**
```text
dept_20_total
225000.00
```

---

### Q76. ETE PQ35: Safe Add Customer with Duplicate Key Handler
*Source: ETE Set 1 · Duplicate Key EXIT HANDLER (1062)*

Create sp_add_customer(IN p_id INT, IN p_name VARCHAR(40), IN p_city VARCHAR(20), OUT p_msg VARCHAR(40)). If a customer with that id already exists (error 1062), an EXIT HANDLER must set p_msg to 'Customer id already exists'. Otherwise insert the customer and set p_msg to 'Customer added'. Test with id 6 and then with id 1.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_add_customer;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  customer_name VARCHAR(40) NOT NULL,
  city VARCHAR(20) NOT NULL
);

INSERT INTO customers VALUES
  (1,'Aman Traders','Mohali'),
  (2,'Bhatia Stores','Delhi'),
  (3,'Kapoor and Co','Pune'),
  (4,'Dhillon Mart','Mohali'),
  (5,'Singla Sons','Delhi');
```

**Hint:** DECLARE EXIT HANDLER FOR 1062 SET p_msg = 'Customer id already exists'; then INSERT INTO customers VALUES (p_id, p_name, p_city); SET p_msg = 'Customer added';

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
DELETE FROM customers WHERE customer_id = 6;
CALL sp_add_customer(6, 'Verma Stores', 'Chandigarh', @m1);
CALL sp_add_customer(1, 'Duplicate Co', 'Delhi', @m2);
SELECT @m1 AS insert_new_msg, @m2 AS duplicate_msg;
SELECT customer_id, customer_name, city FROM customers WHERE customer_id = 6;
```

**Expected Output:**
```text
insert_new_msg	duplicate_msg
Customer added	Customer id already exists
customer_id	customer_name	city
6	Verma Stores	Chandigarh
```

---

### Q77. ETE PQ36: Account Withdrawal with SIGNAL & Diagnostics
*Source: ETE Set 1 · SIGNAL SQLSTATE & GET DIAGNOSTICS*

Create sp_withdraw(IN p_acc INT, IN p_amt DECIMAL(10,2), OUT p_msg VARCHAR(60)). If p_amt <= 0, raise an error with SIGNAL SQLSTATE '45000' and the text 'Invalid amount'. If the balance is smaller than p_amt, raise 'Insufficient balance'. Otherwise reduce the balance. An EXIT HANDLER FOR SQLEXCEPTION must use GET DIAGNOSTICS to copy the error text into p_msg; on success p_msg is 'Withdrawn'. Test: account 1 with 2000, then with 9000, then with -5.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS sp_withdraw;
DROP TABLE IF EXISTS accounts;

CREATE TABLE accounts (
  acc_id INT PRIMARY KEY,
  holder VARCHAR(30) NOT NULL,
  balance DECIMAL(10,2) NOT NULL
);

INSERT INTO accounts VALUES
  (1,'Aman',5000),
  (2,'Riya',3000),
  (3,'Karan',8000);
```

**Hint:** Use DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN GET DIAGNOSTICS CONDITION 1 p_msg = MESSAGE_TEXT; END; and SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = ...

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
DELIMITER ;
```

**Verification Query:**
```sql
UPDATE accounts SET balance = 5000 WHERE acc_id = 1;
CALL sp_withdraw(1, 2000, @m1);
CALL sp_withdraw(1, 9000, @m2);
CALL sp_withdraw(1, -5, @m3);
SELECT @m1 AS msg_2000, @m2 AS msg_9000, @m3 AS msg_neg5;
SELECT acc_id, balance FROM accounts WHERE acc_id = 1;
```

**Expected Output:**
```text
msg_2000	msg_9000	msg_neg5
Withdrawn	Insufficient balance	Invalid amount
acc_id	balance
1	3000.00
```

---

### Q78. Q105: Handle Employee Not Found
*Source: ST2 Practice · PL/SQL*

The `Employee` table already exists with the following structure:

```sql
| Column   | Data Type     | Constraint  |
|----------|---------------|-------------|
| emp_id   | INT           | PRIMARY KEY |
| emp_name | VARCHAR(50)   | –           |
| salary   | DECIMAL(10,2) | –           |
```

Create a MySQL stored procedure named `GetEmployeeDetails` that takes an employee ID and displays the name and salary of that employee.

- If an employee with the given ID exists, display the employee's name and salary in columns named `emp_name` and `salary`.
- If no employee exists with the given ID, display only the message `Employee not found` in a column named `Message`.

**Input:**

```sql
| Parameter | Data Type | Description        |
|-----------|-----------|--------------------|
| p_emp_id  | INT       | ID of the employee |
```

**Output:**

If the employee exists:

```sql
| emp_name      | salary          |
|---------------|-----------------|
| Employee name | Employee salary |
```

If the employee does not exist:

```sql
| Message            |
|--------------------|
| Employee not found |
```

**Instructions:**

- Write the complete procedure, starting with `DELIMITER //` and ending with `DELIMITER ;`.
- The `CALL` statements below your code are already in the editor. Do not write them.

**Constraints:**

1. The procedure name must be `GetEmployeeDetails`.
2. The procedure must accept exactly one parameter named `p_emp_id` of type `INT`.
3. For an existing employee, display only the columns `emp_name` and `salary`.
4. For a missing employee, display only the message `Employee not found`, written exactly like this, in a column named `Message`.
5. For a missing employee, no other result (such as a row with NULL values) must be displayed.
6. Do not create, alter, insert into, update or delete from any table.

#### Constraints

```sql
Constraints
The procedure name must be GetEmployeeDetails.
Retrieve the employee details using the given employee ID.
Handle the condition when no matching employee is found.
Display the specified message when the employee does not exist.
Students are required to write only the procedure definition. Procedure execution and verification will be handled automatically during testing.
```

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE Employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(10,2)
);

INSERT INTO Employee (emp_id, emp_name, salary) VALUES
(101, 'Amit', 50000.00),
(102, 'Neha', 60000.00),
(103, 'Ravi', 45000.00);
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE PROCEDURE GetEmployeeDetails(
    IN p_emp_id INT
)
BEGIN
    DECLARE v_name VARCHAR(50);
    DECLARE v_salary DECIMAL(10,2);

    DECLARE EXIT HANDLER FOR NOT FOUND
    BEGIN
        SELECT 'Employee not found' AS Message;
    END;

    SELECT emp_name, salary
    INTO v_name, v_salary
    FROM Employee
    WHERE emp_id = p_emp_id;

    SELECT v_name AS emp_name, v_salary AS salary;
END //

DELIMITER ;
```

**Verification Query:**
```sql
CALL GetEmployeeDetails(101);
CALL GetEmployeeDetails(102);
CALL GetEmployeeDetails(999);
```

**Expected Output:**
```text
emp_name	salary
Amit	50000.00
emp_name	salary
Neha	60000.00
Message
Employee not found
```

---

### Q79. Q106: Handle SQL Exception While Adding an Employee
*Source: ST2 Practice · PL/SQL*

Complete the given stored procedure by writing the required error-handling logic and insertion statement.

The procedure accepts the employee ID, employee name, and salary as input parameters and inserts the provided employee details into the `Employee` table.

The `Employee` table already contains employee records, and the `emp_id` column is defined as the primary key. Therefore, attempting to insert an employee with an ID that already exists will cause an SQL error.

Complete the procedure so that it handles SQL errors and displays the appropriate message instead of terminating with an unhandled error.

**Requirements:**

1. Insert the employee ID, employee name, and salary into the `Employee` table using the input parameters.
2. Handle SQL exceptions that occur during the insertion using a stored-program handler.
3. Display `Employee added successfully` if the employee is inserted successfully.
4. Display `Employee could not be added` if an SQL error occurs during the insertion.
5. Display the message using a `SELECT` statement with the column alias `Message`.

#### Table Schema

The following table is already available:

```sql
Employee
------------------------------------------------
Column       Data Type        Constraint
------------------------------------------------
emp_id       INT              PRIMARY KEY
emp_name     VARCHAR(50)      -
salary       DECIMAL(10,2)    -
```

**Existing Data**

```sql
| emp_id | emp_name | salary  |
|--------|----------|---------|
| 101    | Amit     | 50000.00|
| 102    | Neha     | 60000.00|
| 103    | Ravi     | 45000.00|
```

**Input Format**

The procedure accepts three parameters:

```sql
Parameter  | Data Type      | Description
-----------|----------------|------------------
p_emp_id     | INT            | Unique employee ID
p_emp_name   | VARCHAR(50)    | Employee name
p_salary     | DECIMAL(10,2)  | Employee salary
```

**Output Format**

The procedure should return one of the following messages:

```sql
Employee added successfully
```

or

```sql
Employee could not be added
```

**Sample Input;-**

```sql
104
Priya
55000.00
```

**Sample Output:-**

```sql
Employee added successfully
```

#### Constraints

```sql
Attempt to insert the employee into the Employee table.
Handle SQL errors occurring during insertion.
Return the specified success or error message.
Do not modify the table structure or existing records.
Students are required to write only the procedure definition. Procedure execution and verification will be handled automatically during testing.
```

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE Employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(10,2)
);

INSERT INTO Employee (emp_id, emp_name, salary) VALUES
(101, 'Amit', 50000.00),
(102, 'Neha', 60000.00),
(103, 'Ravi', 45000.00);

drop procedure if exists AddEmployee ;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE PROCEDURE AddEmployee(
    p_emp_id INT,
    p_emp_name VARCHAR(50),
    p_salary DECIMAL(10,2)
)
BEGIN

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SELECT 'Employee could not be added' AS Message;
    END;

    INSERT INTO Employee(emp_id, emp_name, salary)
    VALUES (p_emp_id, p_emp_name, p_salary);

    SELECT 'Employee added successfully' AS Message;

END //

DELIMITER ;
```

**Verification Query:**
```sql
CALL AddEmployee(104, 'Priya', 55000.00);
CALL AddEmployee(101, 'Karan', 70000.00);
CALL AddEmployee(105, 'Simran', 65000.00);
```

**Expected Output:**
```text
Message
Employee added successfully
Message
Employee could not be added
Message
Employee added successfully
```

---

### Q80. Q107: Handle Duplicate Employee ID
*Source: ST2 Practice · PL/SQL*

An organization wants to register new employees in the `Employee` table.

The stored procedure `RegisterEmployee` accepts an employee ID, employee name, and salary as input parameters. The `emp_id` column is the primary key, so duplicate employee IDs are not allowed.

Complete the given stored procedure by writing the required **error handler and INSERT statement**.

**Requirements:**

1. Insert the employee's ID, name, and salary into the `Employee` table using the input parameters.
2. Handle MySQL error code `1062` if the given employee ID  already exists.
3. If the insertion is successful, display `Employee registered successfully` .
4. If the employee ID already exists, display `Employee ID already exists`  .
5. Display the message using a `SELECT` statement with the column alias `Message`.

**Employee Table Schema**:-

```sql
Column   | Data Type      | Constraint
---------|----------------|------------
emp_id   | INT            | PRIMARY KEY
emp_name | VARCHAR(50)    | -
salary   | DECIMAL(10,2)  | -
```

#### Input Format

The procedure accepts:

```sql
emp_id — INT
emp_name — VARCHAR(50)
salary — DECIMAL(10,2)
```

#### Output Format

Return one of the following messages:

```sql
Employee registered successfully
```

or

```sql
Employee ID already exists
```

#### Constraints

```sql
Constraints
Handle the duplicate employee ID error.
Insert the employee when the ID does not already exist.
Return the specified message based on the result.
Students are required to write only the procedure definition. Procedure execution and verification will be handled automatically during testing.
```

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE Employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    salary DECIMAL(10,2)
);

INSERT INTO Employee (emp_id, emp_name, salary) VALUES
(101, 'Amit', 50000.00),
(102, 'Neha', 60000.00),
(103, 'Ravi', 45000.00);


drop procedure if exists  RegisterEmployee ;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE PROCEDURE RegisterEmployee(
    p_emp_id INT,
    p_emp_name VARCHAR(50),
    p_salary DECIMAL(10,2)
)
BEGIN

    DECLARE EXIT HANDLER FOR 1062
    BEGIN
        SELECT 'Employee ID already exists' AS Message;
    END;

    INSERT INTO Employee(emp_id, emp_name, salary)
    VALUES (p_emp_id, p_emp_name, p_salary);

    SELECT 'Employee registered successfully' AS Message;

END //

DELIMITER ;
```

**Verification Query:**
```sql
CALL RegisterEmployee(104, 'Priya', 55000.00);
CALL RegisterEmployee(101, 'Karan', 70000.00);
CALL RegisterEmployee(105, 'Simran', 65000.00);
```

**Expected Output:**
```text
Message
Employee registered successfully
Message
Employee ID already exists
Message
Employee registered successfully
```

---

### Q81. Q108: ERROR HANDLING5
*Source: ST2 Practice · MySQL Stored Program Structure, Variables, Data Types and Control Flow*

Write a stored procedure named `check_age` that checks whether a student is old enough to be eligible.

**Signature:**

```sql
check_age(IN age INT)
```

**Rules:**

1. If `age` is **less than 18**, raise an error using `SIGNAL SQLSTATE '45000'` with the message `Age must be 18 or above`.
2. Otherwise (`age` is 18 or more), display the text `Student is eligible` in a column named `message`.
3. When the error is raised, nothing else should be displayed.
4. You can assume `age` is never `NULL`.
5. The message texts must match exactly: same capitalisation and spacing, with no full stop.

**Instructions:**

- **The delimiter is already defined.** The editor runs `DELIMITER $$` before your code and `DELIMITER ;` after it.
- **End your procedure with `END$$`**, not `END;`. Inside the body, use `;` as usual after each statement.
- **Do not redefine the delimiter.** Do not write `DELIMITER $$`, `DELIMITER //` or `DELIMITER ;` anywhere in your code.
- Write only the `CREATE PROCEDURE` statement. Do not write `CALL` statements; the grader does this for you.

**Constraints:**

1. The procedure name must be `check_age`, with exactly one parameter, `age INT`, of mode `IN`.
2. Use `SIGNAL SQLSTATE '45000'` to raise the error.
3. Display the success message with the column name `message`.
4. Do not create, alter or modify any table.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP PROCEDURE IF EXISTS check_age;
DROP PROCEDURE IF EXISTS test_check_age;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE PROCEDURE check_age(IN age INT)
BEGIN
    IF age < 18 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Age must be 18 or above';
    END IF;

    SELECT 'Student is eligible' AS message;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
DELIMITER $$
CREATE PROCEDURE test_check_age(IN p_age INT)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        GET DIAGNOSTICS CONDITION 1
            @state = RETURNED_SQLSTATE, @msg = MESSAGE_TEXT;
        SELECT @state AS sql_state, @msg AS error_message;
    END;
    CALL check_age(p_age);
END$$
DELIMITER ;

CALL test_check_age(20);
CALL test_check_age(15);
CALL test_check_age(18);   
CALL test_check_age(17);  
CALL test_check_age(0); 
CALL test_check_age(65);
```

**Expected Output:**
```text
message
Student is eligible
sql_state	error_message
45000	Age must be 18 or above
message
Student is eligible
sql_state	error_message
45000	Age must be 18 or above
sql_state	error_message
45000	Age must be 18 or above
message
Student is eligible
```

---

## 09. Stored Functions (8 Problems)

### Q82. ETE PQ40: Calculate 18% GST Function (fn_gst)
*Source: ETE Set 1 · Deterministic Calculation Function*

Create a function fn_gst(p_price DECIMAL(10,2)) that returns 18 percent GST of a price rounded to 2 decimals. Use it to show product_name, price and gst for all products ordered by product_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP FUNCTION IF EXISTS fn_gst;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** CREATE FUNCTION fn_gst(p_price DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC RETURN ROUND(p_price * 0.18, 2);

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE FUNCTION fn_gst(p_price DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  RETURN ROUND(p_price * 0.18, 2);
END$$
DELIMITER ;

SELECT product_name, price, fn_gst(price) AS gst
FROM products
ORDER BY product_id;
```

**Verification Query:**
```sql
SELECT product_name, price, fn_gst(price) AS gst
FROM products
ORDER BY product_id;
```

**Expected Output:**
```text
product_name	price	gst
Keyboard	1200.00	216.00
Mouse	600.00	108.00
Monitor	9500.00	1710.00
Webcam	3000.00	540.00
Pen Drive	450.00	81.00
Laptop	55000.00	9900.00
```

---

### Q83. ETE PQ41: Salary Band Function (fn_salary_band)
*Source: ETE Set 1 · Conditional Function*

Create fn_salary_band(p_salary DECIMAL(10,2)) returning 'High' (70000 or more), 'Medium' (50000 or more) or 'Low'. Use it to show emp_name, salary and band for all employees ordered by emp_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP FUNCTION IF EXISTS fn_salary_band;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Use IF/ELSEIF inside fn_salary_band(p_salary DECIMAL(10,2)) RETURNS VARCHAR(10) DETERMINISTIC.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
ORDER BY emp_id;
```

**Verification Query:**
```sql
SELECT emp_name, salary, fn_salary_band(salary) AS band
FROM employees
ORDER BY emp_id;
```

**Expected Output:**
```text
emp_name	salary	band
Aman	45000.00	Low
Riya	52000.00	Medium
Karan	75000.00	High
Neha	68000.00	Medium
Vikas	82000.00	High
Simran	39000.00	Low
Arjun	41000.00	Low
Pooja	58000.00	Medium
Rohit	61000.00	Medium
Isha	48000.00	Low
```

---

### Q84. ETE PQ42: Department Headcount Function
*Source: ETE Set 1 · READS SQL DATA Function*

Create fn_dept_headcount(p_dept INT) that returns the number of employees of a department by running a SELECT inside the function. Use it to show dept_name and headcount for every department, ordered by dept_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP FUNCTION IF EXISTS fn_dept_headcount;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');
```

**Hint:** Declare v_cnt INT, mark the function READS SQL DATA, run SELECT COUNT(*) INTO v_cnt FROM employees WHERE dept_id = p_dept, and RETURN v_cnt.

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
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
ORDER BY dept_id;
```

**Verification Query:**
```sql
SELECT dept_name, fn_dept_headcount(dept_id) AS headcount
FROM departments
ORDER BY dept_id;
```

**Expected Output:**
```text
dept_name	headcount
Sales	2
IT	3
HR	2
Finance	2
Legal	0
```

---

### Q85. Q89: Calculate Average Salary of a Department Using a Function
*Source: ST2 Practice · FUNCTION*

Task:-Create a MySQL stored function named `GetDepartmentAverageSalary` that accepts a department ID as input and returns the average salary of all employees belonging to that department.

The function should retrieve the employee salaries from the `Employee` table and calculate the average salary for the specified department.Employee table is already created  and has records in it  and have the following Schema:-

**Employee**

```sql
Column          | Data Type        | Description
----------------|------------------|-------------------------
emp_id          | INT              | Unique employee ID
emp_name        | VARCHAR(50)      | Employee name
department_id   | INT              | Department ID
salary          | DECIMAL(10,2)    | Employee salary
```

Sample Data Available in the `Employee` Table

```sql
emp_id | emp_name | department_id | salary
-------|----------|---------------|----------
1      | Amit     | 101           | 10000.00
2      | Neha     | 101           | 60000.00
3      | Ravi     | 102           | 45000.00
4      | Priya    | 102           | 55000.00
5      | Karan    | 103           | 70000.00
```

For department `101:`

`(10000 + 60000) / 2 =35000.00`

#### Input Format

```sql
The function accepts one input parameter:
```

#### Output Format

```sql
Return the average salary of employees belonging to the specified department.
```

#### Constraints

```sql
The function name must be GetDepartmentAverageSalary.
The DELIMITER for writing the function  is // and after writing the function you have to change DELIMITER with ;(semicolon).
The function must accept exactly one parameter named department_id.
The parameter must be of type INT.
The function must return a decimal value that have data type decimal(10,2).
Use the Employee table to retrieve the required salaries.
Only employees belonging to the specified department should be considered.
Do not create, alter, insert, update, or delete any table.
Do not write the function call inside the function definition.
If the specified department has no employees, the function should return 0.00
Students are required to write only the function definition. Function execution and verification will be handled automatically during testing.
```

**Pre-loaded Schema (`Setup SQL`):**
```sql
CREATE TABLE Employee (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(50),
    department_id INT,
    salary DECIMAL(10,2)
);

INSERT INTO Employee VALUES
(1, 'Amit', 101, 50000.00),
(2, 'Neha', 101, 60000.00),
(3, 'Ravi', 102, 45000.00),
(4, 'Priya', 102, 55000.00),
(5, 'Karan', 103, 70000.00);
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE FUNCTION GetDepartmentAverageSalary(
    p_department_id INT
)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
    DECLARE avg_salary DECIMAL(10,2);

    SELECT COALESCE(AVG(salary), 0.00)
    INTO avg_salary
    FROM Employee
    WHERE Employee.department_id = p_department_id;

    RETURN avg_salary;
END //

DELIMITER ;
```

**Verification Query:**
```sql
SELECT GetDepartmentAverageSalary(101);
SELECT GetDepartmentAverageSalary(102);
SELECT GetDepartmentAverageSalary(999);
```

**Expected Output:**
```text
GetDepartmentAverageSalary(101)
55000.00
GetDepartmentAverageSalary(102)
50000.00
GetDepartmentAverageSalary(999)
0.00
```

---

### Q86. Q90: Calculate Salary Category Using a Function
*Source: ST2 Practice · FUNCTION*

Create a MySQL stored function named `GetSalaryCategory` that accepts an employee's salary as input and returns a salary category based on the following rules:

- Salary greater than or equal to 70000 → `High`
- Salary greater than or equal to 40000 → `Medium`
- Salary below 40000 → `Low`

The function should return the appropriate category as a string.

#### Input Format

```sql
The function accepts one parameter:
Parameter	Data Type	Description
salary	    DECIMAL(10,2)	Employee salary
```

#### Output Format

```sql
Return the salary category as a VARCHAR value and the data type for this is varchar(20):
High
Medium
Low
```

#### Constraints

```sql
Function name must be GetSalaryCategory.
The DELIMITER for writing the function  is // and after writing the function you have to change DELIMITER with ;(semicolon).
The function must accept exactly one parameter named salary.
The parameter must be of type DECIMAL(10,2).
Salary >= 70000 must return High.
Salary >= 40000 and < 70000 must return Medium.
Salary < 40000 must return Low.
Use conditional logic such as IF, ELSEIF, and ELSE.
No table creation or modification is required.
Do not include any function call inside the function definition.
Students are required to write only the function definition. Function execution and verification will be handled automatically during testing.
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE FUNCTION GetSalaryCategory(
    salary DECIMAL(10,2)
)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    IF salary >= 70000 THEN
        RETURN 'High';
    ELSEIF salary >= 40000 THEN
        RETURN 'Medium';
    ELSE
        RETURN 'Low';
    END IF;
END //

DELIMITER ;
```

**Verification Query:**
```sql
SELECT GetSalaryCategory(75000.00);
SELECT GetSalaryCategory(50000.00);
SELECT GetSalaryCategory(25000.00);
```

**Expected Output:**
```text
GetSalaryCategory(75000.00)
High
GetSalaryCategory(50000.00)
Medium
GetSalaryCategory(25000.00)
Low
```

---

### Q87. Q91: Calculate Discounted Price
*Source: ST2 Practice · FUNCTION*

Create a MySQL stored function named `CalculateDiscountedPrice`. It takes the original price and a discount percentage as input, and returns the final price after applying the discount.

**Formula:**

```sql
final_price = original_price - (original_price * discount_percentage / 100)
```

The discount percentage is given as a number from 0 to 100. For example, a 10% discount is given as `10`. You can assume `original_price` is never negative and `discount_percentage` is always between 0 and 100.

**Rounding:**

The returned value must be **rounded to 2 decimal places** using MySQL's `ROUND()` function.

```sql
ROUND(value, 2)
```

- `value` is the number to be rounded.
- `2` is the number of decimal places to keep.
- If the third decimal digit is 5 or more, the second decimal digit is rounded up.

*Examples:*

- `ROUND(5.005, 2)` returns `5.01`
- `ROUND(874.99125, 2)` returns `874.99`

Apply `ROUND()` to the **complete formula**, not to only one part of it.

**Input:**

```sql
| Parameter           | Data Type     | Description                     |
|---------------------|---------------|---------------------------------|
| original_price      | DECIMAL(10,2) | Original price of the item      |
| discount_percentage | DECIMAL(5,2)  | Discount percentage (0 to 100)  |
```

**Return Type:** `DECIMAL(10,2)`

**Instructions:**

- Write the complete function, starting with `DELIMITER //` and ending with `DELIMITER ;`.
- Include the `DETERMINISTIC` characteristic in the function definition.
- The `SELECT` statements that call your function are already in the editor. Do not write or remove them.
- Your function will also be tested with **other input values** not shown below.

**Sample Test Cases:**

```sql
| Function Call                                  | Output  |
|------------------------------------------------|---------|
| SELECT CalculateDiscountedPrice(1000.00, 10);  | 900.00  |
| SELECT CalculateDiscountedPrice(2500.00, 0);   | 2500.00 |
| SELECT CalculateDiscountedPrice(450.00, 100);  | 0.00    |
| SELECT CalculateDiscountedPrice(10.01, 50);    | 5.01    |
```

*In the last case the exact result is 5.005, and* `*ROUND(5.005, 2)*` *gives 5.01.*

**Constraints:**

1. The function name must be `CalculateDiscountedPrice`.
2. The function must accept exactly two parameters, `original_price DECIMAL(10,2)` followed by `discount_percentage DECIMAL(5,2)`.
3. The function must return a value of type `DECIMAL(10,2)`.
4. The function must use the given formula, with `ROUND(..., 2)` applied to the final result.
5. Do not use `TRUNCATE()`, `FLOOR()` or `CEIL()` for rounding.
6. Do not create any table or insert any data.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP FUNCTION IF EXISTS CalculateDiscountedPrice;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE FUNCTION CalculateDiscountedPrice(
    original_price DECIMAL(10,2),
    discount_percentage DECIMAL(5,2)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(original_price - (original_price * discount_percentage / 100), 2);
END //

DELIMITER ;
```

**Verification Query (Case 1: Test Case 1):**
```sql
SELECT CalculateDiscountedPrice(1000.00, 15);
```

**Expected Output (Case 1: Test Case 1):**
```text
CalculateDiscountedPrice(1000.00, 15)
850.00
```

**Verification Query (Case 2: Test Case 2):**
```sql
SELECT CalculateDiscountedPrice(2500.00, 20);
```

**Expected Output (Case 2: Test Case 2):**
```text
CalculateDiscountedPrice(2500.00, 20)
2000.00
```

**Verification Query (Case 3: Test Case 3):**
```sql
SELECT CalculateDiscountedPrice(100.00, 15);
```

**Expected Output (Case 3: Test Case 3):**
```text
CalculateDiscountedPrice(100.00, 15)
85.00
```

---

### Q88. Q92: Extract Joining Year Using a Function
*Source: ST2 Practice · FUNCTION*

Create a MySQL stored function named `GetJoiningYear`. It takes an employee's joining date as input and returns **only the year** of that date.

Use an appropriate MySQL **date function** to extract the year.

**Input:**

```sql
| Parameter    | Data Type | Description                            |
|--------------|-----------|----------------------------------------|
| joining_date | DATE      | Joining date in 'YYYY-MM-DD' format    |
```

**Return Type:** `INT`

**Instructions:**

- Write the complete function, starting with `DELIMITER //` and ending with `DELIMITER ;`.
- Include the `DETERMINISTIC` characteristic in the function definition.
- The `SELECT` statements that call your function are already in the editor. Do not write or remove them.
- Your function will also be tested with **other dates** not shown below.

**Sample Test Cases:**

```sql
| Function Call                          | Output |
|----------------------------------------|--------|
| SELECT GetJoiningYear('2024-07-15');   | 2024   |
| SELECT GetJoiningYear('2019-03-25');   | 2019   |
| SELECT GetJoiningYear('2026-01-10');   | 2026   |
```

**Constraints:**

1. The function name must be `GetJoiningYear`.
2. The function must accept exactly one parameter named `joining_date` of type `DATE`.
3. The function must return a value of type `INT`.
4. Use a MySQL date function to extract the year. Do not use string functions such as `LEFT()` or `SUBSTRING()`.
5. Do not create any table or insert any data.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP FUNCTION IF EXISTS GetJoiningYear;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE FUNCTION GetJoiningYear(
    joining_date DATE
)
RETURNS INT
DETERMINISTIC
BEGIN
    RETURN YEAR(joining_date);
END //

DELIMITER ;
```

**Verification Query:**
```sql
SELECT GetJoiningYear('2024-07-15');
SELECT GetJoiningYear('2019-03-25');
SELECT GetJoiningYear('2026-01-10');
```

**Expected Output:**
```text
GetJoiningYear('2024-07-15')
2024
GetJoiningYear('2019-03-25')
2019
GetJoiningYear('2026-01-10')
2026
```

---

### Q89. Q98: Calculate Employee Bonus Using a Function
*Source: ST2 Practice · FUNCTION*

Create a MySQL stored function named `CalculateBonus` that accepts an employee's salary and performance rating as input.

The function should calculate the bonus amount based on the following performance rating:

```sql
Rating | Bonus Percentage
-------|-----------------
5      | 20%
4      | 15%
3      | 10%
2      | 5%
1      | 0%
```

The function accepts two input parameters:

```sql
Parameter | Data Type      | Description
----------|----------------|---------------------------
salary    | DECIMAL(10,2)  | Employee's salary
rating    | INT            | Employee performance rating
```

#### Output

Return the calculated bonus amount as a value with **2 decimal places.**

Sample Input:-

```sql
60000.00 5
```

Sample Output:-

```sql
12000.00
```

#### Constraints

```sql
The function name must be CalculateBonus.
The DELIMITER for writing the code is // and after writing the code you have to change DELIMITER with ;(semicolon).
The function must accept exactly two parameters: salary and rating or any other name of your choice.
salary must be of type DECIMAL(10,2).
rating must be of type INT.
The rating will be between 1 and 5.
The function should return the bonus amount and the data type for this is decimal(10,2), not the final salary.
Do not create or modify any table.
Do not write the function call anywhere.
Students are required to write only the function definition. Function execution and verification will be handled automatically during testing.
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER //

CREATE FUNCTION CalculateBonus(
    salary DECIMAL(10,2),
    rating INT
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    CASE rating
        WHEN 5 THEN
            RETURN salary * 0.20;
        WHEN 4 THEN
            RETURN salary * 0.15;
        WHEN 3 THEN
            RETURN salary * 0.10;
        WHEN 2 THEN
            RETURN salary * 0.05;
        ELSE
            RETURN 0.00;
    END CASE;
END //

DELIMITER ;
```

**Verification Query:**
```sql
SELECT CalculateBonus(60000.00, 5);
SELECT CalculateBonus(50000.00, 3);
SELECT CalculateBonus(75000.00, 1);
```

**Expected Output:**
```text
CalculateBonus(60000.00, 5)
12000.00
CalculateBonus(50000.00, 3)
5000.00
CalculateBonus(75000.00, 1)
0.00
```

---

## 10. Triggers (8 Problems)

### Q90. ETE PQ43: Sanitize Product Name & Stock Trigger
*Source: ETE Set 1 · BEFORE INSERT Validation Trigger*

Create the trigger trg_products_bi BEFORE INSERT on products. It must remove spaces at the start and end of product_name (TRIM) and change a negative stock to 0 before the row is saved. Test: insert (7, '  Tablet  ', 'Computers', 20000, -5) and show the new row.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TRIGGER IF EXISTS trg_products_bi;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL
);

INSERT INTO products VALUES
  (1,'Keyboard','Accessories',1200,50),
  (2,'Mouse','Accessories',600,80),
  (3,'Monitor','Display',9500,10),
  (4,'Webcam','Accessories',3000,5),
  (5,'Pen Drive','Storage',450,100),
  (6,'Laptop','Computers',55000,7);
```

**Hint:** In BEFORE INSERT ON products FOR EACH ROW, set NEW.product_name = TRIM(NEW.product_name) and IF NEW.stock < 0 THEN SET NEW.stock = 0; END IF;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE TRIGGER trg_products_bi
BEFORE INSERT ON products
FOR EACH ROW
BEGIN
  SET NEW.product_name = TRIM(NEW.product_name);
  IF NEW.stock < 0 THEN
    SET NEW.stock = 0;
  END IF;
END$$
DELIMITER ;
```

**Verification Query:**
```sql
DELETE FROM products WHERE product_id = 7;
INSERT INTO products VALUES (7, '  Tablet  ', 'Computers', 20000, -5);
SELECT product_id, product_name, category, price, stock
FROM products
WHERE product_id = 7;
```

**Expected Output:**
```text
product_id	product_name	category	price	stock
7	Tablet	Computers	20000.00	0
```

---

### Q91. ETE PQ44: Salary Change Audit Trigger
*Source: ETE Set 1 · AFTER UPDATE Audit Trigger*

Create the trigger trg_emp_au AFTER UPDATE on employees. When the salary changes, insert emp_id, the old salary and the new salary into salary_audit. Nothing must be logged if the salary is the same. Test: set salary of employee 101 to 47000, change the city of employee 102 only, and set salary of employee 103 to 80000. Then show the audit table.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TRIGGER IF EXISTS trg_emp_au;
DROP TABLE IF EXISTS salary_audit;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(30) NOT NULL,
  location VARCHAR(20) NOT NULL
);

INSERT INTO departments VALUES
  (10,'Sales','Delhi'),
  (20,'IT','Mohali'),
  (30,'HR','Pune'),
  (40,'Finance','Delhi'),
  (50,'Legal','Mohali');

CREATE TABLE employees (
  emp_id INT PRIMARY KEY,
  emp_name VARCHAR(40) NOT NULL,
  dept_id INT NULL,
  salary DECIMAL(10,2) NOT NULL,
  hire_date DATE NOT NULL,
  city VARCHAR(20) NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

INSERT INTO employees VALUES
  (101,'Aman',  10,45000,'2021-03-15','Mohali'),
  (102,'Riya',  10,52000,'2020-07-01','Delhi'),
  (103,'Karan', 20,75000,'2019-01-10','Mohali'),
  (104,'Neha',  20,68000,'2022-05-20','Pune'),
  (105,'Vikas', 20,82000,'2018-11-05','Delhi'),
  (106,'Simran',30,39000,'2023-02-14','Pune'),
  (107,'Arjun', 30,41000,'2021-09-09','Mohali'),
  (108,'Pooja', 40,58000,'2020-12-12','Delhi'),
  (109,'Rohit', 40,61000,'2019-06-30','Mohali'),
  (110,'Isha',NULL,48000,'2023-08-01','Pune');

CREATE TABLE salary_audit (
  audit_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT,
  old_salary DECIMAL(10,2),
  new_salary DECIMAL(10,2)
);
```

**Hint:** In AFTER UPDATE ON employees FOR EACH ROW, check IF OLD.salary <> NEW.salary THEN INSERT INTO salary_audit(emp_id, old_salary, new_salary) VALUES (NEW.emp_id, OLD.salary, NEW.salary); END IF;

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$
CREATE TRIGGER trg_emp_au
AFTER UPDATE ON employees
FOR EACH ROW
BEGIN
  IF OLD.salary <> NEW.salary THEN
    INSERT INTO salary_audit (emp_id, old_salary, new_salary)
    VALUES (NEW.emp_id, OLD.salary, NEW.salary);
  END IF;
END$$
DELIMITER ;
```

**Verification Query:**
```sql
UPDATE employees SET salary = 45000, city = 'Mohali' WHERE emp_id = 101;
UPDATE employees SET salary = 52000, city = 'Delhi'  WHERE emp_id = 102;
UPDATE employees SET salary = 75000, city = 'Mohali' WHERE emp_id = 103;
TRUNCATE TABLE salary_audit;
UPDATE employees SET salary = 47000 WHERE emp_id = 101;
UPDATE employees SET city = 'Pune'  WHERE emp_id = 102;
UPDATE employees SET salary = 80000 WHERE emp_id = 103;
SELECT audit_id, emp_id, old_salary, new_salary
FROM salary_audit
ORDER BY audit_id;
```

**Expected Output:**
```text
audit_id	emp_id	old_salary	new_salary
1	101	45000.00	47000.00
2	103	75000.00	80000.00
```

---

### Q92. Q99: Trigger 6
*Source: ST2 Practice · PL/SQL*

A trigger on one table can keep another table up to date.

Write a trigger **trg_reduce_stock** on the table sales that runs **AFTER INSERT** for each row.

Rules:

1. Whenever a new sale is inserted, reduce the corresponding product's stock in the `products` table by the quantity sold.
2. Identify the product using `product_id` from the newly inserted sales record.
3. Products that are not included in the newly inserted sale must remain unchanged.

#### Table schema

These tables already exist when your trigger is created. Your trigger must work for any data in them, because hidden test cases may add, change or delete rows.

![Q99 Image 1](../public/images/st2/q099_Trigger_6_img1.png)

**Instructions:**

- **The delimiter is already defined.** The editor runs `DELIMITER $$` before your code and `DELIMITER ;` after it.
- **End your procedure with `END$$`**, not `END;`. Inside the body, use `;` as usual after each statement.
- **Do not redefine the delimiter.** Do not write `DELIMITER $$`, `DELIMITER //` or `DELIMITER ;` anywhere in your code.

#### Expected outcome

The grader will insert records into the `sales` table and display the updated `products` table, ordered by `product_id`.

The stock of each sold product should decrease by its corresponding quantity, while the stock of unsold products should remain unchanged.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS sales;
DROP TABLE IF EXISTS products;
CREATE TABLE products (
    product_id    INT PRIMARY KEY,
    product_name  VARCHAR(50) NOT NULL,
    stock         INT         NOT NULL
);
CREATE TABLE sales (
    sale_id     INT PRIMARY KEY,
    product_id  INT NOT NULL,
    qty         INT NOT NULL
);
INSERT INTO products VALUES
 (1, 'Notebook', 100),
 (2, 'Pen',      250),
 (3, 'Marker',    40);

DROP TRIGGER IF EXISTS trg_reduce_stock;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_reduce_stock
AFTER INSERT ON sales
FOR EACH ROW
BEGIN
    UPDATE products
       SET stock = stock - NEW.qty
     WHERE product_id = NEW.product_id;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
INSERT INTO sales VALUES (1, 1, 10);
SELECT * FROM products ORDER BY product_id;
```

**Expected Output:**
```text
product_id	product_name	stock
1	Notebook	90
2	Pen	250
3	Marker	40
```

---

### Q93. Q100: Trigger 5
*Source: ST2 Practice · PL/SQL*

Create a trigger in which only OLD is available: it holds the row that is being deleted.

Write a trigger **trg_archive_student** on the table students that runs **AFTER DELETE** for each row and copies the deleted student into deleted_students.

Rules:

1. Copy the deleted student's `roll_no`, `name`, and `marks` into the `deleted_students` table.
2. If multiple student records are deleted, save the details of every deleted student in the `deleted_students` table.

#### Table schema

These tables already exist when your trigger is created. Your trigger must work for any data in them, because hidden test cases may add, change or delete rows.

![Q100 Image 1](../public/images/st2/q100_Trigger_5_img1.png)

**Instructions:**

- **The delimiter is already defined.** The editor runs `DELIMITER $$` before your code and `DELIMITER ;` after it.
- **End your procedure with `END$$`**, not `END;`. Inside the body, use `;` as usual after each statement.
- **Do not redefine the delimiter.** Do not write `DELIMITER $$`, `DELIMITER //` or `DELIMITER ;` anywhere in your code.

#### Expected outcome

The grader deletes students and then prints the deleted_students table ordered by roll_no, followed by the remaining students ordered by roll_no.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS deleted_students;
DROP TABLE IF EXISTS students;
CREATE TABLE students (
    roll_no  INT PRIMARY KEY,
    name     VARCHAR(50) NOT NULL,
    marks    INT         NOT NULL
);
CREATE TABLE deleted_students (
    roll_no  INT PRIMARY KEY,
    name     VARCHAR(50),
    marks    INT
);
INSERT INTO students VALUES
 (1, 'Ananya', 88),
 (2, 'Bharat', 35),
 (3, 'Chetna', 91),
 (4, 'Dev',    28);

DROP TRIGGER IF EXISTS trg_archive_student;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_archive_student
AFTER DELETE ON students
FOR EACH ROW
BEGIN
    INSERT INTO deleted_students (roll_no, name, marks)
    VALUES (OLD.roll_no, OLD.name, OLD.marks);
END$$

DELIMITER ;
```

**Verification Query:**
```sql
DELETE FROM students WHERE roll_no = 3;
SELECT * FROM deleted_students ORDER BY roll_no;
SELECT * FROM students ORDER BY roll_no;
```

**Expected Output:**
```text
roll_no	name	marks
3	Chetna	91
roll_no	name	marks
1	Ananya	88
2	Bharat	35
4	Dev	28
```

---

### Q94. Q101: Trigger 2
*Source: ST2 Practice · PL/SQL*

Create a trigger which can stop a row from being inserted by raising an error with SIGNAL.

Write a trigger **trg_check_salary** on the table employees that runs **BEFORE INSERT** for each row.

Rules:

1. If new salary is less than 10000, raise an error with SIGNAL SQLSTATE '45000' along with MESSAGE_TEXT = 'Salary below minimum';
2. Otherwise do nothing, so the row is inserted normally.
3. The message text must be exactly Salary below minimum.

#### Table schema

These tables already exist when your trigger is created. Your trigger must work for any data in them, because hidden test cases may add, change or delete rows.

![Q101 Image 1](../public/images/st2/q101_Trigger_2_img1.png)

#### Expected outcome

The grader tries to insert employees through a helper procedure that catches the error. It prints Inserted when the row is accepted, or the error message when it is rejected (column result), and then the employees table ordered by emp_id.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS employees;
CREATE TABLE employees (
    emp_id    INT PRIMARY KEY,
    emp_name  VARCHAR(50) NOT NULL,
    salary    INT         NOT NULL
);
INSERT INTO employees VALUES (101, 'Aarav Sharma', 45000);

DROP TRIGGER IF EXISTS trg_check_salary;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_check_salary
BEFORE INSERT ON employees
FOR EACH ROW
BEGIN
    IF NEW.salary < 10000 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Salary below minimum';
    END IF;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
DROP PROCEDURE IF EXISTS try_insert;
DELIMITER //
CREATE PROCEDURE try_insert(IN p_id INT, IN p_name VARCHAR(50), IN p_salary INT)
BEGIN
    DECLARE CONTINUE HANDLER FOR SQLSTATE '45000'
        GET DIAGNOSTICS CONDITION 1 @result = MESSAGE_TEXT;
    SET @result = 'Inserted';
    INSERT INTO employees VALUES (p_id, p_name, p_salary);
END//
DELIMITER ;
CALL try_insert(102, 'Priya Mehta', 32000);
SELECT @result AS first_result;
CALL try_insert(106, 'Neha Bansal', 5000);
SELECT @result AS second_result;
SELECT * FROM employees ORDER BY emp_id;
```

**Expected Output:**
```text
first_result
Inserted
second_result
Salary below minimum
emp_id	emp_name	salary
101	Aarav Sharma	45000
102	Priya Mehta	32000
```

---

### Q95. Q102: Trigger 1
*Source: ST2 Practice · PL/SQL*

A **BEFORE INSERT** trigger can change the values of a new row before the row is stored.

**Task:**

Write a trigger named `trg_student_upper` on the table `students`. It must run **BEFORE INSERT**, for every row, and convert the student's `name` to **uppercase**. Do not change any other column.

**Table `students`:**

```sql
| Column  | Data Type   | Constraint  |
|---------|-------------|-------------|
| roll_no | INT         | PRIMARY KEY |
| name    | VARCHAR(50) | NOT NULL    |
| branch  | VARCHAR(10) | NOT NULL    |
```

**Existing data:**

```sql
| roll_no | name         | branch |
|---------|--------------|--------|
| 1       | AARAV SHARMA | CSE    |
```

**Instructions:**

- The delimiter is **already set to `$$`** before your code. Write only the `CREATE TRIGGER` statement and end it with `END$$`.
- Do not write any `DELIMITER` statements, and do not write `INSERT` or `SELECT` statements. The grader does this for you.
- Your trigger will be tested with **other names** as well.

**How it is tested:**

The grader inserts one or more new students, then displays the table ordered by `roll_no`. Every name added by an `INSERT` must be stored in uppercase. Existing rows are not affected.

1. The trigger name must be `trg_student_upper`.
2. Only the `name` column may be changed by the trigger.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS students;
CREATE TABLE students (
    roll_no  INT PRIMARY KEY,
    name     VARCHAR(50) NOT NULL,
    branch   VARCHAR(10) NOT NULL
);
INSERT INTO students VALUES (1, 'AARAV SHARMA', 'CSE');

DROP TRIGGER IF EXISTS trg_student_upper;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_student_upper
BEFORE INSERT ON students
FOR EACH ROW
BEGIN
    SET NEW.name = UPPER(NEW.name);
END$$

DELIMITER ;
```

**Verification Query:**
```sql
INSERT INTO students VALUES (2, 'priya mehta', 'ECE');
SELECT * FROM students ORDER BY roll_no;
```

**Expected Output:**
```text
roll_no	name	branch
1	AARAV SHARMA	CSE
2	PRIYA MEHTA	ECE
```

---

### Q96. Q103: Salary Audit Trigger
*Source: ST2 Practice · PL/SQL*

Write a trigger named `trg_salary_audit` on the table `employees`. It must run **AFTER UPDATE**, for every row, and follow these rules:

1. If the salary has changed (old salary is not equal to new salary), insert `(emp_id, old_salary, new_salary)` into `salary_audit`.
2. If the salary has not changed (e.g., only `emp_name` was updated, or the salary was set to the same value), do **not** insert any record.
3. `audit_id` is `AUTO_INCREMENT`, so do not give a value for it.

**Table `employees`:**

```sql
| Column   | Data Type   | Constraint  |
|----------|-------------|-------------|
| emp_id   | INT         | PRIMARY KEY |
| emp_name | VARCHAR(50) | NOT NULL    |
| salary   | INT         | NOT NULL    |
```

**Existing data in `employees`:**

```sql
| emp_id | emp_name     | salary |
|--------|--------------|--------|
| 101    | Aarav Sharma | 45000  |
| 102    | Priya Mehta  | 52000  |
| 103    | Rohan Verma  | 38000  |
```

**Table `salary_audit`** (starts empty):

```sql
| Column     | Data Type | Constraint                  |
|------------|-----------|-----------------------------|
| audit_id   | INT       | PRIMARY KEY, AUTO_INCREMENT |
| emp_id     | INT       | –                           |
| old_salary | INT       | –                           |
| new_salary | INT       | –                           |
```

**Instructions:**

- The delimiter is **already set to `$$`** before your code. Write only the `CREATE TRIGGER` statement and end it with `END$$`.
- Do not write any `DELIMITER`, `UPDATE` or `SELECT` statements. The grader does this for you.
- Your trigger will be tested with **other updates** as well.

**Constraints:**

1. The trigger name must be `trg_salary_audit`.
2. The trigger must be `AFTER UPDATE ... FOR EACH ROW`.
3. Insert into `salary_audit` only when the salary has changed.
4. Do not modify the `employees` table from inside the trigger.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS salary_audit;
DROP TABLE IF EXISTS employees;
CREATE TABLE employees (
    emp_id    INT PRIMARY KEY,
    emp_name  VARCHAR(50) NOT NULL,
    salary    INT         NOT NULL
);
CREATE TABLE salary_audit (
    audit_id    INT AUTO_INCREMENT PRIMARY KEY,
    emp_id      INT,
    old_salary  INT,
    new_salary  INT
);
INSERT INTO employees VALUES
 (101, 'Aarav Sharma', 45000),
 (102, 'Priya Mehta',  52000),
 (103, 'Rohan Verma',  38000);

DROP TRIGGER IF EXISTS trg_salary_audit;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_salary_audit
AFTER UPDATE ON employees
FOR EACH ROW
BEGIN
    IF OLD.salary <> NEW.salary THEN
        INSERT INTO salary_audit (emp_id, old_salary, new_salary)
        VALUES (NEW.emp_id, OLD.salary, NEW.salary);
    END IF;
END$$

DELIMITER ;
```

**Verification Query:**
```sql
UPDATE employees SET salary = 50000 WHERE emp_id = 101;
SELECT * FROM salary_audit ORDER BY audit_id;
```

**Expected Output:**
```text
audit_id	emp_id	old_salary	new_salary
1	101	45000	50000
```

---

### Q97. Q104: Order Insert Audit Trigger
*Source: ST2 Practice · PL/SQL*

Write a trigger named `trg_order_log` on the table `orders`. It must run **AFTER INSERT**, for every row, and write one row into `order_log` for every new order.

**Rules:**

1. For each newly inserted order, insert its `order_id` and the action `'NEW ORDER'` into `order_log`.
2. The action text must be exactly `NEW ORDER`: uppercase, with one space.
3. `log_id` is `AUTO_INCREMENT`, so do not give a value for it.

**Table `orders`** (starts empty):

```sql
| Column   | Data Type     | Constraint  |
|----------|---------------|-------------|
| order_id | INT           | PRIMARY KEY |
| customer | VARCHAR(50)   | NOT NULL    |
| amount   | DECIMAL(10,2) | NOT NULL    |
```

**Table `order_log`** (starts empty):

```sql
| Column   | Data Type   | Constraint                  |
|----------|-------------|-----------------------------|
| log_id   | INT         | PRIMARY KEY, AUTO_INCREMENT |
| order_id | INT         | –                           |
| action   | VARCHAR(20) | –                           |
```

**Instructions:**

- **The delimiter is already defined.** The editor runs `DELIMITER $$` before your code and `DELIMITER ;` after it.
- **End your trigger with `END$$`**, not `END;`. Inside the trigger body, use `;` as usual after each statement.
- **Do not redefine the delimiter.** Do not write `DELIMITER $$`, `DELIMITER //` or `DELIMITER ;` anywhere in your code.
- Write only the `CREATE TRIGGER` statement. Do not write `INSERT` or `SELECT` statements; the grader does this for you.
- Your trigger will be tested with **other orders** as well.

**Constraints:**

1. The trigger name must be `trg_order_log`.
2. Do not modify the `orders` table from inside the trigger.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS order_log;
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
    order_id     INT PRIMARY KEY,
    customer     VARCHAR(50)   NOT NULL,
    amount       DECIMAL(10,2) NOT NULL
);
CREATE TABLE order_log (
    log_id    INT AUTO_INCREMENT PRIMARY KEY,
    order_id  INT,
    action    VARCHAR(20)
);

DROP TRIGGER IF EXISTS trg_order_log;
```

**Verified MySQL 8.0 Solution:**
```sql
DELIMITER $$

CREATE TRIGGER trg_order_log
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
    INSERT INTO order_log (order_id, action)
    VALUES (NEW.order_id, 'NEW ORDER');
END$$

DELIMITER ;
```

**Verification Query:**
```sql
INSERT INTO orders VALUES (1, 'Aditi', 1500.00);
SELECT * FROM order_log ORDER BY log_id;
```

**Expected Output:**
```text
log_id	order_id	action
1	1	NEW ORDER
```

---

## 11. Transactions & ACID (1 Problems)

### Q98. ETE PQ45: Account Transfer (COMMIT) & Undo (ROLLBACK)
*Source: ETE Set 1 · START TRANSACTION, COMMIT & ROLLBACK*

(a) In one transaction transfer 500 from account 1 to account 3 and COMMIT. (b) In a second transaction deduct 9999 from account 2 and then undo it with ROLLBACK.

**Pre-loaded Schema (`Setup SQL`):**
```sql
DROP TABLE IF EXISTS accounts;

CREATE TABLE accounts (
  acc_id INT PRIMARY KEY,
  holder VARCHAR(30) NOT NULL,
  balance DECIMAL(10,2) NOT NULL
);

INSERT INTO accounts VALUES
  (1,'Aman',5000),
  (2,'Riya',3000),
  (3,'Karan',8000);
```

**Hint:** Wrap the transfer (acc 1 -500, acc 3 +500) in START TRANSACTION ... COMMIT; then wrap acc 2 -9999 in START TRANSACTION ... ROLLBACK;

**Verified MySQL 8.0 Solution:**
```sql
START TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE acc_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE acc_id = 3;
COMMIT;

START TRANSACTION;
UPDATE accounts SET balance = balance - 9999 WHERE acc_id = 2;
ROLLBACK;
```

**Verification Query:**
```sql
SELECT acc_id, holder, balance
FROM accounts
ORDER BY acc_id;
```

**Expected Output:**
```text
acc_id	holder	balance
1	Aman	4500.00
2	Riya	3000.00
3	Karan	8500.00
```

---
