/**
 * Curated standout unique coding questions from Chitkara Testpad DBMS
 * Practice Assignment Set 4 (14 Coding Qs).
 *
 * Selection criterion: Every question introduces a genuinely distinct MySQL 8.0
 * stored-program, trigger, exception, or transaction construct not covered in
 * Set 1, Set 2, Set 3, Set 6, ST1, or ST2:
 *   - INOUT procedure parameters (set4-q06)
 *   - LOOP + ITERATE skipping (set4-q15)
 *   - WHILE + DATE_ADD schedule generation (set4-q33)
 *   - TIME & DATETIME local variables + TIMESTAMPDIFF (set4-q37)
 *   - LOOP + SELECT INTO + LEAVE budget threshold (set4-q49)
 *   - REPEAT ... UNTIL forward search (set4-q50)
 *   - SIGNAL SQLSTATE '01000' + CONTINUE HANDLER FOR SQLWARNING (set4-q22)
 *   - CURSOR populating a TEMPORARY TABLE (set4-q23)
 *   - SQLEXCEPTION + GET DIAGNOSTICS (MYSQL_ERRNO & MESSAGE_TEXT) (set4-q30)
 *   - Named DECLARE ... CONDITION FOR SQLSTATE '45000' + SIGNAL (set4-q52)
 *   - DAYNAME() scalar stored function (set4-q40)
 *   - AFTER UPDATE state-transition audit trigger (OLD vs NEW) (set4-q13)
 *   - Paired BEFORE INSERT + BEFORE UPDATE name normalization triggers (set4-q46)
 *   - START TRANSACTION + EXIT HANDLER with ROLLBACK & RESIGNAL (set4-q16)
 */

const SET4_EMPLOYEE_HEAD = `DROP TABLE IF EXISTS employee;
CREATE TABLE employee (
  employee_id INT PRIMARY KEY,
  first_name VARCHAR(40) NOT NULL,
  last_name VARCHAR(40) NOT NULL,
  email VARCHAR(100) UNIQUE,
  hire_date DATE NOT NULL,
  job_title VARCHAR(60),
  salary DECIMAL(10,2) NOT NULL,
  department_id INT NOT NULL,
  manager_id INT NULL,
  employment_status VARCHAR(15) NOT NULL,
  bonus_pct DECIMAL(5,2) DEFAULT 0.00
);

INSERT INTO employee VALUES
  (1, 'Asha', 'Rao', 'asha.rao@acme.test', '2020-01-15', 'Team Lead', 60000, 10, NULL, 'ACTIVE', 10.00),
  (2, 'Bharat', 'Singh', 'bharat.singh@acme.test', '2019-06-01', 'Senior Analyst', 75000, 10, 1, 'ACTIVE', 8.00),
  (3, 'Charu', 'Mehta', 'charu.mehta@acme.test', '2022-03-10', 'Analyst', 52000, 20, 1, 'ACTIVE', 5.00),
  (4, 'Dev', 'Kapoor', 'dev.kapoor@acme.test', '2018-11-20', 'Manager', 90000, 20, 2, 'ACTIVE', 12.00),
  (5, 'Esha', 'Nair', 'esha.nair@acme.test', '2023-07-01', 'Associate', 45000, 30, 2, 'ACTIVE', 4.00),
  (6, 'Farhan', 'Ali', 'farhan.ali@acme.test', '2021-09-15', 'Engineer', 68000, 10, 1, 'ON_LEAVE', 7.00),
  (7, 'Gita', 'Shah', 'gita.shah@acme.test', '2020-12-05', 'Coordinator', 58000, 30, 2, 'ACTIVE', 6.00),
  (8, 'Hari', 'Das', 'hari.das@acme.test', '2024-02-01', 'Intern', 40000, 40, 4, 'INACTIVE', 3.00);`;

const SET4_STATUS_LOG_HEAD = `DROP TABLE IF EXISTS employee_status_log;
${SET4_EMPLOYEE_HEAD}

CREATE TABLE employee_status_log (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  new_status VARCHAR(15) NOT NULL,
  changed_at DATETIME NOT NULL
);`;

