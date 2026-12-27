/**
 * Clean, ST2-style structured Markdown statements for all 45 ETE Set 1 Coding
 * questions (ETE PQ1–PQ45) and 10 ETE Practice MCQs (Practice MCQ 1–10).
 * Preserves every exact column name, constraint, sort order, and test value
 * from tools/sources/ete-set1-raw.json while making every prompt scannable.
 */

const ETE_CODING_STATEMENTS = {
  'ETE PQ1': `ShopSmart wants to track its suppliers. Create a table named **\`suppliers\`** with the following schema:

| Column | Data Type | Constraints |
|---|---|---|
| \`supplier_id\` | \`INT\` | \`PRIMARY KEY\`, \`AUTO_INCREMENT\` |
| \`supplier_name\` | \`VARCHAR(50)\` | \`NOT NULL\` |
| \`phone\` | \`CHAR(10)\` | \`UNIQUE\` (exactly 10 characters) |
| \`city\` | \`VARCHAR(20)\` | \`DEFAULT 'Mohali'\` |
| \`rating\` | \`DECIMAL(3,1)\` | One decimal place (e.g., \`4.5\`) |`,

  'ETE PQ2': `The marketing team wants to store an email address and loyalty points for every customer.

#### Requirements
- Use \`ALTER TABLE\` on the existing **\`customers\`** table to add:
  - \`email\` (\`VARCHAR(60)\`)
  - \`loyalty_points\` (\`INT\`, \`DEFAULT 0\`)
- Existing customer rows must automatically receive \`0\` loyalty points.`,

  'ETE PQ3': `Create a **\`feedback\`** table without inline constraints, then add its primary key and named foreign keys using \`ALTER TABLE\`.

#### Step 1 — Create Table (no constraints)
| Column | Data Type |
|---|---|
| \`feedback_id\` | \`INT\` |
| \`customer_id\` | \`INT\` |
| \`product_id\` | \`INT\` |
| \`comments\` | \`VARCHAR(200)\` |

#### Step 2 — Alter Table
- Make \`feedback_id\` the \`PRIMARY KEY\`.
- Add named foreign key \`fk_fb_cust\`: \`customer_id\` referencing \`customers(customer_id)\`.
- Add named foreign key \`fk_fb_prod\`: \`product_id\` referencing \`products(product_id)\`.`,

  'ETE PQ4': `Three new products have arrived at ShopSmart. Insert all three rows into **\`products\`** using **one single \`INSERT\` statement**:

| \`product_id\` | \`product_name\` | \`category\` | \`price\` | \`stock\` |
|---:|---|---|---:|---:|
| \`7\` | \`Headphones\` | \`Accessories\` | \`1500\` | \`40\` |
| \`8\` | \`Router\` | \`Networking\` | \`2200\` | \`25\` |
| \`9\` | \`Printer\` | \`Computers\` | \`8000\` | \`6\` |`,

  'ETE PQ5': `The IT department receives a salary raise. Write an \`UPDATE\` statement on **\`employees\`**.

#### Requirements
- Apply a **10% raise** (\`salary = salary * 1.10\`).
- Restrict to the **IT** department (\`dept_id = 20\`).
- Restrict to employees currently earning **strictly less than \`80000\`**.`,

  'ETE PQ6': `Cancelled orders must be removed completely from the system.

#### Requirements
- Delete every order from **\`orders\`** where \`status = 'Cancelled'\`, together with all matching child rows in **\`order_items\`**.
- Respect the foreign key constraint by deleting from the child table (\`order_items\`) **before** deleting from the parent table (\`orders\`).`,

  'ETE PQ7': `HR wants a list of mid-band employees located in **Delhi** or **Pune**.

#### Requirements
- Filter **\`employees\`** where:
  - \`city\` is \`'Delhi'\` or \`'Pune'\`
  - \`salary\` is between \`45000\` and \`70000\` (**inclusive**)
- Sort by \`salary\` in **descending** order (highest salary first).

#### Output Columns
\`emp_name\`, \`city\`, \`salary\``,

  'ETE PQ8': `The manager wants a quick look at the **three most expensive products**.

#### Requirements
- Query **\`products\`** sorted by \`price\` in **descending** order.
- Limit the output to the top \`3\` rows.

#### Output Columns
\`product_name\`, \`price\``,

  'ETE PQ9': `List all **Delivered** orders placed between \`2026-10-03\` and \`2026-10-12\` (**both dates included**).

#### Requirements
- Filter **\`orders\`** by \`status = 'Delivered'\` and \`order_date BETWEEN '2026-10-03' AND '2026-10-12'\`.
- Format \`order_date\` like \`09-Oct-2026\` using \`DATE_FORMAT()\` and alias it as \`formatted_date\`.
- Sort by \`order_date\` in **ascending** order (oldest order first).

#### Output Columns
\`order_id\`, \`order_date\`, \`formatted_date\``,

  'ETE PQ10': `The CFO wants a single-row company-wide payroll summary from **\`employees\`**.

#### Required Output Columns (exact aliases)
| Alias | Calculation |
|---|---|
| \`emp_count\` | Total number of employees |
| \`total_salary\` | Sum of all salaries |
| \`avg_salary\` | Average salary rounded to \`2\` decimal places |
| \`min_salary\` | Lowest salary |
| \`max_salary\` | Highest salary |`,

  'ETE PQ11': `Identify high-paying departments from **\`employees\`**.

#### Requirements
- Ignore employees without a department (\`dept_id IS NOT NULL\`).
- Group by \`dept_id\` and keep only departments whose average salary is **greater than \`55000\`**.
- Round \`avg_salary\` to \`2\` decimal places.
- Sort by \`avg_salary\` in **descending** order (highest average first).

#### Output Columns
\`dept_id\`, \`emp_count\`, \`avg_salary\``,

  'ETE PQ12': `Calculate total spending per customer for **Delivered** orders only.

#### Formula
\`\`\`sql
line_value = qty * price
\`\`\`

#### Requirements
- Combine \`customers\`, \`orders\`, \`order_items\`, and \`products\`.
- Include only orders where \`status = 'Delivered'\`.
- Keep only customers whose \`total_spent\` is **greater than \`10000\`**.
- Sort by \`total_spent\` in **descending** order (biggest spender first).

#### Output Columns
\`customer_name\`, \`total_spent\``,

  'ETE PQ13': `Display every order along with the name of the customer who placed it.

#### Requirements
- Join **\`orders\`** with **\`customers\`** on \`customer_id\`.
- Sort by \`order_id\` in **ascending** order.

#### Output Columns
\`order_id\`, \`customer_name\`, \`order_date\`, \`status\``,

  'ETE PQ14': `Marketing wants to send a coupon to customers who have **not placed a single order**.

#### Requirements
- Use a **\`LEFT JOIN\`** from \`customers\` to \`orders\`.
- Filter for unmatched rows (\`orders.order_id IS NULL\`).

#### Output Columns
\`customer_id\`, \`customer_name\``,

  'ETE PQ15': `Display **all employees** with their department name **and all departments** (including departments with no employees and employees with no department).

#### Requirements
- MySQL does not support \`FULL OUTER JOIN\`, so simulate it by combining a **\`LEFT JOIN\`** and a **\`RIGHT JOIN\`** with **\`UNION\`**.
- Sort the final result by \`dept_name\`, then \`emp_name\`.

#### Output Columns
\`emp_name\`, \`dept_name\``,

  'ETE PQ16': `Find all employees who earn **strictly more than the overall average salary** of all employees.

#### Requirements
- Use a scalar subquery on **\`employees\`**.
- Sort by \`salary\` in **descending** order (highest salary first).

#### Output Columns
\`emp_name\`, \`salary\``,

  'ETE PQ17': `List the customers who have ordered the product **\`'Monitor'\`** in any order.

#### Requirements
- Use **\`IN\` with nested subqueries** across \`customers\`, \`orders\`, \`order_items\`, and \`products\`.
- Return unique customer names sorted in **alphabetical order** (no duplicates).

#### Output Columns
\`customer_name\``,

  'ETE PQ18': `Find employees who earn **strictly more than the average salary of their own department**.

#### Requirements
- Use a **correlated subquery** comparing each employee's \`salary\` to the \`AVG(salary)\` of their \`dept_id\`.
- Sort by \`emp_id\` in **ascending** order.

#### Output Columns
\`emp_name\`, \`dept_id\`, \`salary\``,

  'ETE PQ19': `Build a single deduplicated list of all cities where ShopSmart has **either an employee or a customer**.

#### Requirements
- Combine cities from \`employees\` and \`customers\` using \`UNION\` (no duplicates).
- Sort alphabetically by \`city\`.

#### Output Columns
\`city\``,

  'ETE PQ20': `Write **two \`SELECT\` queries** using \`IN\` / \`NOT IN\` (simulating \`INTERSECT\` and \`MINUS\` for MySQL compatibility):

1. **(a) Intersection:** Customers who ordered **both** a \`'Keyboard'\` **and** a \`'Mouse'\`.
2. **(b) Difference:** Customers who ordered a \`'Monitor'\` **but not** a \`'Webcam'\`.

#### Output Requirements
- Each query must return a single column: \`customer_name\`.
- Output **(a)** first, followed by **(b)**.`,

  'ETE PQ21': `A data analyst joins ShopSmart. Provision a new MySQL user account and grant table + column-level privileges.

#### Requirements
- Create user **\`'analyst'@'localhost'\`** with password **\`'Analyst#123'\`** using \`CREATE USER IF NOT EXISTS\`.
- Grant the **\`SELECT\`** privilege on table \`products\`.
- Grant the **\`UPDATE\`** privilege **only on column \`price\`** of table \`products\`.`,

  'ETE PQ22': `The Delhi office manager may view only Delhi employees and must **not** see their salaries.

#### Requirements
- Create a view named **\`v_delhi_staff\`** exposing \`emp_id\`, \`emp_name\`, and \`dept_id\` from \`employees\` where \`city = 'Delhi'\`.
- Select all rows from \`v_delhi_staff\` ordered by \`emp_id\`.`,

  'ETE PQ23': `Create an aggregated payroll view per active department and query high-spend departments.

#### Requirements
- Create a view named **\`v_dept_payroll\`** with columns:
  - \`dept_name\`
  - \`emp_count\` (number of employees in the department)
  - \`total_salary\` (sum of employee salaries)
- Include only departments that have **at least one employee**.
- Query \`v_dept_payroll\` for departments with \`total_salary > 100000\`, ordered by \`total_salary\` **descending**.`,

  'ETE PQ24': `Create a guarded updatable view for Sales staff and apply a salary update through it.

#### Requirements
- Create a view named **\`v_sales_staff\`** exposing \`emp_id\`, \`emp_name\`, \`salary\`, and \`dept_id\` for Sales (\`dept_id = 10\`) using **\`WITH CHECK OPTION\`**.
- Through \`v_sales_staff\`, increase employee \`102\`'s salary by \`2000\`.
- Select \`emp_id\` and \`salary\` for Sales employees from the base table \`employees\`, ordered by \`emp_id\`.`,

  'ETE PQ25': `#### Scenario (1NF Normalization)
\`customer_phone_raw\` stores up to three repeating phone columns (\`phone1\`, \`phone2\`, \`phone3\`), where \`NULL\` indicates no phone number.

#### Requirements
- Create a 1NF table **\`customer_phone(customer_id, phone)\`** with composite primary key \`PRIMARY KEY (customer_id, phone)\`.
- Populate \`customer_phone\` from \`customer_phone_raw\` so every non-\`NULL\` phone number becomes its own row.
- Do **not** insert \`NULL\` numbers.`,

  'ETE PQ26': `#### Scenario (2NF Normalization)
\`project_assign_flat\` has composite key \`(emp_id, project_id)\` and functional dependencies:
- \`(emp_id, project_id) → hours\`
- \`emp_id → emp_name\` *(partial dependency)*
- \`project_id → project_title\` *(partial dependency)*

#### Target 2NF Tables
1. **\`emp_n\`**(\`emp_id\` \`PRIMARY KEY\`, \`emp_name\`)
2. **\`project_n\`**(\`project_id\` \`PRIMARY KEY\`, \`project_title\`)
3. **\`assignment\`**(\`emp_id\`, \`project_id\`, \`hours\`) with composite \`PRIMARY KEY (emp_id, project_id)\` and foreign keys to \`emp_n\` and \`project_n\`.

#### Requirements
- Create all three tables and populate them from \`project_assign_flat\` using \`INSERT ... SELECT\`.`,

  'ETE PQ27': `#### Scenario (3NF Normalization)
\`emp_dept_flat\` has primary key \`emp_id\` and functional dependencies:
- \`emp_id → emp_name, dept_id\`
- \`dept_id → dept_name, dept_location\` *(transitive dependency)*

#### Target 3NF Tables
1. **\`dept_n\`**(\`dept_id\` \`PRIMARY KEY\`, \`dept_name\`, \`dept_location\`)
2. **\`emp_n3\`**(\`emp_id\` \`PRIMARY KEY\`, \`emp_name\`, \`dept_id\`) with a \`FOREIGN KEY\` referencing \`dept_n(dept_id)\`.

#### Requirements
- Create both tables and populate them from \`emp_dept_flat\` using \`INSERT ... SELECT\`.`,

  'ETE PQ28': `Create a parameterless stored procedure **\`sp_company_summary\`** that summarizes entity counts in a single row.

#### Signature
\`\`\`sql
sp_company_summary()
\`\`\`

#### Requirements
- Return **one row** with exact aliases:
  - \`employees_cnt\` — total rows in \`employees\`
  - \`customers_cnt\` — total rows in \`customers\`
  - \`products_cnt\` — total rows in \`products\`
- Call the procedure.`,

  'ETE PQ29': `Create a stored procedure **\`sp_price_with_gst\`** using local variables and \`SELECT ... INTO\`.

#### Signature
\`\`\`sql
sp_price_with_gst(IN p_product INT)
\`\`\`

#### Requirements
- Declare local variables: \`v_name VARCHAR(30)\`, \`v_price DECIMAL(10,2)\`, \`v_gst DECIMAL(10,2)\`, and \`v_total DECIMAL(10,2)\`.
- Fetch the product's \`product_name\` and \`price\` into \`v_name\` and \`v_price\`.
- Compute **18% GST** and \`total_price = price + gst\`.
- Output one row with columns: \`product_name\`, \`price\`, \`gst\`, \`total_price\`.`,

  'ETE PQ30': `Demonstrate nested block variable shadowing in MySQL stored procedures.

#### Signature
\`\`\`sql
sp_scope_demo()
\`\`\`

#### Requirements
- In the outer \`BEGIN ... END\` block, declare \`x INT DEFAULT 10\`.
- Inside an inner \`BEGIN ... END\` block, declare a separate \`x INT DEFAULT 20\` and assign it to session variable \`@inner_x\`.
- After the inner block ends, assign the outer \`x\` to session variable \`@outer_x\`.
- Call the procedure and display both \`@inner_x\` and \`@outer_x\`.`,

  'ETE PQ31': `Create a stored procedure **\`sp_salary_band\`** that classifies an employee's salary using \`IF / ELSEIF\`.

#### Signature
\`\`\`sql
sp_salary_band(IN p_emp INT, OUT p_band VARCHAR(10))
\`\`\`

#### Band Rules
| Salary Condition | \`p_band\` |
|---|---|
| \`salary >= 70000\` | \`'High'\` |
| \`salary >= 50000\` | \`'Medium'\` |
| Otherwise | \`'Low'\` |

#### Verification
- Tested with employees \`105\`, \`108\`, and \`106\`.`,

  'ETE PQ32': `Create a stored procedure **\`sp_order_tier\`** that classifies an order total using a **\`CASE\`** statement.

#### Signature
\`\`\`sql
sp_order_tier(IN p_total DECIMAL(10,2), OUT p_tier VARCHAR(10))
\`\`\`

#### Tier Rules
| Order Total | \`p_tier\` |
|---|---|
| \`>= 20000\` | \`'Platinum'\` |
| \`>= 10000\` | \`'Gold'\` |
| \`>= 5000\` | \`'Silver'\` |
| Otherwise | \`'Basic'\` |

#### Verification
- Tested with totals \`25000\`, \`12000\`, \`5000\`, and \`800\`.`,

  'ETE PQ33': `Create a stored procedure **\`sp_fill_squares\`** that populates the \`numbers(n, square)\` table using a **\`WHILE\`** loop.

#### Signature
\`\`\`sql
sp_fill_squares(IN p_n INT)
\`\`\`

#### Requirements
- Clear any existing rows from \`numbers\`.
- Use a \`WHILE\` loop to insert \`(1, 1)\`, \`(2, 4)\`, …, \`(p_n, p_n * p_n)\`.
- Verified by calling \`sp_fill_squares(5)\`.`,

  'ETE PQ34': `Create a stored procedure **\`sp_payroll_total\`** that sums a department's salaries using a **cursor** (do **not** use \`SUM()\`).

#### Signature
\`\`\`sql
sp_payroll_total(IN p_dept INT, OUT p_total DECIMAL(12,2))
\`\`\`

#### Requirements
- Declare a \`CURSOR\` over \`salary\` in \`employees\` for \`dept_id = p_dept\`.
- Declare a \`CONTINUE HANDLER FOR NOT FOUND\` to exit the loop cleanly.
- Fetch each salary row-by-row, accumulate into \`p_total\`, and close the cursor.
- Verified with department \`20\`.`,

  'ETE PQ35': `Create a stored procedure **\`sp_add_customer\`** that handles duplicate primary key errors gracefully.

#### Signature
\`\`\`sql
sp_add_customer(IN p_id INT, IN p_name VARCHAR(40), IN p_city VARCHAR(20), OUT p_msg VARCHAR(40))
\`\`\`

#### Requirements
- Declare an \`EXIT HANDLER\` for duplicate key error **\`1062\`** that sets \`p_msg = 'Customer id already exists'\`.
- Otherwise insert the new row into \`customers\` and set \`p_msg = 'Customer added'\`.

#### Verification
- Tested with new id \`6\` and duplicate id \`1\`.`,

  'ETE PQ36': `Create a stored procedure **\`sp_withdraw\`** with custom \`SIGNAL\` errors and \`GET DIAGNOSTICS\`.

#### Signature
\`\`\`sql
sp_withdraw(IN p_acc INT, IN p_amt DECIMAL(10,2), OUT p_msg VARCHAR(60))
\`\`\`

#### Validation & Error Rules
- If \`p_amt <= 0\`, raise \`SIGNAL SQLSTATE '45000'\` with message \`'Invalid amount'\`.
- If account \`balance < p_amt\`, raise \`SIGNAL SQLSTATE '45000'\` with message \`'Insufficient balance'\`.
- Otherwise deduct \`p_amt\` from \`accounts.balance\` and set \`p_msg = 'Withdrawn'\`.
- Declare an \`EXIT HANDLER FOR SQLEXCEPTION\` using \`GET DIAGNOSTICS\` to copy \`MESSAGE_TEXT\` into \`p_msg\`.

#### Verification
- Tested on account \`1\` with \`2000\`, then \`9000\`, then \`-5\`.`,

  'ETE PQ37': `Create a stored procedure **\`sp_order_count\`** that counts all orders placed by a customer.

#### Signature
\`\`\`sql
sp_order_count(IN p_customer INT, OUT p_count INT)
\`\`\`

#### Requirements
- Count orders of **all statuses** for \`p_customer\` in \`orders\` and store the result in \`p_count\`.
- Verified with customer \`1\` and customer \`5\`.`,

  'ETE PQ38': `Create a stored procedure **\`sp_category_stats\`** returning four aggregate pricing statistics via \`OUT\` parameters.

#### Signature
\`\`\`sql
sp_category_stats(
  IN  p_category VARCHAR(20),
  OUT p_count    INT,
  OUT p_min      DECIMAL(10,2),
  OUT p_max      DECIMAL(10,2),
  OUT p_avg      DECIMAL(10,2)
)
\`\`\`

#### Requirements
- Compute product count, minimum price, maximum price, and average price for \`p_category\` in \`products\`.
- Verified with category \`'Accessories'\`.`,

  'ETE PQ39': `Create a stored procedure **\`sp_place_order\`** that creates a new order, adds its item, and reduces product inventory.

#### Signature
\`\`\`sql
sp_place_order(IN p_customer INT, IN p_product INT, IN p_qty INT, OUT p_order_id INT)
\`\`\`

#### Requirements
- Set \`p_order_id\` to the current \`MAX(order_id) + 1\` from \`orders\`.
- Insert the new order into \`orders\` with fixed \`order_date = '2026-11-01'\` and \`status = 'Pending'\`.
- Insert \`(p_order_id, p_product, p_qty)\` into \`order_items\`.
- Reduce \`products.stock\` by \`p_qty\` for \`p_product\`.

#### Verification
- Tested with customer \`5\`, product \`2\`, quantity \`10\`.`,

  'ETE PQ40': `Create a stored function **\`fn_gst\`** that calculates 18% GST rounded to 2 decimal places.

#### Signature
\`\`\`sql
fn_gst(p_price DECIMAL(10,2)) RETURNS DECIMAL(10,2)
\`\`\`

#### Requirements
- Return \`ROUND(p_price * 0.18, 2)\`.
- Use \`fn_gst\` to display \`product_name\`, \`price\`, and \`gst\` for all rows in \`products\`, ordered by \`product_id\`.`,

  'ETE PQ41': `Create a stored function **\`fn_salary_band\`** that labels a salary as \`'High'\`, \`'Medium'\`, or \`'Low'\`.

#### Signature
\`\`\`sql
fn_salary_band(p_salary DECIMAL(10,2)) RETURNS VARCHAR(10)
\`\`\`

#### Band Rules
| Salary | Returned Label |
|---|---|
| \`>= 70000\` | \`'High'\` |
| \`>= 50000\` | \`'Medium'\` |
| Otherwise | \`'Low'\` |

#### Requirements
- Use \`fn_salary_band\` to display \`emp_name\`, \`salary\`, and \`band\` for all employees ordered by \`emp_id\`.`,

  'ETE PQ42': `Create a stored function **\`fn_dept_headcount\`** that queries the number of employees in a given department.

#### Signature
\`\`\`sql
fn_dept_headcount(p_dept INT) RETURNS INT
\`\`\`

#### Requirements
- Run a \`SELECT COUNT(*)\` on \`employees\` inside the function (mark as \`READS SQL DATA\`).
- Use it to show \`dept_name\` and \`headcount\` for every department in \`departments\`, ordered by \`dept_id\`.`,

  'ETE PQ43': `Create a **\`BEFORE INSERT\`** trigger **\`trg_products_bi\`** on **\`products\`** to sanitize incoming product rows.

#### Requirements
- Strip leading and trailing spaces from \`NEW.product_name\` using \`TRIM()\`.
- Clamp any negative \`NEW.stock\` to \`0\` before the row is saved.

#### Verification
- Tested by inserting \`(7, '  Tablet  ', 'Computers', 20000, -5)\` and checking the saved row.`,

  'ETE PQ44': `Create an **\`AFTER UPDATE\`** trigger **\`trg_emp_au\`** on **\`employees\`** to audit salary changes.

#### Requirements
- Whenever \`OLD.salary <> NEW.salary\`, insert \`(NEW.emp_id, OLD.salary, NEW.salary)\` into \`salary_audit\`.
- Do **not** insert an audit log row when other columns (such as \`city\`) change without a salary change.

#### Verification
- Updates employee \`101\` salary → \`47000\`, employee \`102\` \`city\` only, and employee \`103\` salary → \`80000\`, then checks \`salary_audit\`.`,

  'ETE PQ45': `Write **two explicit transactions** on the **\`accounts\`** table demonstrating \`COMMIT\` and \`ROLLBACK\`:

1. **(a) Committed Transfer:** Start a transaction, deduct \`500\` from account \`1\`, add \`500\` to account \`3\`, and **\`COMMIT\`**.
2. **(b) Rolled-Back Deduction:** Start a second transaction, deduct \`9999\` from account \`2\`, and undo it with **\`ROLLBACK\`**.`,
};