const SET4_CODING = [
  // ==================== STORED PROCEDURES & CONTROL FLOW ====================
  {
    id: 'set4-q06',
    source: 'UNIQUE',
    sourceOrder: 406,
    topicId: 'stored-procedures',
    subTopic: 'IN & INOUT Parameters',
    title: 'Set 4 Q06: Adjust Monthly Allowance Using INOUT Parameter',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A compensation calculator receives a proposed monthly allowance and applies a **4% adjustment** only when the staff member exists in \`employee\`.

### Task
Create a stored procedure \`sp_adjust_allowance(IN p_emp_id INT, INOUT p_allowance DECIMAL(10,2))\`:
- Check whether \`p_emp_id\` exists in \`employee\`.
- If the employee exists, update \`p_allowance\` to \`ROUND(p_allowance * 1.04, 2)\`.
- If the employee does not exist, leave \`p_allowance\` unchanged.`,
    hint: 'Declare v_exists INT DEFAULT 0; SELECT COUNT(*) INTO v_exists FROM employee WHERE employee_id = p_emp_id; IF v_exists > 0 THEN SET p_allowance = ROUND(p_allowance * 1.04, 2); END IF;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_adjust_allowance(
  IN p_emp_id INT,
  INOUT p_allowance DECIMAL(10,2)
)
BEGIN
  DECLARE v_exists INT DEFAULT 0;

  SELECT COUNT(*) INTO v_exists
  FROM employee
  WHERE employee_id = p_emp_id;

  IF v_exists > 0 THEN
    SET p_allowance = ROUND(p_allowance * 1.04, 2);
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Existing Employee (ID 1, Allowance 5000.00)',
        check: `SET @allow = 5000.00;
CALL sp_adjust_allowance(1, @allow);
SELECT @allow AS updated_allowance;`,
      },
      {
        label: 'Missing Employee (ID 99, Allowance Unchanged)',
        check: `SET @allow = 5000.00;
CALL sp_adjust_allowance(99, @allow);
SELECT @allow AS updated_allowance;`,
        hidden: true,
      },
    ],
  },

  {
    id: 'set4-q15',
    source: 'UNIQUE',
    sourceOrder: 415,
    topicId: 'stored-procedures',
    subTopic: 'LOOP & ITERATE Control Flow',
    title: 'Set 4 Q15: Sum Active Employee IDs Using ITERATE',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A loop processes \`employee_id\` values from **1 to 8** and adds only \`'ACTIVE'\` employees' IDs to a running total, using \`ITERATE\` to skip other statuses (\`'ON_LEAVE'\`, \`'INACTIVE'\`).

### Task
Create a stored procedure \`sp_active_id_sum()\` that:
- Loops through employee IDs \`1\` to \`8\` using a labeled \`LOOP\`.
- Fetches \`employment_status\` for the current ID and executes \`ITERATE\` when status \`<> 'ACTIVE'\`.
- Accumulates the sum of active IDs and count of active employees.
- Returns one row with columns \`active_id_sum\` and \`active_count\`.`,
    hint: 'Increment the loop counter BEFORE executing ITERATE, or you will create an infinite loop! Use active_loop: LOOP ... IF v_id > 8 THEN LEAVE active_loop; END IF; ... IF v_status <> \'ACTIVE\' THEN ITERATE active_loop; END IF; ... END LOOP;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_active_id_sum()
BEGIN
  DECLARE v_id INT DEFAULT 0;
  DECLARE v_status VARCHAR(15);
  DECLARE v_sum INT DEFAULT 0;
  DECLARE v_cnt INT DEFAULT 0;

  active_loop: LOOP
    SET v_id = v_id + 1;
    IF v_id > 8 THEN
      LEAVE active_loop;
    END IF;

    SELECT employment_status INTO v_status
    FROM employee
    WHERE employee_id = v_id;

    IF v_status <> 'ACTIVE' THEN
      ITERATE active_loop;
    END IF;

    SET v_sum = v_sum + v_id;
    SET v_cnt = v_cnt + 1;
  END LOOP;

  SELECT v_sum AS active_id_sum, v_cnt AS active_count;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Call sp_active_id_sum()',
        check: `CALL sp_active_id_sum();`,
      },
    ],
  },

  {
    id: 'set4-q33',
    source: 'UNIQUE',
    sourceOrder: 433,
    topicId: 'stored-procedures',
    subTopic: 'WHILE Loop & DATE_ADD Schedule',
    title: 'Set 4 Q33: 3-Month Probation Schedule Using WHILE & DATE_ADD',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `HR assigns a **three-month probation checkpoint** to a newly hired employee. Generate **three checkpoint dates**, each 1, 2, and 3 months after the employee's \`hire_date\`.

### Task
Create a stored procedure \`sp_probation_schedule(IN p_emp_id INT)\` that:
- Reads \`hire_date\` for \`p_emp_id\` from \`employee\`.
- Uses a \`WHILE\` loop (months \`1\` to \`3\`) with \`DATE_ADD(v_hire_date, INTERVAL v_m MONTH)\` to populate a temporary table.
- Selects \`checkpoint_no\` and \`checkpoint_date\` ordered by \`checkpoint_no\` ascending.`,
    hint: 'Start with DROP TEMPORARY TABLE IF EXISTS probation_schedule; CREATE TEMPORARY TABLE probation_schedule (checkpoint_no INT, checkpoint_date DATE); then loop WHILE v_m <= 3 DO INSERT INTO probation_schedule VALUES (v_m, DATE_ADD(v_hire_date, INTERVAL v_m MONTH)); SET v_m = v_m + 1; END WHILE;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_probation_schedule(IN p_emp_id INT)
BEGIN
  DECLARE v_hire_date DATE;
  DECLARE v_month INT DEFAULT 1;

  SELECT hire_date INTO v_hire_date
  FROM employee
  WHERE employee_id = p_emp_id;

  DROP TEMPORARY TABLE IF EXISTS probation_schedule;
  CREATE TEMPORARY TABLE probation_schedule (
    checkpoint_no INT,
    checkpoint_date DATE
  );

  WHILE v_month <= 3 DO
    INSERT INTO probation_schedule (checkpoint_no, checkpoint_date)
    VALUES (v_month, DATE_ADD(v_hire_date, INTERVAL v_month MONTH));
    SET v_month = v_month + 1;
  END WHILE;

  SELECT checkpoint_no, checkpoint_date
  FROM probation_schedule
  ORDER BY checkpoint_no;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Employee 5 (Esha Nair, hired 2023-07-01)',
        check: `CALL sp_probation_schedule(5);`,
      },
      {
        label: 'Employee 1 (Asha Rao, hired 2020-01-15)',
        check: `CALL sp_probation_schedule(1);`,
        hidden: true,
      },
    ],
  },

  {
    id: 'set4-q37',
    source: 'UNIQUE',
    sourceOrder: 437,
    topicId: 'stored-procedures',
    subTopic: 'TIME & DATETIME Variables',
    title: 'Set 4 Q37: Shift Elapsed Hours with TIME & DATETIME Variables',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `Operations wants a shift summary for a given employee. The shift starts at \`09:30:00\` and ends at \`18:15:00\` on \`2025-04-10\`.

### Task
Create a stored procedure \`sp_shift_summary(IN p_emp_id INT)\` that:
- Declares \`TIME\` variables for start (\`09:30:00\`) and end (\`18:15:00\`) and \`DATETIME\` variables on \`2025-04-10\`.
- Fetches \`first_name\` for \`p_emp_id\` from \`employee\`.
- Returns \`employee_id\`, \`first_name\`, and \`elapsed_hours\` rounded to 2 decimal places (e.g., \`8.75\`).`,
    hint: 'Combine date and time via TIMESTAMP(\'2025-04-10\', v_start_time) or DATETIME literals, then compute ROUND(TIMESTAMPDIFF(MINUTE, v_start_dt, v_end_dt) / 60, 2).',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_shift_summary(IN p_emp_id INT)
BEGIN
  DECLARE v_first_name VARCHAR(40);
  DECLARE v_start_time TIME DEFAULT '09:30:00';
  DECLARE v_end_time TIME DEFAULT '18:15:00';
  DECLARE v_start_dt DATETIME;
  DECLARE v_end_dt DATETIME;
  DECLARE v_hours DECIMAL(5,2);

  SELECT first_name INTO v_first_name
  FROM employee
  WHERE employee_id = p_emp_id;

  SET v_start_dt = TIMESTAMP('2025-04-10', v_start_time);
  SET v_end_dt = TIMESTAMP('2025-04-10', v_end_time);
  SET v_hours = ROUND(TIMESTAMPDIFF(MINUTE, v_start_dt, v_end_dt) / 60, 2);

  SELECT p_emp_id AS employee_id, v_first_name AS first_name, v_hours AS elapsed_hours;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Shift Summary for Employee 6 (Farhan)',
        check: `CALL sp_shift_summary(6);`,
      },
    ],
  },

  {
    id: 'set4-q49',
    source: 'UNIQUE',
    sourceOrder: 449,
    topicId: 'stored-procedures',
    subTopic: 'LOOP, SELECT INTO & LEAVE',
    title: 'Set 4 Q49: Salary Budget Checker Using LOOP & LEAVE',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A budget checker scans \`employee_id\` values in ascending order (\`1, 2, 3, ...\`) and adds salaries until the running total reaches **at least** the target budget (e.g., \`180000\`).

### Task
Create a stored procedure \`sp_budget_checker(IN p_target DECIMAL(12,2))\` that:
- Uses a labeled \`LOOP\`, \`SELECT salary INTO\`, and \`LEAVE\` once \`running_total >= p_target\` (or all employees are scanned).
- Returns one row with columns \`running_total\` (DECIMAL(12,2)) and \`rows_included\` (INT).`,
    hint: 'Fetch MAX(employee_id) into v_max_id first. Inside scan_loop: LOOP, exit if v_id > v_max_id, read salary INTO v_sal, accumulate v_total and v_rows, and LEAVE scan_loop when v_total >= p_target.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_budget_checker(IN p_target DECIMAL(12,2))
BEGIN
  DECLARE v_id INT DEFAULT 1;
  DECLARE v_max_id INT DEFAULT 0;
  DECLARE v_sal DECIMAL(10,2) DEFAULT 0;
  DECLARE v_total DECIMAL(12,2) DEFAULT 0;
  DECLARE v_rows INT DEFAULT 0;

  SELECT MAX(employee_id) INTO v_max_id FROM employee;

  scan_loop: LOOP
    IF v_id > v_max_id THEN
      LEAVE scan_loop;
    END IF;

    SELECT salary INTO v_sal
    FROM employee
    WHERE employee_id = v_id;

    SET v_total = v_total + v_sal;
    SET v_rows = v_rows + 1;

    IF v_total >= p_target THEN
      LEAVE scan_loop;
    END IF;

    SET v_id = v_id + 1;
  END LOOP;

  SELECT v_total AS running_total, v_rows AS rows_included;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Target Budget 180000 (Stops at Row 3 = 187000.00)',
        check: `CALL sp_budget_checker(180000);`,
      },
      {
        label: 'Target Budget 250000 (Stops at Row 4 = 277000.00)',
        check: `CALL sp_budget_checker(250000);`,
        hidden: true,
      },
    ],
  },

  {
    id: 'set4-q50',
    source: 'UNIQUE',
    sourceOrder: 450,
    topicId: 'stored-procedures',
    subTopic: 'REPEAT ... UNTIL Loop',
    title: 'Set 4 Q50: First Non-NULL Email Search Using REPEAT...UNTIL',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A directory cleanup job starts at a supplied \`employee_id\` (e.g., \`4\`) and searches forward until it finds a row with a **non-NULL** \`email\` address.

### Task
Create a stored procedure \`sp_find_next_email(IN p_start_id INT)\` that:
- Uses \`REPEAT ... UNTIL\` starting at \`p_start_id\` and advancing \`v_id\` one by one.
- Stops as soon as a non-NULL \`email\` is found (or \`v_id\` exceeds the maximum \`employee_id\`).
- Returns one row with columns \`first_matching_id\` and \`email\`.`,
    hint: 'Use REPEAT SELECT email INTO v_email FROM employee WHERE employee_id = v_id; IF v_email IS NULL THEN SET v_id = v_id + 1; END IF; UNTIL v_email IS NOT NULL OR v_id > v_max_id END REPEAT;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_find_next_email(IN p_start_id INT)
BEGIN
  DECLARE v_id INT DEFAULT p_start_id;
  DECLARE v_max_id INT DEFAULT 0;
  DECLARE v_email VARCHAR(100) DEFAULT NULL;

  SELECT MAX(employee_id) INTO v_max_id FROM employee;

  REPEAT
    SET v_email = NULL;
    SELECT email INTO v_email
    FROM employee
    WHERE employee_id = v_id;

    IF v_email IS NULL THEN
      SET v_id = v_id + 1;
    END IF;
  UNTIL v_email IS NOT NULL OR v_id > v_max_id
  END REPEAT;

  SELECT IF(v_email IS NOT NULL, v_id, NULL) AS first_matching_id, v_email AS email;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Start at ID 4 (Matches Immediately)',
        check: `CALL sp_find_next_email(4);`,
      },
      {
        label: 'Skip NULL Emails on IDs 4 & 5 (Finds ID 6)',
        mut: `UPDATE employee SET email = NULL WHERE employee_id IN (4, 5);`,
        check: `CALL sp_find_next_email(4);`,
        hidden: true,
      },
    ],
  },

  // ==================== CURSORS & EXCEPTION HANDLING ====================
  {
    id: 'set4-q22',
    source: 'UNIQUE',
    sourceOrder: 422,
    topicId: 'cursors-exceptions',
    subTopic: "SQLSTATE '01000' & SQLWARNING Handler",
    title: 'Set 4 Q22: Email Length Check with SQLWARNING Handler',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A data-quality procedure checks whether an employee's \`email\` exceeds **30 characters**. If it does, raise a warning using **SQLSTATE class \`01\`** (\`'01000'\`) caught by a \`CONTINUE HANDLER FOR SQLWARNING\`.

### Task
Create a stored procedure \`sp_check_email_length(IN p_emp_id INT)\` that:
- Declares a \`CONTINUE HANDLER FOR SQLWARNING\` that sets \`v_status = 'WARNING: Email exceeds 30 chars'\`.
- Defaults \`v_status\` to \`'OK'\`, fetches \`email\` for \`p_emp_id\`, and if \`CHAR_LENGTH(v_email) > 30\`, runs \`SIGNAL SQLSTATE '01000' SET MESSAGE_TEXT = 'Email exceeds 30 characters';\`.
- Returns one row with columns \`employee_id\` and \`check_status\`.`,
    hint: 'SQLSTATE values starting with \'01\' belong to class SQLWARNING. A DECLARE CONTINUE HANDLER FOR SQLWARNING intercepts SIGNAL SQLSTATE \'01000\', sets v_status, and lets the procedure reach the final SELECT.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_check_email_length(IN p_emp_id INT)
BEGIN
  DECLARE v_email VARCHAR(100);
  DECLARE v_status VARCHAR(50) DEFAULT 'OK';

  DECLARE CONTINUE HANDLER FOR SQLWARNING
  BEGIN
    SET v_status = 'WARNING: Email exceeds 30 chars';
  END;

  SELECT email INTO v_email
  FROM employee
  WHERE employee_id = p_emp_id;

  IF CHAR_LENGTH(v_email) > 30 THEN
    SIGNAL SQLSTATE '01000'
      SET MESSAGE_TEXT = 'Email exceeds 30 characters';
  END IF;

  SELECT p_emp_id AS employee_id, v_status AS check_status;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Normal Email Length (Employee 1 -> OK)',
        check: `CALL sp_check_email_length(1);`,
      },
      {
        label: 'Long Email (>30 chars -> SQLWARNING Fired)',
        mut: `UPDATE employee SET email = 'asha.rao.operations.department@acme.test' WHERE employee_id = 1;`,
        check: `CALL sp_check_email_length(1);`,
        hidden: true,
      },
    ],
  },

  {
    id: 'set4-q23',
    source: 'UNIQUE',
    sourceOrder: 423,
    topicId: 'cursors-exceptions',
    subTopic: 'Cursor & TEMPORARY TABLE',
    title: 'Set 4 Q23: Cursor Filtering Long Full Names into Temporary Table',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A badge-printing team needs all employees whose full name (\`CONCAT(first_name, ' ', last_name)\`) contains **more than 10 characters**.

### Task
Create a stored procedure \`sp_long_name_badges()\` that:
- Creates a \`TEMPORARY TABLE\` to store matching rows (\`employee_id\`, \`full_name\`).
- Declares a \`CURSOR\` over \`employee\` ordered by \`employee_id\` and a \`CONTINUE HANDLER FOR NOT FOUND\`.
- Inserts every employee where \`CHAR_LENGTH(CONCAT(first_name, ' ', last_name)) > 10\` into the temporary table.
- Selects \`employee_id\` and \`full_name\` from the temporary table ordered by \`employee_id\`.`,
    hint: 'Declare variables first, then CURSOR, then CONTINUE HANDLER FOR NOT FOUND. Open the cursor, FETCH inside a LOOP, check IF CHAR_LENGTH(v_full) > 10 THEN INSERT INTO temp_badges ..., then CLOSE and SELECT.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_long_name_badges()
BEGIN
  DECLARE v_done INT DEFAULT 0;
  DECLARE v_id INT;
  DECLARE v_full VARCHAR(100);

  DECLARE emp_cur CURSOR FOR
    SELECT employee_id, CONCAT(first_name, ' ', last_name)
    FROM employee
    ORDER BY employee_id;

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

  DROP TEMPORARY TABLE IF EXISTS long_name_badges;
  CREATE TEMPORARY TABLE long_name_badges (
    employee_id INT,
    full_name VARCHAR(100)
  );

  OPEN emp_cur;
  read_loop: LOOP
    FETCH emp_cur INTO v_id, v_full;
    IF v_done = 1 THEN
      LEAVE read_loop;
    END IF;
    IF CHAR_LENGTH(v_full) > 10 THEN
      INSERT INTO long_name_badges (employee_id, full_name)
      VALUES (v_id, v_full);
    END IF;
  END LOOP;
  CLOSE emp_cur;

  SELECT employee_id, full_name
  FROM long_name_badges
  ORDER BY employee_id;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Call sp_long_name_badges()',
        check: `CALL sp_long_name_badges();`,
      },
    ],
  },

  {
    id: 'set4-q30',
    source: 'UNIQUE',
    sourceOrder: 430,
    topicId: 'cursors-exceptions',
    subTopic: 'GET DIAGNOSTICS (MYSQL_ERRNO & MESSAGE_TEXT)',
    title: 'Set 4 Q30: Capture MYSQL_ERRNO & MESSAGE_TEXT via GET DIAGNOSTICS',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `The support team wants a stored procedure that attempts an \`INSERT\` into \`employee\`, catches any SQL error with a \`SQLEXCEPTION\` handler, and returns both \`MYSQL_ERRNO\` and \`MESSAGE_TEXT\` using \`GET DIAGNOSTICS CONDITION 1\`.

### Task
Create a stored procedure \`sp_safe_insert_employee(IN p_id INT, IN p_email VARCHAR(100))\`:
- Declare an \`EXIT HANDLER FOR SQLEXCEPTION\` that captures \`MYSQL_ERRNO\` and \`MESSAGE_TEXT\` via \`GET DIAGNOSTICS CONDITION 1\` and selects them as \`err_no\` and \`err_message\`.
- Insert \`(p_id, 'Test', 'User', p_email, '2025-01-01', 'Analyst', 50000, 10, 1, 'ACTIVE', 5.00)\` into \`employee\`.
- On success, return \`SELECT 0 AS err_no, 'OK' AS err_message;\`.`,
    hint: 'Inside DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO, v_msg = MESSAGE_TEXT; SELECT v_errno AS err_no, v_msg AS err_message; END;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_safe_insert_employee(
  IN p_id INT,
  IN p_email VARCHAR(100)
)
BEGIN
  DECLARE v_errno INT DEFAULT 0;
  DECLARE v_msg VARCHAR(255) DEFAULT '';

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1
      v_errno = MYSQL_ERRNO,
      v_msg = MESSAGE_TEXT;
    SELECT v_errno AS err_no, v_msg AS err_message;
  END;

  INSERT INTO employee (
    employee_id, first_name, last_name, email, hire_date,
    job_title, salary, department_id, manager_id, employment_status, bonus_pct
  )
  VALUES (
    p_id, 'Test', 'User', p_email, '2025-01-01',
    'Analyst', 50000, 10, 1, 'ACTIVE', 5.00
  );

  SELECT 0 AS err_no, 'OK' AS err_message;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Duplicate Primary Key (ID 1 -> Error 1062)',
        check: `CALL sp_safe_insert_employee(1, 'new.user@acme.test');`,
      },
      {
        label: 'Valid Insert (ID 9 -> 0 / OK)',
        check: `CALL sp_safe_insert_employee(9, 'new.user@acme.test');`,
        hidden: true,
      },
    ],
  },

  {
    id: 'set4-q52',
    source: 'UNIQUE',
    sourceOrder: 452,
    topicId: 'cursors-exceptions',
    subTopic: 'Named CONDITION & SIGNAL SQLSTATE',
    title: 'Set 4 Q52: Named Condition for Bonus Compliance (> 25%)',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A compliance routine must reject any \`bonus_pct\` outside **0 to 25** (for example, assigning a **30%** bonus to employee 2).

### Task
Create a stored procedure \`sp_set_bonus(IN p_emp_id INT, IN p_bonus DECIMAL(5,2))\`:
- Declare a **named condition** for \`SQLSTATE '45000'\` (e.g., \`DECLARE invalid_bonus CONDITION FOR SQLSTATE '45000';\`).
- If \`p_bonus < 0 OR p_bonus > 25\`, raise the error using \`SIGNAL invalid_bonus SET MESSAGE_TEXT = ...;\` so it propagates to the caller.
- Otherwise, update \`employee.bonus_pct = p_bonus\` for \`employee_id = p_emp_id\`.`,
    hint: 'Declare DECLARE invalid_bonus CONDITION FOR SQLSTATE \'45000\'; right at the top of BEGIN, check IF p_bonus < 0 OR p_bonus > 25 THEN SIGNAL invalid_bonus SET MESSAGE_TEXT = \'Bonus exceeds 25%\'; END IF; and do NOT swallow it inside the procedure.',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_set_bonus(
  IN p_emp_id INT,
  IN p_bonus DECIMAL(5,2)
)
BEGIN
  DECLARE invalid_bonus CONDITION FOR SQLSTATE '45000';

  IF p_bonus < 0 OR p_bonus > 25 THEN
    SIGNAL invalid_bonus
      SET MESSAGE_TEXT = 'Bonus percentage must be between 0 and 25';
  END IF;

  UPDATE employee
  SET bonus_pct = p_bonus
  WHERE employee_id = p_emp_id;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Valid Bonus (Employee 2 -> 15.00%)',
        check: `CALL sp_set_bonus(2, 15.00);
SELECT employee_id, bonus_pct FROM employee WHERE employee_id = 2;`,
      },
      {
        label: 'Reject Invalid Bonus (Employee 2 -> 30.00% Signals 45000)',
        check: `DROP PROCEDURE IF EXISTS _test_set4_q52;
DELIMITER $$
CREATE PROCEDURE _test_set4_q52()
BEGIN
  DECLARE v_state CHAR(5) DEFAULT 'NONE';
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 v_state = RETURNED_SQLSTATE;
    SELECT v_state AS caught_sqlstate,
           (SELECT bonus_pct FROM employee WHERE employee_id = 2) AS bonus_after;
  END;
  CALL sp_set_bonus(2, 30.00);
  SELECT 'NOT_SIGNALED' AS caught_sqlstate,
         (SELECT bonus_pct FROM employee WHERE employee_id = 2) AS bonus_after;
END$$
DELIMITER ;
CALL _test_set4_q52();`,
        hidden: true,
      },
    ],
  },

  // ==================== STORED FUNCTIONS ====================
  {
    id: 'set4-q40',
    source: 'UNIQUE',
    sourceOrder: 440,
    topicId: 'functions',
    subTopic: 'DAYNAME() Scalar Function',
    title: 'Set 4 Q40: Employee Joining Weekday Function (DAYNAME)',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `The HR analytics team wants to know the **weekday name** (e.g., \`'Wednesday'\`) on which an employee joined.

### Task
Create a scalar stored function \`fn_hire_weekday(p_emp_id INT)\`:
- Returns \`VARCHAR(15)\` with characteristic \`READS SQL DATA\`.
- Fetches \`DAYNAME(hire_date)\` from \`employee\` for \`employee_id = p_emp_id\` and returns it.`,
    hint: 'Use SELECT DAYNAME(hire_date) INTO v_day FROM employee WHERE employee_id = p_emp_id; RETURN v_day; and mark the function READS SQL DATA.',
    solution: `DELIMITER $$
CREATE FUNCTION fn_hire_weekday(p_emp_id INT)
RETURNS VARCHAR(15)
READS SQL DATA
BEGIN
  DECLARE v_day VARCHAR(15);

  SELECT DAYNAME(hire_date) INTO v_day
  FROM employee
  WHERE employee_id = p_emp_id;

  RETURN v_day;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Employee 1 (2020-01-15 -> Wednesday)',
        check: `SELECT fn_hire_weekday(1) AS joining_weekday;`,
      },
      {
        label: 'Employees 1, 5, and 8',
        check: `SELECT employee_id, first_name, fn_hire_weekday(employee_id) AS joining_weekday
FROM employee
WHERE employee_id IN (1, 5, 8)
ORDER BY employee_id;`,
        hidden: true,
      },
    ],
  },

  // ==================== TRIGGERS ====================
  {
    id: 'set4-q13',
    source: 'UNIQUE',
    sourceOrder: 413,
    topicId: 'triggers',
    subTopic: 'AFTER UPDATE State-Transition Audit Trigger',
    title: 'Set 4 Q13: Log Status Transitions to INACTIVE (AFTER UPDATE)',
    evalMode: 'object',
    headCode: SET4_STATUS_LOG_HEAD,
    statementMarkdown: `When an employee's \`employment_status\` transitions to \`'INACTIVE'\`, store an audit row with the current timestamp in \`employee_status_log(log_id, employee_id, new_status, changed_at)\`.

### Task
Create an \`AFTER UPDATE\` trigger \`trg_log_inactive\` on \`employee\`:
- Insert \`(NEW.employee_id, NEW.employment_status, NOW())\` into \`employee_status_log\` **only** when \`OLD.employment_status <> 'INACTIVE'\` **and** \`NEW.employment_status = 'INACTIVE'\`.
- Do **not** log updates where the employee was already \`'INACTIVE'\` or stayed \`'ACTIVE'\`.`,
    hint: 'Check IF OLD.employment_status <> \'INACTIVE\' AND NEW.employment_status = \'INACTIVE\' THEN INSERT INTO employee_status_log (employee_id, new_status, changed_at) VALUES (NEW.employee_id, NEW.employment_status, NOW()); END IF;',
    solution: `DELIMITER $$
CREATE TRIGGER trg_log_inactive
AFTER UPDATE ON employee
FOR EACH ROW
BEGIN
  IF OLD.employment_status <> 'INACTIVE' AND NEW.employment_status = 'INACTIVE' THEN
    INSERT INTO employee_status_log (employee_id, new_status, changed_at)
    VALUES (NEW.employee_id, NEW.employment_status, NOW());
  END IF;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Transition ACTIVE -> INACTIVE Logs Once; Non-Transitions Ignored',
        mut: `UPDATE employee SET employment_status = 'INACTIVE' WHERE employee_id = 1;
UPDATE employee SET salary = 78000 WHERE employee_id = 2;
UPDATE employee SET salary = 42000 WHERE employee_id = 8;`,
        check: `SELECT employee_id, new_status, (changed_at IS NOT NULL) AS has_timestamp
FROM employee_status_log
ORDER BY log_id;`,
      },
    ],
  },

  {
    id: 'set4-q46',
    source: 'UNIQUE',
    sourceOrder: 446,
    topicId: 'triggers',
    subTopic: 'Paired BEFORE INSERT & BEFORE UPDATE Triggers',
    title: 'Set 4 Q46: Uppercase Name Normalization Triggers (INSERT & UPDATE)',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A downstream payroll export requires \`first_name\` and \`last_name\` to be stored in **UPPERCASE** whenever a row is inserted or updated.

### Task
Create **two triggers** on \`employee\` (use \`DELIMITER $$\` so both triggers compile cleanly):
1. \`trg_emp_name_upper_ins\` (\`BEFORE INSERT\`): sets \`NEW.first_name = UPPER(NEW.first_name)\` and \`NEW.last_name = UPPER(NEW.last_name)\`.
2. \`trg_emp_name_upper_upd\` (\`BEFORE UPDATE\`): sets \`NEW.first_name = UPPER(NEW.first_name)\` and \`NEW.last_name = UPPER(NEW.last_name)\`.`,
    hint: 'BEFORE triggers can modify NEW.column directly with SET NEW.first_name = UPPER(NEW.first_name); — wrap both CREATE TRIGGER blocks inside DELIMITER $$ ... END$$ ... END$$ DELIMITER ;.',
    solution: `DELIMITER $$
CREATE TRIGGER trg_emp_name_upper_ins
BEFORE INSERT ON employee
FOR EACH ROW
BEGIN
  SET NEW.first_name = UPPER(NEW.first_name);
  SET NEW.last_name = UPPER(NEW.last_name);
END$$

CREATE TRIGGER trg_emp_name_upper_upd
BEFORE UPDATE ON employee
FOR EACH ROW
BEGIN
  SET NEW.first_name = UPPER(NEW.first_name);
  SET NEW.last_name = UPPER(NEW.last_name);
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Normalize on INSERT (ID 9) and UPDATE (ID 1)',
        mut: `INSERT INTO employee VALUES (9, 'kiran', 'verma', 'kiran.verma@acme.test', '2025-01-10', 'Analyst', 51000, 20, 1, 'ACTIVE', 5.00);
UPDATE employee SET first_name = 'asha', last_name = 'rao' WHERE employee_id = 1;`,
        check: `SELECT employee_id, first_name, last_name
FROM employee
WHERE employee_id IN (1, 9)
ORDER BY employee_id;`,
      },
    ],
  },

  // ==================== TRANSACTIONS & ACID ====================
  {
    id: 'set4-q16',
    source: 'UNIQUE',
    sourceOrder: 416,
    topicId: 'transactions',
    subTopic: 'Transaction ROLLBACK & RESIGNAL Handler',
    title: 'Set 4 Q16: Transactional Salary Update with ROLLBACK & RESIGNAL',
    evalMode: 'object',
    headCode: SET4_EMPLOYEE_HEAD,
    statementMarkdown: `A controlled salary update routine must run inside a **transaction**, roll back if any SQL error occurs, and re-raise the **original error** to the caller via \`RESIGNAL\`.

### Task
Create a stored procedure \`sp_safe_salary_update(IN p_emp_id INT, IN p_new_salary DECIMAL(10,2))\`:
- Declare an \`EXIT HANDLER FOR SQLEXCEPTION\` that executes \`ROLLBACK;\` followed by \`RESIGNAL;\`.
- Run \`START TRANSACTION;\`, update \`employee.salary = p_new_salary WHERE employee_id = p_emp_id;\`, and \`COMMIT;\`.`,
    hint: 'DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END; then START TRANSACTION; UPDATE employee SET salary = p_new_salary WHERE employee_id = p_emp_id; COMMIT;',
    solution: `DELIMITER $$
CREATE PROCEDURE sp_safe_salary_update(
  IN p_emp_id INT,
  IN p_new_salary DECIMAL(10,2)
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;
  UPDATE employee
  SET salary = p_new_salary
  WHERE employee_id = p_emp_id;
  COMMIT;
END$$
DELIMITER ;`,
    cases: [
      {
        label: 'Valid Transactional Update (Employee 2 -> 82000.00)',
        check: `CALL sp_safe_salary_update(2, 82000.00);
SELECT employee_id, salary FROM employee WHERE employee_id = 2;`,
      },
      {
        label: 'NULL Salary Triggers ROLLBACK & RESIGNAL (Error 1048)',
        check: `DROP PROCEDURE IF EXISTS _test_set4_q16;
DELIMITER $$
CREATE PROCEDURE _test_set4_q16()
BEGIN
  DECLARE v_errno INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    GET DIAGNOSTICS CONDITION 1 v_errno = MYSQL_ERRNO;
    SELECT v_errno AS caught_errno,
           (SELECT salary FROM employee WHERE employee_id = 2) AS salary_after;
  END;
  CALL sp_safe_salary_update(2, NULL);
  SELECT 0 AS caught_errno,
         (SELECT salary FROM employee WHERE employee_id = 2) AS salary_after;
END$$
DELIMITER ;
CALL _test_set4_q16();`,
        hidden: true,
      },
    ],
  },
];

module.exports = {
  SET4_CODING,
};