const ETE_MCQ_STATEMENTS = {
  'PRACTICE MCQ1': 'Which MySQL statement removes **ALL rows** of a table quickly, resets its `AUTO_INCREMENT` counter, and keeps the table structure?',
  'PRACTICE MCQ2': 'In MySQL, which statement inserts a new row, or updates the existing row if the `PRIMARY KEY` already exists?',
  'PRACTICE MCQ3': 'Which query returns the **3 highest-paid employees** in MySQL?',
  'PRACTICE MCQ4': 'A table has **5 rows** and the column `commission` contains **2 `NULL` values**. What do `COUNT(*)` and `COUNT(commission)` return?',
  'PRACTICE MCQ5': 'MySQL does not natively support `FULL OUTER JOIN`. How can it be simulated?',
  'PRACTICE MCQ6': 'Which statement about the `EXISTS` predicate is correct?',
  'PRACTICE MCQ7': 'Which command grants user `amit` read access to **all tables** of database `school` in MySQL?',
  'PRACTICE MCQ8': 'What does `WITH CHECK OPTION` do in a MySQL `VIEW` definition?',
  'PRACTICE MCQ9': 'A table has composite primary key `(student_id, course_id)` and column `student_name` depends only on `student_id`. Which normal form is violated?',
  'PRACTICE MCQ10': 'Why do we write `DELIMITER $$` before creating a stored procedure in MySQL?',
};

module.exports = { ETE_CODING_STATEMENTS, ETE_MCQ_STATEMENTS };
